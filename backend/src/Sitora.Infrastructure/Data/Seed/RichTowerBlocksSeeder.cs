using System.Diagnostics.CodeAnalysis;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Sitora.Domain.Common;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Interfaces;

namespace Sitora.Infrastructure.Data.Seed;

// ЖК «Rich Tower» — три блока на одном участке (docs/DECISIONS.md, «Rich Tower: 3 блока»). Это КОНЦЕПТ до проекта
// застройщика: формы, места, этажность и планировки — данные, их меняют в CRM («Каталог» → блок → «Форма и место на
// участке»), сайт везде подписывает «Визуализация, концепт — не проектная документация».
// Форма блоков — простая, как у настоящих жилых домов (решение владельца 24.12, PROMPT_FORMA_CHATGPT v2, отменяет 22.12):
// каждый блок — прямоугольник 16 м в глубину, коридорная секция (два ряда квартир глубиной 7 м, коридор 2 м, лифты и
// лестница в середине, PlanGenerator.Section). Блоки стоят буквой «П» вокруг общего двора: A (22 этажа) — на западе, B (20) —
// на севере, C (20) — на востоке. Площади, комнаты, номера и цены квартир — прежние (Areas, Rooms, TopAreas, Terraces, Shops
// — как было до 24.12), длина блока подобрана под них; уступ пентхаусов — тот же прямоугольник, короче с торцов.
// Работает в Development; на проде те же блоки создаёт backend/scripts/seed.sql (RichTowerBlocksSql). Блоки уже есть — ничего не меняет.
public static class RichTowerBlocksSeeder
{
    public const string ConceptNoteRu = "Концепт: форма, расположение и планировки блока — визуализация до проекта застройщика, не проектная документация.";
    public const string ConceptNoteTg = "Консепсия: шакл, ҷойгиршавӣ ва нақшаҳои блок — визуализатсия то лоиҳаи сохтмончӣ, ҳуҷҷати лоиҳавӣ нест.";
    public const string ConceptNoteEn = "Concept: the block's shape, placement and layouts are a visualisation before the developer's project, not design documentation.";

    // Areas/Rooms — квартиры типового этажа по порядку раскладки (PlanSlot): площадь и комнаты, в реальной типологии (студия
    // 26–36 м², 1-комн. 38–52, 2-комн. 58–78, 3-комн. 82–110, 4-комн. 115–160; в блоке C крупнее — решение владельца). Top* —
    // последний этаж: контур уступа и 4 пентхауса (площади, террасы — терраса в площадь не входит). Shops — магазины 1–2 этажей.
    // Площади заданы явно: форма блока их не меняет (решение владельца 24.12).
    public record BlockSpec(string Code, int Floors, int SortOrder, double[][] Footprint, SitePlacement Position, int TopFrom, double[][] Top,
        decimal[] Areas, int[] Rooms, decimal[] TopAreas, decimal[] Terraces, decimal[] Shops, int StartSlot, int TopStartSlot);

    // Комнат у квартиры: по площади (студия до 37 м², 1-комн. до 56, 2-комн. до 80, 3-комн. до 113, больше — 4) и не больше,
    // чем помещается вдоль полосы (длина по средней линии, PlanGenerator.Length): на жилую комнату ~3 м плюс кухня и санузел ≈ 5,5 м.
    public static int RoomsFor(decimal area, double facade)
    {
        var byArea = area < 37 ? 0 : area < 56 ? 1 : area < 80 ? 2 : area < 113 ? 3 : 4;
        var byFacade = facade < 5 ? 0 : (int)Math.Clamp(Math.Floor((facade - 5.5) / 3) + 1, 1, 4);
        return Math.Min(byArea, byFacade);
    }

    // Нумерация (docs/DECISIONS.md): квартиры блока — 1…N подряд с 3-го этажа снизу вверх, на этаже по часовой стрелке
    // от квартиры у лифтового холла (StartSlot — ближайшая к ядру позиция раскладки, TopStartSlot — на этаже пентхаусов);
    // пентхаусы продолжают нумерацию. Магазины — своя нумерация Н-1…, машино-места — М-1… по паркингу блока.
    public static int OrderOnFloor(int slot, int start, int count) => ((slot - start) % count + count) % count;

