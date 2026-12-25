using Sitora.Domain.Entities;

namespace Sitora.Domain.Common;

// Генплан участка (PROMPT_GENPLAN_PODYEZD, PR А): виды зон, расстояние от детской площадки до машин, правила зон. Сайт и CRM
// считают так же (frontend/js/genplan-script.js, S.genplan); общий пример — tests/Sitora.Tests/Catalog/genplan-golden.json.
public static class SiteMath
{
    public static readonly string[] ZoneKinds =
        ["playground", "football_field", "parking_ramp", "path", "lawn", "road", "driveway", "sidewalk", "entrance", "construction", "parking_surface", "fence"];

    // Где ездят машины: от них детская площадка держится дальше.
    public static readonly string[] CarKinds = ["road", "driveway", "parking_ramp", "parking_surface"];

    // Дорога — городская, въезд соединяет участок с ней: обе могут выходить за контур участка; вход в подъезд касается дома,
    // ограждение — линия по своему контуру (вокруг домов), поэтому оба в дома «не заходят».
    public const string Road = "road", Driveway = "driveway", Entrance = "entrance", Fence = "fence", Playground = "playground";

    public sealed record PlaygroundDistance(double? ToRoad, double? ToCars);

    // Наименьшее расстояние от детских площадок до дорог (ToRoad) и до любой зоны машин (ToCars), м, до сантиметра;
    // нет площадки или таких зон — null.
    public static PlaygroundDistance Distances(SitePlan plan)
    {
        var play = plan.Zones.Where(z => z.Kind == Playground && z.Polygon.Count >= 3).Select(z => PlanGeometry.Vertices(z.Polygon)).ToList();
        double? Min(Func<SiteZone, bool> which)
        {
            var others = plan.Zones.Where(z => which(z) && z.Polygon.Count >= 3).Select(z => PlanGeometry.Vertices(z.Polygon)).ToList();
            if (play.Count == 0 || others.Count == 0) return null;
            return Math.Round(play.SelectMany(p => others.Select(o => PlanGeometry.Distance(p, o))).Min(), 2);
        }
        return new PlaygroundDistance(Min(z => z.Kind == Road), Min(z => CarKinds.Contains(z.Kind)));
    }

    // Нарушения генплана: зона вне контура участка (кроме дороги и въезда) и зона, заходящая в дом (кроме входа и ограждения).
    // buildings — контуры первых этажей домов на участке. Возвращает (код, индекс зоны).
    public static List<(string Code, int Zone)> Violations(SitePlan plan, IReadOnlyList<IReadOnlyList<PlanGeometry.P>> buildings)
    {
        var errs = new List<(string, int)>();
        if (plan.Boundary.Count < 3) return errs;
        var boundary = PlanGeometry.Vertices(plan.Boundary);
        for (var i = 0; i < plan.Zones.Count; i++)
        {
            var z = plan.Zones[i];
            if (z.Polygon.Count < 3) continue;
            var ring = PlanGeometry.Vertices(z.Polygon);
            if (z.Kind is not (Road or Driveway) && !PlanGeometry.Inside(boundary, ring, 0.05)) errs.Add(("outside", i));
            if (z.Kind is not (Entrance or Road or Fence) && buildings.Any(b => Overlaps(b, ring))) errs.Add(("building", i));
        }
        return errs;
    }

    // Многоугольники заходят друг в друга (касание сторонами — нет): вершина одного строго внутри другого или стороны
    // пересекаются крест-накрест.
    public static bool Overlaps(IReadOnlyList<PlanGeometry.P> a, IReadOnlyList<PlanGeometry.P> b)
    {
        const double eps = 0.05;
        bool Deep(IReadOnlyList<PlanGeometry.P> ring, PlanGeometry.P p) => PlanGeometry.Contains(ring, p) && PlanGeometry.DistanceToRing(ring, p) > eps;
        if (a.Any(p => Deep(b, p)) || b.Any(p => Deep(a, p))) return true;
        for (var i = 0; i < a.Count; i++)
            for (var j = 0; j < b.Count; j++)
                if (PlanGeometry.ProperCrossing(a[i], a[(i + 1) % a.Count], b[j], b[(j + 1) % b.Count])) return true;
        // одинаковые контуры (ни одна вершина не глубоко внутри, стороны не пересекаются): середина одного внутри другого
        var c = new PlanGeometry.P(a.Average(p => p.X), a.Average(p => p.Y));
        return Deep(b, c);
    }
}
