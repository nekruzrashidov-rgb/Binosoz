using Sitora.Domain.Entities;

namespace Sitora.Domain.Common;

// Блок из двух крыльев (PROMPT_RICH_TOWER_MAKSIMUM, решение владельца 25.12): каждое крыло — своя секция со своим подъездом
// (1 — левое, 2 — правое), раскладка рядов — данные (Building.Wings), а не порядок позиций. Тот же алгоритм, что на сайте
// (frontend/js/geometriya-blok-script.js: wingsOf, wingSection, slabReach, wingCore, wingRoute); их сверяет plans-golden.json.
// Оси блока: x — от торца левого крыла, y — на юг (главный фасад смотрит на +y); ось правого крыла — на Shift меньше.
public static class WingMath
{
    public const double Depth = 16, FrontRecess = 1.5, Gallery = 1.5, Pass = 1.8, StairWidth = 2.9, LiftWidth = 1.85, LiftDepth = 2.5, LiftHall = 2.5,
        // марш лестницы Н1: ширина клетки 2,9 = два марша по 1,2, просвет 0,1 и две стены по 0,2
        StairFlight = 1.2;
    // Самый длинный путь от двери квартиры до выхода на открытый переход к лестнице, м.
    public const double MaxRoute = 25;

    // Крылья этажа: Mould — какая из четырёх форм плиты лежит на этаже (null — волны нет, подиум).
    public sealed record Layout(BuildingWings Base, WingFloor Floor, WingFloor Typical, int? Mould);

    public static Layout? Of(BuildingWings? wings, int floor)
    {
        var f = wings?.Floors.Where(q => floor >= q.FromFloor).OrderByDescending(q => q.FromFloor).FirstOrDefault();
        if (wings is null || f is null || f.Wings.Count != 2) return null;
        var typical = wings.Slab is { } s ? wings.Floors.FirstOrDefault(q => q.FromFloor == s.FromFloor) ?? f : f;
        return new Layout(wings, f, typical, Mould(wings, floor));
    }

    public static Layout? Of(Building b, int floor) => Of(b.Wings, floor);

    public static int? Mould(BuildingWings wings, int floor) =>
        wings.Slab is { Order.Length: > 0 } s && floor >= s.FromFloor ? s.Order[(floor - s.FromFloor) % s.Order.Length] : null;

    // Подъезд квартиры на этаже по её позиции: 1 — левое крыло, 2 — правое; null — раскладки или позиции нет.
    public static int? EntranceOf(BuildingWings? wings, int floor, int slot)
    {
        if (Of(wings, floor) is not { } w) return null;
        for (var i = 0; i < 2; i++)
            if (w.Floor.Wings[i].Front.Contains(slot) || w.Floor.Wings[i].Back.Contains(slot)) return i + 1;
        return null;
    }

    // Вылет плиты от фасада крыла: x — от торца крыла, length — длина крыла этажа волны.
    public static double SlabReach(BuildingWings w, int wing, bool back, double x, double length, int mould)
    {
        if (w.Slab is not { } s) return 0;
        var len = length + s.End + s.Inner;
        var t = wing == 0 ? x + s.End : length - x + s.Inner;
        var wave = s.Base + s.Amp * (0.5 + 0.5 * Math.Sin(2 * Math.PI * t * s.Waves / len + mould * s.Step + (wing == 1 ? s.RightPhase : 0) + (back ? s.BackPhase : 0)));
        double Drop(double e)
        {
            if (e >= s.Radius) return 0;
            var k = s.Radius - Math.Max(0, e);
            return s.Radius - Math.Sqrt(Math.Max(0, s.Radius * s.Radius - k * k));
        }
        return Math.Max(0, wave - Drop(x + s.End) - Drop(length - x + s.Inner));
    }

    // В рядах — все позиции этажа и только они; иначе (квартиру добавили или убрали) этаж делится по контуру, как у простого блока.
    public static bool Fits(Layout layout, int count)
    {
        var slots = layout.Floor.Wings.SelectMany(w => w.Front.Concat(w.Back)).ToList();
        return slots.Count == count && slots.Distinct().Count() == count && slots.All(s => s >= 0 && s < count);
    }

    private static (double Inner, double Out) WingX(BuildingWings w, int wing) => wing == 0 ? (w.CoreX, -1) : (w.CoreX + 2 * w.Core, 1);

    private static double AxisY(BuildingWings w, int wing) => Depth / 2 + (wing == 0 ? w.Shift : 0);