    // Контуры — метры, обход по часовой стрелке на плане (x вправо, y вниз), первая вершина — начало раскладки квартир.
    public static readonly BlockSpec[] Blocks =
    [
        new("A", 22, 1, Rect(0, 61), new SitePlacement { X = -56.8, Y = -66, RotationDeg = 90 }, 22, Rect(2.25, 58.75),
            [41.7m, 154m, 67.6m, 47.9m, 158.7m, 32m, 60.5m, 153m], [1, 4, 2, 1, 4, 0, 2, 4],
            [167.9m, 178.4m, 178.4m, 174.9m], [41.2m, 43.8m, 43.8m, 42.9m], [161.5m, 107.7m, 134.6m, 161.5m, 107.7m, 134.6m], 4, 1),
        new("B", 20, 2, Rect(0, 61.6), new SitePlacement { X = -30.8, Y = -71, RotationDeg = 0 }, 20, Rect(1, 60.6),
            [41.1m, 51.1m, 160m, 108.4m, 28.4m, 51.9m, 158.6m, 94.9m], [1, 1, 4, 3, 0, 1, 4, 3],
            [184m, 184m, 184m, 184m], [39.8m, 39.8m, 39.8m, 39.8m], [157.2m, 104.8m, 131m, 157.2m, 104.8m, 131m], 5, 2),
        new("C", 20, 3, Rect(0, 70.4), new SitePlacement { X = 72.8, Y = -68, RotationDeg = 90 }, 20, Rect(1, 69.4),
            [49m, 178m, 109.5m, 77.3m, 77.2m, 109.5m, 177.7m, 47.4m], [1, 4, 3, 2, 2, 3, 4, 1],
            [161.8m, 211.6m, 228.2m, 228.2m], [26.5m, 34.6m, 37.3m, 37.3m], [187.6m, 125.1m, 156.3m, 187.6m, 125.1m, 156.3m], 6, 2),
    ];

    // Глубина корпуса (м): коридорная секция — две квартиры по 7 м и коридор 2 м (решение владельца 24.12).
    public const double BlockWidth = 16;

    // Прямоугольник блока от x0 до x1 вдоль длины, глубиной BlockWidth; обход по часовой (x вправо, y вниз).
    private static double[][] Rect(double x0, double x1) => [[x0, 0], [x1, 0], [x1, BlockWidth], [x0, BlockWidth]];

