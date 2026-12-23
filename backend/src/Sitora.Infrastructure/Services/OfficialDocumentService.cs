using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Integrations;

namespace Sitora.Infrastructure.Services;

// Документы, которые формирует система (docs/DECISIONS.md, «Документы сделки»): подтверждение брони, уведомление о
// задолженности, справка о полной оплате, акт приёма-передачи, соглашение о расторжении. Общие правила:
//  • реквизиты застройщика — только из настроек организации; чего-то нет — 422 requisites_missing, документ не создаётся;
//  • покупатель — сторона документа (справка, акт, расторжение) — его данные из карточки, все обязательны (422 buyer_data_missing);
//  • номер — сквозной по организации, серии и году (DocumentNumbering); повторное создание — тот же номер, версия + 1,
//    прежняя версия — «заменён»; у каждой версии свой код проверки (QR → /verify/{код});
//  • PDF сохраняется в документы сделки (или брони) и в журнал; покупателю — уведомление в кабинет и Telegram;
//  • автоматическое создание (бронь, 7 дней просрочки, последний платёж, отмена) — по ключу TriggerKey, ровно один раз.
public partial class OfficialDocumentService(
    AppDbContext db,
    DealAccess access,
    ICurrentUser currentUser,
    IAuditService audit,
    IFileStorage storage,
    IPdfGenerator pdf,
    DocumentFrames frames,
    BuyerIdentityService identities,
    IExchangeRateService rates,
    INotificationSender notifications,
    BuyerNotifier buyers,
    TimeProvider time,
    ILogger<OfficialDocumentService> logger)
{
    public const string RequisitesMissingPrefix = "Заполните реквизиты организации: ";
    public const string BuyerDataMissingPrefix = "Заполните данные покупателя для документа: ";
    public const string SettingsMissingPrefix = "Заполните условия документов: ";

    private DateTime Now => time.GetUtcNow().UtcDateTime;
    private DateOnly Today => DushanbeTime.Today(Now);

    // ---------- ручное создание по сделке ----------

    public async Task<GeneratedDocumentResponse> GenerateForDealAsync(Guid dealId, GenerateDocumentRequest request, CancellationToken ct)
    {
        if (!await access.CanViewAsync(dealId, ct))
            throw new NotFoundException("Сделка не найдена");
        var deal = await DealInfoAsync(dealId, ct);
        var isCustomer = !currentUser.IsDealStaff;

        // Покупатель сам берёт только справку о полной оплате и подтверждение брони — готовую, если она уже есть.
        if (isCustomer && request.Type is not (DocumentType.PaymentCertificate or DocumentType.BookingConfirmation or DocumentType.Invoice))
            throw new ForbiddenException("Недостаточно прав");

        if (request.Type == DocumentType.BookingConfirmation)
        {
            if (deal.BookingId is not { } bookingId)
                throw new BusinessRuleException("У сделки нет брони");
            return new(await BookingConfirmationAsync(bookingId, request.Lang, isCustomer, ct), null);
        }

        if (request.Type == DocumentType.Invoice)
            return new(await InvoiceAsync(deal, request.ScheduleItemId, request.Lang, null, isCustomer, ct), null);

        if (isCustomer)
        {
            var ready = await LatestValidAsync(deal.OrganizationId, Series(request.Type, deal), ct);
            if (ready is not null)
                return new(ready, null);
        }

        return request.Type switch
        {
            DocumentType.DebtNotice => new(await DebtNoticeAsync(deal, request.Lang, null, ct)
                                           ?? throw new BusinessRuleException("Просроченной задолженности нет"), null),
            DocumentType.PaymentCertificate => new(await PaymentCertificateAsync(deal, request.Lang, null, ct), null),
            DocumentType.AcceptanceAct => await AcceptanceActAsync(deal, request.Lang, request.Acceptance, ct),
            DocumentType.Termination => new(await TerminationAsync(deal, request.Lang, null, ct, request.NonPayment), null),
            DocumentType.Annex => new(await AnnexAsync(deal, request.Lang, request.Reason, null, ct)
                                      ?? throw new BusinessRuleException("Условия сделки не менялись — доп. соглашение не нужно"), null),
            _ => throw new BusinessRuleException("Этот документ так не создаётся")
        };
    }

    // ---------- подтверждение брони ----------

    // Кнопка в CRM (сотрудник — новая версия) и в кабинете (покупатель — готовая, если есть; нет — создаётся).
    public async Task<DocumentResponse> BookingConfirmationAsync(Guid bookingId, string? lang, CancellationToken ct)
    {
        var isCustomer = !currentUser.IsDealStaff;
        if (!await CanViewBookingAsync(bookingId, ct))
            throw new NotFoundException("Бронь не найдена");
        return await BookingConfirmationAsync(bookingId, lang, isCustomer, ct);
    }

    private async Task<DocumentResponse> BookingConfirmationAsync(Guid bookingId, string? lang, bool reuse, CancellationToken ct)
    {
        var b = await BookingInfoAsync(bookingId, ct);
        if (reuse && await LatestValidAsync(b.OrganizationId, $"booking:{bookingId:N}", ct) is { } ready)
            return ready;
        if (b.Status != BookingStatus.Active && b.Status != BookingStatus.Converted)
            throw new BusinessRuleException("Бронь уже не активна");
        var manager = currentUser.IsDealStaff && currentUser.UserId is { } staffId
            ? await db.Users.IgnoreQueryFilters().Where(u => u.Id == staffId).Select(u => u.FullName).FirstOrDefaultAsync(ct)
            : null;
        return (await CreateAsync(new Spec(DocumentType.BookingConfirmation, b.OrganizationId, b.BuildingId, b.DealId, bookingId, lang,
            $"booking:{bookingId:N}", null, null, b.CustomerUserId, (c, _, _) => Task.FromResult(BuildBooking(c, b, manager))), ct)).Document;
    }

    // Сразу после брони (сайт, кабинет, CRM): без реквизитов — пропуск с записью в лог, бронь от этого не страдает.
    public Task AutoBookingConfirmationAsync(Guid bookingId, CancellationToken ct) => SafeAutoAsync("подтверждение брони", async () =>
    {
        var b = await BookingInfoAsync(bookingId, ct);
        var manager = currentUser.IsDealStaff && currentUser.UserId is { } staffId
            ? await db.Users.IgnoreQueryFilters().Where(u => u.Id == staffId).Select(u => u.FullName).FirstOrDefaultAsync(ct)
            : null;
        await CreateAsync(new Spec(DocumentType.BookingConfirmation, b.OrganizationId, b.BuildingId, b.DealId, bookingId, null,
            $"booking:{bookingId:N}", $"booking:{bookingId:N}", null, b.CustomerUserId, (c, _, _) => Task.FromResult(BuildBooking(c, b, manager))), ct);
    });

    // Документы брони (кабинет и CRM до сделки).
    public async Task<IReadOnlyList<DocumentResponse>> BookingDocumentsAsync(Guid bookingId, CancellationToken ct)
    {
        if (!await CanViewBookingAsync(bookingId, ct))
            throw new NotFoundException("Бронь не найдена");
        return await db.Documents.IgnoreQueryFilters().AsNoTracking().Where(d => d.BookingId == bookingId)
            .OrderByDescending(d => d.CreatedAt).Select(DocumentService.ToResponse).ToListAsync(ct);
    }

    private async Task<bool> CanViewBookingAsync(Guid bookingId, CancellationToken ct)
    {
        if (currentUser.IsDealStaff)
            return await db.Bookings.AnyAsync(b => b.Id == bookingId, ct);
        if (currentUser.IsInRole(RoleNames.Customer) && currentUser.UserId is { } userId)
            return await db.Bookings.IgnoreQueryFilters().AnyAsync(b => b.Id == bookingId && b.Customer != null && b.Customer.UserId == userId, ct);
        return false;
    }

    // ---------- автоматические документы ----------

    // После платежа: график оплачен полностью — справка (один раз на сделку). Нет данных покупателя — просьба заполнить.
    public Task AutoPaymentCertificateAsync(Guid dealId, CancellationToken ct) => SafeAutoAsync("справку о полной оплате", async () =>
    {
        var deal = await DealInfoAsync(dealId, ct);
        var money = await MoneyStateAsync(deal, ct);
        if (money.Total <= 0 || money.Paid < money.Total)
            return;
        try
        {
            await PaymentCertificateAsync(deal, null, $"paid:{dealId:N}", ct);
        }
        catch (BusinessRuleException e) when (e.Message.StartsWith(BuyerDataMissingPrefix, StringComparison.Ordinal))
        {
            await identities.NotifyAsync(deal.CustomerUserId, ct);
            throw;
        }
    });

    // Отмена сделки, по которой был договор: соглашение о расторжении (один раз на сделку).
    public Task AutoTerminationAsync(Guid dealId, CancellationToken ct) => SafeAutoAsync("соглашение о расторжении", async () =>
    {
        var deal = await DealInfoAsync(dealId, ct);
        if (deal.Stage != DealStage.Cancelled || await ContractRefAsync(dealId, ct) is null)
            return;
        await TerminationAsync(deal, null, $"cancel:{dealId:N}", ct);
    });

    // Ежедневно (Hangfire): платёж просрочен 7 дней — уведомление о задолженности; дальше — раз в 30 дней, пока долг есть.
    public async Task<int> RunDebtNoticesAsync(CancellationToken ct)
    {
        var today = Today;
        var edge = today.AddDays(-7);
        var overdue = await db.PaymentScheduleItems.IgnoreQueryFilters().AsNoTracking()
            .Where(i => i.Status != ScheduleItemStatus.Paid && i.AmountDue > i.AmountPaid && i.DueDate <= edge
                        && i.Plan.Deal.Stage != DealStage.Cancelled && i.Plan.Deal.Stage != DealStage.Completed)
            .Select(i => new { i.Id, i.DueDate, i.Plan.DealId })
            .ToListAsync(ct);
        var created = 0;
        foreach (var group in overdue.GroupBy(i => i.DealId))
        {
            var oldest = group.OrderBy(i => i.DueDate).ThenBy(i => i.Id).First();
            var round = (today.DayNumber - oldest.DueDate.DayNumber - 7) / 30;
            var trigger = $"debt:{oldest.Id:N}:{round}";
            if (await db.Documents.IgnoreQueryFilters().AnyAsync(d => d.TriggerKey == trigger, ct))
                continue;
            try
            {
                var deal = await DealInfoAsync(group.Key, ct);
                if (await DebtNoticeAsync(deal, null, trigger, ct) is not null)
                    created++;
            }
            catch (Exception e) when (e is BusinessRuleException or ConflictException)
            {
                logger.LogWarning("Уведомление о задолженности по сделке {DealId} не создано: {Reason}", group.Key, e.Message);
            }
            db.ChangeTracker.Clear();
        }
        if (created > 0)
            logger.LogInformation("Создано уведомлений о задолженности: {Count}", created);
        return created;
    }

    private async Task SafeAutoAsync(string what, Func<Task> action)
    {
        try
        {
            await action();
        }
        catch (Exception e) when (e is BusinessRuleException or ConflictException or NotFoundException)
        {
            logger.LogWarning("Автоматически не создан документ ({What}): {Reason}", what, e.Message);
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            logger.LogError(e, "Автоматически не создан документ ({What})", what);
        }
    }

    // ---------- проверка подлинности ----------

    public async Task<DocumentVerifyResponse> VerifyAsync(string code, CancellationToken ct)
    {
        var clean = (code ?? "").Trim().ToUpperInvariant();
        if (clean.Length is < 8 or > 24)
            throw new NotFoundException("Документ не найден");
        var doc = await db.Documents.IgnoreQueryFilters().AsNoTracking()
            .Where(d => d.VerifyCode == clean)
            .Select(d => new { d.Type, d.ContractNumber, d.Version, d.DocumentDate, d.CreatedAt, d.Status, d.Lang, d.OrganizationId, d.DealId, d.BookingId })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Документ не найден");
        var org = await db.Organizations.IgnoreQueryFilters().AsNoTracking().Where(o => o.Id == doc.OrganizationId)
            .Select(o => new { o.Name, o.Requisites.LegalName }).FirstAsync(ct);
        // Квартира документа сейчас: сделки (её текущая квартира) или брони.
        var apartmentId = doc.DealId is { } dealId
            ? await db.Deals.IgnoreQueryFilters().Where(d => d.Id == dealId).Select(d => (Guid?)d.ApartmentId).FirstOrDefaultAsync(ct)
            : doc.BookingId is { } bookingId
                ? await db.Bookings.IgnoreQueryFilters().Where(b => b.Id == bookingId).Select(b => (Guid?)b.ApartmentId).FirstOrDefaultAsync(ct)
                : null;
        var apartment = apartmentId is null ? null : await db.Apartments.IgnoreQueryFilters().AsNoTracking().Where(a => a.Id == apartmentId)
            .Select(a => new { a.Floor.Building.BlockCode, a.Kind, a.Number, a.Status, a.PaidHold, a.Code }).FirstOrDefaultAsync(ct);
        return new DocumentVerifyResponse(doc.Type, doc.ContractNumber, doc.Version,
            doc.DocumentDate ?? DushanbeTime.Today(doc.CreatedAt), string.IsNullOrWhiteSpace(org.LegalName) ? org.Name : org.LegalName!, doc.Status, doc.Lang,
            apartment is null ? null : UnitNames.Short(apartment.BlockCode, apartment.Kind, apartment.Number),
            apartment is null ? null : apartment.PaidHold ? ApartmentStatus.Sold : apartment.Status, apartment?.Code);
    }

    public const string ApartmentVerifyNotFound = "Квартира не найдена";
    private static readonly System.Text.RegularExpressions.Regex UnitPattern =
        new(@"^\s*(?:([A-Za-z]{1,3})\s*[-–\s]\s*)?(\d{1,5})\s*$", System.Text.RegularExpressions.RegexOptions.CultureInvariant);

    // Публичная проверка по номеру квартиры («A-61» или «61» у дома без блока): статус и действующий ли договор с датой.
    // Только опубликованные дома активной организации; без имени покупателя, цены и сумм (XONAI_MAN PR 1).
    public async Task<ApartmentVerifyResponse> VerifyApartmentAsync(string orgSlug, string? unit, CancellationToken ct)
    {
        // Кириллические А, В, С, набранные вместо латинских букв блока, — те же буквы.
        var typed = (unit ?? "").Replace('А', 'A').Replace('В', 'B').Replace('С', 'C').Replace('а', 'a').Replace('в', 'b').Replace('с', 'c');
        var slug = (orgSlug ?? "").Trim().ToLowerInvariant();
        var published = db.Apartments.IgnoreQueryFilters().AsNoTracking()
            .Where(a => a.Floor.Building.Organization.Slug == slug && a.Floor.Building.Organization.IsActive && a.Floor.Building.IsPublished);
        IQueryable<Apartment> candidates;
        // Постоянный код (RT-A-12-05) — точное совпадение в организации сайта; иначе — номер, как на двери (A-61).
        if (UnitCodes.LooksLikeCode(typed))
        {
            var code = typed.Trim().ToUpperInvariant();
            candidates = published.Where(a => a.Code == code);
        }
        else
        {
            var match = UnitPattern.Match(typed);
            if (!match.Success || !int.TryParse(match.Groups[2].Value, out var number))
                throw new NotFoundException(ApartmentVerifyNotFound);
            var block = match.Groups[1].Success ? match.Groups[1].Value.ToUpperInvariant() : null;
            candidates = published.Where(a => a.Number == number && (a.Kind == ApartmentKind.Residential || a.Kind == ApartmentKind.Penthouse)
                && (block == null ? a.Floor.Building.BlockCode == null : a.Floor.Building.BlockCode == block));
        }
        var found = await candidates
            .Select(a => new { a.Id, a.Floor.Building.BlockCode, a.Kind, a.Number, a.Status, a.PaidHold, a.Code, a.Floor.Building.OrganizationId })
            .Take(2).ToListAsync(ct);
        // Без блока в запросе и с несколькими домами — номер неоднозначен: не угадываем.
        if (found.Count != 1)
            throw new NotFoundException(ApartmentVerifyNotFound);
        var apt = found[0];
        var contract = await db.Documents.IgnoreQueryFilters().AsNoTracking()
            .Where(d => d.Type == DocumentType.Contract && d.Status == DocumentStatus.Valid && d.DealId != null
                        && db.Deals.IgnoreQueryFilters().Any(x => x.Id == d.DealId && x.ApartmentId == apt.Id && x.Stage != DealStage.Cancelled))
            .OrderByDescending(d => d.CreatedAt)
            .Select(d => new { d.DocumentDate, d.CreatedAt })
            .FirstOrDefaultAsync(ct);
        var org = await db.Organizations.IgnoreQueryFilters().AsNoTracking().Where(o => o.Id == apt.OrganizationId)
            .Select(o => new { o.Name, o.Requisites.LegalName }).FirstAsync(ct);
        // Оплаченная бронь для проверки — уже «продана»: квартира закрыта для всех остальных.
        return new ApartmentVerifyResponse(UnitNames.Short(apt.BlockCode, apt.Kind, apt.Number), apt.PaidHold ? ApartmentStatus.Sold : apt.Status,
            contract is not null, contract is null ? null : contract.DocumentDate ?? DushanbeTime.Today(contract.CreatedAt),
            string.IsNullOrWhiteSpace(org.LegalName) ? org.Name : org.LegalName!, apt.Code);
    }

    // ---------- ядро ----------

    private record Built(string Title, IReadOnlyList<OfficialBlock> Blocks, IReadOnlyList<DocSignature> Signatures, string? Hint = null,
        string? Snapshot = null);

    private record Ctx(Organization Org, string Lang, DateOnly Date, string Number, int Version)
    {
        public bool Tg => Lang == "tg";
        public string T(string ru, string tg) => Tg ? tg : ru;
    }

    private record Spec(
        DocumentType Type,
        Guid OrganizationId,
        Guid? BuildingId,
        Guid? DealId,
        Guid? BookingId,
        string? Lang,
        string SeriesKey,
        string? TriggerKey,
        Guid? BuyerCustomerId,
        Guid? NotifyUserId,
        Func<Ctx, BuyerIdentityDto?, CancellationToken, Task<Built>> Build);

    private record Created(DocumentResponse Document, string? Hint);

    private async Task<Created> CreateAsync(Spec spec, CancellationToken ct)
    {
        var org = await db.Organizations.IgnoreQueryFilters().AsNoTracking().SingleAsync(o => o.Id == spec.OrganizationId, ct);
        var missing = org.Requisites.MissingForDocuments();
        if (missing.Count > 0)
        {
            var error = new BusinessRuleException(RequisitesMissingPrefix + string.Join(", ", missing.Select(RequisiteLabel)));
            error.Extensions["missing"] = missing;
            error.Extensions["settings"] = "/crm#contracts";
            throw error;
        }

        BuyerIdentityDto? identity = null;
        if (spec.BuyerCustomerId is { } customerId)
        {
            var (loaded, absent) = await identities.LoadAsync(customerId, ct);
            if (absent.Count > 0)
            {
                var error = new BusinessRuleException(BuyerDataMissingPrefix + string.Join(", ", absent.Select(BuyerIdentityService.Label)));
                error.Extensions["missing"] = absent;
                throw error;
            }
            identity = loaded;
        }

        var requested = spec.Lang?.Trim().ToLowerInvariant();
        var lang = requested is "ru" or "tg" ? requested : org.Documents.Lang;
        Document document;
        string? hint;
        string? fileKey = null;
        try
        {
            await using var transaction = await db.Database.BeginTransactionAsync(ct);
            // Одна серия — по очереди: две генерации подряд получают версии 1 и 2, а не обе 1.
            await db.Database.ExecuteSqlAsync($"SELECT pg_advisory_xact_lock(hashtext({spec.SeriesKey}))", ct);

            if (spec.TriggerKey is not null)
            {
                var existing = await db.Documents.IgnoreQueryFilters().AsNoTracking()
                    .Where(d => d.OrganizationId == spec.OrganizationId && d.TriggerKey == spec.TriggerKey)
                    .Select(DocumentService.ToResponse).FirstOrDefaultAsync(ct);
                if (existing is not null)
                    return new Created(existing, null);
            }

            var previous = await db.Documents.IgnoreQueryFilters()
                .Where(d => d.OrganizationId == spec.OrganizationId && d.SeriesKey == spec.SeriesKey)
                .OrderByDescending(d => d.Version).ToListAsync(ct);
            var today = Today;
            var number = previous.FirstOrDefault()?.ContractNumber
                         ?? DocumentNumbering.Format(spec.Type, today.Year,
                             await DocumentNumbering.NextAsync(db, spec.OrganizationId, spec.Type.ToString(), today.Year, ct));
            var version = (previous.FirstOrDefault()?.Version ?? 0) + 1;
            var code = DocumentNumbering.NewVerifyCode();

            var ctx = new Ctx(org, lang, today, number, version);
            var built = await spec.Build(ctx, identity, ct);
            hint = built.Hint;
            var frame = await frames.ForAsync(org, lang, number, code, ct);
            var numberLine = "№ " + number + (version > 1 ? ctx.T($" (версия {version})", $" (версияи {version})") : "");
            var bytes = pdf.RenderOfficial(new OfficialDocumentData(frame, built.Title, numberLine,
                ctx.T("Дата: ", "Сана: ") + today.ToString("dd.MM.yyyy"), built.Blocks, built.Signatures, Now));

            document = new Document
            {
                DealId = spec.DealId,
                BookingId = spec.BookingId,
                OrganizationId = spec.OrganizationId,
                BuildingId = spec.BuildingId,
                Type = spec.Type,
                FileName = SafeName($"{number}{(version > 1 ? $" v{version}" : "")}.pdf"),
                ContentType = "application/pdf",
                SizeBytes = bytes.Length,
                UploadedById = currentUser.UserId,
                PageCount = PdfPages.Count(bytes),
                ContractNumber = number,
                Version = version,
                Lang = lang,
                DocumentDate = today,
                VerifyCode = code,
                SeriesKey = spec.SeriesKey,
                TriggerKey = spec.TriggerKey,
                Snapshot = built.Snapshot
            };
            document.FileKey = $"documents/{(spec.DealId ?? spec.BookingId ?? spec.OrganizationId):N}/{document.Id:N}.pdf";
            fileKey = document.FileKey;
            using (var stream = new MemoryStream(bytes))
                await storage.SaveAsync(document.FileKey, stream, ct);

            foreach (var old in previous.Where(p => p.Status == DocumentStatus.Valid))
            {
                old.Status = DocumentStatus.Replaced;
                audit.Record(nameof(Document), old.Id, "Replaced", new { Status = DocumentStatus.Valid },
                    new { old.Status, ReplacedBy = document.Id }, spec.OrganizationId);
            }
            db.Documents.Add(document);
            audit.Record(nameof(Document), document.Id, "Generated", null,
                new { document.Type, document.ContractNumber, document.Version, document.Lang, document.DealId, document.BookingId,
                      document.TriggerKey, document.FileName, document.SizeBytes, Auto = spec.TriggerKey is not null },
                spec.OrganizationId);
            try
            {
                await db.SaveChangesAsync(ct);
            }
            catch (DbUpdateException e) when (e.IsUniqueViolation() && spec.TriggerKey is not null)
            {
                // Тот же триггер успел создать документ параллельно — отдаём его.
                await transaction.RollbackAsync(ct);
                db.ChangeTracker.Clear();
                var existing = await db.Documents.IgnoreQueryFilters().AsNoTracking()
                    .Where(d => d.OrganizationId == spec.OrganizationId && d.TriggerKey == spec.TriggerKey)
                    .Select(DocumentService.ToResponse).FirstAsync(ct);
                return new Created(existing, null);
            }
            await transaction.CommitAsync(ct);
            fileKey = null;
        }
        finally
        {
            if (fileKey is not null)
                await storage.DeleteAsync(fileKey, CancellationToken.None);
        }

        await NotifyAsync(spec, document, ct);
        return new Created(DocumentService.ToResponseOf(document), hint);
    }

    private async Task NotifyAsync(Spec spec, Document document, CancellationToken ct)
    {
        try
        {
            if (spec.NotifyUserId is { } userId)
                await notifications.SendAsync(userId, $"Новый документ: {TypeName(document.Type, "ru")} № {document.ContractNumber}", ct);
            if (spec.DealId is { } dealId)
                await buyers.DocumentAddedAsync(dealId, ct);
        }
        catch (Exception e)
        {
            logger.LogError(e, "Не удалось уведомить покупателя о документе");
        }
    }

    private async Task<DocumentResponse?> LatestValidAsync(Guid organizationId, string seriesKey, CancellationToken ct) =>
        await db.Documents.IgnoreQueryFilters().AsNoTracking()
            .Where(d => d.OrganizationId == organizationId && d.SeriesKey == seriesKey && d.Status == DocumentStatus.Valid)
            .OrderByDescending(d => d.Version).Select(DocumentService.ToResponse).FirstOrDefaultAsync(ct);

    private static string Series(DocumentType type, DealInfo deal) => type switch
    {
        DocumentType.PaymentCertificate => $"paid:{deal.DealId:N}",
        DocumentType.AcceptanceAct => $"accept:{deal.DealId:N}",
        DocumentType.Termination => $"cancel:{deal.DealId:N}",
        _ => $"{type}:{deal.DealId:N}"
    };

    public static string RequisiteLabel(string key) => key switch
    {
        "legalName" => "полное наименование",
        "inn" => "ИНН (РМА)",
        "rym" => "РЯМ",
        "legalAddress" => "юридический адрес",
        "bankName" => "банк",
        "bankAccount" => "расчётный счёт",
        "director" => "ФИО руководителя",
        "directorPosition" => "должность руководителя",
        _ => key
    };

    public static string TypeName(DocumentType type, string lang) => (type, lang == "tg") switch
    {
        (DocumentType.BookingConfirmation, false) => "Подтверждение брони",
        (DocumentType.BookingConfirmation, true) => "Тасдиқи бронь",
        (DocumentType.DebtNotice, false) => "Уведомление о задолженности",
        (DocumentType.DebtNotice, true) => "Огоҳиномаи қарз",
        (DocumentType.PaymentCertificate, false) => "Справка о полной оплате",
        (DocumentType.PaymentCertificate, true) => "Справкаи пардохти пурра",
        (DocumentType.AcceptanceAct, false) => "Акт приёма-передачи",
        (DocumentType.AcceptanceAct, true) => "Санади қабул-супурдан",
        (DocumentType.Termination, false) => "Соглашение о расторжении",
        (DocumentType.Termination, true) => "Созишномаи бекоркунӣ",
        (DocumentType.Invoice, false) => "Счёт на оплату",
        (DocumentType.Invoice, true) => "Ҳисоб-фактура",
        (DocumentType.Annex, false) => "Дополнительное соглашение",
        (DocumentType.Annex, true) => "Созишномаи иловагӣ",
        (DocumentType.Assignment, false) => "Договор уступки",
        (DocumentType.Assignment, true) => "Шартномаи гузариши ҳуқуқ",
        (DocumentType.ReadinessNotice, false) => "Уведомление о готовности",
        (DocumentType.ReadinessNotice, true) => "Огоҳинома дар бораи тайёрӣ",
        (DocumentType.Timesheet, false) => "Табель учёта рабочих",
        (DocumentType.Timesheet, true) => "Табели ҳозирӣ",
        (DocumentType.MaterialsAct, false) => "Акт приёма материалов",
        (DocumentType.MaterialsAct, true) => "Санади қабули масолеҳ",
        (DocumentType.ConstructionReport, false) => "Отчёт о ходе строительства",
        (DocumentType.ConstructionReport, true) => "Ҳисоботи рафти сохтмон",
        (DocumentType.RenovationAcceptance, false) => "Акт приёма ремонта",
        (DocumentType.RenovationAcceptance, true) => "Санади қабули таъмир",
        (DocumentType.Contract, false) => "Договор",
        (DocumentType.Contract, true) => "Шартнома",
        _ => lang == "tg" ? "Ҳуҷҷат" : "Документ"
    };

    private static string SafeName(string name) =>
        new(name.Where(c => !char.IsControl(c) && !Path.GetInvalidFileNameChars().Contains(c)).ToArray());
}

