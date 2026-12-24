namespace Sitora.Domain.Common;

// Концепт-планировка квартиры блока внутри её собственного контура на этаже — тот же алгоритм, что на сайте
// (frontend/js/planirovki-data.js, S.plans.generate; полоса этажа — geometriya-blok-script.js, S.geom.band). Здесь он нужен
// тестам и проверке сида: у каждой позиции блока своя планировка, площади комнат сходятся с площадью квартиры, правила
// (прихожая ≤ 10 %, окно у каждой жилой комнаты, спальни ≥ 9 м² и ≥ 2,6 м, кухня 8–14 м², двери) соблюдены.
// Квартира в координатах (s, d): s — вдоль полосы, d — от фасада к коридору; комнаты — объединения клеток сетки «столбцы ×
// ряды», поэтому они замощают квартиру без остатка. Детерминирован: одна и та же позиция — одна и та же планировка.
public static class PlanGenerator
{
    public readonly record struct P(double X, double Y);

    public sealed record Station(P O, P I, double S);

    public sealed record Unit(IReadOnlyList<P> Poly, IReadOnlyList<(P A, P B)> Facade, IReadOnlyList<Station> Stations, double Depth, double Area);

    public sealed record Room(string Key, IReadOnlyList<P> Poly, double Area);

    public sealed record Door(int A, int B, double Width, bool Open);

    // Layout — номер варианта раскладки позиции (1…Layouts, PROMPT_PLANHO_GUNOGUN); Store — вариант с гардеробной (или
    // столовой в торце, другой мастер-спальней); BigOff — большая квартира без столовой (она не поместилась).
    public sealed record Plan(IReadOnlyList<Room> Rooms, IReadOnlyList<Door> Doors, int Variant, bool Mirror)
    {
        public int Layout { get; init; } = 1;
        public int Layouts { get; init; } = 1;
        public bool Store { get; init; }
        public bool BigOff { get; init; }
        public bool Big { get; init; }
    }

    private const double Hall = 1.4, Wet = 2.4, StudioWet = 1.8, KitchenOverHall = 1.3, Bedroom = 3.0, Dressing = 1.3, DoorWidth = 0.9;
    private static readonly HashSet<string> Inner = ["hall", "bath", "bath2", "wc", "dressing"];

    // ---------- полоса этажа (S.geom.band) ----------

    // Квартиры этажа: контур (с точками скруглений), глубина полосы, площади по порядку PlanSlot (доли полосы). Полоса — цепочка
    // кусков: вдоль ребра фасада точка коридора — основание перпендикуляра (у выпуклого угла она стоит в углу коридора, фасад
    // обходит угол), у вогнутого угла стоит точка фасада, а точка коридора обходит внутренний угол. Разрез между квартирами —
    // по перпендикуляру к фасаду или по лучу из угла, никогда не наискось; куски замощают полосу без остатка.
    public static IReadOnlyList<Unit> Band(IReadOnlyList<double[]> footprint, double depth, IReadOnlyList<double> shares)
    {
        var ring = FloorPlanMath.Ring(footprint).Select(p => new P(p.X, p.Y)).ToList();
        var n = ring.Count;
        var at = OffsetInward(ring, depth);
        var pieces = new List<Piece>();
        for (var e = 0; e < n; e++)
        {
            var (a0, b0, a, b) = (ring[e], ring[(e + 1) % n], at[e], at[(e + 1) % n]);
            var t0 = Math.Clamp(FootT(a, a0, b0), 0, 1);
            var t1 = Math.Clamp(FootT(b, a0, b0), 0, 1);
            pieces.Add(new Piece(t => Lerp(a0, b0, t), t => Lerp(a, b, Math.Clamp(FootT(Lerp(a0, b0, t), a, b), 0, 1)),
                new[] { t0, t1 }.Where(t => t > 1e-9 && t < 1 - 1e-9).ToArray()));
            var v = (e + 1) % n;
            var (an, bn) = (at[v], at[(v + 1) % n]);
            var f1 = FootT(b0, a, b);
            var f2 = FootT(b0, an, bn);
            if (f1 < 1 - 1e-6 && f2 > 1e-6 && Dist(a, b) > 1e-6 && Dist(an, bn) > 1e-6)
            {
                var (pf1, pf2, c) = (Lerp(a, b, Math.Max(0, f1)), Lerp(an, bn, Math.Min(1, f2)), at[v]);
                var (l1, l2) = (Dist(pf1, c), Dist(c, pf2));
                var l = l1 + l2;
                if (l > 1e-6)
                    pieces.Add(new Piece(_ => b0, t => t * l <= l1 ? Lerp(pf1, c, l1 < 1e-9 ? 0 : t * l / l1) : Lerp(c, pf2, l2 < 1e-9 ? 1 : (t * l - l1) / l2),
                        new[] { l1 / l }.Where(t => t > 1e-9 && t < 1 - 1e-9).ToArray()));
            }
        }
        var m = pieces.Count;
        List<double> Pts(int k, double t0, double t1)
        {
            var list = new List<double> { t0 };
            list.AddRange(pieces[k].Breaks.Where(t => t > t0 + 1e-9 && t < t1 - 1e-9));
            list.Add(t1);
            return list;
        }
        double Quad(int k, double t0, double t1)
        {
            var ts = Pts(k, t0, t1);
            return Area(ts.Select(t => pieces[k].O(t)).Concat(Enumerable.Reverse(ts).Select(t => pieces[k].I(t))).ToList());
        }
        var pieceArea = Enumerable.Range(0, m).Select(k => Quad(k, 0, 1)).ToArray();
        var total = pieceArea.Sum();
        (int K, double T) PosAt(double target)
        {
            double acc = 0;
            for (var k = 0; k < m; k++)
            {
                if (acc + pieceArea[k] >= target - 1e-9 || k == m - 1)
                {
                    double lo = 0, hi = 1;
                    for (var it = 0; it < 50; it++) { var mid = (lo + hi) / 2; if (acc + Quad(k, 0, mid) < target) lo = mid; else hi = mid; }
                    return (k, (lo + hi) / 2);
                }
                acc += pieceArea[k];
            }
            return (m - 1, 1);
        }
        var sum = shares.Sum();
        if (sum <= 0) sum = 1;
        var cuts = new List<(int K, double T)> { (0, 0) };
        double accum = 0;
        for (var q = 0; q < shares.Count; q++)
        {
            accum += shares[q];
            cuts.Add(q == shares.Count - 1 ? (m, 0) : PosAt(total * accum / sum));
        }
        var units = new List<Unit>();
        for (var q = 0; q < shares.Count; q++)
        {
            var (ak, at0) = cuts[q];
            var (bk, bt) = cuts[q + 1];
            var endK = bt > 1e-9 ? bk : bk - 1;
            var endT = bt > 1e-9 ? bt : 1;
            var st = new List<(P O, P I)>();
            for (var k = ak; k <= endK; k++)
            {
                var ts = Pts(k, k == ak ? at0 : 0, k == endK ? endT : 1);
                for (var z = 0; z < ts.Count; z++)
                {
                    if (z == 0 && k != ak) continue;
                    var p = pieces[k % m];
                    st.Add((p.O(ts[z]), p.I(ts[z])));
                }
            }
            double s = 0;
            var stations = new List<Station>();
            for (var z = 0; z < st.Count; z++)
            {
                if (z > 0) s += Dist(st[z].O, st[z - 1].O);
                stations.Add(new Station(st[z].O, st[z].I, s));
            }
            var facade = new List<(P, P)>();
            for (var z = 1; z < st.Count; z++)
                if (Dist(st[z - 1].O, st[z].O) > 0.05) facade.Add((st[z - 1].O, st[z].O));
            var raw = st.Select(x => x.O).Concat(Enumerable.Reverse(st).Select(x => x.I)).ToList();
            var poly = new List<P>();
            foreach (var p in raw)
                if (poly.Count == 0 || Dist(p, poly[^1]) > 1e-6) poly.Add(p);
            if (poly.Count > 2 && Dist(poly[0], poly[^1]) < 1e-6) poly.RemoveAt(poly.Count - 1);
            units.Add(new Unit(poly, facade, stations, depth, Area(poly)));
        }
        return units;
    }

