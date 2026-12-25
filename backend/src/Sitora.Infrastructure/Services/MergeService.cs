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
    public const string NotNeighbours = "Квартиры объединения должны быть соседними";
    public const string NotStacked = "Квартиры должны стоять одна над другой, а лестница — помещаться в обеих";
    // Лестница двухуровневой квартиры, м (как PlanSheetService и STAIR на сайте).
    private const double StairWidth = 1.0, StairLength = 2.8;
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
        var stale = await StaleAsync(db, buildingId, merges, ct);
        return merges.Where(m => !publicOnly || !stale.Contains(m.Id)).Select(m => ToResponse(m, building.BlockCode, apartments, stale.Contains(m.Id)))
            .Where(r => r is not null).Select(r => r!).ToList();
    }

    public async Task<MergeResponse> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var merge = await db.ApartmentMerges.AsNoTracking().FirstOrDefaultAsync(m => m.Id == id, ct) ?? throw new NotFoundException(MergeNotFound);
        var block = await db.Buildings.Where(b => b.Id == merge.BuildingId).Select(b => b.BlockCode).FirstOrDefaultAsync(ct);
        var stale = (await StaleAsync(db, merge.BuildingId, [merge], ct)).Count > 0;
        if (stale && PublicOnly) throw new NotFoundException(MergeNotFound);
        return ToResponse(merge, block, await ApartmentsAsync(merge.ApartmentIds, ct), stale) ?? throw new NotFoundException(MergeNotFound);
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
            if (!AreStacked(building, await FloorsAsync(db, building, [ordered[0].Floor, ordered[0].Floor + 1], ct), ordered[0].Floor, ordered[0].PlanSlot, sx, sy))
                throw new BusinessRuleException(NotStacked);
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
        if (!AreNeighbours(building, await FloorsAsync(db, building, [floor], ct), floor, slots)) throw new BusinessRuleException(NotNeighbours);
    }

    // Форму дома изменили — квартиры старого объединения могли разойтись (например, по разным крыльям). Запись не удаляется,
    // но новую бронь и сделку на неё не оформить.
    public static async Task EnsureNeighboursAsync(AppDbContext db, ApartmentMerge merge, CancellationToken ct)
    {
        if ((await StaleAsync(db, merge.BuildingId, [merge], ct)).Count > 0) throw new BusinessRuleException(merge.Kind == MergeKind.Vertical ? NotStacked : NotNeighbours);
    }

    private static async Task<HashSet<Guid>> StaleAsync(AppDbContext db, Guid buildingId, IReadOnlyCollection<ApartmentMerge> merges, CancellationToken ct)
    {
        var stale = new HashSet<Guid>();
        if (merges.Count == 0) return stale;
        var building = await db.Buildings.AsNoTracking().FirstAsync(b => b.Id == buildingId, ct);
        var ids = merges.SelectMany(m => m.ApartmentIds).Distinct().ToList();
        var places = await db.Apartments.AsNoTracking().Where(a => ids.Contains(a.Id)).Select(a => new { a.Id, a.PlanSlot, Floor = a.Floor.Number }).ToDictionaryAsync(a => a.Id, ct);
        // квартиры нужных этажей — одним запросом на весь список (список открыт гостям)
        var floors = await FloorsAsync(db, building, places.Values.SelectMany(p => new[] { p.Floor, p.Floor + 1 }).Distinct().ToList(), ct);
        foreach (var m in merges.Where(m => m.ApartmentIds.All(places.ContainsKey)))
        {
            var first = places[m.ApartmentIds[0]];
            var fits = m.Kind == MergeKind.Vertical
                ? AreStacked(building, floors, first.Floor, first.PlanSlot, m.StairX ?? 0, m.StairY ?? 0)
                : AreNeighbours(building, floors, first.Floor, m.ApartmentIds.Select(id => places[id].PlanSlot).ToList());
            if (!fits) stale.Add(m.Id);
        }
        return stale;
    }

    // Блок из двух крыльев: квартира той же позиции этажом выше стоит на том же месте (у пентхаусов раскладка своя и позиция
    // может быть в другом крыле), а лестница помещается в обеих. У дома без крыльев — как раньше: только позиция и этаж.
    private static bool AreStacked(Building building, Dictionary<int, FloorUnits> floors, int floor, int slot, double stairX, double stairY)
    {
        if (building.Wings is null) return true;
        var (lower, upper) = (floors.GetValueOrDefault(floor)?.Of(slot)?.Sec, floors.GetValueOrDefault(floor + 1)?.Of(slot)?.Sec);
        return lower is not null && upper is not null && Fits(lower) && Fits(upper)
            && Near(lower.O, upper.O) && Near(lower.U, upper.U) && Near(lower.N, upper.N);

        bool Fits(PlanGenerator.SectionInfo s) => stairX + StairWidth <= s.F && stairY + StairLength <= s.D;
        static bool Near(PlanGenerator.P a, PlanGenerator.P b) => Math.Abs(a.X - b.X) < 0.05 && Math.Abs(a.Y - b.Y) < 0.05;
    }

    private static bool AreNeighbours(Building building, Dictionary<int, FloorUnits> floors, int floor, List<int> slots)
    {
        if (BuildingTourMath.FootprintOf(building, floor) is null)
            return slots.Zip(slots.Skip(1)).All(p => Math.Abs(p.First - p.Second) == 1);
        return floors.TryGetValue(floor, out var f) && slots.Zip(slots.Skip(1)).All(p =>
            f.Of(p.First) is { } a && f.Of(p.Second) is { } b && MergeMath.SharedWall(a.Poly, b.Poly) >= MergeMath.MinSharedWall);
    }

    // Квартиры этажа на своих местах (генератор планов): позиция → контур.
    private sealed record FloorUnits(IReadOnlyList<int> Slots, IReadOnlyList<PlanGenerator.Unit> Units)
    {
        public PlanGenerator.Unit? Of(int slot)
        {
            for (var i = 0; i < Slots.Count && i < Units.Count; i++)
                if (Slots[i] == slot) return Units[i];
            return null;
        }
    }

    private static async Task<Dictionary<int, FloorUnits>> FloorsAsync(AppDbContext db, Building building, IReadOnlyCollection<int> numbers, CancellationToken ct)
    {
        var rows = await db.Apartments.AsNoTracking().Where(a => a.Floor.BuildingId == building.Id && numbers.Contains(a.Floor.Number)
                && (a.Kind == ApartmentKind.Residential || a.Kind == ApartmentKind.Penthouse))
            .Select(a => new { Floor = a.Floor.Number, a.PlanSlot, a.Area }).ToListAsync(ct);
        var result = new Dictionary<int, FloorUnits>();
        foreach (var floor in rows.GroupBy(r => r.Floor))
        {
            if (BuildingTourMath.FootprintOf(building, floor.Key) is not { } fp) continue;
            var units = floor.OrderBy(u => u.PlanSlot).ToList();
            result[floor.Key] = new FloorUnits(units.Select(u => u.PlanSlot).ToList(),
                PlanGenerator.Band(fp, BuildingTourMath.DepthOf(building, floor.Key), units.Select(u => (double)u.Area).ToArray(), WingMath.Of(building, floor.Key)));
        }
        return result;
    }

    private async Task<Dictionary<Guid, MergeApartmentResponse>> ApartmentsAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct) =>
        await db.Apartments.AsNoTracking().Where(a => ids.Contains(a.Id))
            .Select(a => new MergeApartmentResponse(a.Id, a.Number, a.Floor.Number, a.PlanSlot, a.Rooms, a.Area, a.Price, a.Currency, a.Status, a.Kind))
            .ToDictionaryAsync(a => a.Id, ct);

    // null — какой-то квартиры уже нет (удалена) или она не видна: объединение не показывается.
    public static MergeResponse? ToResponse(ApartmentMerge m, string? block, IReadOnlyDictionary<Guid, MergeApartmentResponse> all, bool stale = false)
    {
        if (!m.ApartmentIds.All(all.ContainsKey)) return null;
        var list = m.ApartmentIds.Select(id => all[id]).ToList();
        return new MergeResponse(m.Id, m.BuildingId, block, m.Kind, list, list.Sum(a => a.Area), list.Sum(a => a.Rooms), list.Sum(a => a.Price), m.Adjustment,
            m.AdjustmentReason, MergeMath.Price(list.Select(a => a.Price), m.Adjustment), list[0].Currency, !stale && list.All(a => a.Status == ApartmentStatus.Free), m.StairX, m.StairY, stale);
    }
}
