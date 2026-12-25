using System.Text.Json;
using Sitora.Domain.Common;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Data.Seed;

namespace Sitora.Tests.Catalog;

// Этапы A–B (PROMPT_3D_PLANS_PRO): у каждой позиции блоков A/B/C своя планировка внутри её контура на этаже. Для всех
// позиций типового этажа и этажа пентхаусов: площадь комнат = площади квартиры (≤ 1 %), проверки без ошибок (прихожая
// ≤ 10 % и ≥ 1,4 м, окно у каждой жилой комнаты, спальни ≥ 9 м² и ≥ 2,6 м, кухня 8–14 м², двери), на этаже 8 разных планов;
// типология сида — в реальных диапазонах; C# и сайт (planirovki-data.js) строят одно и то же (plans-golden.json).
public class PlanGeneratorTests
{
    public sealed record FloorInput(string Block, int Floor, double Depth, double[][] Footprint, double[] Areas, int[] Rooms);

    // Типовой этаж и этаж пентхаусов каждого блока — как их видит сайт: контур этажа, глубина полосы, площади по слотам из API.
    public static IEnumerable<FloorInput> Floors()
    {
        foreach (var spec in RichTowerBlocksSeeder.Blocks)
        {
            var b = RichTowerBlocksSeeder.NewBlock(spec, Guid.NewGuid(), null);
            foreach (var n in new[] { RichTowerBlocksSeeder.CommercialFloors + 1, spec.Floors })
            {
                var homes = b.Floors.Single(f => f.Number == n).Apartments.OrderBy(a => a.PlanSlot).ToList();
                var top = n == spec.Floors;
                yield return new FloorInput(spec.Code, n, (RichTowerBlocksSeeder.BlockWidth - PlanGenerator.SectionCorridor) / 2, top ? spec.Top : spec.Footprint,
                    homes.Select(a => (double)a.Area).ToArray(), homes.Select(a => a.Rooms).ToArray());
            }
        }
    }

    public static TheoryData<string, int> FloorKeys()
    {
        var data = new TheoryData<string, int>();
        foreach (var f in Floors()) data.Add(f.Block, f.Floor);
        return data;
    }

    [Theory]
    [MemberData(nameof(FloorKeys))]
    public void EveryPosition_OwnPlanInsideItsOutline_RulesHold_EightDifferentPlans(string block, int floor)
    {
        var f = Floors().Single(x => x.Block == block && x.Floor == floor);
        var units = PlanGenerator.Band(f.Footprint, f.Depth, f.Areas);
        var signatures = new HashSet<string>();
        for (var slot = 0; slot < units.Count; slot++)
        {
            var unit = units[slot];
            var plan = PlanGenerator.Generate(unit, f.Rooms[slot], slot);
            var where = $"{block}, этаж {floor}, позиция {slot} ({f.Rooms[slot]} комн., {f.Areas[slot]} м²)";
            Assert.True(Math.Abs(unit.Area - f.Areas[slot]) <= 0.06, where + ": контур = площади из API");
            Assert.InRange(plan.Rooms.Sum(r => r.Area), f.Areas[slot] * 0.99, f.Areas[slot] * 1.01);
            // правила версии 2 (решение владельца 24.12): прямые углы, комнаты-прямоугольники, размеры в чистоте, пропорция
            Assert.NotNull(unit.Sec);
            Assert.Empty(PlanGenerator.CheckV2(plan, f.Rooms[slot]).Select(e => where + ": " + e));
            signatures.Add(string.Join("|", plan.Rooms.Select(r => r.Key + ":" + r.Area.ToString("0.0", System.Globalization.CultureInfo.InvariantCulture))));
        }
        // на типовом этаже у квартир разные площади — разные планы; 4 одинаковых пентхауса блока B — одинаковые
        // квартиры одной площади и числа комнат в секции получают один план; разных — столько, сколько разных квартир
        Assert.Equal(f.Areas.Zip(f.Rooms).Select(x => $"{x.First}:{x.Second}").Distinct().Count(), signatures.Count);
    }

