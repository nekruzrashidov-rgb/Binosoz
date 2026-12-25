namespace Sitora.Domain.Common;

// Проёмы плана квартиры в её осях (x вдоль фасада, y от фасада): двери, вход и окна стоят там же, где на сайте
// (planirovki-data.js, layout; сверяет plans-golden.json), и куда открываются створки.
public static class PlanOpenings
{
    public const double EntryWidth = 0.9, Pier = 1.2, PairWall = 4.8, Outer = 0.4, Party = 0.2, Inner = 0.12;

    // A, B — концы проёма; Rooms — индексы комнат (−1 — коридор дома).
    public sealed record DoorAt(int RoomA, int RoomB, PlanGenerator.P A, PlanGenerator.P B, bool Open)
    {
        public double Width => Math.Abs(B.X - A.X) + Math.Abs(B.Y - A.Y);
        public bool AlongX => Math.Abs(A.Y - B.Y) < 1e-6;
    }

    public sealed record WindowAt(int Room, PlanGenerator.P A, PlanGenerator.P B, bool Door)
    {
        public double Width => Math.Abs(B.X - A.X) + Math.Abs(B.Y - A.Y);
    }

    public readonly record struct Box(double X0, double Y0, double X1, double Y1)
    {
        public double W => X1 - X0;
        public double H => Y1 - Y0;
        public bool Hits(Box b) => X0 < b.X1 - 1e-6 && b.X0 < X1 - 1e-6 && Y0 < b.Y1 - 1e-6 && b.Y0 < Y1 - 1e-6;
        public bool Holds(Box b) => b.X0 >= X0 - 1e-6 && b.X1 <= X1 + 1e-6 && b.Y0 >= Y0 - 1e-6 && b.Y1 <= Y1 + 1e-6;
    }

    public static Box BoxOf(PlanGenerator.Room r) => new(r.Poly.Min(p => p.X), r.Poly.Min(p => p.Y), r.Poly.Max(p => p.X), r.Poly.Max(p => p.Y));

    public static (PlanGenerator.P A, PlanGenerator.P B)[] Edges(IReadOnlyList<PlanGenerator.P> poly) => poly.Select((p, i) => (p, poly[(i + 1) % poly.Count])).ToArray();

    // Общая часть двух отрезков вдоль осей.
    public static (PlanGenerator.P A, PlanGenerator.P B)? Common(PlanGenerator.P a, PlanGenerator.P b, PlanGenerator.P c, PlanGenerator.P d)
    {
        if (Math.Abs(a.Y - b.Y) < 1e-6 && Math.Abs(c.Y - d.Y) < 1e-6 && Math.Abs(a.Y - c.Y) < 2e-3)
        {
            var (x0, x1) = (Math.Max(Math.Min(a.X, b.X), Math.Min(c.X, d.X)), Math.Min(Math.Max(a.X, b.X), Math.Max(c.X, d.X)));
            return x1 - x0 < 0.05 ? null : (new(x0, a.Y), new(x1, a.Y));
        }
        if (Math.Abs(a.X - b.X) < 1e-6 && Math.Abs(c.X - d.X) < 1e-6 && Math.Abs(a.X - c.X) < 2e-3)
        {
            var (y0, y1) = (Math.Max(Math.Min(a.Y, b.Y), Math.Min(c.Y, d.Y)), Math.Min(Math.Max(a.Y, b.Y), Math.Max(c.Y, d.Y)));
            return y1 - y0 < 0.05 ? null : (new(a.X, y0), new(a.X, y1));
        }
        return null;
    }

    private static double Len((PlanGenerator.P A, PlanGenerator.P B) e) => Math.Abs(e.B.X - e.A.X) + Math.Abs(e.B.Y - e.A.Y);

