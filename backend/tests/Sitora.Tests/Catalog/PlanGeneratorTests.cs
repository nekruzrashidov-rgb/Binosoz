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
    public sealed record FloorInput(string Block, int Floor, double Depth, double[][] Footprint, double[] Areas, int[] Rooms, BuildingWings? Wings = null)
    {
        public IReadOnlyList<PlanGenerator.Unit> Units() => PlanGenerator.Band(Footprint, Depth, Areas, WingMath.Of(Wings, Floor));
    }

    // Типовой этаж и этаж пентхаусов каждого блока — как их видит сайт: контур этажа, глубина полосы, площади по слотам из API;
    // 3-й и 5-й этажи — разные формы плит (балконы). «-rect» — тот же блок прямоугольником 24.12, без крыльев: другие дома и
    // организации с простой формой не изменились.
    public static IEnumerable<FloorInput> Floors()
    {
        foreach (var spec in RichTowerBlocksSeeder.Blocks)
        {
            var b = RichTowerBlocksSeeder.NewBlock(spec, Guid.NewGuid(), null);
            foreach (var n in new[] { 3, 5, spec.Floors })
            {
                var homes = b.Floors.Single(f => f.Number == n).Apartments.OrderBy(a => a.PlanSlot).ToList();
                var top = n == spec.Floors;
                yield return new FloorInput(spec.Code, n, BuildingTourMath.DepthOf(b, n), top ? spec.Top : spec.Footprint,
                    homes.Select(a => (double)a.Area).ToArray(), homes.Select(a => a.Rooms).ToArray(), b.Wings);
                if (n == 3) yield return new FloorInput(spec.Code + "-rect", n, 7, RichTowerBlocksSeeder.OldFootprints[spec.Code],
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
        var units = f.Units();
        var signatures = new HashSet<string>();
        for (var slot = 0; slot < units.Count; slot++)
        {
            var unit = units[slot];
            // вариант квартиры этого этажа по умолчанию (по группе этажей и позиции; PROMPT_PLANHO_GUNOGUN)
            var count = PlanGenerator.Variants(unit, f.Rooms[slot], slot).Count;
            var plan = PlanGenerator.Generate(unit, f.Rooms[slot], slot, PlanGenerator.LayoutOf(null, floor, slot, count));
            var where = $"{block}, этаж {floor}, позиция {slot} ({f.Rooms[slot]} комн., {f.Areas[slot]} м²)";
            Assert.True(Math.Abs(unit.Area - f.Areas[slot]) <= 0.06, where + ": контур = площади из API");
            Assert.InRange(plan.Rooms.Sum(r => r.Area), f.Areas[slot] * 0.99, f.Areas[slot] * 1.01);
            // правила версии 2 (решение владельца 24.12): прямые углы, комнаты-прямоугольники, размеры в чистоте, пропорция
            Assert.NotNull(unit.Sec);
            Assert.Empty(PlanGenerator.CheckV2(plan, f.Rooms[slot]).Select(e => where + ": " + e));
            signatures.Add(string.Join("|", plan.Rooms.Select(r => r.Key + ":" + r.Area.ToString("0.0", System.Globalization.CultureInfo.InvariantCulture))));
        }
        // квартиры одной площади и числа комнат в секции — одинаковые прямоугольники; вариант раскладки идёт по группе этажей
        // со сдвигом по позиции (PROMPT_PLANHO_GUNOGUN), поэтому разных планов не меньше, чем разных квартир
        Assert.True(signatures.Count >= f.Areas.Zip(f.Rooms).Select(x => $"{x.First}:{x.Second}").Distinct().Count(), $"разных планов {signatures.Count}");
    }

    // Объединение соседних квартир (PROMPT_PLANHO_GUNOGUN, PR Б): сайт и сервер собирают один план — комнаты, их площади
    // и проём в общей стене (plans-golden.json → merges); соседи — у кого общая стена не короче 2 м (MergeMath).
    [Fact]
    public void Merges_SiteAndServer_BuildTheSamePlan()
    {
        var dir = Path.Combine(SeedSqlDbRoot(), "backend", "tests", "Sitora.Tests", "Catalog");
        using var golden = JsonDocument.Parse(File.ReadAllText(Path.Combine(dir, "plans-golden.json")));
        var total = 0;
        foreach (var (f, g) in Floors().Zip(golden.RootElement.GetProperty("floors").EnumerateArray()))
        {
            var units = f.Units();
            // соседи — по общей стене, а не по порядку позиций (в крыле ряды — данные)
            var pairs = Enumerable.Range(0, units.Count).SelectMany(i => Enumerable.Range(i + 1, units.Count - i - 1).Select(j => (i, j)))
                .Where(p => MergeMath.SharedWall(units[p.i].Poly, units[p.j].Poly) >= MergeMath.MinSharedWall).ToList();
            Assert.All(pairs, p => Assert.Equal(units[p.i].Entrance, units[p.j].Entrance));
            var merges = g.GetProperty("merges").EnumerateArray().ToList();
            Assert.Equal(merges.Select(m => (m.GetProperty("slots")[0].GetInt32(), m.GetProperty("slots")[1].GetInt32())), pairs);
            foreach (var m in merges)
            {
                var (k, j) = (m.GetProperty("slots")[0].GetInt32(), m.GetProperty("slots")[1].GetInt32());
                var plan = PlanGenerator.Merge([(units[k], PlanGenerator.Variants(units[k], f.Rooms[k], k)[0]), (units[j], PlanGenerator.Variants(units[j], f.Rooms[j], j)[0])])!;
                var site = m.GetProperty("rooms").EnumerateArray().Select(r => (r.GetProperty("key").GetString()!, r.GetProperty("area").GetDouble())).ToList();
                Assert.Equal(site.Select(r => r.Item1), plan.Local!.Select(r => r.Key));
                foreach (var ((key, area), room) in site.Zip(plan.Local!))
                    Assert.True(Math.Abs(area - room.Area) <= 0.05, $"{f.Block}{k}+{j} {key}: сайт {area}, сервер {room.Area:0.00}");
                var opening = plan.Doors[^1];
                Assert.Equal(m.GetProperty("opening").EnumerateArray().Select(x => x.GetInt32()), new[] { opening.A, opening.B });
                Assert.InRange(plan.Local!.Sum(r => r.Area), (f.Areas[k] + f.Areas[j]) * 0.97, (f.Areas[k] + f.Areas[j]) * 1.03);
                total++;
            }
        }
        Assert.True(total >= 10, $"объединений {total}");
    }

    // Реальная типология (м²): студия 26–36, 1-комн. 38–52, 2-комн. 58–78, 3-комн. 82–110, 4-комн. 115–160 (в блоке C угловые
    // крупнее, до 200 — решение владельца), пентхаус — 4 комнаты, 160–220 (в C — до 230). Комнат — по площади и длине фасада.
    [Fact]
    public void Typology_IsRealistic_AndRoomsFollowAreaAndFacade()
    {
        foreach (var f in Floors())
        {
            var top = f.Floor == RichTowerBlocksSeeder.Blocks.Single(b => b.Code == f.Block[..1]).Floors;
            for (var slot = 0; slot < f.Areas.Length; slot++)
            {
                var (a, n) = (f.Areas[slot], f.Rooms[slot]);
                if (top) { Assert.Equal(4, n); Assert.InRange(a, 160, f.Block[..1] == "C" ? 230 : 220); continue; }
                var (lo, hi) = n switch { 0 => (26, 36), 1 => (38, 52), 2 => (58, 78), 3 => (82, 110), _ => (115, f.Block[..1] == "C" ? 200 : 160) };
                Assert.True(a >= lo && a <= hi, $"{f.Block}{slot}: {n} комн. {a} м² вне {lo}–{hi}");
            }
            if (!top && f.Block[..1] != "C") Assert.Contains(0, f.Rooms);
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
            var units = f.Units();
            var plans = g.GetProperty("plans").EnumerateArray().ToList();
            for (var slot = 0; slot < units.Count; slot++)
                Assert.True(plans.Count(p => p.GetProperty("slot").GetInt32() == slot) == PlanGenerator.Variants(units[slot], f.Rooms[slot], slot).Count,
                    $"{f.Block}{slot}: число вариантов на сайте и на сервере");
            foreach (var p in plans)
            {
                var slot = p.GetProperty("slot").GetInt32();
                Assert.Empty(p.GetProperty("errors").EnumerateArray());
                var plan = PlanGenerator.Generate(units[slot], f.Rooms[slot], slot, p.GetProperty("layout").GetInt32());
                // окна (PROMPT_FORMA_CHATGPT v2, PR Б): карточка (BuildingTourMath) = проёмы плана на сайте, фасад тура и чертёж
                Assert.Equal(p.GetProperty("windows").GetInt32(), BuildingTourMath.WindowCount(units[slot], plan));
                // балкон и вход крыла: площадь балкона (м²) и место двери на стене коридора — одинаковые на сайте и на сервере
                double? Num(string key) => p.GetProperty(key).ValueKind == JsonValueKind.Null ? null : p.GetProperty(key).GetDouble();
                Assert.Equal(Num("balcony") is null, plan.Balcony is null);
                if (plan.Balcony is { } bal) Assert.InRange(bal.Area - Num("balcony")!.Value, -0.01, 0.01);
                Assert.InRange(plan.EntryX!.Value - Num("entry")!.Value, -0.01, 0.01);
                var site = p.GetProperty("rooms").EnumerateArray().Select(r => (Key: r.GetProperty("key").GetString()!, Area: r.GetProperty("area").GetDouble())).OrderBy(r => r.Key, StringComparer.Ordinal).ToList();
                var server = plan.Rooms.Select(r => (r.Key, r.Area)).OrderBy(r => r.Key, StringComparer.Ordinal).ToList();
                Assert.Equal(site.Select(r => r.Key), server.Select(r => r.Key));
                foreach (var (s, c) in site.Zip(server))
                    Assert.True(Math.Abs(s.Area - c.Area) <= 0.05, $"{f.Block}{slot} {s.Key}: сайт {s.Area}, сервер {c.Area:0.00}");
            }
        }
    }

    // PROMPT_PLANHO_GUNOGUN, PR А на секции (FORMA v2): у позиции 2–3 варианта раскладки (у студии и однокомнатной — один);
    // кухня и санузел у вариантов одной позиции — те же многоугольники (стояки идут сквозь все этажи), различаются сухие
    // комнаты; площадь комнат — площадь из API (±1 %), правила соблюдены; варианты не повторяют друг друга.
    [Theory]
    [MemberData(nameof(FloorKeys))]
    public void Variants_SameWetZone_DifferentDryRooms_RulesHold(string block, int floor)
    {
        var f = Floors().Single(x => x.Block == block && x.Floor == floor);
        var units = f.Units();
        for (var slot = 0; slot < units.Count; slot++)
        {
            var list = PlanGenerator.Variants(units[slot], f.Rooms[slot], slot);
            var where = $"{block}, этаж {floor}, позиция {slot}";
            Assert.InRange(list.Count, 1, 3);
            if (f.Rooms[slot] == 0 && f.Wings is null) Assert.Single(list);
            Assert.Single(list.Select(PlanGenerator.WetSig).Distinct());
            Assert.Equal(list.Count, list.Select(p => string.Join("|", p.Rooms.Select(r => r.Key + r.Area.ToString("0.0", System.Globalization.CultureInfo.InvariantCulture)))).Distinct().Count());
            foreach (var p in list)
            {
                Assert.Empty(PlanGenerator.CheckV2(p, f.Rooms[slot]).Select(e => where + $", вариант {p.Layout}: " + e));
                Assert.InRange(p.Rooms.Sum(r => r.Area), f.Areas[slot] * 0.99, f.Areas[slot] * 1.01);
            }
        }
    }

    [Fact]
    public void Variants_MostPositionsHaveTwoOrThree_BigFlatsAreSplit()
    {
        var total = 0;
        var single = new List<string>();
        foreach (var f in Floors())
        {
            var units = f.Units();
            for (var slot = 0; slot < units.Count; slot++)
            {
                var list = PlanGenerator.Variants(units[slot], f.Rooms[slot], slot);
                total += list.Count;
                if (list.Count == 1 && f.Rooms[slot] > 1) single.Add($"{f.Block}{f.Floor}/{slot} ({f.Rooms[slot]} комн., {f.Areas[slot]} м²)");
                // Большая квартира: гостиная не больше 40 % площади (ревью PR #45 — пентхаус C, позиция 0: 85 из 161,8 м²).
                if (f.Areas[slot] >= 150)
                    foreach (var p in list)
                        Assert.True(p.Rooms.Where(r => r.Key == "living").Sum(r => r.Area) <= f.Areas[slot] * 0.4,
                            $"{f.Block}{f.Floor}/{slot}, вариант {p.Layout}: гостиная {p.Rooms.Where(r => r.Key == "living").Sum(r => r.Area):0.0} м² из {f.Areas[slot]}");
            }
        }
        Assert.True(total >= 80, $"вариантов {total}");
        // один вариант — у студий и однокомнатных (у них одна комната — порядок комнат не меняется)
        Assert.True(single.Count == 0, "один вариант у: " + string.Join(", ", single));
    }

    // Вариант по группам этажей (3–8, 9–14, 15 и выше): соседние по вертикали группы — разный вариант; свой код v1…v3 —
    // его вариант (если он есть у позиции).
    [Fact]
    public void LayoutOf_NeighbourGroupsDiffer_OwnCodeWins()
    {
        Assert.Equal(0, PlanGenerator.GroupOf(2));
        Assert.Equal(0, PlanGenerator.GroupOf(8));
        Assert.Equal(1, PlanGenerator.GroupOf(9));
        Assert.Equal(1, PlanGenerator.GroupOf(14));
        Assert.Equal(2, PlanGenerator.GroupOf(15));
        Assert.Equal(2, PlanGenerator.GroupOf(40));
        foreach (var count in new[] { 2, 3 })
            for (var slot = 0; slot < 8; slot++)
                foreach (var (lo, hi) in new[] { (8, 9), (14, 15) })
                    Assert.NotEqual(PlanGenerator.LayoutOf(null, lo, slot, count), PlanGenerator.LayoutOf(null, hi, slot, count));
        Assert.Equal(2, PlanGenerator.LayoutOf("v2", 3, 0, 3));
        Assert.Equal(1, PlanGenerator.LayoutOf("v3", 3, 0, 2) is var x && x is 1 or 2 ? 1 : 0);
        Assert.True(PlanGenerator.IsVariantCode("v1"));
        Assert.False(PlanGenerator.IsVariantCode("v4"));
        Assert.False(PlanGenerator.IsVariantCode("corner-l"));
    }

    private static string SeedSqlDbRoot()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null && !File.Exists(Path.Combine(dir.FullName, "CLAUDE.md"))) dir = dir.Parent;
        return dir?.FullName ?? throw new InvalidOperationException("Не найден корень репозитория");
    }
}
