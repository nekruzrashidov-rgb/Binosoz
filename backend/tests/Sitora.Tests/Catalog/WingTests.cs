using Sitora.Domain.Common;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Data.Seed;

namespace Sitora.Tests.Catalog;

// Блок из двух крыльев (PROMPT_RICH_TOWER_MAKSIMUM, этап 1): площади этажа, путь до лестницы, подъезды, балконы.
public class WingTests
{
    private static IEnumerable<(string Code, Building Building, int Floor, List<Apartment> Homes, IReadOnlyList<PlanGenerator.Unit> Units)> Floors(params int[] numbers)
    {
        foreach (var spec in RichTowerBlocksSeeder.Blocks)
        {
            var b = RichTowerBlocksSeeder.NewBlock(spec, Guid.NewGuid(), null);
            foreach (var n in numbers.Append(b.FloorsCount))
            {
                var homes = b.Floors.Single(f => f.Number == n).Apartments.OrderBy(a => a.PlanSlot).ToList();
                yield return (spec.Code, b, n, homes, PlanGenerator.Band(BuildingTourMath.FootprintOf(b, n)!, BuildingTourMath.DepthOf(b, n),
                    homes.Select(a => (double)a.Area).ToArray(), WingMath.Of(b, n)));
            }
        }
    }

    // Площадь каждой квартиры и пентхауса на плане — её площадь из базы, квартира целиком внутри контура этажа и не заходит на
    // соседнюю; в крыле типового этажа не больше 450 м² квартир (одна лестница Н1).
    [Fact]
    public void Units_KeepTheirAreas_InsideTheOutline_DoNotOverlap_WingUnder450()
    {
        foreach (var (code, b, n, homes, units) in Floors(3))
        {
            var ring = PlanGeometry.Expand(BuildingTourMath.FootprintOf(b, n)!);
            for (var i = 0; i < homes.Count; i++)
            {
                Assert.Equal((double)homes[i].Area, units[i].Area, 6);
                var poly = units[i].Poly.Select(p => new PlanGeometry.P(p.X, p.Y)).ToList();
                Assert.True(PlanGeometry.Inside(ring, poly, 0.02), $"{code}, этаж {n}, позиция {i}: вне контура");
                for (var j = i + 1; j < homes.Count; j++)
                    Assert.False(SiteMath.Overlaps(poly, units[j].Poly.Select(p => new PlanGeometry.P(p.X, p.Y)).ToList()), $"{code}, этаж {n}: {i} и {j}");
            }
            if (n == 3)
                Assert.All(units.Zip(homes).GroupBy(x => x.First.Entrance), g => Assert.InRange(g.Sum(x => x.Second.Area), 1, 450));
        }
    }

    // От настоящей двери каждой квартиры до выхода на открытый переход к лестнице — не дальше 25 м, у всех вариантов планов.
    [Fact]
    public void RouteToTheStairs_Within25m_FromEveryDoor()
    {
        foreach (var (code, b, n, homes, units) in Floors(3))
            for (var i = 0; i < homes.Count; i++)
                foreach (var plan in PlanGenerator.Variants(units[i], homes[i].Rooms, i))
                {
                    var s = units[i].Sec!;
                    var x = plan.EntryX!.Value;
                    var door = new PlanGenerator.P(s.O.X + s.U.X * x + s.N.X * s.D, s.O.Y + s.U.Y * x + s.N.Y * s.D);
                    var way = WingMath.Route(b.Wings!, units[i].Entrance!.Value, door);
                    Assert.True(way <= WingMath.MaxRoute, $"{code}, этаж {n}, позиция {i}, вариант {plan.Layout}: {way:0.0} м");
                }
    }