    private sealed record Piece(Func<double, P> O, Func<double, P> I, double[] Breaks);

    private static P Lerp(P a, P b, double t) => new(a.X + (b.X - a.X) * t, a.Y + (b.Y - a.Y) * t);

    private static double FootT(P p, P a, P b)
    {
        var (dx, dy) = (b.X - a.X, b.Y - a.Y);
        var l2 = dx * dx + dy * dy;
        return l2 < 1e-12 ? 0 : ((p.X - a.X) * dx + (p.Y - a.Y) * dy) / l2;
    }

    // Внутренний контур (как S.geom.offsetInward): для каждой вершины контура — её точка на внутреннем контуре.
    private static P[] OffsetInward(IReadOnlyList<P> ring, double depth)
    {
        var n = ring.Count;
        var cw = SignedArea(ring) > 0 ? 1 : -1;
        var lines = new (P Origin, P Dir)[n];
        for (var i = 0; i < n; i++)
        {
            var a = ring[i];
            var b = ring[(i + 1) % n];
            var d = UnitVec(b.X - a.X, b.Y - a.Y);
            lines[i] = (new P(a.X - d.Y * cw * depth, a.Y + d.X * cw * depth), d);
        }
        var alive = Enumerable.Range(0, n).ToList();
        for (var guard = 0; guard < n; guard++)
        {
            var m = alive.Count;
            if (m < 3) break;
            var pts = alive.Select((e, k) => Meet(lines[alive[(k - 1 + m) % m]], lines[e])).ToList();
            var dropped = -1;
            for (var k = 0; k < m && dropped < 0; k++)
            {
                var (a, b, d) = (pts[k], pts[(k + 1) % m], lines[alive[k]].Dir);
                if ((b.X - a.X) * d.X + (b.Y - a.Y) * d.Y < 1e-6) dropped = k;
            }
            if (dropped < 0) break;
            alive.RemoveAt(dropped);
        }
        var mm = alive.Count;
        var inner = alive.Select((e, k) => Meet(lines[alive[(k - 1 + mm) % mm]], lines[e])).ToList();
        var result = new P[n];
        for (var i = 0; i < n; i++)
        {
            var k = -1;
            for (var s = 0; s < n && k < 0; s++) k = alive.IndexOf((i + s) % n);
            result[i] = inner[k];
        }
        return result;

        static P Meet((P Origin, P Dir) l1, (P Origin, P Dir) l2)
        {
            var den = l1.Dir.X * l2.Dir.Y - l1.Dir.Y * l2.Dir.X;
            if (Math.Abs(den) < 1e-9) return l2.Origin;
            var t = ((l2.Origin.X - l1.Origin.X) * l2.Dir.Y - (l2.Origin.Y - l1.Origin.Y) * l2.Dir.X) / den;
            return new P(l1.Origin.X + l1.Dir.X * t, l1.Origin.Y + l1.Dir.Y * t);
        }
    }