    public static IReadOnlyList<PlanGenerator.Unit> Units(Layout layout, IReadOnlyList<double> shares)
    {
        var (w, fl) = (layout.Base, layout.Floor);
        var d = fl.Depth;
        var units = new PlanGenerator.Unit?[shares.Count];
        for (var wi = 0; wi < 2; wi++)
        {
            var wg = fl.Wings[wi];
            var single = wg.Back.Length == 0;
            var half = single ? d / 2 : d + w.Corridor / 2;
            var ax = AxisY(w, wi);
            var (inner, dir) = WingX(w, wi);
            var outer = inner + dir * wg.Width;
            var typL = layout.Typical.Wings[wi].Width;
            for (var ri = 0; ri < 2; ri++)
            {
                var slots = ri == 0 ? wg.Front : wg.Back;
                if (slots.Length == 0) continue;
                var back = ri == 1;
                double ny = back ? 1 : -1;
                var fy = ax - ny * half;
                var sum = slots.Sum(q => q < shares.Count ? shares[q] : 0);
                var k = Math.Min(1 / d, sum > 0 ? wg.Width / sum : 0);
                double a = 0;
                for (var p = 0; p < slots.Length; p++)
                {
                    var slot = slots[p];
                    if (slot >= shares.Count) continue;
                    var len = shares[slot] * k;
                    var (xa, xb) = (outer - dir * a, outer - dir * (a + len));
                    var ox = ny > 0 ? Math.Min(xa, xb) : Math.Max(xa, xb);
                    PlanGenerator.P At(double q, double t) => new(ox + ny * q, fy + ny * t);
                    var outStart = (xa - ox) * (xa - ox) < 1e-12;
                    var first = p == 0;
                    var (endStart, endEnd) = (first && outStart, first && !outStart);
                    var facade = new List<(PlanGenerator.P A, PlanGenerator.P B)>();
                    if (endStart) facade.Add((At(0, d), At(0, 0)));
                    facade.Add((At(0, 0), At(len, 0)));
                    if (endEnd) facade.Add((At(len, 0), At(len, d)));
                    if (single) facade.Add((At(len, d), At(0, d)));
                    var (pos, over, step, wing) = (a, typL - wg.Width, half - Depth / 2, wi);
                    Func<double, double>? reach = w.Slab is not null && layout.Mould is { } mould && step < 0.5
                        ? q => Math.Max(0, SlabReach(w, wing, back, pos + (outStart ? q : len - q) + over, typL, mould) - step)
                        : null;
                    units[slot] = new PlanGenerator.Unit([At(0, 0), At(len, 0), At(len, d), At(0, d)], facade,
                        [new PlanGenerator.Station(At(0, 0), At(0, d), 0), new PlanGenerator.Station(At(len, 0), At(len, d), len)], d, len * d,
                        new PlanGenerator.SectionInfo(len, d, At(0, 0), new PlanGenerator.P(ny, 0), new PlanGenerator.P(0, ny), endStart, endEnd) { WetEnd = outStart, Reach = reach })
                    { Entrance = wi + 1 };
                    a += len;
                }
            }
        }
        return units.Select(u => u!).ToList(); // раскладку проверил Fits
    }

    // Путь от двери квартиры (точка на стене коридора) по коридору до двери прохода к открытому переходу перед лестницей Н1.
    public static double Route(BuildingWings w, int entrance, PlanGenerator.P door)
    {
        var wing = entrance - 1;
        var (inner, dir) = WingX(w, wing);
        var ax = AxisY(w, wing);
        var px = inner - dir * (0.2 + 0.6);
        var py = ax + Depth / 2 - (Depth / 2 + w.Corridor / 2 + 0.2);
        return Math.Abs(door.Y - ax) + Math.Abs(door.X - px) + Math.Abs(py - ax);
    }

    // Проверка раскладки перед сохранением: два крыла, каждая позиция один раз, ряды не длиннее крыла, крыло помещается.
    public static string? Error(BuildingWings w)
    {
        if (w.Core <= 0 || w.Corridor <= 0 || w.CoreX <= 0 || w.Floors.Count == 0) return "Раскладка крыльев заполнена не полностью";
        foreach (var f in w.Floors)
        {
            if (f.Wings.Count != 2 || f.Depth <= 0) return "В раскладке должно быть два крыла";
            var slots = f.Wings.SelectMany(x => x.Front.Concat(x.Back)).ToList();
            if (slots.Count == 0 || slots.Distinct().Count() != slots.Count || slots.Min() != 0 || slots.Max() != slots.Count - 1)
                return "Каждая позиция этажа должна стоять в раскладке крыльев один раз";
            if (f.Wings.Any(x => x.Width <= 0)) return "Длина крыла должна быть больше нуля";
        }
        return null;
    }
}
