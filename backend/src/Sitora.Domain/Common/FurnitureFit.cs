namespace Sitora.Domain.Common;

// Помещается ли мебель в комнату на самом деле (этап 2): предметы стоят у стен, перед ними свободный проход, предметы не
// перекрывают друг друга, двери и вентканалы; высокое (шкаф, холодильник) не закрывает окно. Перебор с шагом 10 см (в санузлах — 5).
public static class FurnitureFit
{
    // W — вдоль стены, D — от стены; Front — проход перед предметом, Side — с обеих сторон; Tall — нельзя у окна;
    // Free — стоит посреди комнаты (стол со стульями: размер уже вместе с местом для стульев).
    public sealed record Item(string Key, double W, double D, double Front = 0, double Side = 0, bool Tall = false, bool Free = false);

    public sealed record Placed(string Key, PlanOpenings.Box Box);

    // Что должно встать в комнату (раковина ванной — на столешнице над стиральной машиной); варианты — от просторного к скромному.
    public static IReadOnlyList<Item[]> Sets(string key, int rooms, double area, bool wc)
    {
        Item bed = new("bed", 1.6, 2.0, 0.6, 0.6), bed14 = new("bed", 1.4, 2.0, 0.6, 0.6), wardrobe = new("wardrobe", 1.6, 0.6, 0.6, Tall: true), small = new("wardrobe", 1.2, 0.6, 0.6, Tall: true),
            desk = new("desk", 1.2, 0.6, 0.6), front = new("kitchen", 2.4, 0.6, 0.9), sofa = new("sofa", 2.2, 0.95, 0.6);
        return key switch
        {
            "living" when rooms == 0 => [[front, bed14, new("table", 0.9, 0.7, 0.6)]],
            "bedroom" when rooms == 1 => [[bed, wardrobe, desk], [bed, small, desk]],
            _ when key.StartsWith("bedroom", StringComparison.Ordinal) => [[bed, wardrobe], [bed14, small]],
            "living" => [[sofa, new("tv", 1.6, 0.4, 0.6)]],
            "kitchen" => area >= 12 ? [[new("kitchen", 3.0, 0.6, 0.9), new("table", 2.0, 1.6, Free: true)], [front, new("table", 1.4, 1.6, Free: true)]] : [[front, new("table", 0.8, 0.6, 0.6)]],
            "dining" => [[new("table", 2.4, 2.1, Free: true)], [new("table", 2.0, 1.9, Free: true)]],
            "study" => [[new("desk", 1.4, 0.7, 0.8), new("bookcase", 1.2, 0.4, 0.6, Tall: true)]],
            "bath" when wc => [[new("tub", 1.5, 0.7, 0.5), new("washer", 0.6, 0.6, 0.5)], [new("shower", 0.9, 0.9, 0.5), new("washer", 0.6, 0.6, 0.5)]],
            "bath" or "bath2" => [[new("tub", 1.5, 0.7, 0.5), new("washer", 0.6, 0.6, 0.5), new("toilet", 0.6, 0.6, 0.45)], [new("shower", 0.9, 0.9, 0.5), new("washer", 0.6, 0.6, 0.5), new("toilet", 0.6, 0.6, 0.45)],
                [new("shower", 0.8, 0.8, 0.5), new("washer", 0.6, 0.6, 0.5), new("toilet", 0.6, 0.6, 0.45)]],
            "wc" => [[new("toilet", 0.6, 0.6, 0.45), new("basin", 0.4, 0.3, 0.4)]],
            "storage" => [[new("washer", 0.6, 0.6, 0.5), new("shelves", 0.9, 0.4, 0.5)]],
            _ => [],
        };
    }

