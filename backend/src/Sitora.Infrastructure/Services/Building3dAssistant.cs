using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Ai;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Integrations;

namespace Sitora.Infrastructure.Services;

// 3D-помощник нового дома. Analyze — материалы в Claude, ответ — предложение (в базу дома ничего не пишется, только строка
// аудита для суточного лимита). Apply — данные, которые человек проверил и подтвердил: этажи и квартиры типового этажа.
// Дом виден через фильтр запросов (своя организация, свои дома), чужой — 404. Клиенты и сделки сюда не попадают.
public class Building3dAssistant(
    AppDbContext db,
    IFloorPlanReader reader,
    IAuditService audit,
    ICurrentUser currentUser,
    CatalogCache cache,
    IOptions<ClaudeOptions> options,
    TimeProvider timeProvider,
    ILogger<Building3dAssistant> logger) : IBuilding3dAssistant
{
    public const int MaxFiles = 5;
    public const long MaxImageSize = 5 * 1024 * 1024, MaxPdfSize = 10 * 1024 * 1024, MaxTotalSize = 20 * 1024 * 1024;
    public const int MaxDescription = 2000;
    public const string AnalyzedAction = "Assistant3dAnalyzed", AppliedAction = "Assistant3dApplied";
    private static readonly string[] Types = ["image/jpeg", "image/png", "image/gif", "image/webp", "application/pdf"];
    private const string BuildingNotFound = "Дом не найден";

    public async Task<Building3dProposal> AnalyzeAsync(Guid buildingId, IReadOnlyList<AiFile> files, string? description, CancellationToken ct = default)
    {
        var building = await db.Buildings.AsNoTracking().FirstOrDefaultAsync(b => b.Id == buildingId, ct)
            ?? throw new NotFoundException(BuildingNotFound);

        description = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
        if (files.Count == 0 && description is null)
            throw new BusinessRuleException("Добавьте план, фото фасада или описание дома");
        if (files.Count > MaxFiles)
            throw new BusinessRuleException($"Не больше {MaxFiles} файлов за раз");
        if (description is { Length: > MaxDescription })
            throw new BusinessRuleException($"Описание — не длиннее {MaxDescription} символов");
        foreach (var f in files)
        {
            var type = f.ContentType.Split(';')[0].Trim().ToLowerInvariant();
            if (!Types.Contains(type))
                throw new BusinessRuleException("Файлы — изображения JPG, PNG, GIF, WebP или PDF");
            if (f.Length == 0)
                throw new BusinessRuleException("Файл пустой");
            if (f.Length > (type == "application/pdf" ? MaxPdfSize : MaxImageSize))
                throw new BusinessRuleException("Изображение — не больше 5 МБ, PDF — не больше 10 МБ");
        }
        if (files.Sum(f => f.Length) > MaxTotalSize)
            throw new BusinessRuleException("Все файлы вместе — не больше 20 МБ");

        // Платный вызов модели: суточный лимит на организацию (по журналу, без отдельной таблицы).
        var used = await UsedTodayAsync(building.OrganizationId, ct);
        var limit = Math.Max(0, options.Value.Building3dDailyLimit);
        if (used >= limit)
            throw new TooManyRequestsException($"Лимит 3D-помощника на сегодня исчерпан ({limit} разборов). Попробуйте завтра или заполните данные вручную");

        var raw = await reader.ReadAsync(files, description, ct);
        var parsed = Building3dMapper.Parse(raw);

        audit.Record(nameof(Building), building.Id, AnalyzedAction, null,
            new { Files = files.Count, Described = description is not null, Apartments = parsed.Apartments.Count }, building.OrganizationId);
        await db.SaveChangesAsync(ct);
        logger.LogInformation("3D-помощник: разбор материалов дома {BuildingId}, файлов {Files}", building.Id, files.Count);

        var footprint = building.Footprint;
        return new Building3dProposal(parsed.FloorsCount, parsed.FirstResidentialFloor, parsed.ApartmentsPerFloor, parsed.FloorHeight,
            parsed.Apartments, parsed.Warnings, Building3dMapper.ToPlanInput(parsed.Apartments, footprint), Math.Max(0, limit - used - 1));
    }

    public async Task<ApplyBuilding3dResult> ApplyAsync(Guid buildingId, ApplyBuilding3dRequest request, CancellationToken ct = default)
    {
        var building = await db.Buildings.Include(b => b.Floors).FirstOrDefaultAsync(b => b.Id == buildingId, ct)
            ?? throw new NotFoundException(BuildingNotFound);
        // Сохраняет только человек, проверивший предложение.
        if (!request.Confirmed)
            throw new BusinessRuleException("Проверьте данные и подтвердите сохранение");
        Validate(request);
        // Помощник заполняет только новый дом: существующие квартиры (с бронями и сделками) он не трогает. Пустые этажи
        // (форма «Новый дом» создаёт их сразу) используются, пустые этажи выше новой этажности удаляются.
        if (await db.Apartments.IgnoreQueryFilters().AnyAsync(a => a.Floor.BuildingId == building.Id, ct))
            throw new ConflictException("В доме уже есть квартиры: 3D-помощник заполняет только новый дом");
        db.Floors.RemoveRange(building.Floors.Where(f => f.Number > request.FloorsCount));
        var floors = building.Floors.Where(f => f.Number <= request.FloorsCount).ToDictionary(f => f.Number);

        var before = new { building.FloorsCount, building.FloorHeight, building.IsPublished };
        building.FloorsCount = request.FloorsCount;
        if (request.FloorHeight is { } height)
            building.FloorHeight = height;
        // Публикация — отдельное явное действие: дом с новыми квартирами скрыт с сайта, пока его не опубликуют.
        building.IsPublished = false;

        var apartments = request.Apartments.OrderBy(a => a.Slot).ToList();
        var currency = request.Currency ?? building.PriceCurrency;
        var number = 0;
        for (var n = request.FirstResidentialFloor; n <= request.FloorsCount; n++)
        {
            if (!floors.TryGetValue(n, out var floor))
            {
                floor = new Floor { BuildingId = building.Id, Number = n };
                db.Floors.Add(floor);
            }
            for (var slot = 0; slot < apartments.Count; slot++)
            {
                var a = apartments[slot];
                var apartment = new Apartment { Floor = floor, BuildingId = building.Id, Number = ++number, Rooms = a.Rooms, PlanSlot = slot };
                apartment.SetPricing(a.Area, request.PricePerM2, currency);
                db.Apartments.Add(apartment);
            }
        }

        audit.Record(nameof(Building), building.Id, AppliedAction, before, new
        {
            request.FloorsCount, request.FirstResidentialFloor, request.FloorHeight, request.PricePerM2, Currency = currency,
            Apartments = apartments.Select(a => new { a.Slot, a.Rooms, a.Area }), Created = number, IsPublished = false
        }, building.OrganizationId);
        await db.SaveChangesAsync(ct);
        await cache.InvalidateAsync(ct);
        logger.LogInformation("3D-помощник: дом {BuildingId} заполнен ({Count} квартир), пользователь {UserId}", building.Id, number, currentUser.UserId);

        return new ApplyBuilding3dResult(building.Id, request.FloorsCount - request.FirstResidentialFloor + 1, number, false);
    }

    private static void Validate(ApplyBuilding3dRequest r)
    {
        if (r.FloorsCount is < 1 or > Building3dMapper.MaxFloors)
            throw new BusinessRuleException($"Этажей — от 1 до {Building3dMapper.MaxFloors}");
        if (r.FirstResidentialFloor < Building3dMapper.MinFirstFloor || r.FirstResidentialFloor > Math.Min(Building3dMapper.MaxFirstFloor, r.FloorsCount))
            throw new BusinessRuleException("Первый жилой этаж — от 1 до 5 и не выше последнего");
        if (r.FloorHeight is { } h && (h < Building3dMapper.MinFloorHeight || h > Building3dMapper.MaxFloorHeight))
            throw new BusinessRuleException("Высота этажа — от 2,5 до 4,5 м");
        if (r.PricePerM2 <= 0)
            throw new BusinessRuleException("Укажите цену за м²");
        if (r.Apartments is not { Count: >= 1 and <= Building3dMapper.MaxApartmentsPerFloor })
            throw new BusinessRuleException($"Квартир на этаже — от 1 до {Building3dMapper.MaxApartmentsPerFloor}");
        if (r.Apartments.Select(a => a.Slot).Distinct().Count() != r.Apartments.Count)
            throw new BusinessRuleException("Позиции квартир на этаже повторяются");
        foreach (var a in r.Apartments)
        {
            if (a.Rooms is < 0 or > Building3dMapper.MaxRooms)
                throw new BusinessRuleException("Комнат — от 0 (студия) до 6");
            if (a.Area < Building3dMapper.MinArea || a.Area > Building3dMapper.MaxArea)
                throw new BusinessRuleException("Площадь квартиры — от 15 до 400 м²");
        }
    }

    private Task<int> UsedTodayAsync(Guid organizationId, CancellationToken ct)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var dayStart = DateTime.SpecifyKind(DushanbeTime.Today(now).ToDateTime(TimeOnly.MinValue) - DushanbeTime.Offset, DateTimeKind.Utc);
        return db.AuditLogs.IgnoreQueryFilters()
            .CountAsync(a => a.OrganizationId == organizationId && a.Action == AnalyzedAction && a.At >= dayStart, ct);
    }
}
