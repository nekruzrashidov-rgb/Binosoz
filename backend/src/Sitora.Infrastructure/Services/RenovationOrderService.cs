using System.Globalization;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// Заказ на ремонт застройщику (KLASS_REMONT_RAQAM PR В): создаётся при согласовании варианта (RenovationService.ApproveAsync).
// CRM «Ремонт» (Owner, ObjectAdmin, Content; видимость — по домам сотрудника): этапы замер → закупка → черновые → чистовые →
// приёмка, срок, рабочие дома («Рабочие»), фото с датой на каждом этапе, лист закупки → CRM «Материалы». Покупатель в кабинете
// видит свой заказ (чужой — 404), фото этапов и на этапе «Приёмка» подписывает акт РҚ- (один раз). Смена этапа — Telegram и кабинет.
public class RenovationOrderService(
    AppDbContext db,
    ICurrentUser currentUser,
    IAuditService audit,
    IFileStorage storage,
    OfficialDocumentService documents,
    BuyerNotifier notifier,
    TimeProvider timeProvider)
{
    public const string OrderNotFound = "Заказ на ремонт не найден";
    public const string OrderClosed = "Заказ на ремонт закрыт: принят покупателем или заменён новым вариантом";
    public const string NotAtAcceptance = "Подписать приёмку можно, когда застройщик перевёл ремонт на этап «Приёмка»";
    public const long MaxPhotoSize = 8 * 1024 * 1024;
    public const int MaxPhotosPerOrder = 200;

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    private DateTime Now => timeProvider.GetUtcNow().UtcDateTime;

    // ---------- CRM ----------

    public async Task<IReadOnlyList<RenovationOrderResponse>> ListAsync(bool activeOnly, CancellationToken ct = default)
    {
        var ids = await db.RenovationOrders.AsNoTracking()
            .Where(o => !activeOnly || (o.Stage != RenovationStage.Done && o.Stage != RenovationStage.Cancelled))
            .OrderByDescending(o => o.CreatedAt).Select(o => o.Id).Take(200).ToListAsync(ct);
        return await ResponsesAsync(ids, staff: true, ct);
    }

    public async Task<RenovationOrderResponse> GetAsync(Guid id, CancellationToken ct = default)
    {
        if (!await db.RenovationOrders.AnyAsync(o => o.Id == id, ct))
            throw new NotFoundException(OrderNotFound);
        return (await ResponsesAsync([id], staff: true, ct))[0];
    }

    public async Task<RenovationOrderResponse> UpdateAsync(Guid id, UpdateRenovationOrderRequest r, CancellationToken ct = default)
    {
        var o = await OpenOrderAsync(id, ct);
        var workerIds = (r.WorkerIds ?? []).Distinct().Take(50).ToList();
        if (workerIds.Count > 0)
        {
            var valid = await db.Workers.Where(w => workerIds.Contains(w.Id) && w.BuildingId == o.BuildingId && w.IsActive).Select(w => w.Id).ToListAsync(ct);
            if (valid.Count != workerIds.Count)
                throw new BusinessRuleException("Рабочие — только активные рабочие этого дома");
        }
        var today = DushanbeTime.Today(Now);
        if (r.DueDate is { } due && (due < today.AddYears(-1) || due > today.AddYears(5)))
            throw new BusinessRuleException("Проверьте срок ремонта");
        var before = new { o.DueDate, o.WorkerIds };
        (o.DueDate, o.WorkerIds) = (r.DueDate, workerIds);
        audit.Record(nameof(RenovationOrder), o.Id, "Updated", before, new { o.DueDate, o.WorkerIds }, o.OrganizationId);
        await db.SaveChangesAsync(ct);
        return await GetAsync(id, ct);
    }

    // Этапы до «Приёмки» — сотрудник (вперёд и назад, например вернуть на доработку); «Принят» — только подпись покупателя.
    public async Task<RenovationOrderResponse> ChangeStageAsync(Guid id, ChangeRenovationStageRequest r, CancellationToken ct = default)
    {
        if (r.Stage is RenovationStage.Done or RenovationStage.Cancelled || !Enum.IsDefined(r.Stage))
            throw new BusinessRuleException("Ремонт принимает покупатель в кабинете; отменяет заказ новый согласованный вариант");
        var o = await OpenOrderAsync(id, ct);
        if (o.Stage == r.Stage)
            return await GetAsync(id, ct);
        var before = o.Stage;
        (o.Stage, o.StageChangedAt) = (r.Stage, Now);
        audit.Record(nameof(RenovationOrder), o.Id, "StageChanged", new { Stage = before }, new { o.Stage }, o.OrganizationId);
        await db.SaveChangesAsync(ct);
        await notifier.RenovationStageAsync(o.Id, ct);
        return await GetAsync(id, ct);
    }

    public async Task<RenovationOrderPhotoResponse> AddPhotoAsync(Guid id, RenovationStage stage, DateOnly? takenOn, string? caption, string fileName, long length,
        Stream content, CancellationToken ct = default)
    {
        var o = await OpenOrderAsync(id, ct);
        if (stage is RenovationStage.Done or RenovationStage.Cancelled || !Enum.IsDefined(stage))
            throw new BusinessRuleException("Фото — к одному из этапов ремонта");
        if (await db.RenovationOrderPhotos.CountAsync(p => p.OrderId == id, ct) >= MaxPhotosPerOrder)
            throw new BusinessRuleException($"Не больше {MaxPhotosPerOrder} фото на заказ");
        var today = DushanbeTime.Today(Now);
        var date = takenOn ?? today;
        if (date > today || date < today.AddYears(-3))
            throw new BusinessRuleException("Дата фото — не позже сегодняшней");
        var (buffer, contentType, extension) = await FileTypes.ReadCheckedAsync(FileTypes.Images, fileName, length, content, MaxPhotoSize, "PNG, JPG, WebP", ct);
        await using var _ = buffer;
        var photo = new RenovationOrderPhoto
        {
            OrderId = o.Id, Stage = stage, TakenOn = date, ContentType = contentType,
            Caption = string.IsNullOrWhiteSpace(caption) ? null : caption.Trim().Length > RenovationOrderPhoto.CaptionMaxLength ? caption.Trim()[..RenovationOrderPhoto.CaptionMaxLength] : caption.Trim()
        };
        photo.FileKey = $"renovation-orders/{o.OrganizationId:N}/{o.Id:N}/{photo.Id:N}{extension}";
        await storage.SaveAsync(photo.FileKey, buffer, ct);
        db.RenovationOrderPhotos.Add(photo);
        audit.Record(nameof(RenovationOrder), o.Id, "PhotoAdded", null, new { PhotoId = photo.Id, photo.Stage, photo.TakenOn }, o.OrganizationId);
        await db.SaveChangesAsync(ct);
        return ToPhoto(photo, staff: true);
    }

    public async Task DeletePhotoAsync(Guid id, Guid photoId, CancellationToken ct = default)
    {
        var o = await OpenOrderAsync(id, ct);
        var p = await db.RenovationOrderPhotos.FirstOrDefaultAsync(x => x.Id == photoId && x.OrderId == id, ct) ?? throw new NotFoundException("Фото не найдено");
        db.RenovationOrderPhotos.Remove(p);
        audit.Record(nameof(RenovationOrder), o.Id, "PhotoDeleted", new { PhotoId = p.Id, p.Stage, p.TakenOn }, null, o.OrganizationId);
        await db.SaveChangesAsync(ct);
        await storage.DeleteAsync(p.FileKey, CancellationToken.None);
    }

    public async Task<FinishImageFile> OpenPhotoAsync(Guid id, Guid photoId, CancellationToken ct = default)
    {
        var p = await db.RenovationOrderPhotos.AsNoTracking().Where(x => x.Id == photoId && x.OrderId == id)
            .Select(x => new { x.FileKey, x.ContentType }).FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Фото не найдено");
        return new FinishImageFile(await storage.OpenReadAsync(p.FileKey, ct), p.ContentType);
    }

    // Лист закупки: строки утверждённой сметы, сложенные по материалу (м² и шт. — из площадей сервера).
    public async Task<RenovationPurchaseListResponse> PurchaseListAsync(Guid id, CancellationToken ct = default)
    {
        var o = await db.RenovationOrders.AsNoTracking().Where(x => x.Id == id)
            .Select(x => new { x.Id, x.EstimateJson, x.MaterialsAddedAt, x.Apartment.Floor.Building.BlockCode, x.Apartment.Kind, x.Apartment.Number })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException(OrderNotFound);
        var lines = Purchase(Estimate(o.EstimateJson), o.MaterialsAddedAt is not null);
        var totals = lines.Where(l => l.Sum is not null).GroupBy(l => l.Currency).Select(g => new RenovationTotal(g.Key, g.Sum(l => l.Sum!.Value))).ToList();
        return new RenovationPurchaseListResponse(o.Id, UnitNames.Short(o.BlockCode, o.Kind, o.Number), lines, totals);
    }

    // Лист закупки → CRM «Материалы» квартиры (ConstructionMaterial), один раз; поставщика и фото бухгалтер добавит там.
    public async Task<RenovationPurchaseListResponse> AddToMaterialsAsync(Guid id, CancellationToken ct = default)
    {
        var o = await OpenOrderAsync(id, ct);
        if (o.MaterialsAddedAt is not null)
            throw new ConflictException("Лист закупки уже перенесён в «Материалы»");
        foreach (var l in Purchase(Estimate(o.EstimateJson), false))
        {
            var m = new ConstructionMaterial
            {
                ApartmentId = o.ApartmentId, Name = l.Material.Length > 200 ? l.Material[..200] : l.Material,
                Unit = l.Unit == RenovationUnit.M2 ? MaterialUnit.SquareMeter : MaterialUnit.Piece,
                Quantity = l.Quantity, PricePerUnit = l.Price ?? 0, Currency = l.Currency
            };
            db.ConstructionMaterials.Add(m);
            audit.Record(nameof(ConstructionMaterial), m.Id, "Created", null, new { m.Name, m.Quantity, m.PricePerUnit, m.Currency, RenovationOrderId = o.Id }, o.OrganizationId);
        }
        o.MaterialsAddedAt = Now;
        audit.Record(nameof(RenovationOrder), o.Id, "MaterialsAdded", null, new { o.MaterialsAddedAt }, o.OrganizationId);
        await db.SaveChangesAsync(ct);
        return await PurchaseListAsync(id, ct);
    }

    // ---------- кабинет покупателя ----------

    private IQueryable<RenovationOrder> Mine()
    {
        var userId = currentUser.UserId ?? throw new UnauthorizedException("Требуется вход");
        return db.RenovationOrders.IgnoreQueryFilters().Where(o => o.Deal.Customer.UserId == userId && o.Stage != RenovationStage.Cancelled);
    }

    public async Task<IReadOnlyList<RenovationOrderResponse>> MyOrdersAsync(CancellationToken ct = default)
    {
        var ids = await Mine().OrderByDescending(o => o.CreatedAt).Select(o => o.Id).Take(20).ToListAsync(ct);
        return await ResponsesAsync(ids, staff: false, ct);
    }

    public async Task<FinishImageFile> OpenMyPhotoAsync(Guid id, Guid photoId, CancellationToken ct = default)
    {
        if (!await Mine().AnyAsync(o => o.Id == id, ct))
            throw new NotFoundException(OrderNotFound);
        var p = await db.RenovationOrderPhotos.IgnoreQueryFilters().AsNoTracking().Where(x => x.Id == photoId && x.OrderId == id)
            .Select(x => new { x.FileKey, x.ContentType }).FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Фото не найдено");
        return new FinishImageFile(await storage.OpenReadAsync(p.FileKey, ct), p.ContentType);
    }

    // Подпись приёмки покупателем: акт РҚ- (TriggerKey — ровно один), заказ «Принят».
    public async Task<RenovationOrderResponse> AcceptAsync(Guid id, CancellationToken ct = default)
    {
        var o = await Mine().FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException(OrderNotFound);
        if (o.Stage == RenovationStage.Done)
            return (await ResponsesAsync([id], staff: false, ct))[0];
        if (o.Stage != RenovationStage.Acceptance)
            throw new BusinessRuleException(NotAtAcceptance);
        var signedAt = Now;
        var document = await documents.RenovationAcceptanceAsync(o.Id, signedAt, ct);
        (o.Stage, o.StageChangedAt, o.AcceptedAt, o.AcceptanceDocumentId) = (RenovationStage.Done, signedAt, signedAt, document.Id);
        audit.Record(nameof(RenovationOrder), o.Id, "AcceptedByBuyer", new { Stage = RenovationStage.Acceptance }, new { o.Stage, o.AcceptedAt, DocumentId = document.Id }, o.OrganizationId);
        await db.SaveChangesAsync(ct);
        await notifier.RenovationStageAsync(o.Id, ct);
        return (await ResponsesAsync([id], staff: false, ct))[0];
    }

    // ---------- помощники ----------

    private async Task<RenovationOrder> OpenOrderAsync(Guid id, CancellationToken ct)
    {
        var o = await db.RenovationOrders.FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException(OrderNotFound);
        if (o.Stage is RenovationStage.Done or RenovationStage.Cancelled)
            throw new BusinessRuleException(OrderClosed);
        return o;
    }

    internal static RenovationEstimateResponse Estimate(string json) =>
        JsonSerializer.Deserialize<RenovationEstimateResponse>(json, Json) ?? new RenovationEstimateResponse([], [], false, 0, true);

    private static List<RenovationPurchaseLine> Purchase(RenovationEstimateResponse e, bool added) =>
        e.Lines.GroupBy(l => (l.MaterialId, l.Currency))
            .Select(g =>
            {
                var first = g.First();
                var qty = g.Sum(l => l.Quantity);
                decimal? sum = g.All(l => l.Sum is not null) ? g.Sum(l => l.Sum!.Value) : null;
                return new RenovationPurchaseLine(first.MaterialId, first.Material, first.Category, first.Unit, Math.Round(qty, 2), first.Price, sum, first.Currency, added);
            })
            .OrderBy(l => l.Category).ThenBy(l => l.Material).ToList();

    private async Task<List<RenovationOrderResponse>> ResponsesAsync(IReadOnlyList<Guid> ids, bool staff, CancellationToken ct)
    {
        var rows = await db.RenovationOrders.IgnoreQueryFilters().AsNoTracking().Where(o => ids.Contains(o.Id))
            .Select(o => new
            {
                o, o.Apartment.Floor.Building.BlockCode, o.Apartment.Kind, o.Apartment.Number, o.Apartment.Code,
                Customer = o.Deal.Customer.FullName, Variant = o.Variant.Name,
                Photos = o.Photos.OrderBy(p => p.TakenOn).ThenBy(p => p.CreatedAt).ToList()
            })
            .ToListAsync(ct);
        var workerIds = rows.SelectMany(r => r.o.WorkerIds).Distinct().ToList();
        var workers = staff && workerIds.Count > 0
            ? await db.Workers.IgnoreQueryFilters().AsNoTracking().Where(w => workerIds.Contains(w.Id))
                .Select(w => new RenovationOrderWorkerResponse(w.Id, w.FullName, w.Specialty)).ToDictionaryAsync(w => w.Id, ct)
            : [];
        return ids.Select(id => rows.First(r => r.o.Id == id)).Select(r => new RenovationOrderResponse(
            r.o.Id, r.o.DealId, r.o.ApartmentId, UnitNames.Short(r.BlockCode, r.Kind, r.Number), r.Code, staff ? r.Customer : null, r.Variant,
            r.o.Stage, r.o.StageChangedAt, r.o.DueDate, r.o.Total, r.o.Currency, Estimate(r.o.EstimateJson).Lines,
            r.o.WorkerIds.Where(workers.ContainsKey).Select(w => workers[w]).ToList(),
            r.Photos.Select(p => ToPhoto(p, staff)).ToList(), r.o.CreatedAt, r.o.AcceptedAt, r.o.AcceptanceDocumentId)).ToList();
    }

    private static RenovationOrderPhotoResponse ToPhoto(RenovationOrderPhoto p, bool staff) => new(p.Id, p.Stage, p.TakenOn, p.Caption,
        (staff ? "/api/v1/renovation-orders/" : "/api/v1/cabinet/renovation-orders/") + p.OrderId + "/photos/" + p.Id);
}
