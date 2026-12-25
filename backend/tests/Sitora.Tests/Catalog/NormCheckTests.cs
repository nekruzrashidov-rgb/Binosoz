using System.Text.Json;
using Sitora.Domain.Common;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Data.Seed;

namespace Sitora.Tests.Catalog;

// «Проверка норм» (PROMPT_RICH_TOWER_MAKSIMUM, этап 2): правила — для каждой квартиры всех этажей и всех вариантов раскладки.
public class NormCheckTests
{
    private static List<Building> Blocks() => RichTowerBlocksSeeder.Blocks.Select(s => RichTowerBlocksSeeder.NewBlock(s, Guid.NewGuid(), null)).ToList();

    [Fact]
    public void EveryFlatOfEveryFloor_AndEveryVariant_KeepsTheRules()
    {
        var bad = new List<string>();
        foreach (var b in Blocks())
            foreach (var f in b.Floors.Where(f => f.Number is 3 or 4 or 5 or 6 || f.Number == b.FloorsCount))
            {
                var homes = f.Apartments.OrderBy(a => a.PlanSlot).ToList();
                var units = PlanGenerator.Band(BuildingTourMath.FootprintOf(b, f.Number)!, BuildingTourMath.DepthOf(b, f.Number), homes.Select(a => (double)a.Area).ToArray(), WingMath.Of(b, f.Number));
                for (var i = 0; i < homes.Count; i++)
                    foreach (var plan in PlanGenerator.Variants(units[i], homes[i].Rooms, i))
                        bad.AddRange(NormCheck.PlanRows(units[i], plan, homes[i].Rooms, (double)homes[i].Area, homes[i].Kind == ApartmentKind.Penthouse, homes[i].TerraceArea is > 0)
                            .Where(r => r.Ok != true).Select(r => $"{b.BlockCode}{f.Number}/{i} {homes[i].Rooms}к {homes[i].Area} v{plan.Layout}: {r.Key} {r.Have} / {r.Need} {r.Note}"));
            }
        Assert.True(bad.Count == 0, bad.Count + "\n" + string.Join("\n", bad.Take(120)));
    }

    [Fact]
    public void WholeHouse_OnlyTheSunMayFail()
    {
        var blocks = Blocks();
        var lines = new List<string>();
        foreach (var b in blocks)
        {
            var r = NormCheck.Of(b, blocks.Where(x => x != b).ToList());
            lines.AddRange(r.House.Concat(r.Entrances.SelectMany(e => e.Rows)).Where(x => x.Ok != true).Select(x => $"{b.BlockCode}: {x.Key} {x.Have} / {x.Need} {x.Note}"));
            lines.AddRange(r.Flats.SelectMany(f => f.Rows.Where(x => x.Ok != true && !Norms.Current[x.Key].Soft).Select(x => $"{b.BlockCode} № {f.Number}: {x.Key} {x.Have} / {x.Need} {x.Note}")));
            Assert.Equal(b.Floors.SelectMany(f => f.Apartments).Count(a => a.Kind is ApartmentKind.Residential or ApartmentKind.Penthouse), r.Flats.Count);
            Assert.Contains(r.Flats, f => f.Failed.Contains("sun")); // квартиры ниже нормы солнца видны в отчёте, а не спрятаны
        }
        Assert.True(lines.Count == 0, lines.Count + "\n" + string.Join("\n", lines.Take(60)));
    }

