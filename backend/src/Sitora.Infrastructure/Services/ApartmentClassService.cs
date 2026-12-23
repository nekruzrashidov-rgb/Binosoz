using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// Классы квартир (KLASS_REMONT_RAQAM, PR Б): класс дома по умолчанию, свой класс квартиры, массово по этажам; описания
// классов организации на трёх языках. Меняют контент, владелец и руководитель объекта; каждое изменение — в AuditLog
// в той же транзакции (одно сохранение).
public class ApartmentClassService(AppDbContext db, ICurrentUser currentUser, IAuditService audit, CatalogCache cache)
{
    public const string FloorsRequired = "Выберите этажи этого дома";

    public async Task<BuildingResponse?> SetBuildingDefaultAsync(Guid buildingId, ApartmentClass? cls, CancellationToken ct = default)
    {
        var building = await db.Buildings.FirstOrDefaultAsync(b => b.Id == buildingId, ct) ?? throw new NotFoundException("Дом не найден");
        var before = new { building.DefaultClass };
        building.DefaultClass = cls;
        audit.Record(nameof(Building), building.Id, "ClassChanged", before, new { building.DefaultClass }, building.OrganizationId);
        await SaveAsync(ct);
        return null;
    }

    public async Task SetApartmentAsync(Guid apartmentId, ApartmentClass? cls, CancellationToken ct = default)
    {
        var apartment = await db.Apartments.FirstOrDefaultAsync(a => a.Id == apartmentId, ct) ?? throw new NotFoundException("Квартира не найдена");
        var before = new { apartment.Class };
        apartment.Class = cls;
        audit.Record(nameof(Apartment), apartment.Id, "ClassChanged", before, new { apartment.Class });
        await SaveAsync(ct);
    }

    // Массовое назначение: все жилые помещения (квартиры и пентхаусы) выбранных этажей дома получают класс; null — «как у дома».
    public async Task<int> AssignFloorsAsync(Guid buildingId, AssignFloorsClassRequest request, CancellationToken ct = default)
    {
        if (!await db.Buildings.AnyAsync(b => b.Id == buildingId, ct))
            throw new NotFoundException("Дом не найден");
        var floorIds = (request.FloorIds ?? []).Distinct().ToList();
        if (floorIds.Count == 0)
            throw new BusinessRuleException(FloorsRequired);
        var apartments = await db.Apartments
            .Where(a => floorIds.Contains(a.FloorId) && a.Floor.BuildingId == buildingId
                        && (a.Kind == ApartmentKind.Residential || a.Kind == ApartmentKind.Penthouse))
            .ToListAsync(ct);
        if (apartments.Count == 0 && !await db.Floors.AnyAsync(f => floorIds.Contains(f.Id) && f.BuildingId == buildingId, ct))
            throw new BusinessRuleException(FloorsRequired);
        foreach (var a in apartments.Where(a => a.Class != request.Class))
        {
            audit.Record(nameof(Apartment), a.Id, "ClassChanged", new { a.Class }, new { Class = request.Class, Bulk = true });
            a.Class = request.Class;
        }
        await SaveAsync(ct);
        return apartments.Count;
    }

    private static string Lang => CultureInfo.CurrentUICulture.TwoLetterISOLanguageName switch { "tg" => "tg", "en" => "en", _ => "ru" };

    // Сайт: описания классов организации на языке запроса — только заполненные.
    public async Task<IReadOnlyList<ApartmentClassInfoResponse>> PublicAsync(string orgSlug, CancellationToken ct = default)
    {
        var slug = (orgSlug ?? "").Trim().ToLowerInvariant();
        var orgId = await db.Organizations.IgnoreQueryFilters().Where(o => o.Slug == slug && o.IsActive).Select(o => (Guid?)o.Id).FirstOrDefaultAsync(ct)
                    ?? throw new NotFoundException("Организация не найдена");
        var lang = Lang;
        // Порядок — от эконома к VIP (в базе класс хранится строкой — сортируем здесь).
        var rows = (await db.ApartmentClassInfos.AsNoTracking().Where(i => i.OrganizationId == orgId).ToListAsync(ct)).OrderBy(i => i.Class).ToList();
        return rows.Select(i => new ApartmentClassInfoResponse(i.Class,
                lang == "tg" ? i.DescriptionTg ?? i.DescriptionRu : lang == "en" ? i.DescriptionEn ?? i.DescriptionRu : i.DescriptionRu, null, null, null))
            .Where(r => !string.IsNullOrWhiteSpace(r.Description)).ToList();
    }

