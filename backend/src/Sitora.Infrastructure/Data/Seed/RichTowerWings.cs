using Sitora.Domain.Common;
using Sitora.Domain.Entities;

namespace Sitora.Infrastructure.Data.Seed;

// Форма «Мавҷ» блоков Rich Tower (решение владельца 25.12, PROMPT_RICH_TOWER_MAKSIMUM): два прямых крыла 16 м глубиной, правое
// сдвинуто назад на 5 м, между ними ядро 12,8 м — по 6,4 м на крыло, у каждого крыла свой подъезд. Длина крыла — самый
// длинный из его рядов (площади квартир не меняются), контур, уступ и место на участке считаются отсюда.
public static class RichTowerWings
{
    public const double Core = 6.4, Shift = 5, Corridor = 2, Depth = WingMath.Depth;
    public const double TypicalDepth = 7, PenthouseDepth = 8;
    // Тротуар вдоль фасадов и крыльцо подъезда, м.
    // Gap — тротуар начинается в 5 см от стены: округление до сантиметра у повёрнутого блока не заводит его в дом.
    private const double Sidewalk = 2.5, Gap = 0.05, EntranceWidth = 4, EntranceDepth = 3;

    // Ряды крыльев: позиции (PlanSlot) от торца к ядру — левое спереди, левое сзади, правое спереди, правое сзади.
    public sealed record Rows(int[] LeftFront, int[] LeftBack, int[] RightFront, int[] RightBack);

    // Середина ядра блока на участке: в этой точке блок поворачивается.
    public sealed record Spot(double X, double Y, double RotationDeg);

    // Волна плит: вылет 0,75 + 1,55·(…), 1,35 волны на крыло, четыре формы 0-1-2-3-2-1 по этажам.
    public static WingSlab Slab() => new()
    {
        FromFloor = 3, Base = 0.75, Amp = 1.55, Waves = 1.35, End = 1, Inner = 0.2, Radius = 2.9,
        Step = 0.75, RightPhase = 1.7, BackPhase = 2.2, Order = [0, 1, 2, 3, 2, 1]
    };

    public static BuildingWings Build(decimal[] areas, decimal[] top, decimal[] shops, Rows typical, Rows penthouses, Rows commerce, int topFrom)
    {
        static double Length(decimal[] a, int[] slots, double depth) => slots.Sum(i => (double)a[i]) / depth;
        static double Up(double v) => Math.Ceiling(v * 100 - 1e-6) / 100;
        WingFloor Floor(int from, double depth, decimal[] a, Rows r, double? left = null, double? right = null) => new()
        {
            FromFloor = from, Depth = depth,
            Wings =
            [
                new WingRows { Width = left ?? Up(Math.Max(Length(a, r.LeftFront, depth), Length(a, r.LeftBack, depth))), Front = r.LeftFront, Back = r.LeftBack },
                new WingRows { Width = right ?? Up(Math.Max(Length(a, r.RightFront, depth), Length(a, r.RightBack, depth))), Front = r.RightFront, Back = r.RightBack },
            ]
        };
        var typ = Floor(3, TypicalDepth, areas, typical);
        return new BuildingWings
        {
            CoreX = typ.Wings[0].Width, Core = Core, Shift = Shift, Corridor = Corridor, Slab = Slab(),
            // магазины — один ряд во всю глубину крыла: витрины во двор и на улицу
            Floors = [Floor(1, Depth, shops, commerce, typ.Wings[0].Width, typ.Wings[1].Width), typ, Floor(topFrom, PenthouseDepth, top, penthouses)]
        };
    }

    // Контур этажа: по часовой, y вниз. Ядро спереди утоплено на 1,5 м (вход под козырьком), сзади — открытый переход к лестнице.
    public static double[][] Outline(BuildingWings w, WingFloor f)
    {
        var over = f.Wings[0].Back.Length == 0 ? 0 : f.Depth + w.Corridor / 2 - Depth / 2;
        var (wl, w1, r0) = (w.CoreX, w.CoreX + w.Core, w.CoreX + 2 * w.Core);
        var (x0, x1) = (wl - f.Wings[0].Width, r0 + f.Wings[1].Width);
        var (s, d, r) = (w.Shift, Depth, WingMath.FrontRecess);
        double[][] ring =
        [
            [x0, s - over], [wl, s - over], [wl, s], [w1, s], [w1, 0], [r0, 0], [r0, -over], [x1, -over],
            [x1, d + over], [r0, d + over], [r0, d - r], [w1, d - r], [w1, s + d - r], [wl, s + d - r], [wl, s + d + over], [x0, s + d + over]
        ];
        // у типового этажа крыло и ядро сзади в одну линию — лишних вершин нет
        return ring.Select(p => new[] { Math.Round(p[0], 2) + 0.0, Math.Round(p[1], 2) + 0.0 }).Where((p, i) => over > 0 || i is not (1 or 2 or 5 or 6)).ToArray();
    }

    private static double[] Pivot(BuildingWings w) => [w.CoreX + w.Core, (Depth + Shift + 1) / 2];

    public static SitePlacement Place(BuildingWings w, Spot at)
    {
        var (p, a) = (Pivot(w), at.RotationDeg * Math.PI / 180);
        return new SitePlacement
        {
            X = Math.Round(at.X - (p[0] * Math.Cos(a) - p[1] * Math.Sin(a)), 2),
            Y = Math.Round(at.Y - (p[0] * Math.Sin(a) + p[1] * Math.Cos(a)), 2),
            RotationDeg = at.RotationDeg
        };
    }

    // Тротуары вдоль фасадов во двор и крыльцо каждого подъезда — в осях участка.
    public static IEnumerable<SiteZone> Zones(BuildingWings w, SitePlacement at)
    {
        var typ = w.Floors.First(f => f.FromFloor == 3);
        var (wl, w1, s, d) = (w.CoreX, w.CoreX + w.Core, w.Shift, Depth);
        var end = wl + 2 * w.Core + typ.Wings[1].Width;
        SiteZone Zone(string kind, double x0, double y0, double x1, double y1) => new()
        {
            Kind = kind,
            Polygon = PlanGeometry.Place([new(x0, y0), new(x1, y0), new(x1, y1), new(x0, y1)], at.X, at.Y, at.RotationDeg)
                .Select(p => new[] { Math.Round(p.X, 2), Math.Round(p.Y, 2) }).ToList()
        };
        yield return Zone("sidewalk", 0, s + d + Gap, w1 + Sidewalk, s + d + Sidewalk);
        yield return Zone("sidewalk", w1 + Gap, d + Sidewalk, w1 + Sidewalk, s + d);
        yield return Zone("sidewalk", w1 + Gap, d + Gap, end, d + Sidewalk);
        for (var wing = 0; wing < 2; wing++)
        {
            var (cx, y) = (wl + w.Core / 2 + wing * w.Core, (wing == 0 ? s : 0) + d - WingMath.FrontRecess);
            yield return Zone("entrance", cx - EntranceWidth / 2, y, cx + EntranceWidth / 2, y + EntranceDepth);
        }
    }
}