    // Двери и окна, которые меряет сервер, стоят там же, где на сайте (plans-golden.json → openings).
    [Fact]
    public void Openings_AreTheSameAsOnTheSite()
    {
        using var golden = JsonDocument.Parse(File.ReadAllText(Path.Combine(Dir(), "plans-golden.json")));
        var compared = 0;
        foreach (var (f, g) in PlanGeneratorTests.Floors().Zip(golden.RootElement.GetProperty("floors").EnumerateArray()))
        {
            var units = f.Units();
            foreach (var p in g.GetProperty("plans").EnumerateArray())
            {
                if (p.GetProperty("openings").ValueKind == JsonValueKind.Null) continue;
                var slot = p.GetProperty("slot").GetInt32();
                var plan = PlanGenerator.Generate(units[slot], f.Rooms[slot], slot, p.GetProperty("layout").GetInt32());
                static List<double[]> Sorted(IEnumerable<double[]> list) => list.OrderBy(q => q[0]).ThenBy(q => q[1]).ToList();
                foreach (var (key, mine) in new[]
                {
                    ("doors", PlanOpenings.Doors(plan).Select(d => new[] { (d.A.X + d.B.X) / 2, (d.A.Y + d.B.Y) / 2, d.Width })),
                    ("windows", PlanOpenings.Windows(plan).Select(w => new[] { (w.A.X + w.B.X) / 2, (w.A.Y + w.B.Y) / 2, w.Width })),
                    ("shafts", PlanOpenings.Shafts(plan).Select(s => new[] { (s.Box.X0 + s.Box.X1) / 2, (s.Box.Y0 + s.Box.Y1) / 2, s.Box.W })),
                })
                {
                    var site = Sorted(p.GetProperty("openings").GetProperty(key).EnumerateArray().Select(o => o.EnumerateArray().Select(v => v.GetDouble()).ToArray()));
                    var server = Sorted(mine);
                    Assert.Equal(site.Count, server.Count);
                    foreach (var (s, c) in site.Zip(server))
                        for (var i = 0; i < 3; i++)
                            Assert.True(Math.Abs(s[i] - c[i]) <= 0.006, $"{f.Block}{f.Floor}/{slot} v{plan.Layout} {key}: сайт {string.Join(" ", s)}, сервер {string.Join(" ", c.Select(v => v.ToString("0.000")))}");
                    compared += site.Count;
                }
            }
        }
        Assert.True(compared > 500);
    }

    // Пороги — в одном файле: размеры генератора сервера и сайта равны norms.json; у каждого правила есть источник и три языка.
    [Fact]
    public void Thresholds_LiveInOneFile_WithASource()
    {
        var (n, c) = (Norms.Current, Norms.Current.Clear);
        Assert.Equal([c.Kitchen, c.Hall, c.Corridor, c.Bedroom, c.Living, c.Single, c.Shower[0], c.Shower[1], n["roomRatio"].Value],
            [PlanGenerator.ClearKitchen, PlanGenerator.ClearHall, PlanGenerator.ClearCorridor, PlanGenerator.ClearBedroom, PlanGenerator.ClearLiving, PlanGenerator.ClearSingle,
                PlanGenerator.ShowerShort, PlanGenerator.ShowerLong, PlanGenerator.RoomRatio]);
        using var site = JsonDocument.Parse(File.ReadAllText(Path.Combine(Dir(), "plans-rule.json")));
        double Of(string key) => site.RootElement.GetProperty(key).GetDouble();
        Assert.Equal([c.Kitchen, c.Hall, c.Corridor, c.Bedroom, c.Living, c.Single, n["roomRatio"].Value, n.WindowHeight],
            [Of("kitchen"), Of("hall"), Of("corridor"), Of("bedroom"), Of("living"), Of("single"), Of("ratio"), Of("windowHeight")]);
        Assert.All(n.Rules, r =>
        {
            Assert.Contains(r.Source, n.Sources.Keys);
            Assert.All([r.Ru, r.Tg, r.En], t => Assert.False(string.IsNullOrWhiteSpace(t)));
        });
        var text = File.ReadAllText(Path.Combine(Dir(), "..", "..", "..", "src", "Sitora.Domain", "Common", "norms.json"));
        foreach (var word in new[] { "соответствует нормам РТ", "сохтмончӣ", "домсоз" }) Assert.DoesNotContain(word, text);
    }

