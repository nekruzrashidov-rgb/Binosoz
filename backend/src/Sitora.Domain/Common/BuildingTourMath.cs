using System.Collections.Concurrent;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;

namespace Sitora.Domain.Common;

// Ответы покупателю в 3D-туре, которые считаются, а не хранятся (PROMPT_3D_ZINDA, PR А): окна квартиры и их стороны света,
// длина коридора этажа. Источник — та же геометрия, что у плана на сайте: контур этажа (уступ, если есть), полоса квартир
// (FloorPlanMath / S.geom.floor), концепт-планировка позиции (PlanGenerator / S.plans.generate).
//
// Окно — жилая комната или кухня (не прихожая, санузел, гардероб), у которой стена на фасаде длиной от 0,9 м; угловая комната
// с двумя фасадами — два окна. Сторона окна — внешняя нормаль фасада. На плане участка север — −y (как в 3D каталога и в
// туре: x — восток, y — юг); поворот блока на участке (SitePosition) учитывается. FacadeAzimuthDeg — азимут главного фасада
// (самого длинного ребра контура блока), который знает застройщик: разница с азимутом по плану поворачивает все стороны.
// Без FacadeAzimuthDeg стороны не отдаются (число окон — да: оно от стороны света не зависит).
public static class BuildingTourMath
{
    public const double MinWindowWall = 0.9, WindowPairWall = 4.8;
    private static readonly HashSet<string> NoWindow = ["hall", "bath", "bath2", "wc", "dressing"];
    private static readonly string[] Sides = ["N", "E", "S", "W"];

    // LayoutCode — вариант раскладки квартиры (v1…v3, PlanGenerator.LayoutOf); иначе — по группе этажей.
    public sealed record UnitInput(Guid Id, int PlanSlot, int Rooms, decimal Area, string? LayoutCode = null);

    public sealed record Windows(int Count, IReadOnlyList<string>? Sides, decimal? BalconyArea = null, int? Entrance = null);

    // Кэш по входу этажа: этажи блока одинаковы, а каталог отдаёт сотни квартир. Ограничен, чтобы не расти бесконечно.
    private static readonly ConcurrentDictionary<string, IReadOnlyList<Windows?>> Cache = new();
    private const int CacheLimit = 2048;

    // Контур этажа n и глубина полосы — как S.geom.footprintOf / S.geom.depthOf на сайте.
    public static List<double[]>? FootprintOf(Building b, int floor)
    {
        var fp = b.Footprint;
        var from = int.MinValue;
        foreach (var s in b.Setbacks ?? [])
            if (floor >= s.FromFloor && s.FromFloor > from && s.Footprint is { Count: >= 3 })
            {
                fp = s.Footprint;
                from = s.FromFloor;
            }
        return fp is { Count: >= 3 } ? fp : null;
    }

    public static double DepthOf(Building b, int floor)
    {
        var d = floor <= 2 && b.FloorsCount > 3 ? FloorPlanMath.CommercialDepth : FloorPlanMath.Depth;
        foreach (var s in b.Setbacks ?? [])
            if (floor >= s.FromFloor && s.PlanDepth is { } pd)
                d = pd;
        return WingMath.Of(b, floor)?.Floor.Depth ?? d;
    }

    // Окна квартир одного этажа (в порядке units). null у квартиры — посчитать нельзя (нет контура, сбой геометрии).
    public static IReadOnlyList<Windows?> ForFloor(Building b, int floor, IReadOnlyList<UnitInput> units)
    {
        var fp = FootprintOf(b, floor);
        if (fp is null || units.Count == 0)
            return units.Select(_ => (Windows?)null).ToList();
        var ordered = units.Select((u, i) => (u, i)).OrderBy(x => x.u.PlanSlot).ThenBy(x => x.i).ToList();
        var depth = DepthOf(b, floor);
        var rot = b.SitePosition?.RotationDeg ?? 0;
        var delta = b.FacadeAzimuthDeg is { } az ? Normalize(az - MainFacadeAzimuth(b)) : (double?)null;
        var key = string.Join("|", fp.Select(p => string.Join(",", p))) + $"#{depth}#{rot}#{delta}#"
                  + string.Join(";", ordered.Select(x => $"{x.u.Rooms}:{x.u.Area}:{PlanGenerator.LayoutOf(x.u.LayoutCode, floor, x.u.PlanSlot, 3)}")) + $"#{floor}"
                  + (b.Wings is null ? "" : "#" + System.Text.Json.JsonSerializer.Serialize(b.Wings));

        if (!Cache.TryGetValue(key, out var byOrder))
        {
            byOrder = Compute(fp, depth, rot, delta, ordered.Select(x => x.u).ToList(), floor, WingMath.Of(b, floor));
            if (Cache.Count >= CacheLimit)
                Cache.Clear();
            Cache[key] = byOrder;
        }
        var result = new Windows?[units.Count];
        for (var k = 0; k < ordered.Count; k++)
            result[ordered[k].i] = byOrder[k];
        return result;
    }