    // null — мебель не помещается; пустой список — этой комнате мебель не нужна.
    public static IReadOnlyList<Placed>? Fit(PlanGenerator.Plan plan, int room, int rooms, IReadOnlyList<PlanOpenings.DoorAt> doors, IReadOnlyList<PlanOpenings.WindowAt> windows)
    {
        var r = plan.Local![room];
        var sets = Sets(r.Key, rooms, r.Area, plan.Local.Any(q => q.Key == "wc"));
        if (sets.Count == 0) return [];
        var box = PlanOpenings.Clear(plan, room);
        var keep = new List<PlanOpenings.Box>();
        foreach (var d in doors.Where(d => !d.Open && (d.RoomA == room || d.RoomB == room)))
        {
            var swing = PlanOpenings.Swing(plan, d);
            var near = PlanOpenings.Zone(plan, d, room, 0.6);
            keep.Add(near);
            if (box.Hits(swing) && PlanOpenings.InPoly(r.Poly, (swing.X0 + swing.X1) / 2, (swing.Y0 + swing.Y1) / 2)) keep.Add(swing);
        }
        keep.AddRange(PlanOpenings.Shafts(plan).Where(s => s.Room == room).Select(s => s.Box));
        foreach (var w in windows.Where(w => w.Room == room && w.Door)) keep.Add(new(w.A.X + 0.1, box.Y0, Math.Min(w.A.X, w.B.X) + 0.9, box.Y0 + 0.6));
        var glass = windows.Where(w => w.Room == room).Select(w => new PlanOpenings.Box(Math.Min(w.A.X, w.B.X) - 0.3, Math.Min(w.A.Y, w.B.Y) - 0.3, Math.Max(w.A.X, w.B.X) + 0.3, Math.Max(w.A.Y, w.B.Y) + 0.3)).ToList();
        foreach (var set in sets)
        {
            var placed = new List<(Item Item, PlanOpenings.Box Box, PlanOpenings.Box Free)>();
            var steps = 0;
            if (Place(set, 0, Math.Min(box.W, box.H) < 2 ? 0.05 : 0.1, box, keep, glass, placed, ref steps)) return placed.Select(p => new Placed(p.Item.Key, p.Box)).ToList();
        }
        return null;
    }

    private const int MaxSteps = 200_000;

    private static bool Place(Item[] set, int k, double step, PlanOpenings.Box room, List<PlanOpenings.Box> keep, List<PlanOpenings.Box> glass,
        List<(Item Item, PlanOpenings.Box Box, PlanOpenings.Box Free)> placed, ref int steps)
    {
        if (k == set.Length) return true;
        var it = set[k];
        foreach (var (b, free) in Spots(it, room, step))
        {
            if (++steps > MaxSteps) return false;
            if (!room.Holds(b) || !room.Holds(free) || keep.Any(b.Hits) || (it.Tall && glass.Any(b.Hits))) continue;
            if (placed.Any(p => p.Box.Hits(b) || p.Box.Hits(free) || p.Free.Hits(b))) continue;
            placed.Add((it, b, free));
            if (Place(set, k + 1, step, room, keep, glass, placed, ref steps)) return true;
            placed.RemoveAt(placed.Count - 1);
        }
        return false;
    }

    private static IEnumerable<(PlanOpenings.Box Box, PlanOpenings.Box Free)> Spots(Item it, PlanOpenings.Box r, double step)
    {
        IEnumerable<double> Steps(double from, double to)
        {
            for (var v = from; v < to - 1e-9; v += step) yield return v;
            if (to >= from - 1e-9) yield return to;
        }
        if (it.Free)
        {
            foreach (var (w, h) in new[] { (it.W, it.D), (it.D, it.W) })
                foreach (var x in Steps(r.X0, r.X1 - w))
                    foreach (var y in Steps(r.Y0, r.Y1 - h))
                        yield return (new(x, y, x + w, y + h), new(x, y, x + w, y + h));
            yield break;
        }
        foreach (var x in Steps(r.X0 + it.Side, r.X1 - it.Side - it.W))
        {
            yield return (new(x, r.Y0, x + it.W, r.Y0 + it.D), new(x - it.Side, r.Y0, x + it.W + it.Side, r.Y0 + it.D + it.Front));
            yield return (new(x, r.Y1 - it.D, x + it.W, r.Y1), new(x - it.Side, r.Y1 - it.D - it.Front, x + it.W + it.Side, r.Y1));
        }
        foreach (var y in Steps(r.Y0 + it.Side, r.Y1 - it.Side - it.W))
        {
            yield return (new(r.X0, y, r.X0 + it.D, y + it.W), new(r.X0, y - it.Side, r.X0 + it.D + it.Front, y + it.W + it.Side));
            yield return (new(r.X1 - it.D, y, r.X1, y + it.W), new(r.X1 - it.D - it.Front, y - it.Side, r.X1, y + it.W + it.Side));
        }
    }
}
