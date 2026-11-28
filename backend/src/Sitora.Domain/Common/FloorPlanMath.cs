namespace Sitora.Domain.Common;

// Раскладка этажа блока (как на сайте, S.geom.floor): квартиры — полоса вдоль фасада глубиной Depth, по порядку PlanSlot
// от первой вершины контура по часовой стрелке; внутри полосы — коридор и лифтовой узел. Полоса считается по контуру СО
// скруглениями (PlanGeometry.Expand): тогда многоугольник квартиры с её куском дуги имеет ровно её площадь из API.
// Площадь полосы = площадь контура минус внутренний контур (PlanGeometry.OffsetInward); площади квартир — доли полосы по
// весам, до 0,1 м². Сайт делит полосу по этим площадям и получает те же многоугольники квартир.
public static class FloorPlanMath
{
    // Глубина полосы (м): жилые этажи — 6 (квартиры в реальных размерах), коммерция 1–2 этажей — 7, пентхаусы — глубина
    // своего уступа (PlanDepth). На сайте — те же числа (S.geom.DEPTH, S.geom.depthOf).
    public const double Depth = 6, CommercialDepth = 7, PenthouseDepth = 6.5;

    // Контур со скруглениями без повторяющихся точек.
    public static IReadOnlyList<PlanGeometry.P> Ring(IReadOnlyList<double[]> footprint)
    {
        var all = PlanGeometry.Expand(footprint);
        return all.Where((p, i) => Distance(p, all[(i + 1) % all.Count]) > 1e-6).ToList();
    }

    public static double BandArea(IReadOnlyList<double[]> footprint, double depth) =>
        PlanGeometry.Area(Ring(footprint)) - InnerArea(footprint, depth);

    public static double InnerArea(IReadOnlyList<double[]> footprint, double depth)
    {
        var inner = PlanGeometry.OffsetInward(Ring(footprint), depth);
        return inner.Count < 3 ? 0 : PlanGeometry.Area(inner);
    }

    public static decimal[] UnitAreas(IReadOnlyList<double[]> footprint, double depth, IReadOnlyList<double> weights)
    {
        var band = BandArea(footprint, depth);
        var sum = weights.Sum();
        return weights.Select(w => Math.Round((decimal)(band * w / sum), 1, MidpointRounding.AwayFromZero)).ToArray();
    }

    private static double Distance(PlanGeometry.P a, PlanGeometry.P b) => Math.Sqrt((a.X - b.X) * (a.X - b.X) + (a.Y - b.Y) * (a.Y - b.Y));
}