    // Солнце: полдень 22 февраля в Душанбе — 41° над югом; окно на юг без преград — почти весь день, на север — ни минуты;
    // высокий блок в 20 м к югу закрывает нижний этаж и не закрывает верхний; плита балкона режет полуденное солнце.
    [Fact]
    public void Sun_FollowsLatitude_NeighboursAndBalconies()
    {
        var rule = Norms.Current.Sun;
        var (alt, az) = SunMath.Position(rule.Latitude, 2, 22, 12);
        Assert.InRange(alt, 40, 42);
        Assert.InRange(az, 179.9, 180.1);
        var (rise, set) = SunMath.DayOf(rule.Latitude, 2, 22);
        Assert.InRange(set - rise, 10.5, 11.3);
        Assert.InRange(SunMath.Position(rule.Latitude, 2, 22, 9).Azimuth, 90, 180); // утром солнце на востоке
        SunMath.Window South(double z, double slab = 0) => new(new PlanGeometry.P(0, 0), 0, 1, z, slab, 1.2);
        var wall = new SunMath.Block([new(-60, 20), new(60, 20), new(60, 30), new(-60, 30)], 60);
        Assert.InRange(SunMath.Hours(South(5), [], rule), 8, 9.3);
        Assert.Equal(0, SunMath.Hours(new SunMath.Window(new PlanGeometry.P(0, 0), 0, -1, 5), [], rule));
        Assert.True(SunMath.Hours(South(5), [wall], rule) < 1.5);
        Assert.True(SunMath.Hours(South(58), [wall], rule) > 8);
        Assert.False(SunMath.Lit(South(5, 2.2), alt, az, []));
        Assert.True(SunMath.Lit(South(5, 0.8), alt, az, []));
    }

    // Отделка соседей по ряду — разная на любом этаже, какой бы вариант раскладки ни стоял у каждого.
    [Fact]
    public void Neighbours_NeverShareAStyle()
    {
        using var golden = JsonDocument.Parse(File.ReadAllText(Path.Combine(Dir(), "plans-golden.json")));
        foreach (var (f, g) in PlanGeneratorTests.Floors().Zip(golden.RootElement.GetProperty("floors").EnumerateArray()))
        {
            if (WingMath.Of(f.Wings, f.Floor) is not { } w) continue;
            var styles = g.GetProperty("plans").EnumerateArray().ToLookup(p => p.GetProperty("slot").GetInt32(), p => p.GetProperty("style").GetString());
            foreach (var row in w.Floor.Wings.SelectMany(q => new[] { q.Front, q.Back }))
                for (var i = 0; i + 1 < row.Length; i++)
                    Assert.Empty(styles[row[i]].Intersect(styles[row[i + 1]]));
        }
    }

    // Проверка ловит нарушения, а не только рисует галочки.
    [Fact]
    public void Broken_Plan_IsReported()
    {
        var f = PlanGeneratorTests.Floors().First();
        var unit = f.Units()[1];
        var plan = PlanGenerator.Variants(unit, 4, 1)[0];
        // без гардеробной и с узкой дверью комнаты — нарушения видны
        var cut = plan with { Doors = plan.Doors.Select(d => d with { Width = d.Open ? 0 : 0.6 }).ToList() };
        var rows = NormCheck.PlanRows(unit, cut, 4, f.Areas[1], false, false);
        Assert.False(rows.Single(r => r.Key == "roomDoor").Ok);
        Assert.False(rows.Single(r => r.Key == "wetDoor").Ok);
        Assert.Contains(NormCheck.PlanRows(unit, plan, 4, 176, false, false), r => r.Key == "roomSet" && r.Ok == false && r.Note == "storage");
    }

    private static string Dir()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null && !File.Exists(Path.Combine(dir.FullName, "CLAUDE.md"))) dir = dir.Parent;
        return Path.Combine(dir!.FullName, "backend", "tests", "Sitora.Tests", "Catalog");
    }
}