    public async Task<IReadOnlyList<ApartmentClassInfoResponse>> OwnAsync(CancellationToken ct = default)
    {
        var orgId = currentUser.OrganizationId ?? throw new ForbiddenException("Доступно сотрудникам организации");
        var rows = await db.ApartmentClassInfos.AsNoTracking().Where(i => i.OrganizationId == orgId).ToListAsync(ct);
        return Enum.GetValues<ApartmentClass>().Select(c => rows.FirstOrDefault(r => r.Class == c) is { } r
            ? new ApartmentClassInfoResponse(c, r.DescriptionRu, r.DescriptionRu, r.DescriptionTg, r.DescriptionEn)
            : new ApartmentClassInfoResponse(c, null, null, null, null)).ToList();
    }

    public async Task<IReadOnlyList<ApartmentClassInfoResponse>> SaveOwnAsync(IReadOnlyList<SaveApartmentClassInfoRequest> request, CancellationToken ct = default)
    {
        var orgId = currentUser.OrganizationId ?? throw new ForbiddenException("Доступно сотрудникам организации");
        var rows = await db.ApartmentClassInfos.Where(i => i.OrganizationId == orgId).ToListAsync(ct);
        foreach (var r in request ?? [])
        {
            var row = rows.FirstOrDefault(x => x.Class == r.Class);
            if (row is null)
            {
                row = new ApartmentClassInfo { OrganizationId = orgId, Class = r.Class };
                db.ApartmentClassInfos.Add(row);
                rows.Add(row);
            }
            var before = new { row.DescriptionRu, row.DescriptionTg, row.DescriptionEn };
            (row.DescriptionRu, row.DescriptionTg, row.DescriptionEn) = (Clean(r.DescriptionRu), Clean(r.DescriptionTg), Clean(r.DescriptionEn));
            audit.Record(nameof(ApartmentClassInfo), row.Id, "Updated", before, new { row.Class, row.DescriptionRu, row.DescriptionTg, row.DescriptionEn }, orgId);
        }
        await SaveAsync(ct);
        return await OwnAsync(ct);
    }

    // «Продано по классам»: сделки с договором и дальше, по действующему классу квартиры.
    public async Task<IReadOnlyList<ClassSalesRow>> SalesAsync(Guid? buildingId, CancellationToken ct = default)
    {
        var sold = new[] { DealStage.Contract, DealStage.Payment, DealStage.Completed };
        var rows = await db.Deals.AsNoTracking()
            .Where(d => sold.Contains(d.Stage) && (buildingId == null || d.Apartment.Floor.BuildingId == buildingId))
            .GroupBy(d => new { Class = d.Apartment.Class ?? d.Apartment.Floor.Building.DefaultClass, d.Currency })
            .Select(g => new { g.Key.Class, g.Key.Currency, Deals = g.Count(), Sum = g.Sum(d => d.Price - d.Discount) })
            .ToListAsync(ct);
        return rows.Select(r => new ClassSalesRow(r.Class, r.Deals, r.Sum, r.Currency)).OrderBy(r => r.Class.HasValue ? (int)r.Class.Value : 99).ToList();
    }

    private static string? Clean(string? v)
    {
        var s = v?.Trim();
        return string.IsNullOrEmpty(s) ? null : s.Length > ApartmentClassInfo.TextMaxLength ? s[..ApartmentClassInfo.TextMaxLength] : s;
    }

    private async Task SaveAsync(CancellationToken ct)
    {
        await db.SaveChangesAsync(ct);
        await cache.InvalidateAsync(ct);
    }
}
