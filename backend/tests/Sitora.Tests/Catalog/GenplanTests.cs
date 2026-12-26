using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.Entities;
using Sitora.Infrastructure.Data.Seed;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Catalog;

// Генплан с территорией (PROMPT_GENPLAN_PODYEZD, PR А): новые виды зон, зона вне участка и в доме — 422, менеджер — 403,
// расстояние от детской площадки — одинаково на сервере и на сайте (genplan-golden.json), сид без нарушений.
public class GenplanTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private static readonly double[][] Boundary = [[-100, -75], [105, -75], [105, 22], [-100, 22]];

    private static async Task<string> CodeAsync(HttpResponseMessage r)
    {
        var body = await r.Content.ReadFromJsonAsync<JsonElement>();
        var code = body.GetProperty("code").GetString()!;
        if (code == "validation_failed" && Sitora.WebApi.Errors.ErrorCatalog.TryFind(body.GetProperty("detail").GetString(), out var entry, out _)) code = entry.Code;
        return code;
    }

    [Fact]
    public async Task SitePlan_ZoneOutside422_InBuilding422_RoadOutsideOk_Manager403_Audited()
    {
        var admin = await factory.CreateAdminClientAsync();
        var before = await factory.WithDbAsync(db => db.Organizations.Where(o => o.Id == Organization.DefaultId).Select(o => o.SitePlan).FirstAsync());
        try
        {
            object Zone(string kind, double[][] p) => new { kind, polygon = p };
            // детская площадка за контуром участка — 422
            var outside = await admin.PutAsJsonAsync("/api/v1/owner/site-plan", new { boundary = Boundary, zones = new[] { Zone("playground", [[100, 0], [120, 0], [120, 10], [100, 10]]) } });
            Assert.Equal(HttpStatusCode.UnprocessableEntity, outside.StatusCode);
            Assert.Equal("site_zone_outside", await CodeAsync(outside));
            // газон, заходящий в левое крыло и ядро блока B (x −36…3, y −66…−50) — 422
            var inHouse = await admin.PutAsJsonAsync("/api/v1/owner/site-plan", new { boundary = Boundary, zones = new[] { Zone("lawn", [[-10, -60], [10, -60], [10, -40], [-10, -40]]) } });
            Assert.Equal(HttpStatusCode.UnprocessableEntity, inHouse.StatusCode);
            Assert.Equal("site_zone_in_building", await CodeAsync(inHouse));
            // главной может быть только дорога; дата «до» — только у стройплощадки
            var mainLawn = await admin.PutAsJsonAsync("/api/v1/owner/site-plan", new { boundary = Boundary, zones = new[] { new { kind = "lawn", polygon = new[] { new double[] { 0, 0 }, [5, 0], [5, 5] }, main = true } } });
            Assert.Equal("main_zone_not_road", await CodeAsync(mainLawn));
            // дорога за участком, вход у дома, ограждение по контуру, стройплощадка с датой — можно
            var ok = await admin.PutAsJsonAsync("/api/v1/owner/site-plan", new
            {
                boundary = Boundary, playgroundMinDistanceM = 25,
                zones = new object[]
                {
                    new { kind = "road", polygon = new[] { new double[] { -115, 25 }, [120, 25], [120, 37], [-115, 37] }, main = true, nameRu = "ул. Тестовая" },
                    Zone("entrance", [[-2, -55], [2, -55], [2, -52], [-2, -52]]),
                    Zone("fence", Boundary),
                    new { kind = "construction", polygon = new[] { new double[] { 60, 8 }, [100, 8], [100, 20], [60, 20] }, until = "2027-06-30" },
                    Zone("playground", [[-48, -33], [-30, -33], [-30, -19], [-48, -19]]),
                },
            });
            Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
            var brand = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/v1/public/brand?slug=nekruz");
            Assert.Equal(44, brand.GetProperty("playgroundToRoadM").GetDouble(), 2); // до южной улицы (северной в этом плане нет)
            var road = brand.GetProperty("sitePlan").GetProperty("zones")[0];
            Assert.True(road.GetProperty("main").GetBoolean());
            Assert.Equal("ул. Тестовая", road.GetProperty("nameRu").GetString());
            Assert.Equal(25, brand.GetProperty("sitePlan").GetProperty("playgroundMinDistanceM").GetDouble());
            var afters = await factory.WithDbAsync(db => db.AuditLogs.Where(a => a.Action == "SitePlanUpdated").Select(a => a.After).ToListAsync());
            Assert.Contains(afters, a => a != null && a.Contains("Тестовая", StringComparison.Ordinal));
            // менеджер генплан не меняет
            Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateManagerClientAsync()).PutAsJsonAsync("/api/v1/owner/site-plan", new { boundary = Boundary })).StatusCode);
        }
        finally
        {
            await factory.WithDbAsync(async db => { var o = await db.Organizations.FirstAsync(x => x.Id == Organization.DefaultId); o.SitePlan = before; await db.SaveChangesAsync(); return 0; });
        }
    }

    // Сид Rich Tower: зоны в участке и не в домах; площадка посередине между улицами — 44 м до машин.
    [Fact]
    public void Seed_SitePlan_HasNoViolations_PlaygroundFarFromCars()
    {
        var rings = RichTowerBlocksSeeder.Blocks.Select(s => RichTowerBlocksSeeder.NewBlock(s, Organization.DefaultId, null))
            .Select(b => PlanGeometry.Place(PlanGeometry.Expand(b.Footprint!), b.SitePosition!.X, b.SitePosition.Y, b.SitePosition.RotationDeg)).ToList();
        var plan = RichTowerBlocksSeeder.SitePlan();
        Assert.Empty(SiteMath.Violations(plan, rings));
        Assert.Single(plan.Zones, z => z.Kind == "road" && z.Main);
        Assert.Equal(6, plan.Zones.Count(z => z.Kind == "entrance")); // два подъезда у блока
        var d = SiteMath.Distances(plan);
        Assert.True(d.ToCars > 34, $"площадка {d.ToCars} м от машин");
    }

    // Мок e2e и данные чертежей берут план участка из сида: frontend/tools/e2e/tests/site-plan.json = SitePlan() сида
    // (UPDATE_SITE_PLAN=1 dotnet test --filter SitePlanJson — переписать файл).
    [Fact]
    public void SitePlanJson_MatchesTheSeed() => MatchesTheFile("site-plan.json", RichTowerBlocksSeeder.SitePlan());

    // Блоки сида для мока e2e — контур, уступ, место, крылья и подъезды: blocks.json (обновляется так же).
    [Fact]
    public void BlocksJson_SitePlanJson_MatchTheSeed() => MatchesTheFile("blocks.json", RichTowerBlocksSeeder.Blocks
        .Select(s => RichTowerBlocksSeeder.NewBlock(s, Organization.DefaultId, null))
        .Select(b => new { b.BlockCode, b.FloorsCount, b.Footprint, b.SitePosition, b.Setbacks, b.Wings, b.ElevatorsCount, b.EntrancesCount, b.LiftsPerEntrance }).ToList());

    private static void MatchesTheFile<T>(string name, T data)
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null && !File.Exists(Path.Combine(dir.FullName, "CLAUDE.md"))) dir = dir.Parent;
        var file = Path.Combine(dir!.FullName, "frontend", "tools", "e2e", "tests", name);
        var json = JsonSerializer.Serialize(data, new JsonSerializerOptions(JsonSerializerDefaults.Web)
        {
            DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingDefault,
            Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        }) + "\n";
        if (Environment.GetEnvironmentVariable("UPDATE_SITE_PLAN") == "1") { File.WriteAllText(file, json); return; }
        Assert.Equal(json, File.ReadAllText(file).Replace("\r\n", "\n", StringComparison.Ordinal));
    }

    // Сайт и сервер считают расстояние одинаково: общий пример genplan-golden.json.
    [Fact]
    public void Distances_MatchTheGolden()
    {
        var dir = Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "Catalog");
        using var doc = JsonDocument.Parse(File.ReadAllText(Path.Combine(dir, "genplan-golden.json")));
        var web = new JsonSerializerOptions(JsonSerializerDefaults.Web);
        foreach (var c in doc.RootElement.GetProperty("cases").EnumerateArray())
        {
            var plan = c.TryGetProperty("seed", out _) ? RichTowerBlocksSeeder.SitePlan()
                : new SitePlan { Boundary = [.. Boundary], Zones = c.GetProperty("zones").Deserialize<List<SiteZone>>(web)! };
            var d = SiteMath.Distances(plan);
            double? Want(string k) => c.GetProperty(k).ValueKind == JsonValueKind.Null ? null : c.GetProperty(k).GetDouble();
            var name = c.GetProperty("name").GetString();
            Assert.True(Want("toRoad") == d.ToRoad, $"{name}: до дороги {d.ToRoad}, ждали {Want("toRoad")}");
            Assert.True(Want("toCars") == d.ToCars, $"{name}: до машин {d.ToCars}, ждали {Want("toCars")}");
        }
    }
}
