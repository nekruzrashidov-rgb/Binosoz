using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.Entities;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Catalog;

// Квартиры на типовых этажах блоков (этап 2г, типология — этап B планировок): 8 на этаж вокруг лифтового ядра, угловые — самые большие,
// сумма квартир + коридор + ядро = площадь этажа по контуру (допуск 5 %).
public class FloorPlanTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    [Fact]
    public async Task TypicalFloors_8Apartments_CornersLargest_AreasAddUpToTheOutline()
    {
        var blocks = await factory.WithDbAsync(db => db.Buildings.AsNoTracking().Where(b => b.BlockCode != null)
            .Include(b => b.Floors).ThenInclude(f => f.Apartments).OrderBy(b => b.SortOrder).ToListAsync());
        Assert.Equal(3, blocks.Count);
        foreach (var b in blocks)
        {
            var outline = PlanGeometry.Area(PlanGeometry.Expand(b.Footprint!));
            foreach (var floor in b.Floors.Where(f => f.Number >= 3 && f.Number < b.FloorsCount))
            {
                var apts = floor.Apartments.OrderBy(a => a.PlanSlot).ToList();
                Assert.Equal(8, apts.Count);
                // два крыла (решение владельца 25.12): квартиры + коридоры крыльев + ядра + остаток короткого ряда у ядра (кладовые)
                var w = WingMath.Of(b, floor.Number)!;
                double Row(int[] slots) => slots.Sum(s => (double)apts.Single(a => a.PlanSlot == s).Area) / w.Floor.Depth;
                var spare = w.Floor.Wings.Sum(x => (x.Width - Row(x.Front) + x.Width - Row(x.Back)) * w.Floor.Depth);
                var sum = (double)apts.Sum(a => a.Area) + spare + w.Floor.Wings.Sum(x => x.Width) * w.Base.Corridor
                    + 2 * w.Base.Core * (WingMath.Depth - WingMath.FrontRecess);
                Assert.True(Math.Abs(sum - outline) / outline <= 0.01, $"{b.BlockCode} {floor.Number}: {sum:0.0} против {outline:0.0} м²");
                // Угловые и торцевые (3–4 комнаты) больше всех остальных квартир этажа.
                var corner = apts.Where(a => a.Rooms >= 3).ToList();
                Assert.True(corner.Count >= 2, b.BlockCode);
                Assert.True(corner.Min(a => a.Area) > apts.Where(a => a.Rooms < 3).Max(a => a.Area), b.BlockCode);
                // Реальная типология: в A и B — студия на каждом этаже; в C квартиры крупнее (решение владельца), студий нет.
                Assert.True(apts.Count(a => a.Rooms == 0) >= (b.BlockCode == "C" ? 0 : 1), b.BlockCode + ": студия на этаже");
            }
        }
    }

    [Fact]
    public void BandOfASquare_IsOutlineMinusInnerSquare()
    {
        double[][] square = [[0, 0], [20, 0], [20, 20], [0, 20]];
        Assert.Equal(400 - 36, FloorPlanMath.BandArea(square, 7), 6);
        var areas = FloorPlanMath.UnitAreas(square, 7, [1, 1, 2]);
        Assert.Equal([91m, 91m, 182m], areas);
    }
}