    // Подъезд квартиры — её крыло; квартиры разных крыльев не соседи (не объединяются).
    [Fact]
    public void Entrances_FollowTheWings_NoMergeAcross()
    {
        foreach (var (code, _, n, homes, units) in Floors(3))
        {
            Assert.Equal(homes.Select(a => a.Entrance), units.Select(u => u.Entrance));
            Assert.Equal([1, 2], homes.Select(a => a.Entrance!.Value).Distinct().Order());
            for (var i = 0; i < units.Count; i++)
                for (var j = i + 1; j < units.Count; j++)
                    if (units[i].Entrance != units[j].Entrance)
                        Assert.True(MergeMath.SharedWall(units[i].Poly, units[j].Poly) < MergeMath.MinSharedWall, $"{code}, этаж {n}: {i} и {j}");
        }
    }

    // Балкон — у каждой квартиры типовых этажей всех четырёх форм плиты: своя ширина (не заходит к соседу), дверь из жилой
    // комнаты, площадь отдельно от площади квартиры; у пентхаусов — терраса из базы, балкона нет.
    [Fact]
    public void Balconies_OwnPieceOfTheSlab_NotInTheArea()
    {
        var spread = new Dictionary<string, HashSet<double>>();
        foreach (var (code, b, n, homes, units) in Floors(3, 4, 5, 6))
            for (var i = 0; i < homes.Count; i++)
            {
                var plan = PlanGenerator.Generate(units[i], homes[i].Rooms, i);
                Assert.Equal((double)homes[i].Area, plan.Rooms.Sum(r => r.Area), 3);
                if (n == b.FloorsCount) { Assert.Null(plan.Balcony); continue; }
                var bal = plan.Balcony!;
                Assert.All(bal.Poly, p => Assert.True(p.X >= -1e-9 && p.X <= units[i].Sec!.F + 1e-9 && p.Y is <= 1e-9 and >= -2.3 - 1e-9));
                Assert.InRange(bal.Area, 2, 60);
                Assert.True(plan.Rooms[bal.Room].Key is "living" or "bedroom", plan.Rooms[bal.Room].Key);
                (spread.TryGetValue(code + i, out var set) ? set : spread[code + i] = []).Add(Math.Round(bal.Area, 2));
            }
        Assert.All(spread, x => Assert.True(x.Value.Count > 1, x.Key + ": плита одна и та же на всех этажах"));
    }

    // Мокрые зоны — друг над другом от 3-го этажа до пентхаусов каждого крыла: у типовых этажей кухня и санузел на одних местах.
    [Fact]
    public void WetZones_StandAboveEachOther()
    {
        foreach (var g in Floors(3, 4, 5, 6).Where(x => x.Floor != x.Building.FloorsCount).GroupBy(x => x.Code))
            for (var i = 0; i < 8; i++)
                Assert.Single(g.Select(x => PlanGenerator.WetSig(PlanGenerator.Generate(x.Units[i], x.Homes[i].Rooms, i))).Distinct());
    }

    [Fact]
    public void WithoutWings_NothingChanges()
    {
        double[][] rect = [[0, 0], [61.6, 0], [61.6, 16], [0, 16]];
        double[] areas = [41.1, 51.1, 160, 108.4, 28.4, 51.9, 158.6, 94.9];
        Assert.Null(WingMath.Of((BuildingWings?)null, 5));
        Assert.Null(WingMath.EntranceOf(null, 5, 0));
        var (a, c) = (PlanGenerator.Band(rect, 7, areas), PlanGenerator.Band(rect, 7, areas, null));
        Assert.Equal(a.SelectMany(u => u.Poly), c.SelectMany(u => u.Poly));
        var plan = PlanGenerator.Generate(a[0], 1, 0);
        Assert.Null(plan.Balcony);
        Assert.Null(a[0].Entrance);
    }

    [Fact]
    public void Layout_MissingOrRepeatedSlot_IsAnError()
    {
        var w = RichTowerBlocksSeeder.Blocks[0].Wings;
        Assert.All(RichTowerBlocksSeeder.Blocks, b => Assert.Null(WingMath.Error(b.Wings)));
        var broken = System.Text.Json.JsonSerializer.Deserialize<BuildingWings>(System.Text.Json.JsonSerializer.Serialize(w))!;
        broken.Floors[1].Wings[0].Front = [7, 7];
        Assert.NotNull(WingMath.Error(broken));
    }
}