    // ---------- программа квартиры ----------

    private sealed record Column(object W, string[] Cells, double Front);

    private sealed record Program(double WetDepth, double RestMin, List<Column> Cols, string? Last, int Variants)
    {
        public bool Store { get; init; }
        public bool BigOff { get; init; }
        public bool Big { get; init; }
        public string? Open { get; init; }
        public List<(string Room, string From, double Width, bool Open)> Via { get; init; } = [];
    }

    // store — вариант с гардеробной: у последней спальни над прихожей (2–3 комнаты), у первой (4 комнаты — гардеробная на
    // другом конце) или в торце спальни (спальня в торце); у большой квартиры — столовая в торце. Большая квартира (гостиная
    // в торце шире 7 м) — столовая во всю глубину рядом с гостиной, кабинет над прихожей (если прихожая остаётся в 10 %),
    // у глубокой (пентхаус) — свой санузел мастер-спальни (bath2). plain — см. Variants.
    private static Program MakeProgram(int rooms, double l, double area, double d, int variant, bool store = false, int plain = 0)
    {
        var n = Math.Clamp(rooms, 0, 4);
        if (n == 0)
        {
            var wbStudio = Math.Min(2.4, Math.Max(1.8, l * 0.38));
            return new Program(StudioWet, 1.2,
                [new(wbStudio, ["kitchen", "bath", "bath"], 0), new("rest", ["living", "bath", "bath"], 0), new(1.5, ["living", "hall", "hall"], 0)], null, 1);
        }
        var kOver = n >= 3 ? 1.2 : n == 1 ? 1.5 : KitchenOverHall;
        var kitchen = Math.Max(9, Math.Min(13, area * 0.13));
        var wet = Math.Max(Wet, d - 3.6);
        var df = d - wet;
        var dh = d - Hall;
        var deep = dh - df >= 1.6;
        var kitchenFront = Math.Max(1.6 * df, kitchen - kOver * (deep ? df : dh));
        var cols = new List<Column> { new(1.6, ["kitchen", "bath", "bath"], kitchenFront), new(kOver, ["kitchen", deep ? "hall" : "kitchen", "hall"], 0) };
        var beds = n == 1 ? new List<string>() : new[] { "bedroom", "bedroom2", "bedroom3" }.Take(n - 1).ToList();
        var all = n == 1 ? new List<string> { "bedroom" } : new List<string> { "living" }.Concat(beds).ToList();
        var v = Math.Clamp(variant, 0, all.Count - 1);
        var end = all[v];
        var over = all.Where((_, q) => q != v).ToList();
        var fixedW = 1.6 + kOver + over.Count * Bedroom;
        var bw = n == 2 ? Math.Min(3.6, Bedroom + Math.Max(0, l - fixedW - 6) / 3) : n >= 4 ? Bedroom - 0.1 : Bedroom;
        var bedsOver = over.Where(k => k != "living").ToList();
        var owner0 = n >= 4 ? bedsOver.LastOrDefault() : null;
        var bigRaw = n >= 3 && end == "living" && l - fixedW - 1.6 > 7;
        var big = plain != 2 && bigRaw;
        var owner = n >= 4 && store && !big ? bedsOver.FirstOrDefault() : owner0;
        var storeIn = store && !big && n is >= 2 and <= 3 ? bedsOver.LastOrDefault() : null;
        var hallEst = (kOver + over.Sum(k => k == "living" ? 3.6 : bw)) * Hall + (deep ? kOver * (dh - df) : 0);
        var ensuite = big && plain != 1 && n >= 4 && deep && owner is not null;
        var study = big && plain != 1 && !deep && n >= 4 && l - fixedW - 3.6 - 1.6 > 7 && hallEst + 3.4 * Hall <= area * 0.095;
        // Столовая — такой ширины, чтобы гостиная осталась около 6 м (3,6–8 м); plain 1 — узкая (3,6 м).
        var dw = plain == 1 ? 3.6 : Math.Max(3.6, Math.Min(8, l - fixedW - (study ? 3.4 : 0) - 1.6 - 6.5 - (ensuite ? Dressing : 0)));
        foreach (var k in over)
        {
            var w = k == "living" ? 3.6 : bw;
            if (k == owner && ensuite)
            {
                cols.Add(new(w - Dressing, [k, k, "hall"], 0));
                cols.Add(new(Dressing, [k, "dressing", "hall"], 0));
                cols.Add(new(Dressing, [k, "bath2", "hall"], 0));
            }
            else if (k == owner || k == storeIn)
            {
                cols.Add(new(w - Dressing, [k, k, "hall"], 0));
                cols.Add(new(Dressing, [k, "dressing", "hall"], 0));
            }
            else cols.Add(new(w, [k, k, "hall"], 0));
        }
        if (study) cols.Add(new(3.4, ["study", "study", "hall"], 0));
        var farDining = big && store;
        if (big && !farDining) cols.Add(new(dw, ["dining", "dining", "dining"], 0));
        cols.Add(new("rest", [end, end, end], 0));
        if (farDining) cols.Add(new(dw, ["dining", "dining", "dining"], 0));
        var free = l - (1.6 + kOver) - over.Sum(k => k == "living" ? 3.6 : bw) - 2.65;
        var store1 = store && storeIn is null && !big && end.StartsWith("bedroom", StringComparison.Ordinal) && n <= 2 && free >= 0.9;
        if (store1) cols.Add(new(Math.Min(Dressing, free), [end, "dressing", "dressing"], 0));
        var via = new List<(string, string, double, bool)>();
        if (big) via.Add(farDining ? ("dining", "living", 0, true) : ("living", "dining", 0, true));
        var open = cols.Count > 2 && cols[2].Cells[0] is "living" or "dining" ? cols[2].Cells[0] : null;
        return new Program(wet, 2.6, cols, owner ?? storeIn ?? (store1 ? end : null), all.Count)
        {
            Store = storeIn is not null || store1 || farDining || (owner is not null && owner != owner0),
            BigOff = plain == 2 && bigRaw,
            Big = big,
            Open = open,
            Via = via,
        };
    }