    // Двери комнат — посередине самой длинной общей стены; последней — входная.
    public static IReadOnlyList<DoorAt> Doors(PlanGenerator.Plan plan)
    {
        var rooms = plan.Local!;
        var list = new List<DoorAt>();
        foreach (var d in plan.Doors)
        {
            if (d.A < 0 || d.B < 0) continue;
            (PlanGenerator.P A, PlanGenerator.P B)? best = null;
            foreach (var (p, q) in Edges(rooms[d.A].Poly))
                foreach (var (u, v) in Edges(rooms[d.B].Poly))
                    if (Common(p, q, u, v) is { } o && (best is null || Len(o) > Len(best.Value) + 1e-9)) best = o;
            if (best is not { } e) continue;
            var l = Len(e);
            var w = d.Open ? l : Math.Min(d.Width, l - (plan.Wing ? 0.2 : 0.3));
            var (mx, my, x) = ((e.A.X + e.B.X) / 2, (e.A.Y + e.B.Y) / 2, Math.Abs(e.A.Y - e.B.Y) < 1e-6);
            // крыло: дверь санузла, WC и гардеробной в поперечной стене — у конца к фасаду, чтобы не бить во входную
            if (plan.Wing && !x && (NoWindow(rooms[d.A].Key) && rooms[d.A].Key != "hall" || NoWindow(rooms[d.B].Key) && rooms[d.B].Key != "hall")) my = Math.Min(e.A.Y, e.B.Y) + 0.15 + w / 2;
            list.Add(new DoorAt(d.A, d.B, x ? new(mx - w / 2, my) : new(mx, my - w / 2), x ? new(mx + w / 2, my) : new(mx, my + w / 2), d.Open));
        }
        var hall = rooms.ToList().FindIndex(r => r.Key == "hall");
        if (hall >= 0 && plan.EntryX is { } ex) list.Add(new DoorAt(hall, -1, new(ex - EntryWidth / 2, plan.D), new(ex + EntryWidth / 2, plan.D), false));
        return list;
    }

    private static bool NoWindow(string key) => key is "hall" or "bath" or "bath2" or "wc" or "dressing" or "storage";

    private static double Cap(PlanGenerator.Plan plan, PlanGenerator.Room r) =>
        plan.Wing ? Math.Max(1.8, Math.Min(2.4, r.Area / 8 / Norms.Current.WindowHeight / (BoxOf(r).W >= PairWall ? 2 : 1) + 0.02)) : 1.8;

    private static double PierWindow(double l, int n, double cap) => Math.Max(0.6, Math.Min(cap, (l - Pier - 0.45 - 0.9 * (n - 1)) / n));

    // Конец передней стены с глухим простенком 1,2 м (безопасное место на балконе): 0 — у x = 0, 1 — у x = F.
    public static (int Room, int End)? BlankPier(PlanGenerator.Plan plan)
    {
        if (plan.Balcony is null) return null;
        (int Room, int End, double Score)? best = null;
        for (var i = 0; i < plan.Local!.Count; i++)
        {
            var r = plan.Local[i];
            if (NoWindow(r.Key)) continue;
            var b = BoxOf(r);
            for (var end = 0; end < 2; end++)
            {
                if (Math.Abs(b.Y0) > 1e-6 || Math.Abs((end == 1 ? b.X1 : b.X0) - end * plan.F) > 1e-6) continue;
                var (n, cap) = (b.W >= PairWall ? 2 : 1, Cap(plan, r));
                var w = PierWindow(b.W, n, cap);
                var score = (plan.Wing && w * n * Norms.Current.WindowHeight >= r.Area / 8 ? 20 : 0) + (r.Key.StartsWith("bedroom", StringComparison.Ordinal) || r.Key == "living" ? 10 : 0) + w;
                if (best is null || score > best.Value.Score + 1e-9) best = (i, end, score);
            }
        }
        return best is { } v ? (v.Room, v.End) : null;
    }

    public static IReadOnlyList<WindowAt> Windows(PlanGenerator.Plan plan)
    {
        PlanGenerator.P[] outline = [new(0, 0), new(plan.F, 0), new(plan.F, plan.D), new(0, plan.D)];
        var facade = plan.FacadeEdges!.Select(i => (outline[i], outline[(i + 1) % 4])).ToList();
        var pier = BlankPier(plan);
        var list = new List<WindowAt>();
        for (var i = 0; i < plan.Local!.Count; i++)
        {
            var r = plan.Local[i];
            if (NoWindow(r.Key)) continue;
            foreach (var (p, q) in Edges(r.Poly))
                foreach (var (u, v) in facade)
                {
                    if (Common(p, q, u, v) is not { } o) continue;
                    var l = Len(o);
                    var (n, cap, front) = (l >= PairWall ? 2 : 1, Cap(plan, r), Math.Abs(o.A.Y) < 1e-6 && Math.Abs(o.B.Y) < 1e-6);
                    var cut = pier is { } z && z.Room == i && front;
                    for (var s = 0; s < n; s++)
                    {
                        var (c, w) = ((s + 0.5) * l / n, Math.Max(0.6, Math.Min(cap, (l - 0.9 * n) / n)));
                        if (cut)
                        {
                            w = PierWindow(l, n, cap);
                            var from = Pier + w / 2 + s * (w + 0.9);
                            c = pier!.Value.End == 0 ? from : l - from;
                        }
                        var x = Math.Abs(o.A.Y - o.B.Y) < 1e-6;
                        list.Add(new WindowAt(i, x ? new(o.A.X + c - w / 2, o.A.Y) : new(o.A.X, o.A.Y + c - w / 2), x ? new(o.A.X + c + w / 2, o.A.Y) : new(o.A.X, o.A.Y + c + w / 2),
                            plan.Balcony is { } b && b.Room == i && s == 0 && front));
                    }
                }
        }
        return list;
    }