    // Реальная типология (м²): студия 26–36, 1-комн. 38–52, 2-комн. 58–78, 3-комн. 82–110, 4-комн. 115–160 (в блоке C угловые
    // крупнее, до 200 — решение владельца), пентхаус — 4 комнаты, 160–220 (в C — до 230). Комнат — по площади и длине фасада.
    [Fact]
    public void Typology_IsRealistic_AndRoomsFollowAreaAndFacade()
    {
        foreach (var f in Floors())
        {
            var top = f.Floor == RichTowerBlocksSeeder.Blocks.Single(b => b.Code == f.Block).Floors;
            for (var slot = 0; slot < f.Areas.Length; slot++)
            {
                var (a, n) = (f.Areas[slot], f.Rooms[slot]);
                if (top) { Assert.Equal(4, n); Assert.InRange(a, 160, f.Block == "C" ? 230 : 220); continue; }
                var (lo, hi) = n switch { 0 => (26, 36), 1 => (38, 52), 2 => (58, 78), 3 => (82, 110), _ => (115, f.Block == "C" ? 200 : 160) };
                Assert.True(a >= lo && a <= hi, $"{f.Block}{slot}: {n} комн. {a} м² вне {lo}–{hi}");
            }
            if (!top && f.Block != "C") Assert.Contains(0, f.Rooms);
        }
        Assert.Equal(0, RichTowerBlocksSeeder.RoomsFor(30, 6));
        Assert.Equal(1, RichTowerBlocksSeeder.RoomsFor(45, 8));
        Assert.Equal(2, RichTowerBlocksSeeder.RoomsFor(70, 12));
        Assert.Equal(3, RichTowerBlocksSeeder.RoomsFor(100, 16));
        Assert.Equal(4, RichTowerBlocksSeeder.RoomsFor(150, 28));
        // Узкий фасад не вмещает четыре комнаты у окон — на одну меньше.
        Assert.Equal(3, RichTowerBlocksSeeder.RoomsFor(150, 12));
    }

    // Сайт и сервер — одна геометрия: комнаты каждой позиции из planirovki-data.js (plans-golden.json) = PlanGenerator.cs.
    [Fact]
    public void SiteAndServer_BuildTheSamePlans()
    {
        var dir = Path.Combine(SeedSqlDbRoot(), "backend", "tests", "Sitora.Tests", "Catalog");
        var input = Floors().ToList();
        if (Environment.GetEnvironmentVariable("UPDATE_PLANS_GOLDEN") == "1")
        {
            File.WriteAllText(Path.Combine(dir, "plans-input.json"), JsonSerializer.Serialize(new { floors = input }, new JsonSerializerOptions(JsonSerializerDefaults.Web)));
            return;
        }
        using var golden = JsonDocument.Parse(File.ReadAllText(Path.Combine(dir, "plans-golden.json")));
        var floors = golden.RootElement.GetProperty("floors").EnumerateArray().ToList();
        Assert.Equal(input.Count, floors.Count);
        foreach (var (f, g) in input.Zip(floors))
        {
            Assert.Equal(f.Areas, g.GetProperty("areas").EnumerateArray().Select(x => x.GetDouble()).ToArray());
            Assert.Equal(f.Rooms, g.GetProperty("rooms").EnumerateArray().Select(x => x.GetInt32()).ToArray());
            var units = PlanGenerator.Band(f.Footprint, f.Depth, f.Areas);
            foreach (var p in g.GetProperty("plans").EnumerateArray())
            {
                var slot = p.GetProperty("slot").GetInt32();
                Assert.Empty(p.GetProperty("errors").EnumerateArray());
                var plan = PlanGenerator.Generate(units[slot], f.Rooms[slot], slot);
                // окна (PROMPT_FORMA_CHATGPT v2, PR Б): карточка (BuildingTourMath) = проёмы плана на сайте, фасад тура и чертёж
                Assert.Equal(p.GetProperty("windows").GetInt32(), BuildingTourMath.WindowCount(units[slot], plan));
                var site = p.GetProperty("rooms").EnumerateArray().Select(r => (Key: r.GetProperty("key").GetString()!, Area: r.GetProperty("area").GetDouble())).OrderBy(r => r.Key, StringComparer.Ordinal).ToList();
                var server = plan.Rooms.Select(r => (r.Key, r.Area)).OrderBy(r => r.Key, StringComparer.Ordinal).ToList();
                Assert.Equal(site.Select(r => r.Key), server.Select(r => r.Key));
                foreach (var (s, c) in site.Zip(server))
                    Assert.True(Math.Abs(s.Area - c.Area) <= 0.05, $"{f.Block}{slot} {s.Key}: сайт {s.Area}, сервер {c.Area:0.00}");
            }
        }
    }

    private static string SeedSqlDbRoot()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null && !File.Exists(Path.Combine(dir.FullName, "CLAUDE.md"))) dir = dir.Parent;
        return dir?.FullName ?? throw new InvalidOperationException("Не найден корень репозитория");
    }
}