    // ---------- генерация ----------

    // Планировка позиции — первый вариант раскладки (Variants): все варианты торца с обеих сторон, меньше нарушений — лучше.
    public static Plan Generate(Unit unit, int rooms, int slot) => Generate(unit, rooms, slot, 1);

    // Вариант layout (1…) позиции; нет такого — первый.
    public static Plan Generate(Unit unit, int rooms, int slot, int layout)
    {
        var list = Variants(unit, rooms, slot);
        if (list.Count == 0) throw new InvalidOperationException("Планировка не построена");
        return list[Math.Clamp(layout, 1, list.Count) - 1];
    }

    // Варианты раскладки позиции (до 3, PROMPT_PLANHO_GUNOGUN, PR А): первый — найденный перебором; остальные с той же стороны
    // (кухня и санузел — на тех же стояках через все этажи), различаются сухие комнаты: другая комната в торце (гостиная
    // рядом с кухней — кухня-гостиная), гардеробная, столовая в торце. Вариант с большим числом нарушений или с другой мокрой
    // зоной — не вариант. У студии один (санузел во всю глубину).
    public static IReadOnlyList<Plan> Variants(Unit unit, int rooms, int slot)
    {
        var n = Math.Clamp(rooms, 0, 4);
        var count = n >= 2 ? n : 1;
        var preferMirror = slot % 2 == 1;
        var v0 = slot / 2 % count;
        var large = unit.Area >= 150 && n >= 3;
        // Доля гостиной; оценка плана: сначала нарушения, потом (от 150 м²) гостиная в торце и не больше 40 % квартиры, потом
        // деление большой квартиры.
        double Share(Plan g) => g.Rooms.Where(r => r.Key == "living").Sum(r => r.Area) / unit.Area;
        int Score(Plan g, int v) => Check(unit, g, rooms).Count * 8 + (large && v != 0 ? 4 : 0) + (large && Share(g) > 0.4 ? 2 : 0) + (g.Big ? 0 : 1);
        Plan? best = null;
        var bestScore = int.MaxValue;
        var (bm, bv, bp, bs) = (false, 0, 0, false);
        // plain: 0 — по правилам, 1 — только узкая столовая (без кабинета и своего санузла), 2 — без деления (не помещается);
        // store у большой квартиры — столовая в торце.
        for (var vi = 0; vi < count; vi++)
            foreach (var m in new[] { preferMirror, !preferMirror })
                foreach (var plain in new[] { 0, 1, 2 })
                    foreach (var store in new[] { false, true })
                    {
                        var v = (v0 + vi) % count;
                        var g = GenerateOne(unit, rooms, m, v, store, plain);
                        if (g is null || (plain == 2 && !g.BigOff) || (plain == 1 && !g.Big) || (store && !g.Big)) continue;
                        var e = Score(g, v);
                        if (e < bestScore) { best = g; bestScore = e; (bm, bv, bp, bs) = (m, v, plain, store); }
                    }
        if (best is null) return [];
        var list = new List<Plan> { best };
        var seen = new HashSet<string> { RoomSig(best) };
        var wet0 = WetSig(best);
        var cands = new List<(int V, bool Store, int Plain)>();
        foreach (var plain in best.Big ? new[] { bp, 1 - bp } : new[] { bp })
        {
            for (var vi = 0; vi < count; vi++) if (vi > 0 || plain != bp) cands.Add(((bv + vi) % count, false, plain));
            for (var vi = 0; vi < count; vi++) cands.Add(((bv + vi) % count, !bs, plain));
        }
        foreach (var c in cands)
        {
            if (list.Count >= 3) break;
            var g = GenerateOne(unit, rooms, bm, c.V, c.Store, c.Plain);
            if (g is null || (c.Store && !g.Store) || (c.Plain == 2 && !g.BigOff) || (best.Big && !g.Big) || WetSig(g) != wet0) continue;
            if ((best.Big || (large && bv == 0)) && c.V != bv) continue;
            if (Score(g, c.V) > bestScore || (large && Share(g) > 0.4)) continue;
            if (!seen.Add(RoomSig(g))) continue;
            list.Add(g);
        }
        return list.Select((p, i) => p with { Layout = i + 1, Layouts = list.Count }).ToList();
    }

    private static string RoomSig(Plan p) =>
        string.Join("|", p.Rooms.Select(r => r.Key + ":" + r.Area.ToString("0.0", System.Globalization.CultureInfo.InvariantCulture)));