    // Вентканалы и стояки: у кухни и каждого санузла свой канал 0,3 × 0,3 м у стены стояков (в общей ванной — посередине стены, по сторонам от него душ и унитаз); у вариантов одной позиции
    // мокрые зоны на одних местах, поэтому канал идёт прямо через все типовые этажи.
    public static IReadOnlyList<(int Room, Box Box)> Shafts(PlanGenerator.Plan plan)
    {
        const double w = 0.3, h = 0.3;
        // сторона стояков: у зеркальной квартиры — x = F
        var left = plan.Local!.FirstOrDefault(r => r.Key is "kitchen" or "bath") is not { } wet || BoxOf(wet).X0 < plan.F / 2;
        var wc = plan.Local!.Any(r => r.Key == "wc"); // канал ванной и WC — рядом, по обе стороны их стены
        var list = new List<(int, Box)>();
        for (var i = 0; i < plan.Local!.Count; i++)
        {
            if (plan.Local[i].Key is not ("kitchen" or "bath" or "bath2" or "wc")) continue;
            var b = Clear(plan, i);
            var x = left ? b.X0 : b.X1 - h;
            list.Add((i, plan.Local[i].Key == "kitchen" ? new Box(x, b.Y1 - w, x + h, b.Y1) : plan.Local[i].Key == "bath" && wc ? new Box(x, b.Y1 - w, x + h, b.Y1) : plan.Local[i].Key == "bath" ? new Box(x, (b.Y0 + b.Y1 - w) / 2, x + h, (b.Y0 + b.Y1 + w) / 2) : new Box(x, b.Y0, x + h, b.Y0 + w)));
        }
        return list;
    }

    // Комната в чистоте: без половин толщины её стен.
    public static Box Clear(PlanGenerator.Plan plan, int room)
    {
        var b = BoxOf(plan.Local![room]);
        double Half(bool outline, int edge) => outline ? (plan.FacadeEdges!.Contains(edge) ? Outer : Party) / 2 : Inner / 2;
        return new Box(b.X0 + Half(b.X0 < 1e-6, 3), b.Y0 + Half(b.Y0 < 1e-6, 0), b.X1 - Half(b.X1 > plan.F - 1e-6, 1), b.Y1 - Half(b.Y1 > plan.D - 1e-6, 2));
    }

    // Куда ходит створка: квадрат ширины двери по одну из сторон стены. Комнаты — внутрь комнаты, санузлы, гардеробная и
    // кладовая — наружу (в прихожую или спальню), входная — в прихожую.
    public static Box Swing(PlanGenerator.Plan plan, DoorAt d)
    {
        var into = d.RoomB < 0 ? d.RoomA : NoWindow(plan.Local![d.RoomB].Key) ? d.RoomA : d.RoomB;
        return Zone(plan, d, into, d.Width);
    }

    // Полоса у двери глубиной depth со стороны комнаты into.
    public static Box Zone(PlanGenerator.Plan plan, DoorAt d, int into, double depth)
    {
        var b = BoxOf(plan.Local![into]);
        if (d.AlongX)
        {
            var up = InPoly(plan.Local[into].Poly, (d.A.X + d.B.X) / 2, d.A.Y + 0.05);
            return new Box(Math.Min(d.A.X, d.B.X), up ? d.A.Y : d.A.Y - depth, Math.Max(d.A.X, d.B.X), up ? d.A.Y + depth : d.A.Y);
        }
        var right = InPoly(plan.Local[into].Poly, d.A.X + 0.05, (d.A.Y + d.B.Y) / 2);
        return new Box(right ? d.A.X : d.A.X - depth, Math.Min(d.A.Y, d.B.Y), right ? d.A.X + depth : d.A.X, Math.Max(d.A.Y, d.B.Y));
    }

    public static bool InPoly(IReadOnlyList<PlanGenerator.P> ring, double x, double y)
    {
        var inside = false;
        for (int i = 0, j = ring.Count - 1; i < ring.Count; j = i++)
            if (ring[i].Y > y != ring[j].Y > y && x < (ring[j].X - ring[i].X) * (y - ring[i].Y) / (ring[j].Y - ring[i].Y) + ring[i].X) inside = !inside;
        return inside;
    }
}