    private static IReadOnlyList<Windows?> Compute(List<double[]> fp, double depth, double rot, double? delta, List<UnitInput> units, int floor, WingMath.Layout? wings)
    {
        try
        {
            var outline = PlanGeometry.Expand(fp);
            var bands = PlanGenerator.Band(fp, depth, units.Select(u => (double)u.Area).ToArray(), wings);
            var list = new List<Windows?>();
            for (var slot = 0; slot < units.Count; slot++)
            {
                if (slot >= bands.Count) { list.Add(null); continue; }
                var unit = bands[slot];
                var variants = PlanGenerator.Variants(unit, units[slot].Rooms, slot);
                if (variants.Count == 0) { list.Add(null); continue; }
                var plan = variants[PlanGenerator.LayoutOf(units[slot].LayoutCode, floor, slot, variants.Count) - 1];
                // окна — проёмы плана (как на сайте, planirovki-data.js layout: PROMPT_FORMA_CHATGPT v2): на стену комнаты по
                // фасаду до 4,8 м — одно, длиннее — два; санузел, прихожая и гардеробная без окон
                var pairs = new HashSet<(int Room, string Side)>();
                var count = WindowCount(unit, plan);
                for (var r = 0; r < plan.Rooms.Count; r++)
                {
                    var room = plan.Rooms[r];
                    if (NoWindow.Contains(room.Key)) continue;
                    foreach (var (a, b) in unit.Facade)
                    {
                        var wall = room.Poly.Select((p, i) => Overlap(a, b, p, room.Poly[(i + 1) % room.Poly.Count])).DefaultIfEmpty(0).Max();
                        if (wall < MinWindowWall) continue;
                        pairs.Add((r, SideOf(OutwardAzimuth(outline, a.X, a.Y, b.X, b.Y, rot) + (delta ?? 0))));
                    }
                }
                var sides = delta is null ? null : pairs.GroupBy(p => p.Side)
                    .OrderByDescending(g => g.Count()).ThenBy(g => Array.IndexOf(Sides, g.Key)).Select(g => g.Key).ToList();
                list.Add(new Windows(count, sides, plan.Balcony is { } bal ? Math.Round((decimal)bal.Area, 1, MidpointRounding.AwayFromZero) : null, unit.Entrance));
            }
            return list;
        }
        catch (Exception e) when (e is ArgumentException or InvalidOperationException or IndexOutOfRangeException or DivideByZeroException)
        {
            return units.Select(_ => (Windows?)null).ToList();
        }
    }

    // Азимут главного фасада по плану участка: внешняя нормаль самого длинного ребра основного контура блока.
    public static double MainFacadeAzimuth(Building b)
    {
        if (b.Footprint is not { Count: >= 3 } fp) return 0;
        var ring = PlanGeometry.Expand(fp);
        var best = 0;
        double len = -1;
        for (var i = 0; i < ring.Count; i++)
        {
            var q = ring[(i + 1) % ring.Count];
            var l = Math.Sqrt((q.X - ring[i].X) * (q.X - ring[i].X) + (q.Y - ring[i].Y) * (q.Y - ring[i].Y));
            if (l > len + 1e-9) { len = l; best = i; }
        }
        var p = ring[best];
        var n = ring[(best + 1) % ring.Count];
        return Math.Round(OutwardAzimuth(ring, p.X, p.Y, n.X, n.Y, b.SitePosition?.RotationDeg ?? 0)) % 360;
    }

