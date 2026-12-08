using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Construction;
using Sitora.Domain.DTOs.Materials;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Security;

namespace Sitora.Infrastructure.Services;

// Стройматериалы квартир: пишут контент и руководители дома, итоги по этажу и дому смотрят владелец, админ объекта и
// бухгалтер, покупатель — список своей квартиры без цены. Изменения пишутся в AuditLog в той же транзакции.
public class MaterialService(
    AppDbContext db,
    ICurrentUser currentUser,
    IFileStorage storage,
    FileLinkSigner links,
    IAuditService audit) : IMaterialService
{
    public const long MaxPhotoSize = 10 * 1024 * 1024;
    private const decimal MaxQuantity = 1_000_000m;
    private const decimal MaxPrice = 1_000_000_000m;
    private const string ApartmentNotFound = "Квартира не найдена";
    private const string MaterialNotFound = "Материал не найден";

    public async Task<IReadOnlyList<MaterialResponse>> ListAsync(Guid apartmentId, CancellationToken ct = default)
    {
        if (!await db.Apartments.AnyAsync(a => a.Id == apartmentId, ct))
            throw new NotFoundException(ApartmentNotFound);
        return (await LoadAsync(apartmentId, ct)).Select(ToResponse).ToList();
    }

    public async Task<IReadOnlyList<CustomerMaterialResponse>> ListForCustomerAsync(Guid apartmentId, CancellationToken ct = default)
    {
        // Фильтры домов к покупателю не применяются — доступ даёт только его действующая сделка на эту квартиру.
        var mine = currentUser.UserId is { } userId && await db.Deals.AnyAsync(d =>
            d.ApartmentId == apartmentId && d.Customer.UserId == userId && d.Stage != DealStage.Cancelled, ct);
        if (!mine)
            throw new NotFoundException(ApartmentNotFound);
        return (await LoadAsync(apartmentId, ct))
            .Select(m => new CustomerMaterialResponse(m.Id, m.Name, m.Unit, m.Quantity, PhotoUrl(m)))
            .ToList();
    }

    public async Task<BuildingMaterialsResponse> GetBuildingAsync(Guid buildingId, Guid? apartmentId, CancellationToken ct = default)
    {
        if (!await db.Buildings.AnyAsync(b => b.Id == buildingId, ct))
            throw new NotFoundException("Дом не найден");
        if (apartmentId is { } id && !await db.Apartments.AnyAsync(a => a.Id == id && a.Floor.BuildingId == buildingId, ct))
            throw new NotFoundException(ApartmentNotFound);

        var rows = await WithPlace(db.ConstructionMaterials.Where(m => m.Apartment.Floor.BuildingId == buildingId
                && (apartmentId == null || m.ApartmentId == apartmentId)))
            .ToListAsync(ct);
        var floors = rows.GroupBy(m => m.Apartment.FloorId)
            .Select(g => ToFloor(g.First().Apartment.Floor, g.ToList()))
            .OrderBy(f => f.Number)
            .ToList();
        return new BuildingMaterialsResponse(buildingId, floors, Totals(rows), Cost(rows));
    }

    public async Task<FloorMaterials> GetFloorAsync(Guid floorId, Guid? apartmentId, CancellationToken ct = default)
    {
        var floor = await db.Floors.AsNoTracking().FirstOrDefaultAsync(f => f.Id == floorId, ct)
            ?? throw new NotFoundException("Этаж не найден");
        if (apartmentId is { } id && !await db.Apartments.AnyAsync(a => a.Id == id && a.FloorId == floorId, ct))
            throw new NotFoundException(ApartmentNotFound);

        var rows = await WithPlace(db.ConstructionMaterials.Where(m => m.Apartment.FloorId == floorId
                && (apartmentId == null || m.ApartmentId == apartmentId)))
            .ToListAsync(ct);
        return ToFloor(floor, rows);
    }

    public async Task<MaterialResponse> CreateAsync(Guid apartmentId, SaveMaterialRequest request, CancellationToken ct = default)
    {
        var organizationId = await db.Apartments.Where(a => a.Id == apartmentId)
                .Select(a => (Guid?)a.Floor.Building.OrganizationId).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException(ApartmentNotFound);
        var material = new ConstructionMaterial { ApartmentId = apartmentId };
        Apply(material, request);
        db.ConstructionMaterials.Add(material);
        audit.Record(nameof(ConstructionMaterial), material.Id, "Created", null, Snapshot(material), organizationId);
        await db.SaveChangesAsync(ct);
        return ToResponse(material);
    }

    public async Task<MaterialResponse> UpdateAsync(Guid apartmentId, Guid materialId, SaveMaterialRequest request, CancellationToken ct = default)
    {
        var (material, organizationId) = await FindAsync(apartmentId, materialId, ct);
        var before = Snapshot(material);
        Apply(material, request);
        audit.Record(nameof(ConstructionMaterial), material.Id, "Updated", before, Snapshot(material), organizationId);
        await db.SaveChangesAsync(ct);
        return ToResponse(material);
    }

    public async Task<MaterialResponse> SetPhotoAsync(Guid apartmentId, Guid materialId, UploadPhotoRequest request, CancellationToken ct = default)
    {
        var (material, organizationId) = await FindAsync(apartmentId, materialId, ct);
        var (buffer, contentType, extension) = await FileTypes.ReadCheckedAsync(FileTypes.Images,
            request.FileName, request.Length, request.Content, MaxPhotoSize, "PNG, JPG", ct);
        await using var _ = buffer;

        var before = Snapshot(material);
        var oldPath = material.PhotoPath;
        // Новый ключ на каждое фото: старый файл цел, пока запись не сохранена.
        var path = $"materials/{apartmentId:N}/{Guid.NewGuid():N}{extension}";
        await storage.SaveAsync(path, buffer, ct);
        material.PhotoPath = path;
        material.PhotoContentType = contentType;
        audit.Record(nameof(ConstructionMaterial), material.Id, "Uploaded", before, Snapshot(material), organizationId);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            await storage.DeleteAsync(path, CancellationToken.None);
            throw;
        }

        if (oldPath is not null)
            await storage.DeleteAsync(oldPath, CancellationToken.None);
        return ToResponse(material);
    }

    public async Task DeleteAsync(Guid apartmentId, Guid materialId, CancellationToken ct = default)
    {
        var (material, organizationId) = await FindAsync(apartmentId, materialId, ct);
        db.ConstructionMaterials.Remove(material);
        audit.Record(nameof(ConstructionMaterial), material.Id, "Deleted", Snapshot(material), null, organizationId);
        await db.SaveChangesAsync(ct);
        if (material.PhotoPath is { } path)
            await storage.DeleteAsync(path, CancellationToken.None);
    }

    private static void Apply(ConstructionMaterial material, SaveMaterialRequest request)
    {
        var name = (request.Name ?? string.Empty).Trim();
        if (name.Length == 0)
            throw new BusinessRuleException("Укажите название материала");
        if (name.Length > 200)
            throw new BusinessRuleException("Название материала — не длиннее 200 символов");
        if (!Enum.IsDefined(request.Unit))
            throw new BusinessRuleException("Неизвестная единица измерения");
        if (!Enum.IsDefined(request.Currency))
            throw new BusinessRuleException("Валюта — TJS или USD");
        // Сначала точность базы (3 и 2 знака): 0,0001 — это ноль, а не количество.
        var quantity = Math.Round(request.Quantity, 3, MidpointRounding.AwayFromZero);
        var price = Math.Round(request.PricePerUnit, 2, MidpointRounding.AwayFromZero);
        if (quantity is <= 0 or > MaxQuantity)
            throw new BusinessRuleException("Количество — больше нуля и не больше 1 000 000");
        if (price is < 0 or > MaxPrice)
            throw new BusinessRuleException("Цена за единицу — от 0 до 1 000 000 000");
        material.Name = name;
        material.Unit = request.Unit;
        material.Quantity = quantity;
        material.PricePerUnit = price;
        material.Currency = request.Currency;
        var supplier = string.IsNullOrWhiteSpace(request.Supplier) ? null : request.Supplier.Trim();
        if (supplier is { Length: > 200 })
            throw new BusinessRuleException("Поставщик — не длиннее 200 символов");
        material.Supplier = supplier;
    }

    private Task<List<ConstructionMaterial>> LoadAsync(Guid apartmentId, CancellationToken ct) =>
        db.ConstructionMaterials.AsNoTracking().Where(m => m.ApartmentId == apartmentId)
            .OrderBy(m => m.Name).ThenBy(m => m.CreatedAt).ToListAsync(ct);

    private static IQueryable<ConstructionMaterial> WithPlace(IQueryable<ConstructionMaterial> query) =>
        query.AsNoTracking().Include(m => m.Apartment).ThenInclude(a => a.Floor).ThenInclude(f => f.Building)
            .OrderBy(m => m.Name).ThenBy(m => m.CreatedAt);

    private async Task<(ConstructionMaterial Material, Guid OrganizationId)> FindAsync(Guid apartmentId, Guid materialId, CancellationToken ct)
    {
        var material = await db.ConstructionMaterials.Include(m => m.Apartment).ThenInclude(a => a.Floor).ThenInclude(f => f.Building)
                .FirstOrDefaultAsync(m => m.Id == materialId && m.ApartmentId == apartmentId, ct)
            ?? throw new NotFoundException(MaterialNotFound);
        return (material, material.Apartment.Floor.Building.OrganizationId);
    }

    private FloorMaterials ToFloor(Floor floor, List<ConstructionMaterial> rows) =>
        new(floor.Id, floor.Number,
            rows.GroupBy(m => m.ApartmentId).Select(g =>
                {
                    var apartment = g.First().Apartment;
                    return new ApartmentMaterials(apartment.Id, apartment.Number, apartment.Kind, apartment.Floor.Building.BlockCode,
                        g.Select(ToResponse).ToList(), Cost(g));
                })
                .OrderBy(a => a.Number).ToList(),
            Totals(rows), Cost(rows));

    private static List<MaterialCost> Cost(IEnumerable<ConstructionMaterial> rows) =>
        rows.GroupBy(m => m.Currency).OrderBy(g => g.Key)
            .Select(g => new MaterialCost(g.Key, g.Sum(m => m.Amount))).ToList();

    // Один материал — одно название (без учёта регистра), единица и валюта.
    private static List<MaterialTotal> Totals(IEnumerable<ConstructionMaterial> rows) =>
        rows.GroupBy(m => (Name: m.Name.ToUpperInvariant(), m.Unit, m.Currency))
            .Select(g => new MaterialTotal(g.First().Name, g.Key.Unit, g.Sum(m => m.Quantity), g.Key.Currency, g.Sum(m => m.Amount)))
            .OrderBy(t => t.Name, StringComparer.OrdinalIgnoreCase).ThenBy(t => t.Unit).ThenBy(t => t.Currency)
            .ToList();

    private static object Snapshot(ConstructionMaterial m) =>
        new { m.ApartmentId, m.Name, m.Unit, m.Quantity, m.PricePerUnit, m.Currency, m.Supplier, HasPhoto = m.PhotoPath != null };

    // Ссылку на фото выдаём только тому, кто прошёл проверку доступа к материалам квартиры.
    private string? PhotoUrl(ConstructionMaterial m) =>
        m.PhotoPath is null ? null : links.CreateLink(FileLinkKind.Material, m.Id).Url;

    private MaterialResponse ToResponse(ConstructionMaterial m) =>
        new(m.Id, m.ApartmentId, m.Name, m.Unit, m.Quantity, m.PricePerUnit, m.Currency, m.Amount, PhotoUrl(m), m.CreatedAt, m.Supplier);
}