    // Участок и двор (концепт): детская площадка и мини-футбольное поле — только потому, что они есть в удобствах блоков.
    // Генплан (PROMPT_GENPLAN_PODYEZD, PR А, docs/DECISIONS.md «Генплан с территорией»): улицы вокруг участка — там же, где их
    // рисует 3D-тур (оси в 6 м от края площади вокруг участка, ширина 12 м); главная — южная, улица из адреса ЖК; въезд к
    // рампе с улицы; тротуары вдоль фасадов во двор и входы в подъезды (середина длинного фасада, как дверь в туре);
    // ограждение по контуру участка — двор закрытый (closed_yard). Детская площадка — во дворе на месте, которое находит
    // «Сдвинуть» CRM (S.genplan.movePlayground): 42 м до северной улицы и до рампы (было 34 м до рампы). Стройплощадки
    // нет: даты «до» в данных нет.
    public static SitePlan SitePlan() => new()
    {
        Boundary = [[-100, -75], [105, -75], [105, 22], [-100, 22]],
        Zones =
        [
            new SiteZone { Kind = "road", Polygon = [[-115, 25], [120, 25], [120, 37], [-115, 37]], Main = true,
                NameRu = "ул. Немата Карабаева", NameTg = "кӯчаи Немат Қарабоев", NameEn = "Nemat Karabaev Street" },
            new SiteZone { Kind = "road", Polygon = [[-115, -90], [120, -90], [120, -78], [-115, -78]] },
            new SiteZone { Kind = "road", Polygon = [[-115, -90], [-103, -90], [-103, 37], [-115, 37]] },
            new SiteZone { Kind = "road", Polygon = [[108, -90], [120, -90], [120, 37], [108, 37]] },
            new SiteZone { Kind = "lawn", Polygon = [[-46, -36], [48, -36], [48, 6], [-46, 6]] },
            new SiteZone { Kind = "football_field", Polygon = [[-6, -30], [36, -30], [36, -8], [-6, -8]] },
            new SiteZone { Kind = "playground", Polygon = [[-53, -36], [-35, -36], [-35, -22], [-53, -22]] },
            new SiteZone { Kind = "path", Polygon = [[-46, 8], [48, 8], [48, 12], [-46, 12]] },
            new SiteZone { Kind = "sidewalk", Polygon = [[-56.8, -66], [-54.8, -66], [-54.8, -5], [-56.8, -5]] },
            new SiteZone { Kind = "sidewalk", Polygon = [[-30.8, -55], [30.8, -55], [30.8, -53], [-30.8, -53]] },
            new SiteZone { Kind = "sidewalk", Polygon = [[54.8, -68], [56.8, -68], [56.8, 2.4], [54.8, 2.4]] },
            new SiteZone { Kind = "entrance", Polygon = [[-56.8, -37.5], [-53.8, -37.5], [-53.8, -33.5], [-56.8, -33.5]] },
            new SiteZone { Kind = "entrance", Polygon = [[-2, -55], [2, -55], [2, -52], [-2, -52]] },
            new SiteZone { Kind = "entrance", Polygon = [[53.8, -34.8], [56.8, -34.8], [56.8, -30.8], [53.8, -30.8]] },
            new SiteZone { Kind = "parking_ramp", Polygon = [[-12, 14], [2, 14], [2, 22], [-12, 22]] },
            new SiteZone { Kind = "driveway", Polygon = [[-12, 22], [2, 22], [2, 25], [-12, 25]] },
            new SiteZone { Kind = "fence", Polygon = [[-100, -75], [105, -75], [105, 22], [-100, 22]] },
        ]
    };

    // План участка прежней версии (до генплана): его seed.sql и сидер заменяют на SitePlan(); изменённый застройщиком — нет.
    public static object OldSitePlan() => new
    {
        boundary = new[] { new double[] { -100, -75 }, [105, -75], [105, 22], [-100, 22] },
        zones = new object[]
        {
            new { kind = "football_field", polygon = new[] { new double[] { -6, -30 }, [36, -30], [36, -8], [-6, -8] } },
            new { kind = "playground", polygon = new[] { new double[] { -42, -32 }, [-24, -32], [-24, -18], [-42, -18] } },
            new { kind = "lawn", polygon = new[] { new double[] { -46, -36 }, [48, -36], [48, 6], [-46, 6] } },
            new { kind = "path", polygon = new[] { new double[] { -46, 8 }, [48, 8], [48, 12], [-46, 12] } },
            new { kind = "parking_ramp", polygon = new[] { new double[] { -12, 14 }, [2, 14], [2, 22], [-12, 22] } },
        },
    };

    public static readonly string[] Amenities = ["underground_parking", "closed_yard", "playground", "football_field", "elevators", "landscaping", "commercial"];

    private const int RandomSeed = 20261126;

    // Подземный паркинг −1/−2 под каждым блоком, по 28 мест на уровень; 1–2 этажи — 6 магазинов на этаж; 3 лифта в блоке.
    public const int ParkingLevels = 2, ParkingSpotsPerLevel = 28, CommercialFloors = 2, Elevators = 3;
    public const decimal ParkingSpotArea = 13.25m;

