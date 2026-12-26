using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// Объединение квартир (PROMPT_PLANHO_GUNOGUN, PR Б): включатель у дома, пары и тройки, которые застройщик разрешил
// объединить (руководители, AuditLog), и их список для сайта. Бронь и сделку объединения ведут BookingService и DealService.
// Чужой дом и чужое объединение — 404 (фильтры AppDbContext).
public class MergeService(AppDbContext db, ICurrentUser currentUser, IAuditService audit, CatalogCache cache)
{
    public const string NotAllowed = "Объединение квартир в этом доме не разрешено";
    public const string MergeNotFound = "Объединение квартир не найдено";
    private const string BuildingNotFound = "Дом не найден";

    private bool PublicOnly => currentUser.OrganizationId is null || currentUser.IsInRole(RoleNames.Customer);

    public async Task<bool> SetAllowedAsync(Guid buildingId, bool allow, CancellationToken ct = default)
    {
        var building = await db.Buildings.FirstOrDefaultAsync(b => b.Id == buildingId, ct) ?? throw new NotFoundException(BuildingNotFound);
        if (building.AllowMerge != allow)
        {
            audit.Record(nameof(Building), building.Id, "MergeSettingsChanged", new { building.AllowMerge }, new { AllowMerge = allow });
            building.AllowMerge = allow;
            await db.SaveChangesAsync(ct);
            await cache.InvalidateAsync(ct);
        }
        return building.AllowMerge;
    }

    // Объединения дома. Гость и покупатель видят их только у опубликованного дома с включённым объединением; сотрудник —
    // всегда (чтобы настроить заранее).
    public async Task<IReadOnlyList<MergeResponse>> GetAsync(Guid buildingId, CancellationToken ct = default)
    {
        var publicOnly = PublicOnly;
        var building = await db.Buildings.AsNoTracking().Where(b => b.Id == buildingId && b.Organization.IsActive && (!publicOnly || b.IsPublished))
            .Select(b => new { b.AllowMerge, b.BlockCode }).FirstOrDefaultAsync(ct) ?? throw new NotFoundException(BuildingNotFound);
        if (publicOnly && !building.AllowMerge) return [];
        var merges = await db.ApartmentMerges.AsNoTracking().Where(m => m.BuildingId == buildingId).OrderBy(m => m.CreatedAt).ToListAsync(ct);
        var ids = merges.SelectMany(m => m.ApartmentIds).Distinct().ToList();
        var apartments = await ApartmentsAsync(ids, ct);
        return merges.Select(m => ToResponse(m, building.BlockCode, apartments)).Where(r => r is not null).Select(r => r!).ToList();
    }

