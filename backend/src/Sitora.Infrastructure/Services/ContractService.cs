using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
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
using Sitora.Infrastructure.Security;

namespace Sitora.Infrastructure.Services;

// Договоры из шаблонов. Шаблоны и реквизиты — свои у каждой организации (фильтр AppDbContext); сделка — только своя
// (DealAccess, чужая — 404). Паспорт покупателя расшифровывается только в момент генерации и только если поле есть в
// шаблоне; в журнал и в ответ API он не попадает. Номер договора — по маске организации, счётчик под блокировкой строки;
// повторная генерация того же вида по сделке — тот же номер, версия + 1.
public partial class ContractService(
    AppDbContext db,
    DealAccess access,
    ICurrentUser currentUser,
    IAuditService audit,
    IFileStorage storage,
    IPdfGenerator pdf,
    EncryptionService encryption,
    INotificationSender notifications,
    BuyerNotifier buyers,
    BuyerIdentityService identities,
    DocumentFrames frames,
    TimeProvider time,
    ILogger<ContractService> logger,
    IExchangeRateService rates) : IContractService
{
    private static readonly string[] Langs = ["ru", "tg"];

    private DateOnly Today => DushanbeTime.Today(time.GetUtcNow().UtcDateTime);

    // ---------- шаблоны ----------

    public async Task<IReadOnlyList<ContractTemplateResponse>> TemplatesAsync(CancellationToken ct = default) =>
        (await db.ContractTemplates.AsNoTracking().ToListAsync(ct))
            .OrderBy(t => t.Kind).ThenBy(t => t.Lang).ThenByDescending(t => t.IsActive).ThenBy(t => t.Name)
            .Select(ToResponse).ToList();

    public async Task<ContractTemplateResponse> CreateTemplateAsync(ContractTemplateRequest request, CancellationToken ct = default)
    {
        var organizationId = currentUser.OrganizationId
            ?? throw new BusinessRuleException("Выберите организацию: войдите как её владелец");
        var v = Validate(request);
        var template = new ContractTemplate
        {
            OrganizationId = organizationId, Kind = request.Kind, Lang = v.Lang, Name = v.Name, Body = v.Body,
            NumberMask = v.Mask, IsActive = request.IsActive
        };

        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        if (template.IsActive)
            await DeactivateOthersAsync(organizationId, template.Kind, template.Lang, null, ct);
        db.ContractTemplates.Add(template);
        audit.Record(nameof(ContractTemplate), template.Id, "Created", null,
            new { template.Kind, template.Lang, template.Name, template.NumberMask, template.Version, template.IsActive });
        await SaveAsync(ct);
        await transaction.CommitAsync(ct);
        return ToResponse(template);
    }

    public async Task<ContractTemplateResponse> UpdateTemplateAsync(Guid id, ContractTemplateRequest request, CancellationToken ct = default)
    {
        var template = await db.ContractTemplates.FirstOrDefaultAsync(t => t.Id == id, ct)
                       ?? throw new NotFoundException("Шаблон договора не найден");
        var v = Validate(request);
        var before = new { template.Kind, template.Lang, template.Name, template.NumberMask, template.Version, template.IsActive, template.Body };

        // Новая версия — когда меняется то, что попадёт в документ: текст, вид, язык или маска номера.
        var contentChanged = template.Body != v.Body || template.Kind != request.Kind || template.Lang != v.Lang || template.NumberMask != v.Mask;

        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        if (request.IsActive)
            await DeactivateOthersAsync(template.OrganizationId, request.Kind, v.Lang, template.Id, ct);
        template.Kind = request.Kind;
        template.Lang = v.Lang;
        template.Name = v.Name;
        template.Body = v.Body;
        template.NumberMask = v.Mask;
        template.IsActive = request.IsActive;
        if (contentChanged)
            template.Version++;
        audit.Record(nameof(ContractTemplate), template.Id, "Updated", before,
            new { template.Kind, template.Lang, template.Name, template.NumberMask, template.Version, template.IsActive, template.Body },
            template.OrganizationId);
        await SaveAsync(ct);
        await transaction.CommitAsync(ct);
        return ToResponse(template);
    }

    public async Task<IReadOnlyList<ContractTemplateResponse>> AddDefaultTemplatesAsync(CancellationToken ct = default)
    {
        var organizationId = currentUser.OrganizationId
            ?? throw new BusinessRuleException("Выберите организацию: войдите как её владелец");
        var existing = await db.ContractTemplates.AsNoTracking().Where(t => t.OrganizationId == organizationId)
            .Select(t => new { t.Name, t.Kind, t.Lang, t.IsActive }).ToListAsync(ct);
        var added = new List<ContractTemplate>();
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        foreach (var item in DefaultContractTemplates.All)
        {
            if (existing.Any(e => e.Name == item.Name))
                continue;
            var template = new ContractTemplate
            {
                OrganizationId = organizationId, Kind = item.Kind, Lang = item.Lang, Name = item.Name, Body = item.Body,
                NumberMask = item.Kind.DefaultMask(),
                // Активным — только если своего активного шаблона этого вида и языка у организации ещё нет.
                IsActive = !existing.Any(e => e.Kind == item.Kind && e.Lang == item.Lang && e.IsActive)
            };
            db.ContractTemplates.Add(template);
            audit.Record(nameof(ContractTemplate), template.Id, "Created", null,
                new { template.Kind, template.Lang, template.Name, template.NumberMask, template.Version, template.IsActive, Default = true });
            added.Add(template);
        }
        await SaveAsync(ct);
        await transaction.CommitAsync(ct);
        return added.Select(ToResponse).ToList();
    }

    public IReadOnlyList<ContractFieldResponse> Fields(string lang) =>
        ContractFields.All.Select(f => new ContractFieldResponse(f.Key, Label(f, lang), ContractFields.Optional.Contains(f.Key))).ToList();

    private async Task DeactivateOthersAsync(Guid organizationId, ContractKind kind, string lang, Guid? except, CancellationToken ct)
    {
        var others = await db.ContractTemplates
            .Where(t => t.OrganizationId == organizationId && t.Kind == kind && t.Lang == lang && t.IsActive && t.Id != except)
            .ToListAsync(ct);
        foreach (var other in others)
        {
            other.IsActive = false;
            audit.Record(nameof(ContractTemplate), other.Id, "Deactivated", new { IsActive = true }, new { IsActive = false }, organizationId);
        }
        // Сначала снять отметку с прежнего: частичный уникальный индекс «один активный» проверяется на каждую строку.
        if (others.Count > 0)
            await db.SaveChangesAsync(ct);
    }

    private record Valid(string Lang, string Name, string Body, string Mask);

    private static Valid Validate(ContractTemplateRequest request)
    {
        if (!Enum.IsDefined(request.Kind))
            throw new BusinessRuleException("Неизвестный вид договора");
        var lang = request.Lang?.Trim().ToLowerInvariant() ?? "";
        if (!Langs.Contains(lang))
            throw new BusinessRuleException("Язык шаблона — ru или tg");
        var name = request.Name?.Trim() ?? "";
        if (name.Length is 0 or > 120)
            throw new BusinessRuleException("Название шаблона — от 1 до 120 символов");
        var body = (request.Body ?? "").Replace("\r\n", "\n").Trim();
        if (body.Length == 0)
            throw new BusinessRuleException("Текст шаблона договора пуст");
        if (body.Length > ContractMarkup.MaxBodyLength)
            throw new BusinessRuleException("Текст шаблона договора — не длиннее 50 000 символов");
        var unknown = ContractMarkup.UnknownPlaceholders(body);
        if (unknown.Count > 0)
            throw new BusinessRuleException("Неизвестное поле в шаблоне: " + string.Join(", ", unknown.Select(u => "{{" + u + "}}")));
        var mask = string.IsNullOrWhiteSpace(request.NumberMask) ? request.Kind.DefaultMask() : request.NumberMask.Trim();
        ValidateMask(mask);
        return new Valid(lang, name, body, mask);
    }

    [GeneratedRegex(@"\{([^{}]*)\}")]
    private static partial Regex MaskToken();

    [GeneratedRegex("^0*1$")]
    private static partial Regex CounterToken();

    private static void ValidateMask(string mask)
    {
        if (mask.Length > 64)
            throw new BusinessRuleException("Маска номера — не длиннее 64 символов");
        var counters = 0;
        foreach (Match m in MaskToken().Matches(mask))
        {
            var token = m.Groups[1].Value;
            if (CounterToken().IsMatch(token) && token.Length <= 8)
                counters++;
            else if (token is not ("yyyy" or "yy"))
                throw new BusinessRuleException("Маска номера: допустимы {yyyy}, {yy} и {0001}");
        }
        if (counters != 1)
            throw new BusinessRuleException("В маске номера нужен один порядковый номер, например {0001}");
    }

    // «ДКП-{yyyy}-{0001}», 2026, 7 → «ДКП-2026-0007».
    public static string FormatNumber(string mask, int year, int value) =>
        MaskToken().Replace(mask, m => m.Groups[1].Value switch
        {
            "yyyy" => year.ToString("0000", CultureInfo.InvariantCulture),
            "yy" => (year % 100).ToString("00", CultureInfo.InvariantCulture),
            var zeros => value.ToString(CultureInfo.InvariantCulture).PadLeft(zeros.Length, '0')
        });

    private async Task SaveAsync(CancellationToken ct)
    {
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException e) when (e.IsUniqueViolation())
        {
            throw new ConflictException("Шаблон с таким названием уже есть");
        }
    }

    private static ContractTemplateResponse ToResponse(ContractTemplate t) =>
        new(t.Id, t.Kind, t.Lang, t.Name, t.Body, t.NumberMask, t.Version, t.IsActive, t.UpdatedAt);

    // ---------- реквизиты ----------

    public async Task<RequisitesDto> GetRequisitesAsync(CancellationToken ct = default)
    {
        var org = await CurrentOrganizationAsync(ct, tracking: false);
        return ToDto(org.Requisites);
    }

    public async Task<RequisitesDto> UpdateRequisitesAsync(RequisitesDto request, CancellationToken ct = default)
    {
        var org = await CurrentOrganizationAsync(ct, tracking: true);
        var before = ToDto(org.Requisites);
        var r = org.Requisites;
        r.LegalName = Clean(request.LegalName, 300, "Юридическое название");
        r.Inn = Clean(request.Inn, 32, "ИНН");
        r.BankName = Clean(request.BankName, 200, "Банк");
        r.BankAccount = Clean(request.BankAccount, 64, "Расчётный счёт");
        r.Bik = Clean(request.Bik, 32, "БИК");
        r.Director = Clean(request.Director, 200, "Руководитель");
        r.LegalAddress = Clean(request.LegalAddress, 300, "Юридический адрес");
        r.Rym = Clean(request.Rym, 32, "РЯМ");
        r.DirectorPosition = Clean(request.DirectorPosition, 120, "Должность руководителя");
        var after = ToDto(r);
        audit.Record(nameof(Organization), org.Id, "RequisitesUpdated", before, after, org.Id);
        await db.SaveChangesAsync(ct);
        return after;
    }

    private async Task<Organization> CurrentOrganizationAsync(CancellationToken ct, bool tracking)
    {
        var organizationId = currentUser.OrganizationId
            ?? throw new BusinessRuleException("Выберите организацию: войдите как её владелец");
        var query = tracking ? db.Organizations : db.Organizations.AsNoTracking();
        return await query.FirstOrDefaultAsync(o => o.Id == organizationId, ct)
               ?? throw new NotFoundException("Организация не найдена");
    }

    private static string? Clean(string? value, int max, string field)
    {
        var text = value?.Trim();
        if (string.IsNullOrEmpty(text))
            return null;
        if (text.Length > max)
            throw new BusinessRuleException($"{field} — не длиннее {max} символов");
        return text;
    }

    private static RequisitesDto ToDto(OrganizationRequisites r) =>
        new(r.LegalName, r.Inn, r.BankName, r.BankAccount, r.Bik, r.Director, r.LegalAddress, r.Rym, r.DirectorPosition);

    // ---------- условия документов ----------

    public async Task<DocumentSettingsDto> GetDocumentSettingsAsync(CancellationToken ct = default)
    {
        var org = await CurrentOrganizationAsync(ct, tracking: false);
        return ToDto(org.Documents);
    }

    public async Task<DocumentSettingsDto> UpdateDocumentSettingsAsync(DocumentSettingsDto request, CancellationToken ct = default)
    {
        static decimal? Pct(decimal? v, decimal max, string field) =>
            v is null ? null : v < 0 || v > max ? throw new BusinessRuleException($"{field} — от 0 до {max.ToString(CultureInfo.InvariantCulture)}") : Math.Round(v.Value, 3);
        static int? Days(int? v, int min, int max, string field) =>
            v is null ? null : v < min || v > max ? throw new BusinessRuleException($"{field} — от {min} до {max}") : v;
        var org = await CurrentOrganizationAsync(ct, tracking: true);
        var before = ToDto(org.Documents);
        var d = org.Documents;
        d.TerminationRetentionPct = Pct(request.TerminationRetentionPct, 100, "Удержание при расторжении, %");
        d.PenaltyDailyPct = Pct(request.PenaltyDailyPct, 5, "Неустойка в день, %");
        d.PenaltyCapPct = Pct(request.PenaltyCapPct, 100, "Потолок неустойки, %");
        d.BookingHours = Days(request.BookingHours, 1, 720, "Срок брони, часов");
        d.RefundMonthsAfterResale = Days(request.RefundMonthsAfterResale, 1, 24, "Срок возврата, месяцев");
        d.UnilateralOverdueMonths = Days(request.UnilateralOverdueMonths, 1, 24, "Просрочка для расторжения, месяцев");
        d.AcceptanceDays = Days(request.AcceptanceDays, 1, 365, "Срок приёмки, дней");
        var lang = request.DefaultLang?.Trim().ToLowerInvariant();
        d.DefaultLang = string.IsNullOrEmpty(lang) ? null : Langs.Contains(lang) ? lang : throw new BusinessRuleException("Язык документов — ru или tg");
        var after = ToDto(d);
        audit.Record(nameof(Organization), org.Id, "DocumentSettingsUpdated", before, after, org.Id);
        await db.SaveChangesAsync(ct);
        return after;
    }

    private static DocumentSettingsDto ToDto(OrganizationDocumentSettings d) =>
        new(d.TerminationRetentionPct, d.PenaltyDailyPct, d.PenaltyCapPct, d.BookingHours, d.RefundMonthsAfterResale, d.AcceptanceDays, d.DefaultLang,
            d.UnilateralOverdueMonths);

    // ---------- договор по сделке ----------

    public async Task<ContractPreviewResponse> PreviewAsync(Guid dealId, Guid templateId, string lang, CancellationToken ct = default)
    {
        var (template, source) = await LoadAsync(dealId, templateId, ct);
        var values = await ValuesAsync(source, template, "", ct);
        var existing = await ExistingNumberAsync(dealId, template.Kind, ct);
        string number;
        if (existing is not null)
            number = existing;
        else
        {
            var year = Today.Year;
            var last = await db.ContractNumberCounters.AsNoTracking()
                .Where(c => c.OrganizationId == source.OrganizationId && c.Kind == template.Kind.ToString() && c.Year == year)
                .Select(c => (int?)c.LastValue).FirstOrDefaultAsync(ct) ?? 0;
            number = FormatNumber(template.NumberMask, year, last + 1);
        }
        return new ContractPreviewResponse(template.Id, template.Kind, number, existing is null,
            await AllMissingAsync(template, values, source, lang, ct));
    }

    public async Task<GeneratedContractResponse> GenerateAsync(Guid dealId, Guid templateId, CancellationToken ct = default)
    {
        var (template, source) = await LoadAsync(dealId, templateId, ct);
        Document document;
        string? fileKey = null;
        try
        {
            await using var transaction = await db.Database.BeginTransactionAsync(ct);
            // Сделка под блокировкой: две генерации подряд по одной сделке получают версии 1 и 2, а не обе 1.
            await db.LockDealAsync(dealId, ct);

            var existing = await ExistingNumberAsync(dealId, template.Kind, ct);
            var number = existing ?? FormatNumber(template.NumberMask, Today.Year, await NextNumberAsync(source.OrganizationId, template.Kind, Today.Year, ct));
            var values = await ValuesAsync(source, template, number, ct);
            var missing = await AllMissingAsync(template, values, source, template.Lang, ct);
            if (missing.Count > 0)
            {
                var error = new BusinessRuleException("Не заполнены данные для договора: " + string.Join(", ", missing.Select(m => m.Label)));
                error.Extensions["missing"] = missing;
                throw error;
            }

            var previous = await db.Documents.IgnoreQueryFilters()
                .Where(d => d.DealId == dealId && d.ContractKind == template.Kind).ToListAsync(ct);
            var version = existing is null ? 1 : (previous.Max(d => d.Version) ?? 0) + 1;
            var code = DocumentNumbering.NewVerifyCode();

            var blocks = ContractMarkup.Render(template.Body, values);
            var frame = await frames.ForAsync(source.Organization, template.Lang, number, code, ct);
            var bytes = pdf.RenderContract(new ContractDocumentData(template.Lang, number, blocks, source.Currency, source.Schedule,
                time.GetUtcNow().UtcDateTime, frame));

            document = new Document
            {
                DealId = dealId,
                OrganizationId = source.OrganizationId,
                BuildingId = source.BuildingId,
                Lang = template.Lang,
                DocumentDate = Today,
                VerifyCode = code,
                SeriesKey = $"contract:{dealId:N}:{template.Kind}",
                // Снимок условий на дату договора — «было» для будущих доп. соглашений.
                Snapshot = OfficialDocumentService.Serialize(await OfficialDocumentService.TermsAsync(db, dealId, ct)),
                Type = template.Kind.DocumentType(),
                FileName = SafeName($"{number} v{version}.pdf"),
                ContentType = "application/pdf",
                SizeBytes = bytes.Length,
                UploadedById = currentUser.UserId,
                PageCount = PdfPages.Count(bytes),
                ContractKind = template.Kind,
                ContractNumber = number,
                TemplateId = template.Id,
                TemplateVersion = template.Version,
                Version = version
            };
            document.FileKey = $"documents/{dealId:N}/{document.Id:N}.pdf";
            fileKey = document.FileKey;
            using (var stream = new MemoryStream(bytes))
                await storage.SaveAsync(document.FileKey, stream, ct);

            foreach (var old in previous.Where(d => d.Status == DocumentStatus.Valid))
            {
                old.Status = DocumentStatus.Replaced;
                audit.Record(nameof(Document), old.Id, "Replaced", new { Status = DocumentStatus.Valid },
                    new { old.Status, ReplacedBy = document.Id }, source.OrganizationId);
            }
            db.Documents.Add(document);
            audit.Record(nameof(Document), document.Id, "ContractGenerated", null,
                new { document.DealId, document.Type, document.ContractKind, document.ContractNumber, document.Version,
                      document.TemplateId, document.TemplateVersion, document.FileName, document.SizeBytes },
                source.OrganizationId);
            await db.SaveChangesAsync(ct);
            await transaction.CommitAsync(ct);
            fileKey = null;
        }
        finally
        {
            // Файл записан, а транзакция не прошла — убрать файл, чтобы не висел без документа.
            if (fileKey is not null)
                await storage.DeleteAsync(fileKey, CancellationToken.None);
        }

        await NotifyCustomerAsync(dealId, source.CustomerUserId, document.FileName, ct);
        return new GeneratedContractResponse(DocumentService.ToResponseOf(document), document.ContractNumber!, document.Version!.Value);
    }

    private async Task<string?> ExistingNumberAsync(Guid dealId, ContractKind kind, CancellationToken ct) =>
        await db.Documents.Where(d => d.DealId == dealId && d.ContractKind == kind && d.ContractNumber != null)
            .OrderBy(d => d.CreatedAt).Select(d => d.ContractNumber).FirstOrDefaultAsync(ct);

    // Следующий номер счётчика (организация × вид × год): строка создаётся при первом договоре года, UPDATE … RETURNING
    // берёт блокировку строки до конца транзакции — параллельные генерации получают разные номера.
    private Task<int> NextNumberAsync(Guid organizationId, ContractKind kind, int year, CancellationToken ct) =>
        DocumentNumbering.NextAsync(db, organizationId, kind.ToString(), year, ct);

    // Сделка со всем, что нужно договору (без паспорта — он расшифровывается отдельно, только при надобности).
    private record DealSource(
        Guid DealId,
        Guid OrganizationId,
        Guid BuildingId,
        string CustomerName,
        string CustomerPhone,
        string? CustomerEmail,
        Guid CustomerId,
        Guid? CustomerUserId,
        string? Block,
        ApartmentKind ApartmentKind,
        int Number,
        int Floor,
        int Rooms,
        decimal Area,
        string BuildingRu,
        string BuildingTg,
        string BuildingAddress,
        decimal Price,
        decimal Discount,
        decimal FinalPrice,
        Currency Currency,
        IReadOnlyList<ContractScheduleRow> Schedule,
        int? Months,
        Organization Organization,
        Building Building,
        // Сделка на объединение квартир (PROMPT_PLANHO_GUNOGUN, PR Б): все его квартиры по порядку; у обычной — null.
        IReadOnlyList<MergeUnit>? Merge = null,
        int? Entrance = null,
        string Explication = "");

    private sealed record MergeUnit(ApartmentKind Kind, int Number, int Floor, int Rooms, decimal Area, int? Entrance);

    private async Task<(ContractTemplate Template, DealSource Source)> LoadAsync(Guid dealId, Guid templateId, CancellationToken ct)
    {
        if (!currentUser.IsDealStaff || !await access.CanViewAsync(dealId, ct))
            throw new NotFoundException("Сделка не найдена");

        var deal = await db.Deals.AsNoTracking()
            .Where(d => d.Id == dealId)
            .Select(d => new
            {
                d.Id,
                OrganizationId = d.Apartment.Floor.Building.OrganizationId,
                d.Apartment.Floor.BuildingId,
                d.Customer.FullName, d.Customer.Phone, d.Customer.Email, CustomerId = d.Customer.Id, d.Customer.UserId,
                d.Apartment.Floor.Building.BlockCode, d.Apartment.Kind, d.Apartment.Number, Floor = d.Apartment.Floor.Number,
                d.Apartment.Rooms, d.Apartment.Area, d.Apartment.Entrance, d.ApartmentId,
                d.Apartment.Floor.Building.NameRu, d.Apartment.Floor.Building.NameTg, d.Apartment.Floor.Building.Address,
                d.Price, d.Discount, d.Currency, d.MergeId
            })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Сделка не найдена");

        var template = await db.ContractTemplates.AsNoTracking().FirstOrDefaultAsync(t => t.Id == templateId, ct);
        if (template is null || template.OrganizationId != deal.OrganizationId)
            throw new NotFoundException("Шаблон договора не найден");

        var organization = await db.Organizations.AsNoTracking().IgnoreQueryFilters()
            .FirstAsync(o => o.Id == deal.OrganizationId, ct);
        var plan = await db.PaymentPlans.AsNoTracking().Include(p => p.Items).FirstOrDefaultAsync(p => p.DealId == dealId, ct);
        var rows = plan is null ? [] : plan.Items.OrderBy(i => i.DueDate).ThenBy(i => i.Kind)
            .Select((i, n) => new ContractScheduleRow(n + 1, i.DueDate, i.Kind, i.AmountDue)).ToList();

        // Экспликация — комнаты и площади того же плана, что на сайте и в plan.pdf; у объединения — каждой квартиры.
        var building = await db.Buildings.AsNoTracking().IgnoreQueryFilters().FirstAsync(b => b.Id == deal.BuildingId, ct);
        var merge = deal.MergeId is { } mergeId ? await MergeUnitsAsync(mergeId, ct) : null;
        var explication = await ApartmentPlans.ExplicationAsync(db, building, merge is null ? [deal.ApartmentId] : await db.ApartmentMerges.AsNoTracking().IgnoreQueryFilters()
            .Where(m => m.Id == deal.MergeId).Select(m => m.ApartmentIds).FirstAsync(ct), template.Lang, ct);

        return (template, new DealSource(deal.Id, deal.OrganizationId, deal.BuildingId, deal.FullName, deal.Phone, deal.Email, deal.CustomerId, deal.UserId,
            deal.BlockCode, deal.Kind, deal.Number, deal.Floor, deal.Rooms, deal.Area, deal.NameRu, deal.NameTg, deal.Address,
            deal.Price, deal.Discount, deal.Price - deal.Discount, deal.Currency, rows, plan?.Months, organization,
            building, merge, deal.Entrance, explication));
    }

    private async Task<IReadOnlyList<MergeUnit>> MergeUnitsAsync(Guid mergeId, CancellationToken ct)
    {
        var ids = await db.ApartmentMerges.AsNoTracking().IgnoreQueryFilters().Where(m => m.Id == mergeId).Select(m => m.ApartmentIds).FirstAsync(ct);
        var units = await db.Apartments.AsNoTracking().IgnoreQueryFilters().Where(a => ids.Contains(a.Id))
            .Select(a => new { a.Id, a.Kind, a.Number, Floor = a.Floor.Number, a.Rooms, a.Area, a.Entrance }).ToListAsync(ct);
        return ids.Select(id => units.Single(u => u.Id == id)).Select(u => new MergeUnit(u.Kind, u.Number, u.Floor, u.Rooms, u.Area, u.Entrance)).ToList();
    }

    private static readonly NumberFormatInfo Num = new() { NumberGroupSeparator = " ", NumberDecimalSeparator = "," };

    private static string Money(decimal amount, Currency currency, string lang) =>
        QuestPdfGenerator.Money(amount) + " " + (currency, lang) switch
        {
            (Currency.TJS, "tg") => "сомонӣ",
            (Currency.TJS, _) => "сомони",
            (_, "tg") => "доллари ИМА",
            _ => "долл. США"
        };

    private async Task<Dictionary<string, string>> ValuesAsync(DealSource s, ContractTemplate template, string number, CancellationToken ct)
    {
        var lang = template.Lang;
        var today = Today.ToString("dd.MM.yyyy", CultureInfo.InvariantCulture);
        var r = s.Organization.Requisites;
        var down = s.Schedule.Where(x => x.Kind == ScheduleItemKind.DownPayment).Sum(x => x.Amount);
        var values = new Dictionary<string, string>(StringComparer.Ordinal)
        {
            ["contract.number"] = number,
            ["contract.date"] = today,
            ["today"] = today,
            ["buyer.fullName"] = s.CustomerName,
            ["buyer.phone"] = s.CustomerPhone,
            ["buyer.email"] = s.CustomerEmail ?? "",
            ["buyer.passport"] = "",
            ["apartment.block"] = s.Block ?? "",
            // объединение квартир: в договоре все его квартиры, их общая площадь и комнаты, этажи
            ["apartment.number"] = s.Merge is { } mn ? string.Join(", ", mn.Select(u => UnitNames.Short(s.Block, u.Kind, u.Number))) : UnitNames.Short(s.Block, s.ApartmentKind, s.Number),
            ["apartment.full"] = s.Merge is { } mf ? string.Join(", ", mf.Select(u => UnitNames.Full(s.Block, u.Kind, u.Number, lang, u.Entrance))) : UnitNames.Full(s.Block, s.ApartmentKind, s.Number, lang, s.Entrance),
            ["apartment.entrance"] = s.Merge is { } me ? string.Join(", ", me.Select(u => u.Entrance).OfType<int>().Distinct()) : s.Entrance?.ToString(CultureInfo.InvariantCulture) ?? "",
            ["apartment.explication"] = s.Explication,
            ["apartment.floor"] = s.Merge is { } ml ? string.Join(", ", ml.Select(u => u.Floor).Distinct().Select(f => f.ToString(CultureInfo.InvariantCulture))) : s.Floor.ToString(CultureInfo.InvariantCulture),
            ["apartment.rooms"] = (s.Merge?.Sum(u => u.Rooms) ?? s.Rooms) is var rooms && rooms == 0 ? "студия" : rooms.ToString(CultureInfo.InvariantCulture),
            ["apartment.area"] = (s.Merge?.Sum(u => u.Area) ?? s.Area).ToString("0.##", Num),
            ["apartments.list"] = s.Merge is { } list
                ? string.Join("; ", list.Select(u => UnitNames.Full(s.Block, u.Kind, u.Number, lang, u.Entrance) + " (" + u.Area.ToString("0.##", Num) + " " + (lang == "en" ? "m²" : "м²") + ")"))
                    + (lang == "tg" ? " — якҷоякунии хонаҳо, консепсия, мувофиқаи лоиҳа лозим аст" : lang == "en" ? " — merged apartments, concept, the project needs approval" : " — объединение квартир, концепт, требуется согласование проекта")
                : UnitNames.Full(s.Block, s.ApartmentKind, s.Number, lang, s.Entrance),
            ["building.name"] = lang == "tg" && !string.IsNullOrWhiteSpace(s.BuildingTg) ? s.BuildingTg : s.BuildingRu,
            ["building.address"] = s.BuildingAddress,
            ["deal.price"] = Money(s.FinalPrice, s.Currency, lang),
            ["deal.priceInWords"] = MoneyInWords.Format(s.FinalPrice, s.Currency, lang),
            ["deal.basePrice"] = Money(s.Price, s.Currency, lang),
            ["deal.discount"] = s.Discount > 0 ? Money(s.Discount, s.Currency, lang) : "",
            ["deal.currency"] = s.Currency.ToString(),
            // Таблица рисуется отдельным блоком; здесь — только признак, что график есть.
            ["schedule.table"] = s.Schedule.Count > 0 ? "1" : "",
            ["schedule.downPayment"] = s.Schedule.Count > 0 ? Money(down, s.Currency, lang) : "",
            ["schedule.months"] = s.Months?.ToString(CultureInfo.InvariantCulture) ?? "",
            ["org.name"] = s.Organization.Name,
            ["org.legalName"] = r.LegalName ?? "",
            ["org.inn"] = r.Inn ?? "",
            ["org.bankName"] = r.BankName ?? "",
            ["org.bankAccount"] = r.BankAccount ?? "",
            ["org.bik"] = r.Bik ?? "",
            ["org.director"] = r.Director ?? "",
            ["org.legalAddress"] = r.LegalAddress ?? "",
            ["org.phone"] = s.Organization.Phone ?? "",
            ["org.requisites"] = RequisitesBlock(r, lang),
            ["org.rym"] = r.Rym ?? "",
            ["org.directorPosition"] = r.DirectorPosition ?? "",
            ["buyer.birthDate"] = "",
            ["buyer.address"] = "",
            ["terms.retentionPct"] = Pct(s.Organization.Documents.RetentionPct),
            ["terms.refundMonths"] = s.Organization.Documents.RefundMonths.ToString(CultureInfo.InvariantCulture),
            ["terms.overdueMonths"] = s.Organization.Documents.OverdueMonths.ToString(CultureInfo.InvariantCulture),
            ["building.permit"] = Permit(s.Building, lang),
            ["building.description"] = (lang == "tg" ? s.Building.ObjectDescriptionTg ?? s.Building.ObjectDescriptionRu : s.Building.ObjectDescriptionRu) ?? "",
            ["building.floors"] = s.Building.FloorsCount.ToString(CultureInfo.InvariantCulture),
            ["building.handover"] = HandoverItems.Text(s.Building.Handover, lang),
            ["apartment.areaInWords"] = AreaInWords(s.Merge?.Sum(u => u.Area) ?? s.Area, lang),
            ["terms.penaltyDailyPct"] = Pct(s.Organization.Documents.PenaltyDailyPct),
            ["terms.penaltyCapPct"] = Pct(s.Organization.Documents.PenaltyCapPct),
            ["terms.acceptanceDays"] = s.Organization.Documents.AcceptanceDays?.ToString(CultureInfo.InvariantCulture) ?? "",
            ["terms.bookingHours"] = (s.Organization.Documents.BookingHours ?? 48).ToString(CultureInfo.InvariantCulture),
        };

        // Цена в долларах и в сомони по курсу НБТ на дату договора (оба числа и прописью); курса нет — поля пусты.
        var usd = await rates.GetRateOnAsync(Currency.USD, Today, s.OrganizationId, ct);
        if (usd is { } rate && rate > 0)
        {
            var priceUsd = s.Currency == Currency.USD ? s.FinalPrice : Math.Round(s.FinalPrice / rate, 2, MidpointRounding.AwayFromZero);
            var priceTjs = s.Currency == Currency.TJS ? s.FinalPrice : Math.Round(s.FinalPrice * rate, 2, MidpointRounding.AwayFromZero);
            values["deal.rate"] = rate.ToString("0.0000", Num);
            values["deal.priceUsd"] = Money(priceUsd, Currency.USD, lang);
            values["deal.priceUsdInWords"] = MoneyInWords.Format(priceUsd, Currency.USD, lang);
            values["deal.priceTjs"] = Money(priceTjs, Currency.TJS, lang);
            values["deal.priceTjsInWords"] = MoneyInWords.Format(priceTjs, Currency.TJS, lang);
        }
        else
            foreach (var key in new[] { "deal.rate", "deal.priceUsd", "deal.priceUsdInWords", "deal.priceTjs", "deal.priceTjsInWords" })
                values[key] = "";

        // Данные покупателя для документов (окно «Данные покупателя»): паспорт полностью, дата рождения, адрес.
        var (identity, identityMissing) = await identities.LoadAsync(s.CustomerId, ct);
        if (identityMissing.Count == 0)
        {
            values["buyer.fullName"] = identity.FullName!;
            values["buyer.phone"] = identity.Phone!;
            values["buyer.passport"] = BuyerIdentityService.PassportLine(identity, lang);
            values["buyer.birthDate"] = identity.BirthDate!.Value.ToString("dd.MM.yyyy", CultureInfo.InvariantCulture);
            values["buyer.address"] = identity.RegistrationAddress!;
            return values;
        }

        // Паспорт — только если он нужен этому шаблону.
        if (ContractMarkup.Placeholders(template.Body).Contains("buyer.passport"))
        {
            var encrypted = await db.Customers.AsNoTracking().IgnoreQueryFilters()
                .Where(c => c.Id == s.CustomerId).Select(c => c.PassportDataEncrypted).FirstOrDefaultAsync(ct);
            values["buyer.passport"] = encryption.Decrypt(encrypted)?.Trim() ?? "";
        }
        return values;
    }

    // Блок реквизитов: пустой, пока нет юридического названия, ИНН и расчётного счёта (без них реквизиты в договоре — не реквизиты).
    private static string RequisitesBlock(OrganizationRequisites r, string lang)
    {
        if (string.IsNullOrWhiteSpace(r.LegalName) || string.IsNullOrWhiteSpace(r.Inn) || string.IsNullOrWhiteSpace(r.BankAccount))
            return "";
        var tg = lang == "tg";
        var sb = new StringBuilder(r.LegalName);
        sb.Append('\n').Append(tg ? "РМА: " : "ИНН: ").Append(r.Inn);
        sb.Append('\n').Append(tg ? "Суратҳисоб: " : "Р/с: ").Append(r.BankAccount);
        if (!string.IsNullOrWhiteSpace(r.BankName))
            sb.Append(tg ? " дар " : " в ").Append(r.BankName);
        if (!string.IsNullOrWhiteSpace(r.Bik))
            sb.Append('\n').Append("БИК: ").Append(r.Bik);
        if (!string.IsNullOrWhiteSpace(r.LegalAddress))
            sb.Append('\n').Append(tg ? "Суроға: " : "Адрес: ").Append(r.LegalAddress);
        if (!string.IsNullOrWhiteSpace(r.Director))
            sb.Append('\n').Append(tg ? "Роҳбар: " : "Руководитель: ").Append(r.Director);
        return sb.ToString();
    }

    // «№ 123 от 01.02.2025, выдано Главархитектурой г. Душанбе»; чего-то нет — пусто (договор не создаётся).
    public static string Permit(Building b, string lang) =>
        string.IsNullOrWhiteSpace(b.PermitNumber) || b.PermitDate is null || string.IsNullOrWhiteSpace(b.PermitIssuer) ? ""
        : lang == "tg" ? $"№ {b.PermitNumber} аз {b.PermitDate:dd.MM.yyyy}, дода шудааст: {b.PermitIssuer}"
        : $"№ {b.PermitNumber} от {b.PermitDate:dd.MM.yyyy}, выдано: {b.PermitIssuer}";

    // «66,45 м²» прописью: «шестьдесят шесть целых сорок пять сотых»; tg — «шасту шаш бутуну чилу панҷ садяк».
    public static string AreaInWords(decimal area, string lang)
    {
        var rounded = Math.Round(area, 2, MidpointRounding.AwayFromZero);
        var whole = (long)Math.Truncate(rounded);
        var hundredths = (int)((rounded - whole) * 100);
        var w = MoneyInWords.Number(whole, lang);
        if (hundredths == 0)
            return w;
        return lang == "tg" ? $"{w} бутуну {MoneyInWords.Number(hundredths, "tg")} садяк" : $"{w} целых {MoneyInWords.Number(hundredths, "ru")} сотых";
    }

    private static string Pct(decimal? v) => v?.ToString("0.###", Num) ?? "";

    // Чего не хватает договору: поля шаблона, обязательные реквизиты организации (все, даже если их нет в тексте — они
    // в шапке) и данные покупателя (договор — документ, где покупатель сторона).
    private async Task<List<ContractFieldResponse>> AllMissingAsync(ContractTemplate template, IReadOnlyDictionary<string, string> values,
        DealSource s, string lang, CancellationToken ct)
    {
        var missing = Missing(template.Body, values, lang);
        foreach (var key in s.Organization.Requisites.MissingForDocuments().Select(k => "org." + k))
            if (missing.All(m => m.Key != key) && ContractFields.Find(key) is { } f)
                missing.Add(new ContractFieldResponse(f.Key, Label(f, lang), false));
        // Основание строительства — разрешение (карточка дома): без него договор не создаётся.
        if (Permit(s.Building, lang).Length == 0 && missing.All(m => m.Key != "building.permit"))
            missing.Add(new ContractFieldResponse("building.permit", Label(ContractFields.Find("building.permit")!, lang), false));
        var (_, identityMissing) = await identities.LoadAsync(s.CustomerId, ct);
        if (identityMissing.Count > 0 && missing.All(m => m.Key != "buyer.identity"))
        {
            missing.RemoveAll(m => m.Key is "buyer.passport" or "buyer.birthDate" or "buyer.address");
            missing.Add(new ContractFieldResponse("buyer.identity", Label(ContractFields.Find("buyer.identity")!, lang), false));
        }
        return missing;
    }

    private static List<ContractFieldResponse> Missing(string body, IReadOnlyDictionary<string, string> values, string lang) =>
        ContractMarkup.Placeholders(body)
            .Where(k => k != "contract.number" && !ContractFields.Optional.Contains(k) && string.IsNullOrWhiteSpace(values.GetValueOrDefault(k)))
            .Select(k => ContractFields.Find(k)!)
            .Select(f => new ContractFieldResponse(f.Key, Label(f, lang), false))
            .ToList();

    private static string Label(ContractFields.Field f, string lang) => lang switch { "tg" => f.Tg, "en" => f.En, _ => f.Ru };

    private static string SafeName(string name) =>
        new(name.Where(c => !char.IsControl(c) && !Path.GetInvalidFileNameChars().Contains(c)).ToArray());

    private async Task NotifyCustomerAsync(Guid dealId, Guid? userId, string fileName, CancellationToken ct)
    {
        try
        {
            if (userId is not null)
                await notifications.SendAsync(userId, $"Добавлен документ: {fileName}", ct);
            await buyers.DocumentAddedAsync(dealId, ct);
        }
        catch (Exception e)
        {
            logger.LogError(e, "Не удалось уведомить покупателя о договоре");
        }
    }
}