    [SuppressMessage("Security", "CA5394", Justification = "Генератор с фиксированным зерном нужен для одинаковых статусов квартир при каждом запуске; к безопасности отношения не имеет.")]
    public static async Task SeedAsync(AppDbContext db, IAuditService audit, ILogger logger)
    {
        var organization = await db.Organizations.IgnoreQueryFilters().FirstOrDefaultAsync(o => o.Id == Organization.DefaultId);
        if (organization is null)
            return;
        if (await db.Buildings.IgnoreQueryFilters().AnyAsync(b => b.OrganizationId == organization.Id && b.BlockCode != null))
        {
            // генплан (PROMPT_GENPLAN_PODYEZD): план участка прежней версии сидера — на новый; изменённый застройщиком — нет
            var web = new System.Text.Json.JsonSerializerOptions(System.Text.Json.JsonSerializerDefaults.Web);
            if (organization.SitePlan is { } old && System.Text.Json.JsonSerializer.Serialize(new { boundary = old.Boundary, zones = old.Zones.Select(z => new { kind = z.Kind, polygon = z.Polygon }) }, web)
                == System.Text.Json.JsonSerializer.Serialize(OldSitePlan(), web) && old.Zones.All(z => z.NameRu is null && !z.Main && z.Until is null))
            {
                organization.SitePlan = SitePlan();
                audit.Record(nameof(Organization), organization.Id, "SitePlanUpdated", new { old.Boundary, old.Zones },
                    new { organization.SitePlan.Boundary, organization.SitePlan.Zones, Source = "seed", Reason = "генплан с территорией" }, organization.Id);
                await db.SaveChangesAsync();
            }
            return;
        }

        var random = new Random(RandomSeed);
        foreach (var spec in Blocks)
        {
            var building = NewBlock(spec, organization.Id, random);
            db.Buildings.Add(building);
            audit.Record(nameof(Building), building.Id, "Seeded", null, new { building.NameRu, building.BlockCode, building.FloorsCount, Concept = true }, organization.Id);
        }

        organization.SitePlan ??= SitePlan();
        await db.SaveChangesAsync();
        logger.LogInformation("ЖК {Name}: созданы блоки {Blocks} (концепт)", organization.Name, string.Join(", ", Blocks.Select(b => b.Code)));
    }