    public async Task<MergeResponse> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var merge = await db.ApartmentMerges.AsNoTracking().FirstOrDefaultAsync(m => m.Id == id, ct) ?? throw new NotFoundException(MergeNotFound);
        var block = await db.Buildings.Where(b => b.Id == merge.BuildingId).Select(b => b.BlockCode).FirstOrDefaultAsync(ct);
        return ToResponse(merge, block, await ApartmentsAsync(merge.ApartmentIds, ct)) ?? throw new NotFoundException(MergeNotFound);
    }

    public async Task<MergeResponse> CreateAsync(Guid buildingId, CreateMergeRequest request, CancellationToken ct = default)
    {
        var building = await db.Buildings.FirstOrDefaultAsync(b => b.Id == buildingId, ct) ?? throw new NotFoundException(BuildingNotFound);
        if (!building.AllowMerge) throw new BusinessRuleException(NotAllowed);
        var ids = request.ApartmentIds ?? [];
        if (ids.Count is < 2 or > 3 || ids.Distinct().Count() != ids.Count)
            throw new BusinessRuleException("Объединить можно 2 или 3 разные квартиры");
        if (request.Kind == MergeKind.Vertical && ids.Count != 2)
            throw new BusinessRuleException("Двухуровневая квартира — из двух квартир, одна над другой");
        var apts = await db.Apartments.Where(a => ids.Contains(a.Id))
            .Select(a => new { a.Id, a.Floor.BuildingId, Floor = a.Floor.Number, a.PlanSlot, a.Kind, a.Currency }).ToListAsync(ct);
        if (apts.Count != ids.Count || apts.Any(a => a.BuildingId != buildingId))
            throw new NotFoundException("Квартира не найдена");
        if (apts.Any(a => a.Kind is not (ApartmentKind.Residential or ApartmentKind.Penthouse)))
            throw new BusinessRuleException("Объединять можно только квартиры");
        if (apts.Select(a => a.Currency).Distinct().Count() > 1)
            throw new BusinessRuleException("Цены квартир объединения — в разных валютах");
        var ordered = ids.Select(id => apts.Single(a => a.Id == id)).ToList();

        if (request.Kind == MergeKind.Horizontal)
        {
            if (ordered.Select(a => a.Floor).Distinct().Count() != 1)
                throw new BusinessRuleException("Соседние квартиры объединения — на одном этаже");
            if (request.StairX is not null || request.StairY is not null)
                throw new BusinessRuleException("Лестница — только у двухуровневой квартиры");
            await CheckNeighboursAsync(building, ordered[0].Floor, ordered.Select(a => a.PlanSlot).ToList(), ct);
        }
        else
        {
            if (ordered[0].PlanSlot != ordered[1].PlanSlot || ordered[1].Floor != ordered[0].Floor + 1)
                throw new BusinessRuleException("Двухуровневая квартира — две квартиры одной позиции на соседних этажах, сначала нижняя");
            if (request.StairX is not { } sx || request.StairY is not { } sy || sx < 0 || sy < 0 || sx > 30 || sy > 30)
                throw new BusinessRuleException("Укажите место лестницы двухуровневой квартиры");
        }
        if (string.IsNullOrWhiteSpace(request.AdjustmentReason) && request.Adjustment != 0)
            throw new BusinessRuleException("Укажите причину доплаты или скидки");

        var merge = new ApartmentMerge
        {
            BuildingId = buildingId, ApartmentIds = [.. ids], Kind = request.Kind, StairX = request.StairX, StairY = request.StairY,
            Adjustment = Math.Round(request.Adjustment, 2, MidpointRounding.AwayFromZero),
            AdjustmentReason = request.Adjustment == 0 ? null : request.AdjustmentReason!.Trim(),
        };
        var response = ToResponse(merge, building.BlockCode, await ApartmentsAsync(ids, ct))!;
        if (response.Price <= 0) throw new BusinessRuleException("Цена объединения должна быть больше нуля");
        db.ApartmentMerges.Add(merge);
        audit.Record(nameof(ApartmentMerge), merge.Id, "Created", null, new { merge.BuildingId, merge.ApartmentIds, merge.Kind, merge.StairX, merge.StairY, merge.Adjustment, merge.AdjustmentReason, response.Price });
        await db.SaveChangesAsync(ct);
        await cache.InvalidateAsync(ct);
        return response;
    }

    // Объединение без активной брони и открытой сделки удаляется; иначе 409.
    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var merge = await db.ApartmentMerges.FirstOrDefaultAsync(m => m.Id == id, ct) ?? throw new NotFoundException(MergeNotFound);
        if (await db.Bookings.AnyAsync(b => b.MergeId == id && b.Status == BookingStatus.Active, ct)
            || await db.Deals.AnyAsync(d => d.MergeId == id && d.Stage != DealStage.Cancelled, ct))
            throw new ConflictException("По объединению есть бронь или сделка — удалить нельзя");
        audit.Record(nameof(ApartmentMerge), merge.Id, "Deleted", new { merge.ApartmentIds, merge.Kind, merge.Adjustment }, null);
        db.ApartmentMerges.Remove(merge);
        await db.SaveChangesAsync(ct);
        await cache.InvalidateAsync(ct);
    }

    // Соседи на этаже: у каждой пары подряд общая стена не короче 2 м (квартиры этажа — секция генератора, как на сайте);
    // у дома без контура — позиции подряд.
    private async Task CheckNeighboursAsync(Building building, int floor, List<int> slots, CancellationToken ct)
    {
        var fp = BuildingTourMath.FootprintOf(building, floor);
        if (fp is null)
        {
            if (slots.Zip(slots.Skip(1)).Any(p => Math.Abs(p.First - p.Second) != 1))
                throw new BusinessRuleException("Квартиры объединения должны быть соседними");
            return;
        }
        var units = await db.Apartments.Where(a => a.Floor.BuildingId == building.Id && a.Floor.Number == floor
                && (a.Kind == ApartmentKind.Residential || a.Kind == ApartmentKind.Penthouse))
            .OrderBy(a => a.PlanSlot).Select(a => new { a.PlanSlot, a.Area }).ToListAsync(ct);
        var bands = PlanGenerator.Band(fp, BuildingTourMath.DepthOf(building, floor), units.Select(u => (double)u.Area).ToArray());
        int Index(int slot) => units.FindIndex(u => u.PlanSlot == slot);
        foreach (var (a, b) in slots.Zip(slots.Skip(1)))
        {
            var (ia, ib) = (Index(a), Index(b));
            if (ia < 0 || ib < 0 || ia >= bands.Count || ib >= bands.Count || MergeMath.SharedWall(bands[ia].Poly, bands[ib].Poly) < MergeMath.MinSharedWall)
                throw new BusinessRuleException("Квартиры объединения должны быть соседними");
        }
    }

    private async Task<Dictionary<Guid, MergeApartmentResponse>> ApartmentsAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct) =>
        await db.Apartments.AsNoTracking().Where(a => ids.Contains(a.Id))
            .Select(a => new MergeApartmentResponse(a.Id, a.Number, a.Floor.Number, a.PlanSlot, a.Rooms, a.Area, a.Price, a.Currency, a.Status, a.Kind))
            .ToDictionaryAsync(a => a.Id, ct);

    // null — какой-то квартиры уже нет (удалена) или она не видна: объединение не показывается.
    public static MergeResponse? ToResponse(ApartmentMerge m, string? block, IReadOnlyDictionary<Guid, MergeApartmentResponse> all)
    {
        if (!m.ApartmentIds.All(all.ContainsKey)) return null;
        var list = m.ApartmentIds.Select(id => all[id]).ToList();
        return new MergeResponse(m.Id, m.BuildingId, block, m.Kind, list, list.Sum(a => a.Area), list.Sum(a => a.Rooms), list.Sum(a => a.Price), m.Adjustment,
            m.AdjustmentReason, MergeMath.Price(list.Select(a => a.Price), m.Adjustment), list[0].Currency, list.All(a => a.Status == ApartmentStatus.Free), m.StairX, m.StairY);
    }
}