    // Мокрая зона (кухня, санузел) — их многоугольники до сантиметра.
    public static string WetSig(Plan p) =>
        string.Join("|", p.Rooms.Where(r => r.Key is "kitchen" or "bath").Select(r => r.Key + ":" + string.Join(" ",
            r.Poly.Select(q => q.X.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture) + "," + q.Y.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture)))));

    // Вариант квартиры: свой (LayoutCode «v1»…«v3», CRM), иначе по группе этажей — 3–8, 9–14, 15 и выше (ниже 3-го — первая),
    // со сдвигом по позиции: две группы одна над другой не получают один вариант (если их у позиции два и больше).
    public const int GroupFrom = 3, GroupSize = 6, GroupCount = 3;

    public static int GroupOf(int floor) => Math.Min(GroupCount - 1, Math.Max(0, floor - GroupFrom) / GroupSize);

    public static int LayoutOf(string? code, int floor, int slot, int count)
    {
        if (code is { Length: 2 } && code[0] == 'v' && code[1] is >= '1' and <= '3' && code[1] - '0' <= count) return code[1] - '0';
        return count > 0 ? (GroupOf(floor) + slot) % count + 1 : 1;
    }

    // Код варианта (v1…v3) — зарезервирован: планировка застройщика (CRM → «Планировки») его не берёт.
    public static bool IsVariantCode(string? code) => code is { Length: 2 } && code[0] == 'v' && code[1] is >= '1' and <= '3';

    public static Plan? GenerateOne(Unit unit, int rooms, bool mirror, int variant) => GenerateOne(unit, rooms, mirror, variant, false, 0);

    public static Plan? GenerateOne(Unit unit, int rooms, bool mirror, int variant, bool store, int plain)
    {
        var d = unit.Depth;
        if (unit.Stations.Count < 2) return null;
        var st = Refine(unit.Stations);
        var l = st[^1].S;
        if (l <= 0) return null;
        var prog = MakeProgram(rooms, l, unit.Area, d, variant, store, plain);
        var wet = Math.Min(prog.WetDepth, d * 0.45);
        var hall = Math.Min(Hall, wet);
        var rows = new List<double> { 0 };
        foreach (var r in new[] { d - wet, d - hall, d })
            if (r - rows[^1] > 1e-6) rows.Add(r);
        int[] rowOf = rows.Count == 4 ? [0, 1, 2] : [0, 1, 1];

        P At(double s, double dd)
        {
            var q = 1;
            while (q < st.Count - 1 && st[q].S < s - 1e-9) q++;
            var (a, b) = (st[q - 1], st[q]);
            var u = b.S - a.S < 1e-9 ? 0 : (s - a.S) / (b.S - a.S);
            var o = new P(a.O.X + (b.O.X - a.O.X) * u, a.O.Y + (b.O.Y - a.O.Y) * u);
            var i = new P(a.I.X + (b.I.X - a.I.X) * u, a.I.Y + (b.I.Y - a.I.Y) * u);
            var f = dd / d;
            return new P(o.X + (i.X - o.X) * f, o.Y + (i.Y - o.Y) * f);
        }
        double LineLen(double s0, double s1, double dd)
        {
            var lo = Math.Min(s0, s1);
            var hi = Math.Max(s0, s1);
            var ss = new List<double> { lo };
            ss.AddRange(st.Select(x => x.S).Where(x => x > lo + 1e-9 && x < hi - 1e-9));
            ss.Add(hi);
            double len = 0;
            for (var q = 1; q < ss.Count; q++) len += Dist(At(ss[q - 1], dd), At(ss[q], dd));
            return len;
        }
        // loose — комната во всю глубину у фасада (столовая большой квартиры): ширина w нужна только по фасаду.
        double? Advance(double s0, double w, int dir, bool loose)
        {
            var lim = dir > 0 ? l : 0;
            double Wide(double a, double b) => loose ? LineLen(a, b, 0) : Math.Min(LineLen(a, b, 0), LineLen(a, b, d));
            if (Wide(s0, lim) < w) return null;
            double lo = s0, hi = lim;
            for (var it = 0; it < 50; it++) { var mid = (lo + hi) / 2; if (Wide(s0, mid) < w) lo = mid; else hi = mid; }
            return hi;
        }
        double CellArea(double s0, double s1, double d0, double d1)
        {
            var lo = Math.Min(s0, s1);
            var hi = Math.Max(s0, s1);
            return Area(Densify([(lo, d0), (hi, d0), (hi, d1), (lo, d1)], st).Select(p => At(p.S, p.D)).ToList());
        }
        double? Place(double s0, Column c, int dir)
        {
            var x = Advance(s0, (double)c.W, dir, c.Cells[0] == "dining");
            if (x is null || c.Front <= 0) return x;
            var lim = dir > 0 ? l : 0;
            var df = rows[1];
            if (CellArea(s0, x.Value, 0, df) >= c.Front) return x;
            if (CellArea(s0, lim, 0, df) < c.Front) return null;
            double lo = x.Value, hi = lim;
            for (var it = 0; it < 50; it++) { var mid = (lo + hi) / 2; if (CellArea(s0, mid, 0, df) < c.Front) lo = mid; else hi = mid; }
            return hi;
        }

        var cols = prog.Cols.ToList();
        if (mirror) cols.Reverse();
        var ri = cols.FindIndex(c => c.W is string);
        var xs = new double[cols.Count + 1];
        xs[cols.Count] = l;
        var ok = true;
        for (var q = 0; q < ri && ok; q++) { var x = Place(xs[q], cols[q], 1); if (x is null) ok = false; else xs[q + 1] = x.Value; }
        for (var q = cols.Count - 1; q > ri && ok; q--) { var x = Place(xs[q + 1], cols[q], -1); if (x is null) ok = false; else xs[q] = x.Value; }
        if (ok && xs[ri + 1] - xs[ri] < prog.RestMin) ok = false;
        // деление большой квартиры не помещается — не план (перебор возьмёт узкую столовую или без неё)
        if (!ok && prog.Big) return null;
        if (!ok)
        {
            var fixedSum = cols.Sum(c => c.W is double w ? w : 0);
            var k = Math.Min(1, (l - prog.RestMin) / fixedSum);
            for (var q = 0; q < cols.Count; q++) xs[q + 1] = xs[q] + (cols[q].W is double w ? w * k : Math.Max(prog.RestMin, l - fixedSum * k));
            var sc = l / xs[cols.Count];
            for (var q = 0; q <= cols.Count; q++) xs[q] *= sc;
        }

        var keys = new List<string>();
        foreach (var c in cols)
            foreach (var key in c.Cells)
                if (!keys.Contains(key)) keys.Add(key);
        var roomList = new List<Room>();
        foreach (var key in keys)
        {
            var segs = new List<((double S, double D) A, (double S, double D) B)>();
            for (var ci = 0; ci < cols.Count; ci++)
                for (var r = 0; r < 3; r++)
                {
                    var c = cols[ci];
                    if (c.Cells[r] != key) continue;
                    if (r == 2 && rowOf[2] == rowOf[1] && c.Cells[1] == key) continue;
                    var r0 = rowOf[r];
                    var (s0, s1, d0, d1) = (xs[ci], xs[ci + 1], rows[r0], rows[r0 + 1]);
                    (double, double)[] pts = [(s0, d0), (s1, d0), (s1, d1), (s0, d1)];
                    for (var e = 0; e < 4; e++) segs.AddRange(SplitEdge(pts[e], pts[(e + 1) % 4], xs, rows));
                }
            var param = TracePoly(segs);
            if (param.Count < 3) continue;
            var poly = Densify(param, st).Select(p => At(p.S, p.D)).ToList();
            roomList.Add(new Room(key, poly, Area(poly)));
        }

        var hallI = roomList.FindIndex(r => r.Key == "hall");
        var doors = new List<Door>();
        for (var i = 0; i < roomList.Count; i++)
        {
            if (i == hallI) continue;
            var key = roomList[i].Key;
            if (key == "kitchen" && rooms == 0) { doors.Add(new Door(i, roomList.FindIndex(r => r.Key == "living"), 0, true)); continue; }
            if (key is "dressing" or "bath2") { doors.Add(new Door(roomList.FindIndex(r => r.Key == prog.Last), i, 0.8, false)); continue; }
            var via = prog.Via.FirstOrDefault(x => x.Room == key);
            if (via.Room is not null) { doors.Add(new Door(roomList.FindIndex(r => r.Key == via.From), i, via.Width, via.Open)); continue; }
            if (key == "kitchen" && prog.Open is not null)
            {
                doors.Add(new Door(hallI, i, DoorWidth, false));
                doors.Add(new Door(i, roomList.FindIndex(r => r.Key == prog.Open), 0, true));
                continue;
            }
            doors.Add(new Door(hallI, i, key is "bath" or "wc" ? 0.8 : DoorWidth, false));
        }
        return new Plan(roomList, doors, variant, mirror) { Store = prog.Store, BigOff = prog.BigOff, Big = prog.Big };
    }

    // Длина квартиры вдоль полосы по средней линии (м): сколько комнат помещается окнами на фасад (RoomsFor в сидере).
    public static double Length(Unit unit) => unit.Stations.Count < 2 ? 0 : Refine(unit.Stations)[^1].S;

    // Станции с основаниями перпендикуляров: прямоугольные участки без перекоса и клинья на углах; s — по средней линии.
    private static List<Station> Refine(IReadOnlyList<Station> st0)
    {
        var outp = new List<(P O, P I)> { (st0[0].O, st0[0].I) };
        for (var q = 1; q < st0.Count; q++)
        {
            var (a0, b0, a, b) = (st0[q - 1].O, st0[q].O, st0[q - 1].I, st0[q].I);
            var la = Dist(a0, b0);
            var li = Dist(a, b);
            if (la > 1e-6 && li > 1e-6)
            {
                var u = new P((b0.X - a0.X) / la, (b0.Y - a0.Y) / la);
                var v = new P((b.X - a.X) / li, (b.Y - a.Y) / li);
                var ta = Dot(Sub(a, a0), u);
                var tb = Dot(Sub(b, a0), u);
                if (ta > 1e-6 && ta < la - 1e-6) outp.Add((Add(a0, u, ta), a));
                else if (ta < -1e-6) { var tA = Dot(Sub(a0, a), v); if (tA > 1e-6 && tA < li - 1e-6) outp.Add((a0, Add(a, v, tA))); }
                if (tb < la - 1e-6 && tb > Math.Max(ta, 0) + 1e-6) outp.Add((Add(a0, u, tb), b));
                else if (tb > la + 1e-6) { var tB = Dot(Sub(b0, a), v); if (tB > 1e-6 && tB < li - 1e-6) outp.Add((b0, Add(a, v, tB))); }
            }
            outp.Add((b0, b));
        }
        var result = new List<Station>();
        double len = 0;
        for (var q = 0; q < outp.Count; q++)
        {
            if (q > 0) len += (Dist(outp[q].O, outp[q - 1].O) + Dist(outp[q].I, outp[q - 1].I)) / 2;
            if (q == 0 || len - result[^1].S > 1e-7) result.Add(new Station(outp[q].O, outp[q].I, len));
        }
        return result;
    }

    private static IEnumerable<((double S, double D) A, (double S, double D) B)> SplitEdge((double S, double D) a, (double S, double D) b, double[] xs, List<double> rows)
    {
        if (Math.Abs(a.D - b.D) < 1e-9)
        {
            var cuts = xs.Where(x => x > Math.Min(a.S, b.S) + 1e-9 && x < Math.Max(a.S, b.S) - 1e-9).ToList();
            if (a.S > b.S) cuts.Reverse();
            var pts = new List<double> { a.S };
            pts.AddRange(cuts);
            pts.Add(b.S);
            for (var q = 1; q < pts.Count; q++) yield return ((pts[q - 1], a.D), (pts[q], a.D));
        }
        else
        {
            var cuts = rows.Where(y => y > Math.Min(a.D, b.D) + 1e-9 && y < Math.Max(a.D, b.D) - 1e-9).ToList();
            if (a.D > b.D) cuts.Reverse();
            var pts = new List<double> { a.D };
            pts.AddRange(cuts);
            pts.Add(b.D);
            for (var q = 1; q < pts.Count; q++) yield return ((a.S, pts[q - 1]), (a.S, pts[q]));
        }
    }

    // Контур объединения клеток: рёбра, которые не делит другая клетка, в одно кольцо; точки посреди прямой — прочь.
    private static List<(double S, double D)> TracePoly(List<((double S, double D) A, (double S, double D) B)> segs)
    {
        static string K((double S, double D) p) => p.S.ToString("F6", System.Globalization.CultureInfo.InvariantCulture) + "," + p.D.ToString("F6", System.Globalization.CultureInfo.InvariantCulture);
        var count = new Dictionary<string, int>();
        foreach (var (a, b) in segs)
        {
            var k = K(a) + ">" + K(b);
            var rk = K(b) + ">" + K(a);
            if (count.TryGetValue(rk, out var c) && c > 0) count[rk] = c - 1;
            else count[k] = count.GetValueOrDefault(k) + 1;
        }
        var edges = new List<((double S, double D) A, (double S, double D) B)>();
        foreach (var (a, b) in segs)
        {
            var k = K(a) + ">" + K(b);
            if (count.GetValueOrDefault(k) > 0) { count[k]--; edges.Add((a, b)); }
        }
        if (edges.Count == 0) return [];
        var next = new Dictionary<string, (double S, double D)>();
        foreach (var (a, b) in edges) next[K(a)] = b;
        var ring = new List<(double S, double D)> { edges[0].A };
        var cur = edges[0].B;
        for (var guard = 0; K(cur) != K(ring[0]) && guard < 1000; guard++)
        {
            ring.Add(cur);
            if (!next.TryGetValue(K(cur), out cur)) break;
        }
        return ring.Where((p, q) =>
        {
            var a = ring[(q - 1 + ring.Count) % ring.Count];
            var b = ring[(q + 1) % ring.Count];
            return Math.Abs((p.S - a.S) * (b.D - p.D) - (p.D - a.D) * (b.S - p.S)) > 1e-9;
        }).ToList();
    }

    private static List<(double S, double D)> Densify(IReadOnlyList<(double S, double D)> poly, List<Station> st)
    {
        var outp = new List<(double S, double D)>();
        for (var q = 0; q < poly.Count; q++)
        {
            var (p, b) = (poly[q], poly[(q + 1) % poly.Count]);
            outp.Add(p);
            if (Math.Abs(p.D - b.D) < 1e-9 && Math.Abs(p.S - b.S) > 1e-9)
            {
                var mids = st.Select(x => x.S).Where(s => s > Math.Min(p.S, b.S) + 1e-6 && s < Math.Max(p.S, b.S) - 1e-6).ToList();
                if (p.S > b.S) mids.Reverse();
                outp.AddRange(mids.Select(s => (s, p.D)));
            }
        }
        return outp;
    }

    // ---------- проверки (как S.plans.check) ----------

    public static List<string> Check(Unit unit, Plan plan, int rooms)
    {
        var errs = new List<string>();
        var sum = plan.Rooms.Sum(r => r.Area);
        if (Math.Abs(sum - unit.Area) / unit.Area > 0.01) errs.Add("area");
        var hall = plan.Rooms.FirstOrDefault(r => r.Key == "hall");
        if (hall is null) errs.Add("hall");
        else
        {
            if (hall.Area > unit.Area * 0.1 + 1e-6) errs.Add("hallShare");
            if (Width(hall.Poly) < 1.4 - 0.02) errs.Add("hallWidth");
        }
        foreach (var r in plan.Rooms)
        {
            if (Inner.Contains(r.Key)) continue;
            if (r.Key != "kitchen" && !OnFacade(unit, r)) errs.Add("window:" + r.Key);
            if (r.Key.StartsWith("bedroom", StringComparison.Ordinal))
            {
                if (r.Area < 9 - 1e-6) errs.Add("bedroomArea:" + r.Key);
                if (Width(r.Poly) < 2.6 - 0.05) errs.Add("bedroomWidth:" + r.Key);
            }
            // Квартира от 150 м² (пентхаус) может иметь кухню-столовую до 20 м².
            if (r.Key == "kitchen" && rooms > 0 && (r.Area < 8 - 1e-6 || r.Area > (unit.Area >= 150 ? 20 : 14) + 1e-6)) errs.Add("kitchenArea");
        }
        var unplaced = false;
        foreach (var door in plan.Doors)
        {
            if (door.A < 0 || door.B < 0) { unplaced = true; continue; }
            var common = CommonEdge(plan.Rooms[door.A].Poly, plan.Rooms[door.B].Poly);
            if (common < 0.05) { unplaced = true; continue; }
            var keys = new[] { plan.Rooms[door.A].Key, plan.Rooms[door.B].Key };
            if (keys.Contains("bath") && keys.Contains("kitchen")) errs.Add("bathToKitchen");
            if (!door.Open && Math.Min(door.Width, common - 0.3) < 0.8 - 1e-6) errs.Add("doorWidth");
        }
        if (unplaced) errs.Add("door");
        return errs;
    }

    private static bool OnFacade(Unit unit, Room r) =>
        r.Poly.Select((p, i) => (p, q: r.Poly[(i + 1) % r.Poly.Count])).Any(e => unit.Facade.Any(f => Overlap(f.A, f.B, e.p, e.q) >= 0.05));

    private static double CommonEdge(IReadOnlyList<P> a, IReadOnlyList<P> b)
    {
        double best = 0;
        for (var i = 0; i < a.Count; i++)
            for (var j = 0; j < b.Count; j++)
                best = Math.Max(best, Overlap(a[i], a[(i + 1) % a.Count], b[j], b[(j + 1) % b.Count]));
        return best;
    }

    // Длина общей части двух отрезков на одной прямой (0 — не на одной прямой или общей части < 0,05).
    private static double Overlap(P p1, P p2, P q1, P q2)
    {
        var l = Dist(p1, p2);
        if (l < 1e-6) return 0;
        var (ux, uy) = ((p2.X - p1.X) / l, (p2.Y - p1.Y) / l);
        double Off(P q) => Math.Abs((q.X - p1.X) * uy - (q.Y - p1.Y) * ux);
        if (Off(q1) > 2e-3 || Off(q2) > 2e-3) return 0;
        double T(P q) => (q.X - p1.X) * ux + (q.Y - p1.Y) * uy;
        var a = Math.Max(0, Math.Min(T(q1), T(q2)));
        var b = Math.Min(l, Math.Max(T(q1), T(q2)));
        return b - a < 0.05 ? 0 : b - a;
    }

    // Ширина комнаты: наименьший размах по направлениям рёбер выпуклой оболочки.
    public static double Width(IReadOnlyList<P> poly)
    {
        var h = Hull(poly);
        var best = double.MaxValue;
        for (var i = 0; i < h.Count; i++)
        {
            var (a, b) = (h[i], h[(i + 1) % h.Count]);
            var l = Dist(a, b);
            if (l < 1e-6) continue;
            var (nx, ny) = (-(b.Y - a.Y) / l, (b.X - a.X) / l);
            var ds = h.Select(q => (q.X - a.X) * nx + (q.Y - a.Y) * ny).ToList();
            best = Math.Min(best, ds.Max() - ds.Min());
        }
        return best;
    }

    private static List<P> Hull(IReadOnlyList<P> pts)
    {
        var p = pts.OrderBy(q => q.X).ThenBy(q => q.Y).ToList();
        static double Cr(P o, P a, P b) => (a.X - o.X) * (b.Y - o.Y) - (a.Y - o.Y) * (b.X - o.X);
        var lo = new List<P>();
        foreach (var q in p) { while (lo.Count >= 2 && Cr(lo[^2], lo[^1], q) <= 0) lo.RemoveAt(lo.Count - 1); lo.Add(q); }
        var up = new List<P>();
        for (var i = p.Count - 1; i >= 0; i--) { var q = p[i]; while (up.Count >= 2 && Cr(up[^2], up[^1], q) <= 0) up.RemoveAt(up.Count - 1); up.Add(q); }
        lo.RemoveAt(lo.Count - 1);
        up.RemoveAt(up.Count - 1);
        return lo.Concat(up).ToList();
    }

    // ---------- геометрия ----------

    public static double Area(IReadOnlyList<P> ring) => Math.Abs(SignedArea(ring));

    private static double SignedArea(IReadOnlyList<P> ring)
    {
        double s = 0;
        for (var i = 0; i < ring.Count; i++) { var (a, b) = (ring[i], ring[(i + 1) % ring.Count]); s += a.X * b.Y - b.X * a.Y; }
        return s / 2;
    }

    private static double Dist(P a, P b) => Math.Sqrt((a.X - b.X) * (a.X - b.X) + (a.Y - b.Y) * (a.Y - b.Y));
    private static double Dot(P a, P b) => a.X * b.X + a.Y * b.Y;
    private static P Sub(P a, P b) => new(a.X - b.X, a.Y - b.Y);
    private static P Add(P a, P u, double t) => new(a.X + u.X * t, a.Y + u.Y * t);
    private static P UnitVec(double x, double y) { var l = Math.Sqrt(x * x + y * y); return l < 1e-12 ? new P(0, 0) : new P(x / l, y / l); }
}
