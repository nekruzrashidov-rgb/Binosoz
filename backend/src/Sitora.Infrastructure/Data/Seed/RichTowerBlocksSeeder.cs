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
// Форма блоков — «Мавҷ» (решение владельца 25.12, PROMPT_RICH_TOWER_MAKSIMUM, отменяет прямоугольники 24.12): два крыла по
// 16 м, у каждого свой подъезд, лифты и лестница (RichTowerWings, WingMath). Блоки стоят веером вокруг двора, открытого на юг:
// A (22 этажа) — на западе, B (20) — на севере, C (20) — на востоке. Площади, комнаты, номера и цены квартир — прежние
// (Areas, Rooms, TopAreas, Terraces, Shops), длина крыла подобрана под них.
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
    public record BlockSpec(string Code, int Floors, int SortOrder, RichTowerWings.Spot Spot, int TopFrom,
        decimal[] Areas, int[] Rooms, decimal[] TopAreas, decimal[] Terraces, decimal[] Shops, int StartSlot, int TopStartSlot,
        RichTowerWings.Rows Typical, RichTowerWings.Rows Penthouses, RichTowerWings.Rows Commerce)
    {
        public BuildingWings Wings { get; } = RichTowerWings.Build(Areas, TopAreas, Shops, Typical, Penthouses, Commerce, TopFrom);
        public double[][] Footprint => RichTowerWings.Outline(Wings, Wings.Floors[1]);
        public double[][] Top => RichTowerWings.Outline(Wings, Wings.Floors[2]);
        public SitePlacement Position => RichTowerWings.Place(Wings, Spot);
    }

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

    // Spot — середина ядра блока на участке: по промпту A (−68; −30), B (2; −60), C (75; −30); сдвинуты на 3–8 м, чтобы между
    // стенами соседних блоков было не меньше 25 м (docs/DECISIONS.md, «Форма Мавҷ: два крыла»).
    public static readonly BlockSpec[] Blocks =
    [
        new("A", 22, 1, new(-76, -30, -70), 22,
            [41.7m, 154m, 67.6m, 47.9m, 158.7m, 32m, 60.5m, 153m], [1, 4, 2, 1, 4, 0, 2, 4],
            [167.9m, 178.4m, 178.4m, 174.9m], [41.2m, 43.8m, 43.8m, 42.9m], [161.5m, 107.7m, 134.6m, 161.5m, 107.7m, 134.6m], 4, 1,
            new([7, 3], [2, 6, 0, 5], [4], [1]), new([3], [0], [1], [2]), new([0, 3, 2], [], [1, 5, 4], [])),
        new("B", 20, 2, new(-3, -60, 0), 20,
            [41.1m, 51.1m, 160m, 108.4m, 28.4m, 51.9m, 158.6m, 94.9m], [1, 1, 4, 3, 0, 1, 4, 3],
            [184m, 184m, 184m, 184m], [39.8m, 39.8m, 39.8m, 39.8m], [157.2m, 104.8m, 131m, 157.2m, 104.8m, 131m], 5, 2,
            new([7, 5, 0], [6], [3, 1, 4], [2]), new([0], [1], [2], [3]), new([0, 1, 2], [], [3, 4, 5], [])),
        new("C", 20, 3, new(78, -30, 70), 20,
            [49m, 178m, 109.5m, 77.3m, 77.2m, 109.5m, 177.7m, 47.4m], [1, 4, 3, 2, 2, 3, 4, 1],
            [161.8m, 211.6m, 228.2m, 228.2m], [26.5m, 34.6m, 37.3m, 37.3m], [187.6m, 125.1m, 156.3m, 187.6m, 125.1m, 156.3m], 6, 2,
            new([6, 7], [2, 5], [3, 4, 0], [1]), new([2], [3], [1], [0]), new([0, 3, 1], [], [2, 5, 4], [])),
    ];

    // Контуры прежней формы (прямоугольники 24.12): по ним сидер узнаёт блок, который застройщик не менял.
    public static readonly IReadOnlyDictionary<string, double[][]> OldFootprints = new Dictionary<string, double[][]> { ["A"] = Rect(61), ["B"] = Rect(61.6), ["C"] = Rect(70.4) };

    private static double[][] Rect(double length) => [[0, 0], [length, 0], [length, 16], [0, 16]];

    // Участок и двор (концепт): детская площадка и мини-футбольное поле — только потому, что они есть в удобствах блоков.
    // Генплан (PROMPT_GENPLAN_PODYEZD, PR А, docs/DECISIONS.md «Генплан с территорией»): улицы вокруг участка — там же, где их
    // рисует 3D-тур (оси в 6 м от края площади вокруг участка, ширина 12 м); главная — южная, улица из адреса ЖК; въезд к
    // рампе с улицы; тротуары вдоль фасадов во двор и крыльцо каждого из шести подъездов (RichTowerWings.Zones); ограждение по
    // контуру участка — двор закрытый (closed_yard). Детская площадка — посередине между улицами, рампа — в дальнем от неё
    // углу. Стройплощадки нет: даты «до» в данных нет. Полный двор — этап 5 PROMPT_RICH_TOWER_MAKSIMUM.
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
            new SiteZone { Kind = "lawn", Polygon = [[-56, -42], [54, -42], [54, 4], [-56, 4]] },
            new SiteZone { Kind = "football_field", Polygon = [[-21, -30], [21, -30], [21, -8], [-21, -8]] },
            new SiteZone { Kind = "playground", Polygon = [[-48, -33], [-30, -33], [-30, -19], [-48, -19]] },
            new SiteZone { Kind = "path", Polygon = [[-72, 8], [72, 8], [72, 12], [-72, 12]] },
            .. Blocks.SelectMany(b => RichTowerWings.Zones(b.Wings, b.Position)),
            new SiteZone { Kind = "parking_ramp", Polygon = [[56, 14], [70, 14], [70, 22], [56, 22]] },
            new SiteZone { Kind = "driveway", Polygon = [[56, 22], [70, 22], [70, 25], [56, 25]] },
            new SiteZone { Kind = "fence", Polygon = [[-100, -75], [105, -75], [105, 22], [-100, 22]] },
        ]
    };

    // Планы участка прежних версий сидера (до генплана и с прямоугольными блоками 24.12): их seed.sql и сидер заменяют на
    // SitePlan(); изменённый застройщиком — нет.
    public static IReadOnlyList<object> OldSitePlans() =>
    [
        new
        {
            boundary = new[] { new double[] { -100, -75 }, [105, -75], [105, 22], [-100, 22] },
            zones = new object[]
            {
                new { kind = "football_field", polygon = Box(-6, -30, 36, -8) },
                new { kind = "playground", polygon = Box(-42, -32, -24, -18) },
                new { kind = "lawn", polygon = Box(-46, -36, 48, 6) },
                new { kind = "path", polygon = Box(-46, 8, 48, 12) },
                new { kind = "parking_ramp", polygon = Box(-12, 14, 2, 22) },
            },
        },
        new SitePlan
        {
            Boundary = [[-100, -75], [105, -75], [105, 22], [-100, 22]],
            Zones =
            [
                new SiteZone { Kind = "road", Polygon = Box(-115, 25, 120, 37), Main = true,
                    NameRu = "ул. Немата Карабаева", NameTg = "кӯчаи Немат Қарабоев", NameEn = "Nemat Karabaev Street" },
                new SiteZone { Kind = "road", Polygon = Box(-115, -90, 120, -78) },
                new SiteZone { Kind = "road", Polygon = Box(-115, -90, -103, 37) },
                new SiteZone { Kind = "road", Polygon = Box(108, -90, 120, 37) },
                new SiteZone { Kind = "lawn", Polygon = Box(-46, -36, 48, 6) },
                new SiteZone { Kind = "football_field", Polygon = Box(-6, -30, 36, -8) },
                new SiteZone { Kind = "playground", Polygon = Box(-53, -36, -35, -22) },
                new SiteZone { Kind = "path", Polygon = Box(-46, 8, 48, 12) },
                new SiteZone { Kind = "sidewalk", Polygon = Box(-56.8, -66, -54.8, -5) },
                new SiteZone { Kind = "sidewalk", Polygon = Box(-30.8, -55, 30.8, -53) },
                new SiteZone { Kind = "sidewalk", Polygon = Box(54.8, -68, 56.8, 2.4) },
                new SiteZone { Kind = "entrance", Polygon = Box(-56.8, -37.5, -53.8, -33.5) },
                new SiteZone { Kind = "entrance", Polygon = Box(-2, -55, 2, -52) },
                new SiteZone { Kind = "entrance", Polygon = Box(53.8, -34.8, 56.8, -30.8) },
                new SiteZone { Kind = "parking_ramp", Polygon = Box(-12, 14, 2, 22) },
                new SiteZone { Kind = "driveway", Polygon = Box(-12, 22, 2, 25) },
                new SiteZone { Kind = "fence", Polygon = Box(-100, -75, 105, 22) },
            ],
        },
    ];

    private static List<double[]> Box(double x0, double y0, double x1, double y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

    public static readonly string[] Amenities = ["underground_parking", "closed_yard", "playground", "football_field", "elevators", "landscaping", "commercial"];

    private const int RandomSeed = 20261126;

    // Подземный паркинг −1/−2 под каждым блоком, по 28 мест на уровень; 1–2 этажи — 6 магазинов на этаж; два подъезда, в каждом 4 лифта
    // (один — для перевозки пожарных подразделений).
    public const int ParkingLevels = 2, ParkingSpotsPerLevel = 28, CommercialFloors = 2, Entrances = 2, LiftsPerEntrance = 4, Elevators = Entrances * LiftsPerEntrance;
    public const decimal ParkingSpotArea = 13.25m;

    [SuppressMessage("Security", "CA5394", Justification = "Генератор с фиксированным зерном нужен для одинаковых статусов квартир при каждом запуске; к безопасности отношения не имеет.")]
    public static async Task SeedAsync(AppDbContext db, IAuditService audit, ILogger logger)
    {
        var organization = await db.Organizations.IgnoreQueryFilters().FirstOrDefaultAsync(o => o.Id == Organization.DefaultId);
        if (organization is null)
            return;
        if (await db.Buildings.IgnoreQueryFilters().AnyAsync(b => b.OrganizationId == organization.Id && b.BlockCode != null))
        {
            await UpgradeAsync(db, audit, organization, logger);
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

    // База, созданная прежней версией сидера (Development): блоки прежней формы — на два крыла, план участка — на новый. Блок
    // или план, изменённые застройщиком, не трогаются; площади квартир сверяются с сидом (±3 %), квартиры и сделки те же.
    private static async Task UpgradeAsync(AppDbContext db, IAuditService audit, Organization organization, ILogger logger)
    {
        var web = new System.Text.Json.JsonSerializerOptions(System.Text.Json.JsonSerializerDefaults.Web);
        string Json(object? o) => System.Text.Json.JsonSerializer.Serialize(o, web);
        var changed = false;
        foreach (var spec in Blocks)
        {
            var b = await db.Buildings.IgnoreQueryFilters().Include(x => x.Floors).ThenInclude(f => f.Apartments)
                .FirstOrDefaultAsync(x => x.OrganizationId == organization.Id && x.BlockCode == spec.Code);
            if (b is null || b.Wings is not null || Json(b.Footprint) != Json(OldFootprints[spec.Code])) continue;
            var sample = NewBlock(spec, organization.Id, null);
            var homes = b.Floors.SelectMany(f => f.Apartments.Where(a => a.Kind is ApartmentKind.Residential or ApartmentKind.Penthouse).Select(a => (f.Number, Apt: a))).ToList();
            var areas = sample.Floors.SelectMany(f => f.Apartments.Select(a => (Key: (f.Number, a.PlanSlot, a.Kind), a.Area))).ToDictionary(x => x.Key, x => x.Area);
            if (homes.Any(h => !areas.TryGetValue((h.Number, h.Apt.PlanSlot, h.Apt.Kind), out var area) || Math.Abs(h.Apt.Area - area) > area * 0.03m))
            {
                logger.LogWarning("Блок {Block}: площади квартир отличаются от сида больше чем на 3 % — форма не изменена", spec.Code);
                continue;
            }
            var before = FormSnapshot(b);
            (b.Footprint, b.Setbacks, b.SitePosition, b.Wings) = (sample.Footprint, sample.Setbacks, sample.SitePosition, sample.Wings);
            (b.ElevatorsCount, b.EntrancesCount, b.LiftsPerEntrance, b.TourDataVerifiedAt) = (Elevators, Entrances, LiftsPerEntrance, null);
            foreach (var f in b.Floors)
                foreach (var a in f.Apartments)
                    a.Entrance = WingMath.EntranceOf(b.Wings, f.Number, a.PlanSlot);
            audit.Record(nameof(Building), b.Id, "Updated", before, FormSnapshot(b), organization.Id);
            changed = true;
        }
        if (organization.SitePlan is { } old && OldSitePlans().Any(p => SamePlan(old, p)))
        {
            organization.SitePlan = SitePlan();
            audit.Record(nameof(Organization), organization.Id, "SitePlanUpdated", new { old.Boundary, old.Zones },
                new { organization.SitePlan.Boundary, organization.SitePlan.Zones, Source = "seed", Reason = "форма «Мавҷ»: два подъезда у блока" }, organization.Id);
            changed = true;
        }
        if (changed) await db.SaveChangesAsync();

        static object FormSnapshot(Building b) => new { b.Footprint, b.Setbacks, b.SitePosition, b.Wings, b.ElevatorsCount, b.EntrancesCount, b.LiftsPerEntrance, b.TourDataVerifiedAt };
        // план первой версии записан без пустых полей: сравнивается то, что в нём есть
        bool SamePlan(SitePlan plan, object sample) => Json(plan) == Json(System.Text.Json.JsonSerializer.Deserialize<SitePlan>(Json(sample), web));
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
                Wings = spec.Wings,
                Setbacks = [new BuildingSetback { FromFloor = spec.TopFrom, Footprint = spec.Top.Select(p => p.ToArray()).ToList(), PlanDepth = RichTowerWings.PenthouseDepth }],
                Amenities = [.. Amenities],
                // Цена за м² по этажам в USD (PriceDefaults): 3–6 — 1 200, 7–19 — до 900, выше — 900, пентхаусы — 1 400.
                PriceCurrency = PriceDefaults.Currency,
                PriceSteps = PriceDefaults.Steps(spec.Floors),
                PenthousePricePerM2 = PriceDefaults.PenthousePricePerM2,
                CommercialPricePerM2 = PriceDefaults.CommercialPricePerM2,
                ParkingSpotPrice = PriceDefaults.ParkingSpotPrice,
                ElevatorsCount = Elevators,
                EntrancesCount = Entrances,
                LiftsPerEntrance = LiftsPerEntrance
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
            foreach (var f in building.Floors)
                foreach (var a in f.Apartments)
                    a.Entrance = WingMath.EntranceOf(spec.Wings, f.Number, a.PlanSlot);
            building.PlannedApartments = building.Floors.Sum(f => f.Apartments.Count(a => a.Kind is ApartmentKind.Residential or ApartmentKind.Penthouse));
            return building;
        }
    }
}