    // Блок со всеми этажами и помещениями. random — демо-статусы разработки (часть продана, «под запрос»); null — всё
    // свободно (seed.sql на проде: продаж скрипт не выдумывает).
    [SuppressMessage("Security", "CA5394", Justification = "Генератор с фиксированным зерном нужен для одинаковых статусов квартир при каждом запуске; к безопасности отношения не имеет.")]
    public static Building NewBlock(BlockSpec spec, Guid organizationId, Random? random)
    {
        double Roll() => random?.NextDouble() ?? 0.5;
        bool Sold(double p) => random is not null && Roll() < p;
        {
            var building = new Building
            {
                OrganizationId = organizationId,
                NameRu = "Блок " + spec.Code,
                NameTg = "Блоки " + spec.Code,
                NameEn = "Block " + spec.Code,
                Address = "г. Душанбе, ул. Немата Карабаева, 22",
                FloorsCount = spec.Floors,
                DescriptionRu = ConceptNoteRu,
                DescriptionTg = ConceptNoteTg,
                DescriptionEn = ConceptNoteEn,
                BlockCode = spec.Code,
                SortOrder = spec.SortOrder,
                Footprint = spec.Footprint.Select(p => p.ToArray()).ToList(),
                SitePosition = spec.Position,
                Setbacks = [new BuildingSetback { FromFloor = spec.TopFrom, Footprint = spec.Top.Select(p => p.ToArray()).ToList(), PlanDepth = (BlockWidth - PlanGenerator.SectionCorridor) / 2 }],
                Amenities = [.. Amenities],
                // Цена за м² по этажам в USD (PriceDefaults): 3–6 — 1 200, 7–19 — до 900, выше — 900, пентхаусы — 1 400.
                PriceCurrency = PriceDefaults.Currency,
                PriceSteps = PriceDefaults.Steps(spec.Floors),
                PenthousePricePerM2 = PriceDefaults.PenthousePricePerM2,
                CommercialPricePerM2 = PriceDefaults.CommercialPricePerM2,
                ParkingSpotPrice = PriceDefaults.ParkingSpotPrice,
                ElevatorsCount = Elevators
            };
            // −2 и −1 — подземный паркинг под блоком: машино-места 2,5 × 5,3 м по своей цене.
            for (var level = -ParkingLevels; level <= -1; level++)
            {
                var floor = new Floor { Number = level };
                for (var slot = 0; slot < ParkingSpotsPerLevel; slot++)
                {
                    var spot = new Apartment { Number = (-level - 1) * ParkingSpotsPerLevel + slot + 1, Rooms = 0, PlanSlot = slot, Kind = ApartmentKind.Parking };
                    spot.SetFixedPrice(ParkingSpotArea, PriceDefaults.ParkingSpotPrice, building.PriceCurrency);
                    if (Sold(0.25))
                        spot.Sell();
                    floor.Apartments.Add(spot);
                }
                building.Floors.Add(floor);
            }
            // 1–2 — коммерция: помещения с витринами на улицу вдоль фасада, квартир на них нет.
            var shops = spec.Shops;
            for (var level = 1; level <= CommercialFloors; level++)
            {
                var floor = new Floor { Number = level };
                for (var slot = 0; slot < shops.Length; slot++)
                {
                    var shop = new Apartment { Number = (level - 1) * shops.Length + slot + 1, Rooms = 0, PlanSlot = slot, Kind = ApartmentKind.Commercial };
                    shop.SetPricing(shops[slot], PriceDefaults.CommercialPricePerM2, building.PriceCurrency);
                    if (Sold(0.2))
                        shop.Sell();
                    floor.Apartments.Add(shop);
                }
                building.Floors.Add(floor);
            }
            var areas = spec.Areas;
            var homes = (spec.Floors - CommercialFloors - 1) * areas.Length;
            // Последний этаж — 4 пентхауса по 4 комнаты (гостиная-кухня и 3 спальни) на уступе; терраса — кольцо между контуром
            // блока и контуром уступа, по долям площади; в цену м² терраса не входит.
            {
                var penthouses = spec.TopAreas;
                var floor = new Floor { Number = spec.Floors };
                for (var slot = 0; slot < penthouses.Length; slot++)
                {
                    var penthouse = new Apartment
                    {
                        Number = homes + OrderOnFloor(slot, spec.TopStartSlot, penthouses.Length) + 1, Rooms = 4, PlanSlot = slot, Kind = ApartmentKind.Penthouse,
                        TerraceArea = spec.Terraces[slot]
                    };
                    penthouse.SetPricing(penthouses[slot], PriceDefaults.PenthousePricePerM2, building.PriceCurrency);
                    if (Sold(0.15))
                        penthouse.Sell();
                    floor.Apartments.Add(penthouse);
                }
                building.Floors.Add(floor);
            }
            for (var floorNumber = CommercialFloors + 1; floorNumber < spec.Floors; floorNumber++)
            {
                var floor = new Floor { Number = floorNumber };
                var soldProbability = Math.Max(0, 0.6 - (floorNumber - 1) * 0.04);
                for (var slot = 0; slot < areas.Length; slot++)
                {
                    var (rooms, area) = (spec.Rooms[slot], areas[slot]);
                    var apartment = new Apartment { Number = (floorNumber - CommercialFloors - 1) * areas.Length + OrderOnFloor(slot, spec.StartSlot, areas.Length) + 1, Rooms = rooms, PlanSlot = slot };
                    apartment.SetPricing(area, PriceRules.PricePerM2(building, floorNumber, floorNumber == spec.Floors)!.Value, building.PriceCurrency);
                    if (random is not null)
                    {
                        var roll = random.NextDouble();
                        if (roll < soldProbability)
                            apartment.Sell();
                        else if (roll > 0.97)
                            apartment.SetOnRequest(true);
                    }
                    floor.Apartments.Add(apartment);
                }
                building.Floors.Add(floor);
            }
            building.PlannedApartments = building.Floors.Sum(f => f.Apartments.Count(a => a.Kind is ApartmentKind.Residential or ApartmentKind.Penthouse));
            return building;
        }
    }
}
