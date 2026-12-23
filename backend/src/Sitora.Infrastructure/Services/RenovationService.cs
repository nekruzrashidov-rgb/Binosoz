using System.Globalization;
using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Integrations;

namespace Sitora.Infrastructure.Services;

// Ремонт на выбор (XONAI_MAN PR 4): каталог материалов застройщика, площади комнат (сервер, PlanGenerator), смета, варианты
// покупателя (сохранить, сравнить, ссылка «только чтение», PDF-спецификация, «Отправить застройщику») и согласование менеджером:
// сумма — в цене сделки, отдельной строкой графика «Ремонт», после договора — ДС-. Цены — только из каталога; нет цены —
// «по запросу». Смета предварительная, окончательная — после замера.
public class RenovationService(
    AppDbContext db,
    ICurrentUser currentUser,
    IAuditService audit,
    IFileStorage storage,
    IPdfGenerator pdf,
    IExchangeRateService rates,
    OfficialDocumentService documents,
    StatsCache stats,
    TimeProvider timeProvider)
{
    public const string MaterialNotFound = "Материал не найден";
    public const string VariantNotFound = "Вариант ремонта не найден";
    public const string NoAreas = "Площади комнат этой квартиры посчитать нельзя: у дома нет контура или планировка задана застройщиком";
    public const string NotYourApartment = "Ремонт подбирается для квартиры вашей сделки";
    public const string NotSent = "Вариант не отправлен застройщику или уже рассмотрен";
    public const string OnRequestLeft = "В смете есть позиции «цена по запросу»: укажите цены материалов, прежде чем согласовать";
    public const string InvalidColor = "Цвет — в формате #RRGGBB";
    public const long MaxTextureSize = 1024 * 1024;
    public const int MaxSelections = 200;

    private static string Lang => CultureInfo.CurrentUICulture.TwoLetterISOLanguageName switch { "tg" => "tg", "en" => "en", _ => "ru" };
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    private DateTime Now => timeProvider.GetUtcNow().UtcDateTime;
    private bool PublicOnly => currentUser.OrganizationId is null || currentUser.IsInRole(RoleNames.Customer);

    // ---------- каталог материалов ----------

    public async Task<IReadOnlyList<RenovationMaterialResponse>> MaterialsOfBuildingAsync(Guid buildingId, CancellationToken ct = default)
    {
        var publicOnly = PublicOnly;
        var orgId = await db.Buildings.Where(b => b.Id == buildingId && b.Organization.IsActive && (!publicOnly || b.IsPublished))
            .Select(b => (Guid?)b.OrganizationId).FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Дом не найден");
        var list = await db.RenovationMaterials.AsNoTracking().IgnoreQueryFilters()
            .Where(m => m.OrganizationId == orgId && (!publicOnly || m.IsActive))
            .ToListAsync(ct);
        return list.OrderBy(m => m.Category).ThenBy(m => m.SortOrder).ThenBy(m => m.NameRu).Select(ToResponse).ToList();
    }

    public async Task<RenovationMaterialResponse> SaveMaterialAsync(Guid? id, SaveRenovationMaterialRequest r, CancellationToken ct = default)
    {
        var orgId = currentUser.OrganizationId ?? throw new ForbiddenException("Доступно сотрудникам организации");
        RenovationMaterial m;
        object? before = null;
        if (id is { } existing)
        {
            m = await db.RenovationMaterials.FirstOrDefaultAsync(x => x.Id == existing, ct) ?? throw new NotFoundException(MaterialNotFound);
            before = Snapshot(m);
        }
        else
        {
            m = new RenovationMaterial { OrganizationId = orgId };
            db.RenovationMaterials.Add(m);
        }
        var name = r.NameRu?.Trim();
        if (string.IsNullOrEmpty(name) || name.Length > RenovationMaterial.NameMaxLength)
            throw new BusinessRuleException($"Название материала — от 1 до {RenovationMaterial.NameMaxLength} символов");
        var color = (r.Color ?? "").Trim().ToLowerInvariant();
        if (!BrandRules.IsColor(color))
            throw new BusinessRuleException(InvalidColor);
        if (r.Price is < 0)
            throw new BusinessRuleException("Цена материала не может быть отрицательной");
        if (r.TileSizeM is <= 0 or > 10)
            throw new BusinessRuleException("Размер рисунка — от 0,01 до 10 м");
        (m.Category, m.NameRu, m.NameTg, m.NameEn, m.Color, m.Unit) = (r.Category, name, Opt(r.NameTg), Opt(r.NameEn), color, r.Unit);
        (m.Price, m.Currency, m.InStock, m.Style, m.TileSizeM, m.SortOrder, m.IsActive) =
            (r.Price is { } p ? Math.Round(p, 2, MidpointRounding.AwayFromZero) : null, r.Currency, r.InStock, r.Style, r.TileSizeM, r.SortOrder, r.IsActive);
        audit.Record(nameof(RenovationMaterial), m.Id, id is null ? "Created" : "Updated", before, Snapshot(m), orgId);
        await db.SaveChangesAsync(ct);
        return ToResponse(m);
    }

    public async Task<RenovationMaterialResponse> UploadTextureAsync(Guid id, string fileName, long length, Stream content, CancellationToken ct = default)
    {
        var m = await db.RenovationMaterials.FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException(MaterialNotFound);
        var (buffer, contentType, extension) = await FileTypes.ReadCheckedAsync(FileTypes.Images, fileName, length, content, MaxTextureSize, "PNG, JPG, WebP", ct);
        await using var _ = buffer;
        var old = m.TextureFileKey;
        var version = timeProvider.GetUtcNow().ToUnixTimeSeconds();
        var key = $"renovation/{m.OrganizationId:N}/{m.Id:N}-{version}{extension}";
        await storage.SaveAsync(key, buffer, ct);
        (m.TextureFileKey, m.TextureContentType, m.TextureVersion) = (key, contentType, version);
        audit.Record(nameof(RenovationMaterial), m.Id, "TextureUploaded", null, new { m.TextureVersion });
        await db.SaveChangesAsync(ct);
        if (old is not null)
            await storage.DeleteAsync(old, CancellationToken.None);
        return ToResponse(m);
    }

    public async Task<FinishImageFile> OpenTextureAsync(Guid id, CancellationToken ct = default)
    {
        var t = await db.RenovationMaterials.AsNoTracking().IgnoreQueryFilters()
            .Where(m => m.Id == id && m.TextureFileKey != null && m.IsActive)
            .Select(m => new { m.TextureFileKey, m.TextureContentType }).FirstOrDefaultAsync(ct) ?? throw new NotFoundException(MaterialNotFound);
        return new FinishImageFile(await storage.OpenReadAsync(t.TextureFileKey!, ct), t.TextureContentType ?? "image/jpeg");
    }

    // ---------- площади и смета ----------

    public async Task<RoomAreasResponse> RoomsAsync(Guid apartmentId, CancellationToken ct = default)
    {
        var result = await AreasAsync(apartmentId, ct) ?? throw new BusinessRuleException(NoAreas);
        return new RoomAreasResponse(result.Rooms.Select(r => new RoomAreaResponse(r.Key, (decimal)r.Floor, (decimal)r.Walls, (decimal)r.Ceiling, r.Windows, r.Doors)).ToList(),
            (decimal)result.CeilingHeight, result.HeightEstimated);
    }

    private async Task<RenovationAreas.Result?> AreasAsync(Guid apartmentId, CancellationToken ct)
    {
        var publicOnly = PublicOnly;
        var a = await db.Apartments.AsNoTracking().IgnoreQueryFilters()
            .Where(x => x.Id == apartmentId && (!publicOnly || (x.Floor.Building.IsPublished && x.Floor.Building.Organization.IsActive)))
            .Select(x => new { x.Id, x.FloorId, x.LayoutCode, x.Kind, FloorNumber = x.Floor.Number, x.Floor.BuildingId })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Квартира не найдена");
        if (a.LayoutCode is not null || a.Kind is not (ApartmentKind.Residential or ApartmentKind.Penthouse))
            return null;
        var shape = await db.Buildings.AsNoTracking().IgnoreQueryFilters().Where(b => b.Id == a.BuildingId)
            .Select(b => new Building { Id = b.Id, FloorsCount = b.FloorsCount, Footprint = b.Footprint, Setbacks = b.Setbacks,
                SitePosition = b.SitePosition, FacadeAzimuthDeg = b.FacadeAzimuthDeg, CeilingHeightM = b.CeilingHeightM })
            .FirstAsync(ct);
        var units = await db.Apartments.AsNoTracking().IgnoreQueryFilters()
            .Where(x => x.FloorId == a.FloorId && (x.Kind == ApartmentKind.Residential || x.Kind == ApartmentKind.Penthouse))
            .Select(x => new BuildingTourMath.UnitInput(x.Id, x.PlanSlot, x.Rooms, x.Area)).ToListAsync(ct);
        return RenovationAreas.ForApartment(shape, a.FloorNumber, units, units.FindIndex(u => u.Id == a.Id));
    }

    public async Task<RenovationEstimateResponse> EstimateAsync(Guid apartmentId, IReadOnlyList<RenovationSelection> selections, CancellationToken ct = default)
    {
        if ((selections ?? []).Count > MaxSelections)
            throw new BusinessRuleException($"Не больше {MaxSelections} позиций в смете");
        var areas = await AreasAsync(apartmentId, ct) ?? throw new BusinessRuleException(NoAreas);
        var orgId = await db.Apartments.IgnoreQueryFilters().Where(x => x.Id == apartmentId).Select(x => x.Floor.Building.OrganizationId).FirstAsync(ct);
        var ids = (selections ?? []).Select(s => s.MaterialId).Distinct().ToList();
        var materials = await db.RenovationMaterials.AsNoTracking().IgnoreQueryFilters()
            .Where(m => ids.Contains(m.Id) && m.OrganizationId == orgId && m.IsActive).ToDictionaryAsync(m => m.Id, ct);
        var lang = Lang;
        var lines = new List<RenovationEstimateLine>();
        foreach (var s in selections ?? [])
        {
            if (!materials.TryGetValue(s.MaterialId, out var m) || m.Category != s.Category)
                throw new BusinessRuleException(MaterialNotFound);
            var room = areas.Rooms.FirstOrDefault(r => r.Key == s.Room) ?? throw new BusinessRuleException("Такой комнаты в этой квартире нет");
            var surface = RenovationMaterial.SurfaceOf(m.Category);
            // Поверхность — площадь сервера; штучное и фартук — количество покупателя (не меньше 0, не больше 1000).
            var qty = surface switch
            {
                "walls" => (decimal)room.Walls,
                "floor" => (decimal)room.Floor,
                "ceiling" => (decimal)room.Ceiling,
                _ => Math.Clamp(Math.Round(s.Quantity ?? 1, 2), 0, 1000)
            };
            var sum = m.Price is { } price ? Math.Round(qty * price, 2, MidpointRounding.AwayFromZero) : (decimal?)null;
            lines.Add(new RenovationEstimateLine(room.Key, m.Category, m.Id, m.Name(lang), m.Unit, qty, m.Price, sum, m.Currency));
        }
        var totals = lines.Where(l => l.Sum is not null).GroupBy(l => l.Currency).Select(g => new RenovationTotal(g.Key, g.Sum(l => l.Sum!.Value))).ToList();
        return new RenovationEstimateResponse(lines, totals, lines.Any(l => l.Sum is null), (decimal)areas.CeilingHeight, areas.HeightEstimated);
    }

    // ---------- варианты покупателя ----------

    private async Task<(Guid CustomerId, Guid OrganizationId, Guid? DealId)> MyApartmentAsync(Guid apartmentId, CancellationToken ct)
    {
        var userId = currentUser.UserId ?? throw new UnauthorizedException("Требуется вход");
        var deal = await db.Deals.IgnoreQueryFilters().AsNoTracking()
            .Where(d => d.ApartmentId == apartmentId && d.Customer.UserId == userId && d.Stage != DealStage.Cancelled)
            .Select(d => new { d.Id, d.CustomerId, d.Customer.OrganizationId }).FirstOrDefaultAsync(ct);
        if (deal is null)
            throw new NotFoundException(NotYourApartment);
        return (deal.CustomerId, deal.OrganizationId, deal.Id);
    }

    private IQueryable<RenovationVariant> Mine()
    {
        var userId = currentUser.UserId ?? throw new UnauthorizedException("Требуется вход");
        return db.RenovationVariants.IgnoreQueryFilters().Where(v => v.Customer.UserId == userId);
    }

    public async Task<IReadOnlyList<RenovationVariantResponse>> MyVariantsAsync(CancellationToken ct = default)
    {
        var ids = await Mine().OrderByDescending(v => v.CreatedAt).Select(v => v.Id).Take(50).ToListAsync(ct);
        var list = new List<RenovationVariantResponse>();
        foreach (var id in ids)
            list.Add(await VariantAsync(id, ct));
        return list;
    }

    public async Task<RenovationVariantResponse> SaveVariantAsync(Guid? id, SaveRenovationVariantRequest request, CancellationToken ct = default)
    {
        var (customerId, orgId, dealId) = await MyApartmentAsync(request.ApartmentId, ct);
        var estimate = await EstimateAsync(request.ApartmentId, request.Selections, ct);
        RenovationVariant v;
        if (id is { } existing)
        {
            v = await Mine().FirstOrDefaultAsync(x => x.Id == existing, ct) ?? throw new NotFoundException(VariantNotFound);
            if (v.Status != RenovationVariantStatus.Draft && v.Status != RenovationVariantStatus.Rejected)
                throw new BusinessRuleException("Отправленный или согласованный вариант не меняется — сохраните новый");
        }
        else
        {
            v = new RenovationVariant { OrganizationId = orgId, CustomerId = customerId, ShareToken = NewToken() };
            db.RenovationVariants.Add(v);
        }
        var name = (request.Name ?? "").Trim();
        v.Name = name.Length == 0 ? "Вариант" : name.Length > RenovationVariant.NameMaxLength ? name[..RenovationVariant.NameMaxLength] : name;
        (v.ApartmentId, v.DealId) = (request.ApartmentId, dealId);
        v.SelectionsJson = JsonSerializer.Serialize(request.Selections ?? [], Json);
        var main = estimate.Totals.FirstOrDefault();
        (v.Total, v.Currency, v.HasOnRequest) = (main?.Sum ?? 0, main?.Currency ?? Currency.TJS, estimate.HasOnRequest);
        v.Status = RenovationVariantStatus.Draft;
        v.FrozenEstimateJson = null;
        audit.Record(nameof(RenovationVariant), v.Id, id is null ? "Created" : "Updated", null, new { v.Name, v.Total, v.Currency }, orgId);
        await db.SaveChangesAsync(ct);
        return await VariantAsync(v.Id, ct);
    }

    public async Task DeleteVariantAsync(Guid id, CancellationToken ct = default)
    {
        var v = await Mine().FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException(VariantNotFound);
        if (v.Status is RenovationVariantStatus.Sent or RenovationVariantStatus.Approved)
            throw new BusinessRuleException("Отправленный или согласованный вариант удалить нельзя");
        db.RenovationVariants.Remove(v);
        audit.Record(nameof(RenovationVariant), v.Id, "Deleted", new { v.Name }, null, v.OrganizationId);
        await db.SaveChangesAsync(ct);
    }

    // «Отправить застройщику»: заявка менеджеру (CRM «Ремонт»), одна отправленная на сделку.
    public async Task<RenovationVariantResponse> SendAsync(Guid id, CancellationToken ct = default)
    {
        var v = await Mine().FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException(VariantNotFound);
        if (v.Status is not (RenovationVariantStatus.Draft or RenovationVariantStatus.Rejected))
            throw new BusinessRuleException("Вариант уже отправлен");
        if (v.DealId is { } dealId && await db.RenovationVariants.IgnoreQueryFilters().AnyAsync(x => x.DealId == dealId && x.Status == RenovationVariantStatus.Sent && x.Id != v.Id, ct))
            throw new ConflictException("Другой вариант уже ждёт решения застройщика");
        // «Утвердить ремонт»: смета замораживается — материалы, площади и цены на этот момент.
        var frozen = await EstimateAsync(v.ApartmentId, JsonSerializer.Deserialize<List<RenovationSelection>>(v.SelectionsJson, Json) ?? [], ct);
        var main = frozen.Totals.FirstOrDefault();
        (v.Total, v.Currency, v.HasOnRequest) = (main?.Sum ?? 0, main?.Currency ?? Currency.TJS, frozen.HasOnRequest);
        v.FrozenEstimateJson = JsonSerializer.Serialize(frozen, Json);
        (v.Status, v.SentAt, v.DecisionComment) = (RenovationVariantStatus.Sent, Now, null);
        audit.Record(nameof(RenovationVariant), v.Id, "ApprovedByBuyer", null, new { v.Total, v.Currency, frozen.Totals }, v.OrganizationId);
        await db.SaveChangesAsync(ct);
        return await VariantAsync(v.Id, ct);
    }

    public async Task<RenovationVariantResponse> MyVariantAsync(Guid id, CancellationToken ct = default)
    {
        if (!await Mine().AnyAsync(v => v.Id == id, ct))
            throw new NotFoundException(VariantNotFound);
        return await VariantAsync(id, ct);
    }

    // Ссылка «только чтение»: квартира (номер и код), выбор и смета — без имени, телефона и сделки.
    public async Task<RenovationVariantResponse> SharedAsync(string token, CancellationToken ct = default)
    {
        var clean = (token ?? "").Trim();
        if (clean.Length is < 16 or > 64)
            throw new NotFoundException(VariantNotFound);
        var id = await db.RenovationVariants.IgnoreQueryFilters().Where(v => v.ShareToken == clean).Select(v => (Guid?)v.Id).FirstOrDefaultAsync(ct)
                 ?? throw new NotFoundException(VariantNotFound);
        return await VariantAsync(id, ct);
    }

    public async Task<byte[]> PdfAsync(Guid id, CancellationToken ct = default)
    {
        var r = await MyVariantAsync(id, ct);
        var org = await db.RenovationVariants.IgnoreQueryFilters().Where(v => v.Id == id)
            .Select(v => v.Apartment.Floor.Building.Organization.Name).FirstAsync(ct);
        var tg = Lang == "tg";
        string T(string ru, string t) => tg ? t : ru;
        var rows = r.Estimate.Lines.Select(l => (IReadOnlyList<string>)[l.Room, l.Material,
            l.Quantity.ToString("0.##", CultureInfo.InvariantCulture) + (l.Unit == RenovationUnit.M2 ? " м²" : T(" шт.", " дона")),
            l.Price is { } p ? QuestPdfGenerator.Money(p) : T("по запросу", "бо дархост"), l.Sum is { } s ? QuestPdfGenerator.Money(s) + " " + l.Currency : "—"]).ToList();
        var blocks = new List<OfficialBlock>
        {
            OfficialBlock.List(new DocField(T("Квартира", "Манзил"), r.Unit + (r.ApartmentCode is null ? "" : $" ({r.ApartmentCode})")), new DocField(T("Вариант", "Вариант"), r.Name)),
            OfficialBlock.Table(tg ? ["Ҳуҷра", "Масолеҳ", "Миқдор", "Нарх", "Маблағ"] : ["Комната", "Материал", "Количество", "Цена", "Сумма"], rows, 3, 4),
        };
        foreach (var t in r.Estimate.Totals)
            blocks.Add(OfficialBlock.Total(T("Итого: ", "Ҳамагӣ: ") + QuestPdfGenerator.Money(t.Sum) + " " + t.Currency));
        blocks.Add(OfficialBlock.Paragraph(T(
            "Смета предварительная, окончательная — после замера. Площади посчитаны по плану квартиры" + (r.Estimate.HeightEstimated ? ", высота потолка — оценка" : "") + ". Цвета на экране могут отличаться от реальных образцов.",
            "Смета пешакӣ аст, ниҳоӣ — пас аз ченкунӣ. Масоҳатҳо аз рӯи нақшаи манзил ҳисоб шудаанд" + (r.Estimate.HeightEstimated ? ", баландии шифт — тахминӣ" : "") + ". Рангҳо дар экран метавонанд аз намунаҳои воқеӣ фарқ кунанд.")));
        return pdf.RenderOfficial(new OfficialDocumentData(new DocumentFrame(org, null, null, null, null, tg ? "tg" : "ru"),
            T("СПЕЦИФИКАЦИЯ РЕМОНТА", "ТАВСИФИ ТАЪМИР"), "", DushanbeTime.Today(Now).ToString("dd.MM.yyyy", CultureInfo.InvariantCulture), blocks, [], Now));
    }

    // ---------- CRM: заявки на ремонт ----------

    public async Task<IReadOnlyList<RenovationRequestResponse>> RequestsAsync(bool pendingOnly, CancellationToken ct = default)
    {
        // Видимость — через сделку (фильтры организации и домов на Deals).
        var visible = db.Deals.Select(d => d.Id);
        var rows = await db.RenovationVariants.IgnoreQueryFilters().AsNoTracking()
            .Where(v => v.DealId != null && visible.Contains(v.DealId.Value) && v.Status != RenovationVariantStatus.Draft
                        && (!pendingOnly || v.Status == RenovationVariantStatus.Sent))
            .OrderByDescending(v => v.SentAt).Take(100)
            .Select(v => new { v.Id, v.DealId, v.Customer.FullName, v.Apartment.Floor.Building.BlockCode, v.Apartment.Kind, v.Apartment.Number, v.Name, v.Status, v.SentAt, v.DecisionComment })
            .ToListAsync(ct);
        var list = new List<RenovationRequestResponse>();
        foreach (var r in rows)
        {
            var est = (await VariantAsync(r.Id, ct)).Estimate;
            list.Add(new RenovationRequestResponse(r.Id, r.DealId, r.FullName, UnitNames.Short(r.BlockCode, r.Kind, r.Number), r.Name, est.Totals, est.HasOnRequest, r.Status, r.SentAt, r.DecisionComment));
        }
        return list;
    }

    private async Task<RenovationVariant> SentVisibleAsync(Guid id, CancellationToken ct)
    {
        var visible = db.Deals.Select(d => d.Id);
        var v = await db.RenovationVariants.IgnoreQueryFilters().FirstOrDefaultAsync(x => x.Id == id && x.DealId != null && visible.Contains(x.DealId.Value), ct)
                ?? throw new NotFoundException(VariantNotFound);
        if (v.Status != RenovationVariantStatus.Sent)
            throw new BusinessRuleException(NotSent);
        return v;
    }

    // Согласовать: сумма сметы (по ценам каталога сейчас, в валюте сделки по курсу дня) — в цене сделки и отдельной строкой
    // графика «Ремонт» в ближайший день платежа; прежний согласованный ремонт заменяется. После договора — ДС-.
    public async Task<RenovationRequestResponse> ApproveAsync(Guid id, DecideRenovationRequest request, CancellationToken ct = default)
    {
        var v = await SentVisibleAsync(id, ct);
        // Суммы — из сметы, замороженной при утверждении покупателем (не из текущего каталога).
        var estimate = Frozen(v.FrozenEstimateJson)
                       ?? await EstimateAsync(v.ApartmentId, JsonSerializer.Deserialize<List<RenovationSelection>>(v.SelectionsJson, Json) ?? [], ct);
        if (estimate.HasOnRequest)
            throw new BusinessRuleException(OnRequestLeft);
        var dealId = v.DealId!.Value;
        await using (var transaction = await db.Database.BeginTransactionAsync(ct))
        {
            await db.LockApartmentAsync(v.ApartmentId, ct);
            var deal = await db.LockDealAsync(dealId, ct);
            if (deal.IsClosed)
                throw new BusinessRuleException("Сделка закрыта, ремонт добавить нельзя");
            var orgId = await db.OrganizationOfDealAsync(dealId, ct);
            decimal amount = 0;
            foreach (var t in estimate.Totals)
                amount += await ConvertAsync(t.Sum, t.Currency, deal.Currency, orgId, ct);
            var before = new { deal.RenovationVariantId, deal.RenovationPrice, deal.Price };
            var delta = amount - deal.RenovationPrice;
            deal.SetRenovation(v.Id, amount);

            var plan = await db.PaymentPlans.Include(p => p.Items).FirstOrDefaultAsync(p => p.DealId == dealId, ct);
            if (plan is not null)
            {
                var paid = await db.Payments.Where(p => p.DealId == dealId).SumAsync(p => p.AmountInDealCurrency, ct);
                var item = plan.Items.FirstOrDefault(i => i.Kind == ScheduleItemKind.Renovation && i.AmountPaid < i.AmountDue);
                if (item is not null)
                    item.AmountDue = Math.Max(item.AmountPaid, item.AmountDue + delta);
                else if (delta > 0)
                {
                    var today = DushanbeTime.Today(Now);
                    var due = new DateOnly(today.Year, today.Month, Math.Min(plan.PaymentDay, PaymentScheduleCalculator.MaxPaymentDay));
                    if (due <= today)
                        due = due.AddMonths(1);
                    plan.Items.Add(new PaymentScheduleItem { Kind = ScheduleItemKind.Renovation, DueDate = due, AmountDue = delta });
                }
                plan.ApplyPayments(paid);
                db.TrackNewScheduleItems(plan);
                audit.Record(nameof(PaymentPlan), plan.Id, "RenovationAdded", null, new { Amount = amount, plan.Total });
            }
            foreach (var old in await db.RenovationVariants.IgnoreQueryFilters().Where(x => x.DealId == dealId && x.Status == RenovationVariantStatus.Approved && x.Id != v.Id).ToListAsync(ct))
                (old.Status, old.DecisionComment) = (RenovationVariantStatus.Rejected, "Заменён новым согласованным вариантом");
            // Заказ на ремонт застройщику: прежний незаконченный — отменён (изменение — только новым вариантом и новым ДС-).
            foreach (var oldOrder in await db.RenovationOrders.IgnoreQueryFilters()
                         .Where(o => o.DealId == dealId && o.Stage != RenovationStage.Done && o.Stage != RenovationStage.Cancelled).ToListAsync(ct))
            {
                (oldOrder.Stage, oldOrder.StageChangedAt) = (RenovationStage.Cancelled, Now);
                audit.Record(nameof(RenovationOrder), oldOrder.Id, "Cancelled", null, new { ReplacedBy = v.Id });
            }
            var buildingId = await db.Apartments.IgnoreQueryFilters().Where(a => a.Id == v.ApartmentId).Select(a => a.Floor.BuildingId).FirstAsync(ct);
            var order = new RenovationOrder
            {
                OrganizationId = orgId, BuildingId = buildingId, DealId = dealId, ApartmentId = v.ApartmentId, VariantId = v.Id, CustomerId = v.CustomerId,
                Stage = RenovationStage.Measure, StageChangedAt = Now, EstimateJson = JsonSerializer.Serialize(estimate, Json), Total = amount, Currency = deal.Currency
            };
            db.RenovationOrders.Add(order);
            audit.Record(nameof(RenovationOrder), order.Id, "Created", null, new { order.Total, order.Currency, VariantId = v.Id });
            (v.Status, v.DecidedAt, v.DecidedById, v.DecisionComment) = (RenovationVariantStatus.Approved, Now, currentUser.UserId, Opt(request.Comment));
            v.Total = amount;
            v.Currency = deal.Currency;
            audit.Record(nameof(Deal), deal.Id, "RenovationApproved", before, new { deal.RenovationVariantId, deal.RenovationPrice, deal.Price, VariantId = v.Id });
            await db.SaveChangesAsync(ct);
            await transaction.CommitAsync(ct);
        }
        await stats.InvalidateAsync(ct);
        await documents.AutoAnnexAsync(dealId, ct);
        return (await RequestsAsync(false, ct)).First(r => r.Id == id);
    }

    public async Task<RenovationRequestResponse> RejectAsync(Guid id, DecideRenovationRequest request, CancellationToken ct = default)
    {
        var v = await SentVisibleAsync(id, ct);
        var comment = Opt(request.Comment) ?? throw new BusinessRuleException("Укажите причину отказа");
        (v.Status, v.DecidedAt, v.DecidedById, v.DecisionComment) = (RenovationVariantStatus.Rejected, Now, currentUser.UserId, comment);
        audit.Record(nameof(RenovationVariant), v.Id, "Rejected", null, new { comment });
        await db.SaveChangesAsync(ct);
        return (await RequestsAsync(false, ct)).First(r => r.Id == id);
    }

    // ---------- помощники ----------

    private async Task<RenovationVariantResponse> VariantAsync(Guid id, CancellationToken ct)
    {
        var v = await db.RenovationVariants.IgnoreQueryFilters().AsNoTracking().Where(x => x.Id == id)
            .Select(x => new { x.Id, x.ApartmentId, x.Name, x.SelectionsJson, x.Status, x.ShareToken, x.CreatedAt, x.SentAt, x.DecisionComment,
                x.FrozenEstimateJson, x.Apartment.Floor.Building.BlockCode, x.Apartment.Kind, x.Apartment.Number, x.Apartment.Code })
            .FirstAsync(ct);
        var selections = JsonSerializer.Deserialize<List<RenovationSelection>>(v.SelectionsJson, Json) ?? [];
        RenovationEstimateResponse estimate;
        if (Frozen(v.FrozenEstimateJson) is { } frozen)
            estimate = frozen;
        else
        {
            try { estimate = await EstimateAsync(v.ApartmentId, selections, ct); }
            catch (BusinessRuleException) { estimate = new RenovationEstimateResponse([], [], false, (decimal)RenovationAreas.DefaultCeiling, true); }
        }
        return new RenovationVariantResponse(v.Id, v.ApartmentId, UnitNames.Short(v.BlockCode, v.Kind, v.Number), v.Code, v.Name, selections, estimate,
            v.Status, v.ShareToken, v.CreatedAt, v.SentAt, v.DecisionComment);
    }

    private async Task<decimal> ConvertAsync(decimal amount, Currency from, Currency to, Guid organizationId, CancellationToken ct)
    {
        if (from == to)
            return amount;
        var rate = await rates.GetRateOnAsync(Currency.USD, DushanbeTime.Today(Now), organizationId, ct)
                   ?? throw new BusinessRuleException("Нет курса USD. Бухгалтер должен ввести курс, прежде чем оформлять сделку в долларах");
        return from == Currency.USD ? Math.Round(amount * rate, 2, MidpointRounding.AwayFromZero) : Math.Round(amount / rate, 2, MidpointRounding.AwayFromZero);
    }

    internal static RenovationEstimateResponse? Frozen(string? json) =>
        string.IsNullOrEmpty(json) ? null : JsonSerializer.Deserialize<RenovationEstimateResponse>(json, Json);

    private static string NewToken() => Convert.ToHexString(RandomNumberGenerator.GetBytes(16)).ToLowerInvariant();
    private static string? Opt(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim().Length > 500 ? s.Trim()[..500] : s.Trim();

    private static RenovationMaterialResponse ToResponse(RenovationMaterial m) => new(m.Id, m.Category, m.Name(Lang), m.NameRu, m.NameTg, m.NameEn, m.Color, m.Unit,
        m.Price, m.Currency, m.InStock, m.Style, m.TileSizeM, m.TextureVersion is { } v ? $"/api/v1/renovation-materials/{m.Id}/texture?v={v}" : null, m.SortOrder, m.IsActive);

    private static object Snapshot(RenovationMaterial m) => new { m.Category, m.NameRu, m.Color, m.Unit, m.Price, m.Currency, m.InStock, m.Style, m.IsActive };
}