    // Длина коридора типового жилого этажа (м, до 0,5): периметр внутреннего контура полосы квартир — по нему идёт коридор
    // к дверям. Оценка: точной планировки этажа у застройщика может не быть.
    public static decimal? CorridorLength(Building b)
    {
        var floor = b.FloorsCount > 3 ? 3 : 1;
        var fp = FootprintOf(b, floor);
        if (fp is null) return null;
        // у крыльев — коридор самого длинного крыла вместе с его ядром
        if (WingMath.Of(b, floor) is { } w)
            return Math.Round((decimal)(w.Floor.Wings.Max(x => x.Width) + w.Base.Core) * 2, MidpointRounding.AwayFromZero) / 2;
        try
        {
            var inner = PlanGeometry.OffsetInward(FloorPlanMath.Ring(fp), DepthOf(b, floor));
            if (inner.Count < 3) return null;
            double sum = 0;
            for (var i = 0; i < inner.Count; i++)
            {
                var q = inner[(i + 1) % inner.Count];
                sum += Math.Sqrt((q.X - inner[i].X) * (q.X - inner[i].X) + (q.Y - inner[i].Y) * (q.Y - inner[i].Y));
            }
            return Math.Round((decimal)sum * 2, MidpointRounding.AwayFromZero) / 2;
        }
        catch (Exception e) when (e is ArgumentException or InvalidOperationException or IndexOutOfRangeException)
        {
            return null;
        }
    }

    public static string SideOf(double azimuth) => Sides[(int)Math.Round(Normalize(azimuth) / 90) % 4];

    public static CardinalSide CardinalOf(double azimuth) => Enum.Parse<CardinalSide>(SideOf(azimuth));

    private static double Normalize(double deg) => (deg % 360 + 360) % 360;

    // Внешняя нормаль отрезка контура (наружу — туда, где точка у середины отрезка вне контура), повёрнутая как блок на
    // участке, в азимут по часовой от севера (север — −y).
    private static double OutwardAzimuth(IReadOnlyList<PlanGeometry.P> outline, double ax, double ay, double bx, double by, double rotDeg)
    {
        var l = Math.Sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay));
        if (l < 1e-9) return 0;
        double nx = (by - ay) / l, ny = -(bx - ax) / l;
        double mx = (ax + bx) / 2, my = (ay + by) / 2;
        if (Contains(outline, mx + nx * 0.25, my + ny * 0.25)) { nx = -nx; ny = -ny; }
        var a = rotDeg * Math.PI / 180;
        double rx = nx * Math.Cos(a) - ny * Math.Sin(a), ry = nx * Math.Sin(a) + ny * Math.Cos(a);
        return Normalize(Math.Atan2(rx, -ry) * 180 / Math.PI);
    }

    private static bool Contains(IReadOnlyList<PlanGeometry.P> ring, double x, double y)
    {
        var inside = false;
        for (int i = 0, j = ring.Count - 1; i < ring.Count; j = i++)
        {
            var (pi, pj) = (ring[i], ring[j]);
            if ((pi.Y > y) != (pj.Y > y) && x < (pj.X - pi.X) * (y - pi.Y) / (pj.Y - pi.Y) + pi.X)
                inside = !inside;
        }
        return inside;
    }

    // Длина общей части двух отрезков на одной прямой (как в PlanGenerator).
    // Окна квартиры — проёмы её плана (как на сайте, planirovki-data.js layout; PROMPT_FORMA_CHATGPT v2): на стену комнаты по
    // фасаду до 4,8 м — одно, длиннее — два; санузел, прихожая и гардеробная без окон.
    public static int WindowCount(PlanGenerator.Unit unit, PlanGenerator.Plan plan)
    {
        var count = 0;
        foreach (var room in plan.Rooms)
        {
            if (NoWindow.Contains(room.Key)) continue;
            foreach (var (a, b) in unit.Facade)
            {
                var wall = room.Poly.Select((p, i) => Overlap(a, b, p, room.Poly[(i + 1) % room.Poly.Count])).DefaultIfEmpty(0).Max();
                if (wall > 0) count += wall >= WindowPairWall ? 2 : 1;
            }
        }
        return count;
    }

    private static double Overlap(PlanGenerator.P p1, PlanGenerator.P p2, PlanGenerator.P q1, PlanGenerator.P q2)
    {
        var l = Math.Sqrt((p2.X - p1.X) * (p2.X - p1.X) + (p2.Y - p1.Y) * (p2.Y - p1.Y));
        if (l < 1e-6) return 0;
        var (ux, uy) = ((p2.X - p1.X) / l, (p2.Y - p1.Y) / l);
        double Off(PlanGenerator.P q) => Math.Abs((q.X - p1.X) * uy - (q.Y - p1.Y) * ux);
        if (Off(q1) > 2e-3 || Off(q2) > 2e-3) return 0;
        double T(PlanGenerator.P q) => (q.X - p1.X) * ux + (q.Y - p1.Y) * uy;
        var a = Math.Max(0, Math.Min(T(q1), T(q2)));
        var b = Math.Min(l, Math.Max(T(q1), T(q2)));
        return b - a < 0.05 ? 0 : b - a;
    }
}
