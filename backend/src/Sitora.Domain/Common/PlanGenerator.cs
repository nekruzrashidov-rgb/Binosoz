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

    // Sec — квартира коридорной секции (прямоугольный блок, решение владельца 24.12): F вдоль фасада × D до коридора, O — угол
    // на фасаде, U — вдоль фасада, N — внутрь; EndStart/EndEnd — торец ряда (торцевая стена — тоже фасад).
    public sealed record SectionInfo(double F, double D, P O, P U, P N, bool EndStart, bool EndEnd)
    {
        // Крыло (WingMath): WetEnd — мокрая сторона (к ядру) в конце ряда квартиры; Reach — вылет плиты перед квартирой по x.
        public bool? WetEnd { get; init; }
        public Func<double, double>? Reach { get; init; }
    }

    public sealed record Unit(IReadOnlyList<P> Poly, IReadOnlyList<(P A, P B)> Facade, IReadOnlyList<Station> Stations, double Depth, double Area, SectionInfo? Sec = null)
    {
        // Подъезд (крыло) квартиры: 1 или 2; у блока без крыльев — нет.
        public int? Entrance { get; init; }
    }

    // Балкон квартиры крыла: кусок плиты этажа перед ней (y < 0 в её осях) — отдельной строкой, не в площади и не в цене.
    public sealed record BalconyInfo(int Room, IReadOnlyList<P> Poly, double Area);

    public sealed record Room(string Key, IReadOnlyList<P> Poly, double Area);

    public sealed record Door(int A, int B, double Width, bool Open);

    // Layout — номер варианта раскладки позиции (1…Layouts, PROMPT_PLANHO_GUNOGUN); Store — вариант с гардеробной (или
    // столовой в торце, другой мастер-спальней); BigOff — большая квартира без столовой (она не поместилась).
    // Local — у квартиры секции: комнаты в её собственной системе (x вдоль фасада, y от фасада), F × D, рёбра-фасады контура
    // [(0,0),(F,0),(F,D),(0,D)] — для проверок CheckV2.
    public sealed record Plan(IReadOnlyList<Room> Rooms, IReadOnlyList<Door> Doors, int Variant, bool Mirror)
    {
        public int Layout { get; init; } = 1;
        public int Layouts { get; init; } = 1;
        public bool Store { get; init; }
        public bool BigOff { get; init; }
        public bool Big { get; init; }
        public IReadOnlyList<Room>? Local { get; init; }
        public IReadOnlyList<int>? FacadeEdges { get; init; }
        public double F { get; init; }
        public double D { get; init; }
        public bool Open { get; init; }
        // Квартира крыла: комнаты по таблице владельца (WingCells).
        public bool Wing { get; init; }
        public BalconyInfo? Balcony { get; init; }
        // Центр входной двери на стене коридора (x в осях квартиры).
        public double? EntryX { get; init; }
    }

    private const double Hall = 1.4, Wet = 2.4, StudioWet = 1.8, KitchenOverHall = 1.3, Bedroom = 3.0, Dressing = 1.3, DoorWidth = 0.9;
    private static readonly HashSet<string> Inner = ["hall", "bath", "bath2", "wc", "dressing"];

    // ---------- полоса этажа (S.geom.band) ----------

    // Квартиры этажа: контур (с точками скруглений), глубина полосы, площади по порядку PlanSlot (доли полосы). Полоса — цепочка
    // кусков: вдоль ребра фасада точка коридора — основание перпендикуляра (у выпуклого угла она стоит в углу коридора, фасад
    // обходит угол), у вогнутого угла стоит точка фасада, а точка коридора обходит внутренний угол. Разрез между квартирами —
    // по перпендикуляру к фасаду или по лучу из угла, никогда не наискось; куски замощают полосу без остатка.
    // wings — крылья этажа (WingMath.Of): ряды по данным, а не по контуру.
    public static IReadOnlyList<Unit> Band(IReadOnlyList<double[]> footprint, double depth, IReadOnlyList<double> shares, WingMath.Layout? wings) =>
        wings is not null && WingMath.Fits(wings, shares.Count) ? WingMath.Units(wings, shares) : Band(footprint, depth, shares);

    public static IReadOnlyList<Unit> Band(IReadOnlyList<double[]> footprint, double depth, IReadOnlyList<double> shares) =>
        Section(footprint, shares, false)?.Units ?? BandRing(footprint, depth, shares);

    // ---------- коридорная секция (S.geom.section) ----------

    // Блок простой формы — прямоугольник: два ряда квартир вдоль длинных фасадов, коридор 2 м между ними по всей длине, лифты
    // в середине первого ряда, лестница напротив во втором (каждое — в своём слоте глубиной ряда). Квартира — прямоугольник
    // глубиной ряда; у крайних в ряду торцевая стена — тоже фасад. Позиции — по часовой: первый ряд от вершины 0, второй назад.
    // Разбиение на ряды — ближе всего по длине (лифты 7 м, лестница 3,2); длиннее контур — запас слотам лифтов и лестницы,
    // короче — квартиры сжимаются. fill — доли (магазины подиума): ряды заполняются. Сайт — то же (geometriya-blok-script.js).
    public const double SectionCorridor = 2, SectionLifts = 7, SectionStairs = 3.2;

    public sealed record SectionLayout(IReadOnlyList<Unit> Units, double Length, double Width, double Depth, double LiftsWidth, double StairsWidth);

    public static SectionLayout? Section(IReadOnlyList<double[]> footprint, IReadOnlyList<double> shares, bool fill)
    {
        if (footprint.Count != 4 || footprint.Any(p => p.Length > 2 && p[2] > 0)) return null;
        var pts = footprint.Select(p => new P(p[0], p[1])).ToList();
        for (var i = 0; i < 4; i++)
        {
            var (a, b, c) = (pts[i], pts[(i + 1) % 4], pts[(i + 2) % 4]);
            var (ux, uy, vx, vy) = (b.X - a.X, b.Y - a.Y, c.X - b.X, c.Y - b.Y);
            var (la, lb) = (Math.Sqrt(ux * ux + uy * uy), Math.Sqrt(vx * vx + vy * vy));
            if (la < 1e-6 || lb < 1e-6 || Math.Abs((ux * vx + uy * vy) / la / lb) > 1e-6) return null;
        }
        var k0 = Dist(pts[0], pts[1]) >= Dist(pts[1], pts[2]) - 1e-9 ? 0 : 1;
        var q = Enumerable.Range(0, 4).Select(i => pts[(i + k0) % 4]).ToList();
        var (len, wid) = (Dist(q[0], q[1]), Dist(q[1], q[2]));
        var u = new P((q[1].X - q[0].X) / len, (q[1].Y - q[0].Y) / len);
        var nn = new P((q[3].X - q[0].X) / wid, (q[3].Y - q[0].Y) / wid);
        var d = (wid - SectionCorridor) / 2;
        var count = shares.Count;
        double Sum(int from, int to) { double t = 0; for (var i = from; i < to; i++) t += shares[i]; return t; }
        var m = 1;
        var bestScore = double.MaxValue;
        for (var qq = 1; qq < count; qq++)
        {
            var sc = Math.Abs((Sum(0, qq) - Sum(qq, count)) / d + SectionLifts - SectionStairs);
            if (sc < bestScore - 1e-9) { bestScore = sc; m = qq; }
        }
        if (count < 2) m = count;
        var (sa, sb) = (Sum(0, m), Sum(m, count));
        var k = Math.Min(sa > 0 ? (len - SectionLifts) / sa : double.MaxValue, sb > 0 ? (len - SectionStairs) / sb : double.MaxValue);
        if (!fill) k = Math.Min(k, 1 / d);
        var (liftsW, stairsW) = (len - sa * k, len - sb * k);
        P AtA(double sx, double t) => new(q[0].X + u.X * sx + nn.X * t, q[0].Y + u.Y * sx + nn.Y * t);
        P AtB(double sx, double t) => new(q[2].X - u.X * sx - nn.X * t, q[2].Y - u.Y * sx - nn.Y * t);
        var liftAt = m / 2;
        double x0 = 0;
        for (var i = 0; i < liftAt; i++) x0 += shares[i] * k;
        var liftMid = x0 + liftsW / 2;
        var (stairAt, bestD, acc) = (0, double.MaxValue, 0.0);
        for (var j = 0; j <= count - m; j++)
        {
            var mid = len - (acc + stairsW / 2);
            if (Math.Abs(mid - liftMid) < bestD) { bestD = Math.Abs(mid - liftMid); stairAt = j; }
            if (j < count - m) acc += shares[m + j] * k;
        }
        var units = new List<Unit>();
        void Row(int i0, int i1, Func<double, double, P> at, int slotAt, double slotW, P dir, P inward)
        {
            double s0 = 0;
            for (var i = i0; i <= i1; i++)
            {
                if (i - i0 == slotAt) s0 += slotW;
                if (i == i1) break;
                var w = shares[i] * k;
                var s1 = s0 + w;
                var st = new List<Station> { new(at(s0, 0), at(s0, d), 0), new(at(s1, 0), at(s1, d), w) };
                var facade = new List<(P A, P B)>();
                if (s0 < 1e-6) facade.Add((at(0, d), at(0, 0)));
                facade.Add((st[0].O, st[1].O));
                if (s1 > len - 1e-6) facade.Add((at(len, 0), at(len, d)));
                var poly = new List<P> { st[0].O, st[1].O, st[1].I, st[0].I };
                units.Add(new Unit(poly, facade, st, d, w * d, new SectionInfo(w, d, at(s0, 0), dir, inward, s0 < 1e-6, s1 > len - 1e-6)));
                s0 = s1;
            }
        }
        Row(0, m, AtA, liftAt, liftsW, u, nn);
        Row(m, count, AtB, stairAt, stairsW, new P(-u.X, -u.Y), new P(-nn.X, -nn.Y));
        return new SectionLayout(units, len, wid, d, liftsW, stairsW);
    }

    // Длина секции, которая вмещает квартиры этих площадей (глубина ряда d) с лифтами и лестницей — то же разбиение, что в Section.
    public static double SectionLength(IReadOnlyList<double> areas, double d)
    {
        double Sum(int from, int to) { double t = 0; for (var i = from; i < to; i++) t += areas[i]; return t; }
        var (m, best) = (1, double.MaxValue);
        for (var q = 1; q < areas.Count; q++)
        {
            var sc = Math.Abs((Sum(0, q) - Sum(q, areas.Count)) / d + SectionLifts - SectionStairs);
            if (sc < best - 1e-9) { best = sc; m = q; }
        }
        if (areas.Count < 2) m = areas.Count;
        return Math.Max(Sum(0, m) / d + SectionLifts, Sum(m, areas.Count) / d + SectionStairs);
    }

    private static IReadOnlyList<Unit> BandRing(IReadOnlyList<double[]> footprint, double depth, IReadOnlyList<double> shares)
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
        if (unit.Sec is not null) return unit.Sec.WetEnd is null ? SectionVariants(unit, rooms, slot % 2 == 1) : WingVariants(unit, rooms);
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

    // Мокрая зона (кухня, санузел) — их многоугольники до сантиметра. У квартиры крыла — все санузлы; кухня всегда у стояка
    // ядра (x = 0), её ширина у вариантов разная.
    public static string WetSig(Plan p) =>
        string.Join("|", p.Rooms.Where(r => p.Wing ? r.Key is "bath" or "bath2" or "wc" : r.Key is "kitchen" or "bath").Select(r => r.Key + ":" + string.Join(" ",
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


    // ---------- квартира коридорной секции (S.plans: sectionPlan, checkV2) ----------

    // Минимальные размеры в чистоте — между готовыми стенами (решение владельца 24.12, как в нормах): кухня 1,8; прихожая 1,4
    // у входа; коридор в квартире 0,9; уборная 0,8 (от 1,2 в глубину); санузел 1,5 × 1,7 с ванной или 1,2 × 1,5 с душем;
    // спальня 2,4; гостиная 3,0; комната однокомнатной (и студии) 2,8; жилая комната не длиннее 1 : 2,2. Генератор задаёт
    // комнаты по осям стен с 0,2 м на стены.
    public const double ClearKitchen = 1.8, ClearHall = 1.4, ClearCorridor = 0.9, ClearBedroom = 2.4, ClearLiving = 3.0, ClearSingle = 2.8,
        TubShort = 1.5, TubLong = 1.7, ShowerShort = 1.2, ShowerLong = 1.5, RoomRatio = 2.2, WallsAllowance = 0.2, HallDepth = 1.6;

    private static bool IsLiving(string key) => key.StartsWith("bedroom", StringComparison.Ordinal) || key == "living";

    public static double ClearMin(string key, int rooms) => key switch
    {
        "kitchen" => ClearKitchen,
        "bath" or "bath2" => ShowerShort,
        "hall" => ClearCorridor,
        _ when IsLiving(key) => rooms <= 1 ? ClearSingle : key == "living" ? ClearLiving : ClearBedroom,
        _ => 0,
    };

    // walls — сколько берут стены по сторонам: между комнатами 0,12, у межквартирной 0,16, у торцевой (фасад) 0,26
    private static double MinW(string key, int rooms, double walls = WallsAllowance) =>
        (key is "bath" or "bath2" ? TubShort + 0.1 : key == "hall" ? ClearHall : key == "dining" ? ClearBedroom : ClearMin(key, rooms)) + walls;

    // Порядок сухих комнат вдоль фасада после мокрого столбца (PROMPT_PLANHO_GUNOGUN на секции, сайт — sectionOrder): комнаты
    // над прихожей и комната в торце. 0 — спальни над прихожей, гостиная в торце; 1 — гостиная у кухни, последняя спальня в
    // торце; 2 (3–4 комнаты) — гостиная между спальнями. У кухни-гостиной и однокомнатной — один порядок. null — такого нет.
    private static (List<string> Over, string End)? SectionOrder(int n, bool open, int v)
    {
        var beds = n == 1 ? new List<string> { "bedroom" } : new[] { "bedroom", "bedroom2", "bedroom3" }.Take(Math.Max(0, n - 1)).ToList();
        if (n <= 1) return v != 0 ? null : (new List<string>(), "bedroom");
        if (open) return v != 0 ? null : (new List<string> { "living" }.Concat(beds.Take(beds.Count - 1)).ToList(), beds[^1]);
        return v switch
        {
            0 => (beds, "living"),
            1 => (new List<string> { "living" }.Concat(beds.Take(beds.Count - 1)).ToList(), beds[^1]),
            2 when n >= 3 => (new List<string> { beds[0], "living" }.Concat(beds.Skip(1).Take(beds.Count - 2)).ToList(), beds[^1]),
            _ => null,
        };
    }

    // План квартиры секции: сначала отдельная кухня; кухня-гостиная — когда комнаты не помещаются вдоль фасада.
    private static Plan SectionPick(Unit unit, int rooms, bool mirror)
    {
        var g = SectionPlan(unit, rooms, mirror, false)!;
        if (rooms < 2) return g;
        var e1 = CheckV2(g, rooms).Count;
        if (e1 == 0) return g;
        var g2 = SectionPlan(unit, rooms, mirror, true)!;
        return CheckV2(g2, rooms).Count <= e1 ? g2 : g;
    }

    // Варианты квартиры секции (сайт — sectionVariants): первый — её план (SectionPick); остальные с тем же мокрым столбцом —
    // кухня и санузел на тех же стояках через все этажи (WetSig) — и другим порядком сухих комнат. Вариант с большим числом
    // нарушений, гостиная больше 40 % квартиры, спальня в торце больше 25 м² (у пентхауса, где ряд 8 м, — 32) или повтор — не вариант.
    private static IReadOnlyList<Plan> SectionVariants(Unit unit, int rooms, bool mirror)
    {
        var n = Math.Clamp(rooms, 0, 4);
        var bas = SectionPick(unit, rooms, mirror);
        var list = new List<Plan> { bas };
        var e0 = CheckV2(bas, rooms).Count;
        var wet0 = WetSig(bas);
        var seen = new HashSet<string> { RoomSig(bas) };
        double Share(Plan g, string k) => g.Rooms.Where(r => r.Key == k).Sum(r => r.Area);
        if (n >= 2 && !bas.Open)
            for (var v = 1; v <= 2; v++)
            {
                var g = SectionPlan(unit, rooms, mirror, false, v);
                if (g is null || WetSig(g) != wet0 || CheckV2(g, rooms).Count > e0) continue;
                var end = SectionOrder(n, false, v)!.Value.End;
                if (Share(g, "living") > 0.4 * unit.Area || Share(g, end) > (unit.Sec!.D > 7.5 ? 32 : 25)) continue;
                if (!seen.Add(RoomSig(g))) continue;
                list.Add(g);
            }
        return list.Select((p, i) => p with { Layout = i + 1, Layouts = list.Count }).ToList();
    }

    // ---------- квартира крыла (PROMPT_RICH_TOWER_MAKSIMUM, этап 2; сайт — wingCells) ----------
    // Комнаты по таблице владельца; x — от ядра (стояки), y — от фасада. Мокрые зоны во всех вариантах на одном месте: кухня,
    // ванная и WC у x = 0, ванная главной спальни — за ней. order — вариант; null — такого у квартиры нет.
    private const double WingHall = 1.6, WingBath = 1.7, WingBathTight = 1.64, WingKitchenTight = 2.66, WingKitchenDTight = 4.8, WingBathW = 1.9, WingBathD = 1.8, WingWc = 1.25, WingKitchen = 2.8, WingKitchenD = 5,
        WingDine = 3.9, WingDinePent = 3.6, WingEnsuite = 2.15, WingEnsuiteD = 1.9, WingStorageFrom = 175, WingDineFrom = 75, WingPentDining = 25,
        RoomDoor = 0.8, WetDoor = 0.7;

    // Ширины: каждая от своего минимума до предела, остаток фасада делится по запасу между ними.
    private static double[]? ShareOut(double[] min, double[] cap, double total)
    {
        var left = total - min.Sum();
        double room = 0;
        for (var i = 0; i < cap.Length; i++) room += cap[i] - min[i];
        return left < -1e-9 ? null : min.Select((v, i) => v + (room > 0 ? left * (cap[i] - v) / room : 0)).ToArray();
    }

    private static (List<(string Key, double X0, double Y0, double X1, double Y1)> Cells, List<(string A, string B, double W)> Doors)? WingCells(int n, double f, double d, double area, int v)
    {
        var (deep, pent) = (d - WingHall, d > 7.5);
        var cells = new List<(string Key, double X0, double Y0, double X1, double Y1)>();
        var doors = new List<(string A, string B, double W)>();
        void HallDoor(string key, double w) => doors.Add(("hall", key, w));
        void Over(string key, double x, double w)
        {
            cells.Add((key, x, 0, x + w, deep));
            cells.Add(("hall", x, deep, x + w, d));
            if (key != "dining") HallDoor(key, RoomDoor); // столовая открыта в гостиную
        }
        void End(string key, double x)
        {
            cells.Add((key, x, 0, f, d));
            HallDoor(key, RoomDoor);
        }
        if (n == 0)
        {
            const double bw = 1.8, hw = 1.56;
            var (y, closet) = (d - 2.2, f - bw - hw);
            if (v > 1 || (v == 1 && closet < 0.65)) return null;
            cells.Add(("living", 0, 0, f, y));
            cells.Add(("bath", 0, y, bw, d));
            cells.Add(("hall", bw, y, v == 0 ? f : bw + hw, d));
            if (v == 1) cells.Add(("dressing", bw + hw, y, f, d));
            HallDoor("living", RoomDoor);
            HallDoor("bath", WetDoor);
            if (v == 1) HallDoor("dressing", WetDoor);
            return (cells, doors);
        }
        var dine = pent || n == 3 || (n == 2 && area >= WingDineFrom);
        var kw = pent ? WingDinePent : dine ? WingDine : WingKitchen;
        if (n == 1 && v == 1)
        {
            kw = 3.2;
            if (f - kw < 3.3) return null;
        }
        // самая маленькая двухкомнатная (фасад до 9 м): мокрый столбец уже, чтобы в спальню встала кровать 1,4 м с проходами 0,6
        var tight = n == 2 && !dine && f < 9;
        var (bath, kd) = tight ? (WingBathTight, WingKitchenDTight) : (WingBath, WingKitchenD);
        if (tight) kw = WingKitchenTight;
        if (dine)
        {
            var yk = d - WingBathD - WingWc;
            cells.Add(("kitchen", 0, 0, kw, yk));
            cells.Add(("bath", 0, yk, WingBathW, yk + WingBathD));
            cells.Add(("wc", 0, yk + WingBathD, WingBathW, d));
            cells.Add(("hall", WingBathW, yk, kw, d));
            HallDoor("kitchen", RoomDoor);
            HallDoor("bath", WetDoor);
            HallDoor("wc", WetDoor);
        }
        else
        {
            cells.Add(("kitchen", 0, 0, kw, kd));
            cells.Add(("bath", 0, kd, bath, d));
            cells.Add(("hall", bath, kd, kw, d));
            HallDoor("kitchen", RoomDoor);
            HallDoor("bath", WetDoor);
        }
        var rest = f - kw;
        if (n == 1)
        {
            if (v > 1) return null;
            Over("bedroom", kw, rest);
            return (cells, doors);
        }
        if (n == 2)
        {
            if (v == 0)
            {
                var lv = tight ? 3.26 : Math.Min(Math.Max(3.32, rest * 0.52), rest - 2.52);
                Over("bedroom", kw, rest - lv);
                End("living", f - lv);
                return (cells, doors);
            }
            if (v > 1) return null;
            var full = rest >= 3.4 + 3.2;
            var b = full ? Math.Max(3.4, Math.Min(3.5, rest * 0.45)) : tight ? 2.86 : Math.Max(2.68, rest * 0.42);
            Over("living", kw, rest - b);
            if (full) End("bedroom", f - b); else Over("bedroom", f - b, b);
            return (cells, doors);
        }
        if (n == 3)
        {
            if (v == 0)
            {
                var lv = Math.Max(3.4, Math.Min(5.4, rest * 0.37));
                var b = (rest - lv) / 2;
                Over("bedroom", kw, b);
                Over("bedroom2", kw + b, b);
                End("living", f - lv);
                return (cells, doors);
            }
            if (v > 2) return null;
            var be = Math.Max(3.4, Math.Min(3.5, rest * 0.31));
            var bw = Math.Max(3.04, rest * 0.29);
            var lw = rest - be - bw;
            if (v == 1) { Over("living", kw, lw); Over("bedroom", kw + lw, bw); }
            else { Over("bedroom", kw, bw); Over("living", kw + bw, lw); }
            End("bedroom2", f - be);
            return (cells, doors);
        }
        // 4 комнаты: две спальни, главная спальня (за ней её ванная и гардеробная), дальше — дневные комнаты
        if (v > 1) return null;
        var store = !pent && area >= WingStorageFrom;
        var din = !pent || f >= WingPentDining;
        double[] min = pent ? din ? [2.92, 2.92, 3.9, 2.92, 3.0, 3.8] : [2.92, 2.92, 3.9, 2.92, 3.8] : [3.02, 3.02, 4.2, store ? 3.5 : 2.6, 5.2];
        double[] cap = pent ? din ? [4.0, 4.0, 5.2, 3.4, 5.0, 5.6] : [4.0, 4.0, 5.2, 3.4, 5.6] : [3.8, 3.8, 5.1, 4.2, 5.5];
        if (ShareOut(min, cap, rest) is not { } w) return null;
        var x = kw;
        void Put(string key, int k) { Over(key, x, w[k]); x += w[k]; }
        void Master()
        {
            var (m, y) = (w[2], deep - WingEnsuiteD);
            cells.Add(("bedroom3", x, 0, x + m, y));
            cells.Add(("bath2", x, y, x + WingEnsuite, deep));
            cells.Add(("dressing", x + WingEnsuite, y, x + m, deep));
            cells.Add(("hall", x, deep, x + m, d));
            HallDoor("dressing", RoomDoor);
            doors.Add(("dressing", "bedroom3", RoomDoor));
            doors.Add(("bedroom3", "bath2", WetDoor));
            x += m;
        }
        if (pent)
        {
            Put(v == 0 ? "bedroom" : "study", 0);
            Put(v == 0 ? "bedroom2" : "bedroom", 1);
            Master();
            Put(v == 0 ? "study" : "bedroom2", 3);
            if (din) { Put("dining", 4); doors.Add(("dining", "living", 0)); }
            End("living", x);
            return (cells, doors);
        }
        Put("bedroom", 0);
        Put("bedroom2", 1);
        Master();
        // столовая и гостиная открыты друг в друга: одна над прихожей, другая в торце
        var (first, last, t) = (v == 0 ? "dining" : "living", v == 0 ? "living" : "dining", w[3] + w[4]);
        var w1 = v == 0 ? w[3] : t - Math.Max(3.4, t - 6.2);
        cells.Add((first, x, 0, x + w1, deep));
        cells.Add((last, x + w1, 0, f, d));
        HallDoor(first, RoomDoor);
        doors.Add(("dining", "living", 0));
        if (store)
        {
            cells.Add(("hall", x, deep, x + 1.5, d));
            cells.Add(("storage", x + 1.5, deep, x + w1, d));
            HallDoor("storage", WetDoor);
        }
        else
        {
            cells.Add(("hall", x, deep, x + w1, d));
            HallDoor(last, RoomDoor);
        }
        return (cells, doors);
    }

    // Варианты квартиры крыла: только те, что проходят все проверки (сайт — wingVariants).
    private static IReadOnlyList<Plan> WingVariants(Unit unit, int rooms)
    {
        var list = new List<Plan>();
        var seen = new HashSet<string>();
        for (var v = 0; v < 3; v++)
        {
            if (SectionPlan(unit, rooms, false, false, v) is not { } g) continue;
            if (list.Count > 0 && CheckV2(g, rooms).Count > 0) continue;
            if (seen.Add(RoomSig(g))) list.Add(g);
        }
        return list.Select((p, i) => p with { Layout = i + 1, Layouts = list.Count }).ToList();
    }

    public static Plan? SectionPlan(Unit unit, int rooms, bool mirrorWish, bool open0, int order = 0)
    {
        var sec = unit.Sec!;
        var (f, d, n, h) = (sec.F, sec.D, Math.Clamp(rooms, 0, 4), HallDepth);
        var mirror = sec.WetEnd ?? (sec.EndStart || (!sec.EndEnd && mirrorWish));
        var cells = new List<(string Key, double X0, double Y0, double X1, double Y1)>();
        const double r = RoomRatio;
        var deep = d - h;
        var open = open0 && n >= 2;
        var wing = sec.WetEnd is null ? null : WingCells(n, f, d, unit.Area, order);
        if (sec.WetEnd is not null && wing is null) return null;
        if (wing is not null) cells.AddRange(wing.Value.Cells);
        else if (n == 0)
        {
            var wbS = Math.Max(MinW("bath", n), Math.Min(2.0, f * 0.4));
            var dfS = d - Math.Max(TubLong + WallsAllowance, Math.Min(2.8, 4.2 / wbS));
            cells.Add(("living", 0, 0, f, dfS));
            cells.Add(("bath", 0, dfS, wbS, d));
            cells.Add(("hall", wbS, dfS, f, d));
        }
        else
        {
            var bathD = Math.Min(2.8, Math.Max(TubLong + WallsAllowance + 0.1, d - 5.6));
            var df = d - bathD;
            var kTarget = Math.Max(9, Math.Min(13, unit.Area * 0.13));
            var bay = ClearCorridor + Thick.Inner;
            var wb = MinW("bath", n);
            var wk = Math.Max(MinW("kitchen", n), Math.Max(kTarget / df, open ? wb : wb + bay));
            var bDepth = bathD;
            var endWalls0 = sec.EndStart || sec.EndEnd ? Thick.Inner / 2 + Thick.Outer / 2 + 0.01 : Thick.Inner / 2 + Thick.Party / 2 + 0.01;
            if (n == 1 && f - wk < MinW("bedroom", n, endWalls0))
            {
                wb = ShowerShort + Thick.Inner / 2 + Thick.Party / 2 + 0.14;
                wk = Math.Max(MinW("kitchen", n), Math.Max(kTarget / df, wb + bay));
                bDepth = Math.Max(bathD, 2.4);
            }
            var ord = SectionOrder(n, open, order);
            if (ord is null) return null;
            var (over, endKey) = ord.Value;
            double RatioMin(double depth) => (depth - WallsAllowance) / r + WallsAllowance;
            var bedW = Math.Max(Math.Max(MinW("bedroom", n), RatioMin(deep)), 3.0);
            var rest = f - wk - over.Sum(k => k == "living" ? Math.Max(MinW("living", n), RatioMin(deep)) : bedW);
            var endFull = rest >= d / r;
            var endDepth = endFull ? d : deep;
            var bw = bedW;
            var endWalls = sec.EndStart || sec.EndEnd ? Thick.Inner / 2 + Thick.Outer / 2 + 0.01 : Thick.Inner / 2 + Thick.Party / 2 + 0.01;
            // (спальня в торце варианта — на 10 см больше пропорции: торцевая и межквартирная стены толще допуска)
            var endMin = Math.Max(MinW(endKey, n, endWalls), RatioMin(endDepth)) + (order > 0 ? 0.1 : 0);
            double OwMin(string k) => Math.Max(MinW(k, n), RatioMin(deep));
            if (rest < endMin && over.Count > 0)
            {
                bw = Math.Max(Math.Max(MinW("bedroom", n), RatioMin(deep)), (f - wk - endMin) / over.Count);
            }
            var dk = d - bDepth;
            cells.Add(("kitchen", 0, 0, wk, dk));
            cells.Add(("bath", 0, dk, open ? wk : wb, d));
            if (!open && wk - wb > 1e-6) cells.Add(("hall", wb, dk, wk, d));
            var x = wk;
            // гостиная над прихожей длиннее пропорции (вариант большой квартиры): остаток — столовой перед ней (не меньше её
            // минимума), открытой в гостиную, до 6 м, а остаток от неё — кабинету (вход из прихожей)
            var capL = 2.1 * (deep - WallsAllowance) + WallsAllowance;
            for (var i = 0; i < over.Count; i++)
            {
                var k = over[i];
                var w = k == "living" ? Math.Max(OwMin("living"), f - x - (over.Count - 1 - i) * bw - endMin) : bw;
                if (k == "living" && order > 0 && w > capL && w - MinW("dining", n) >= OwMin("living"))
                {
                    var extra = Math.Max(w - capL, MinW("dining", n));
                    w -= extra;
                    var sw = extra > 6 && extra - 6 >= MinW("dining", n) ? extra - 6 : 0;
                    if (sw > 0)
                    {
                        cells.Add(("study", x, 0, x + sw, deep));
                        cells.Add(("hall", x, deep, x + sw, d));
                        x += sw;
                        extra -= sw;
                    }
                    cells.Add(("dining", x, 0, x + extra, deep));
                    cells.Add(("hall", x, deep, x + extra, d));
                    x += extra;
                }
                cells.Add((k, x, 0, x + w, deep));
                cells.Add(("hall", x, deep, x + w, d));
                x += w;
            }
            var ew = f - x;
            // (и когда гостиная заняла бы больше 40 % квартиры: столовая берёт всё сверх 35 %)
            var liveW = 0.35 * unit.Area / endDepth;
            if (endKey == "living" && (ew > endDepth * r || (n >= 3 && ew > 0.4 * unit.Area / endDepth)))
            {
                var dw = Math.Max(MinW("dining", n), Math.Max(ew > endDepth * r ? ew - endDepth * r + 0.5 : 0, ew - liveW));
                cells.Add(("dining", x, 0, x + dw, endDepth));
                if (!endFull) cells.Add(("hall", x, deep, x + dw, d));
                x += dw;
            }
            cells.Add((endKey, x, 0, f, endDepth));
            if (!endFull) cells.Add(("hall", x, deep, f, d));
        }
        double X(double v) => mirror ? f - v : v;
        List<(double S, double D)> RectP((string Key, double X0, double Y0, double X1, double Y1) c)
        {
            var (a, b) = (X(c.X0), X(c.X1));
            var (x0, x1) = (Math.Min(a, b), Math.Max(a, b));
            return [(x0, c.Y0), (x1, c.Y0), (x1, c.Y1), (x0, c.Y1)];
        }
        var xs = new[] { 0.0, f }.Concat(cells.SelectMany(c => new[] { X(c.X0), X(c.X1) })).OrderBy(v => v).ToList();
        xs = xs.Where((v, i) => i == 0 || v - xs[i - 1] > 1e-9).ToList();
        var ys = new[] { 0.0, d }.Concat(cells.SelectMany(c => new[] { c.Y0, c.Y1 })).OrderBy(v => v).ToList();
        ys = ys.Where((v, i) => i == 0 || v - ys[i - 1] > 1e-9).ToList();
        var local = new List<(string Key, List<(double S, double D)> Poly)>();
        foreach (var c in cells.Where(c => c.Key != "hall")) local.Add((c.Key, RectP(c)));
        var hallCells = cells.Where(c => c.Key == "hall").ToList();
        if (hallCells.Count > 0)
        {
            var segs = new List<((double S, double D) A, (double S, double D) B)>();
            foreach (var c in hallCells)
            {
                var pts = RectP(c);
                for (var e = 0; e < 4; e++) segs.AddRange(SplitEdge(pts[e], pts[(e + 1) % 4], xs.ToArray(), ys));
            }
            local.Add(("hall", TracePoly(segs)));
        }
        P ToBlock((double S, double D) q) => new(sec.O.X + sec.U.X * q.S + sec.N.X * q.D, sec.O.Y + sec.U.Y * q.S + sec.N.Y * q.D);
        var roomList = local.Select(l => new Room(l.Key, l.Poly.Select(ToBlock).ToList(), Area(l.Poly.Select(q => new P(q.S, q.D)).ToList()))).ToList();
        var localRooms = local.Select(l => new Room(l.Key, l.Poly.Select(q => new P(q.S, q.D)).ToList(), Area(l.Poly.Select(q => new P(q.S, q.D)).ToList()))).ToList();
        int Idx(string k) => roomList.FindIndex(q => q.Key == k);
        var hallI = Idx("hall");
        var doors = wing is null ? [] : wing.Value.Doors.Select(q => new Door(Idx(q.A), Idx(q.B), q.W, q.W == 0)).ToList();
        for (var i = 0; i < roomList.Count && wing is null; i++)
        {
            if (i == hallI) continue;
            var key = roomList[i].Key;
            if (key == "dining") { doors.Add(new Door(hallI, i, DoorWidth, false)); doors.Add(new Door(i, Idx("living"), 0, true)); continue; }
            if (key == "kitchen" && open && !(hallI >= 0 && CommonEdge(localRooms[hallI].Poly, localRooms[i].Poly) >= 0.05)) { doors.Add(new Door(i, Idx("living"), 0, true)); continue; }
            if (key == "living" && Idx("dining") >= 0 && !(hallI >= 0 && CommonEdge(localRooms[hallI].Poly, localRooms[i].Poly) >= 0.05)) continue;
            doors.Add(new Door(hallI, i, key == "bath" ? 0.8 : DoorWidth, false));
        }
        var facade = new List<int> { 0 };
        if (sec.EndEnd) facade.Add(1);
        if (sec.EndStart) facade.Add(3);
        return new Plan(roomList, doors, 0, mirror) { Local = localRooms, FacadeEdges = facade.Distinct().Order().ToList(), F = f, D = d, Open = open, Wing = wing is not null,
            Balcony = SectionBalcony(sec, localRooms), EntryX = Entry(localRooms, d, sec.WetEnd is { } we ? we ? f : 0 : null) };
    }

    // Вход — на стене прихожей к коридору: посередине или (у крыла) в 0,3 м от края стены, ближнего к ядру (сайт — entryPoint).
    private static double? Entry(IReadOnlyList<Room> rooms, double d, double? coreX)
    {
        var off = coreX is not null && rooms.Any(r => r.Key == "wc") ? 1.2 : 0.75; // за дверью WC у ядра
        var hall = rooms.FirstOrDefault(r => r.Key == "hall");
        if (hall is null) return null;
        (double A, double B)? wall = null;
        for (var i = 0; i < hall.Poly.Count; i++)
        {
            var (p, q) = (hall.Poly[i], hall.Poly[(i + 1) % hall.Poly.Count]);
            if (Math.Abs(p.Y - d) > 1e-6 || Math.Abs(q.Y - d) > 1e-6) continue;
            var (a, b) = (Math.Min(p.X, q.X), Math.Max(p.X, q.X));
            if (wall is null || b - a > wall.Value.B - wall.Value.A) wall = (a, b);
        }
        if (wall is not { } w) return null;
        if (coreX is not { } c || w.B - w.A < 1.5) return (w.A + w.B) / 2;
        return Math.Abs(w.B - c) < Math.Abs(w.A - c) ? w.B - off : w.A + off;
    }

    // Балкон квартиры крыла (сайт — sectionBalcony): вся ширина квартиры, край — волна плиты этажа; дверь — из гостиной,
    // без неё — из самой широкой спальни у фасада.
    private static BalconyInfo? SectionBalcony(SectionInfo sec, IReadOnlyList<Room> rooms)
    {
        if (sec.Reach is not { } reach) return null;
        var front = rooms.Select((r, i) => (Room: r, I: i, W: r.Poly.Max(p => p.X) - r.Poly.Min(p => p.X)))
            .Where(x => IsLiving(x.Room.Key) && x.Room.Poly.Count(p => Math.Abs(p.Y) < 1e-9) >= 2).ToList();
        if (front.Count == 0) return null;
        var best = front.OrderByDescending(x => x.Room.Key == "living").ThenByDescending(x => x.W).First();
        var n = Math.Max(2, (int)Math.Ceiling(sec.F / 0.5));
        var poly = new List<P> { new(sec.F, 0), new(0, 0) };
        for (var i = 0; i <= n; i++)
        {
            var x = sec.F * i / n;
            poly.Add(new P(x, -reach(x)));
        }
        return new BalconyInfo(best.I, poly, Area(poly));
    }

    // ---------- объединение квартир (PROMPT_PLANHO_GUNOGUN, PR Б; сайт — mergePlans) ----------
    // План 2–3 соседних квартир этажа: планы квартир рядом в системе первой (те же комнаты, те же стояки); в общей стене —
    // проём 0,9 м между комнатами, у которых она общая (сначала прихожие); лишняя кухня — столовая, лишний санузел —
    // второй, лишняя гостиная — вторая, спальни нумеруются дальше. Local — комнаты в общей системе (x от наименьшего).
    public static Plan? Merge(IReadOnlyList<(Unit Unit, Plan Plan)> list)
    {
        if (list.Count < 2 || list.Any(x => x.Unit.Sec is null || x.Plan.Local is null)) return null;
        var a = list[0].Unit.Sec!;
        var rooms = new List<(string Key, List<P> Poly)>();
        var doors = new List<Door>();
        var counts = new Dictionary<string, int>();
        var bounds = new List<(int From, int To)>();
        for (var k = 0; k < list.Count; k++)
        {
            var (unit, plan) = list[k];
            var sec = unit.Sec!;
            var b = rooms.Count;
            P ToA(P q)
            {
                var (bx, by) = (sec.O.X + sec.U.X * q.X + sec.N.X * q.Y, sec.O.Y + sec.U.Y * q.X + sec.N.Y * q.Y);
                var (dx, dy) = (bx - a.O.X, by - a.O.Y);
                return new P(dx * a.U.X + dy * a.U.Y, dx * a.N.X + dy * a.N.Y);
            }
            foreach (var r in plan.Local!)
            {
                string key;
                if (k == 0)
                {
                    key = r.Key;
                    if (r.Key.StartsWith("bedroom", StringComparison.Ordinal)) counts["bedroom"] = counts.GetValueOrDefault("bedroom") + 1;
                }
                else key = RenameForMerge(r.Key, counts);
                rooms.Add((key, r.Poly.Select(ToA).ToList()));
            }
            if (k == 0)
                foreach (var q in new[] { "kitchen", "bath", "living" })
                    if (plan.Local!.Any(r => r.Key == q)) counts[q] = 1;
            doors.AddRange(plan.Doors.Select(d => d with { A = d.A + b, B = d.B + b }));
            bounds.Add((b, rooms.Count));
        }
        var x0 = rooms.SelectMany(r => r.Poly).Min(q => q.X);
        rooms = rooms.Select(r => (r.Key, r.Poly.Select(q => new P(Math.Round((q.X - x0) * 1000) / 1000, Math.Round(q.Y * 1000) / 1000)).ToList())).ToList();
        for (var k = 1; k < list.Count; k++)
        {
            (int I, int J, double Score)? best = null;
            for (var i = bounds[k - 1].From; i < bounds[k - 1].To; i++)
                for (var j = bounds[k].From; j < bounds[k].To; j++)
                {
                    var len = SharedLen(rooms[i].Poly, rooms[j].Poly);
                    if (len < 0.9) continue;
                    static bool Wet(string key) => key is "bath" or "bath2" or "kitchen" or "dining" or "wc";
                    var score = (rooms[i].Key == "hall" ? 4 : 0) + (rooms[j].Key == "hall" ? 4 : 0) - (Wet(rooms[i].Key) || Wet(rooms[j].Key) ? 10 : 0) + Math.Min(len, 3) / 10;
                    if (best is null || score > best.Value.Score) best = (i, j, score);
                }
            if (best is { } bb) doors.Add(new Door(bb.I, bb.J, DoorWidth, false));
        }
        var local = rooms.Select(r => new Room(r.Key, r.Poly, Area(r.Poly))).ToList();
        var (f, d) = (local.SelectMany(r => r.Poly).Max(q => q.X), local.SelectMany(r => r.Poly).Max(q => q.Y));
        var facade = new List<int> { 0 };
        if (list.Any(x => x.Unit.Sec!.EndEnd)) facade.Add(1);
        if (list.Any(x => x.Unit.Sec!.EndStart)) facade.Add(3);
        return new Plan(local, doors, 0, false) { Local = local, FacadeEdges = facade, F = f, D = d };
    }

    // Верхний уровень двухуровневой квартиры (сайт — mergePlans 'Vertical'): кухня — столовая, санузел — второй; вход закрыт.
    public static Plan UpperLevel(Plan plan)
    {
        static string Key(string k) => k == "kitchen" ? "dining" : k == "bath" ? "bath2" : k;
        return plan with { Rooms = plan.Rooms.Select(r => r with { Key = Key(r.Key) }).ToList(), Local = plan.Local?.Select(r => r with { Key = Key(r.Key) }).ToList() };
    }

    private static string RenameForMerge(string key, Dictionary<string, int> counts)
    {
        if (key == "kitchen" && counts.ContainsKey("kitchen")) return "dining";
        if (key == "bath" && counts.ContainsKey("bath")) return "bath2";
        if (key == "living" && counts.ContainsKey("living")) return "living2";
        if (!key.StartsWith("bedroom", StringComparison.Ordinal)) return key;
        var c = counts.GetValueOrDefault("bedroom") + 1;
        counts["bedroom"] = c;
        return c == 1 ? "bedroom" : "bedroom" + c.ToString(System.Globalization.CultureInfo.InvariantCulture);
    }

    // Общая длина сторон двух прямоугольников на одной прямой (стена между ними).
    private static double SharedLen(IReadOnlyList<P> p, IReadOnlyList<P> q)
    {
        double t = 0;
        for (var i = 0; i < p.Count; i++)
        {
            var (a, b) = (p[i], p[(i + 1) % p.Count]);
            for (var j = 0; j < q.Count; j++)
            {
                var (c, d) = (q[j], q[(j + 1) % q.Count]);
                if (Math.Abs(a.X - b.X) < 1e-6 && Math.Abs(c.X - d.X) < 1e-6 && Math.Abs(a.X - c.X) < 0.05)
                    t += Math.Max(0, Math.Min(Math.Max(a.Y, b.Y), Math.Max(c.Y, d.Y)) - Math.Max(Math.Min(a.Y, b.Y), Math.Min(c.Y, d.Y)));
                else if (Math.Abs(a.Y - b.Y) < 1e-6 && Math.Abs(c.Y - d.Y) < 1e-6 && Math.Abs(a.Y - c.Y) < 0.05)
                    t += Math.Max(0, Math.Min(Math.Max(a.X, b.X), Math.Max(c.X, d.X)) - Math.Max(Math.Min(a.X, b.X), Math.Min(c.X, d.X)));
            }
        }
        return t;
    }

    // Правила плана секции (сайт — checkV2): стены под прямым углом, каждая комната — прямоугольник (прихожая может быть «Г»),
    // размеры в чистоте, жилая комната не длиннее 1 : 2,2, окно у жилых комнат и кухни (они у фасада), двери.
    public sealed record RoomSize(string Key, double Area, double Axis, double Clear, double? Long, double? Ratio);

    public static List<string> CheckV2(Plan plan, int rooms) => CheckV2(plan, rooms, out _);

    public static List<string> CheckV2(Plan plan, int rooms, out List<RoomSize> sizes)
    {
        var errs = new List<string>();
        sizes = [];
        if (plan.Local is null) { errs.Add("notSection"); return errs; }
        var (f, d) = (plan.F, plan.D);
        var outline = new List<P> { new(0, 0), new(f, 0), new(f, d), new(0, d) };
        var facadeEdges = plan.FacadeEdges!.Select(i => (outline[i], outline[(i + 1) % 4])).ToList();
        double Half(P a, P b)
        {
            var onOut = outline.Select((q, i) => (q, outline[(i + 1) % 4])).Any(e => Overlap(e.Item1, e.Item2, a, b) >= 0.05);
            if (!onOut) return Thick.Inner / 2;
            return facadeEdges.Any(e => Overlap(e.Item1, e.Item2, a, b) >= 0.05) ? Thick.Outer / 2 : Thick.Party / 2;
        }
        foreach (var r in plan.Local)
        {
            var pts = r.Poly;
            var square = pts.Select((q, i) => (q, pts[(i + 1) % pts.Count])).All(e => Math.Abs(e.Item1.X - e.Item2.X) < 1e-6 || Math.Abs(e.Item1.Y - e.Item2.Y) < 1e-6);
            if (!square) errs.Add("slanted:" + r.Key);
            var rect = pts.Count == 4 && square;
            if (!rect && r.Key != "hall") errs.Add("notRect:" + r.Key);
            var (x0, x1, y0, y1) = (pts.Min(q => q.X), pts.Max(q => q.X), pts.Min(q => q.Y), pts.Max(q => q.Y));
            double SideHalf(Func<P, P, bool> on)
            {
                var hs = pts.Select((q, i) => (q, pts[(i + 1) % pts.Count])).Where(e => on(e.Item1, e.Item2)).Select(e => Half(e.Item1, e.Item2)).ToList();
                return hs.Count > 0 ? hs.Max() : Thick.Inner / 2;
            }
            double axis, clear;
            double? lng = null, ratio = null;
            if (rect)
            {
                var cx = x1 - x0 - SideHalf((a, b) => Math.Abs(a.X - x0) < 1e-6 && Math.Abs(b.X - x0) < 1e-6) - SideHalf((a, b) => Math.Abs(a.X - x1) < 1e-6 && Math.Abs(b.X - x1) < 1e-6);
                var cy = y1 - y0 - SideHalf((a, b) => Math.Abs(a.Y - y0) < 1e-6 && Math.Abs(b.Y - y0) < 1e-6) - SideHalf((a, b) => Math.Abs(a.Y - y1) < 1e-6 && Math.Abs(b.Y - y1) < 1e-6);
                axis = Math.Min(x1 - x0, y1 - y0);
                clear = Math.Min(cx, cy);
                lng = Math.Max(cx, cy);
                ratio = lng / clear;
            }
            else
            {
                axis = Chord(pts);
                clear = axis - Thick.Inner;
            }
            var need = ClearMin(r.Key, rooms);
            if (r.Key is "bath" or "bath2")
            {
                if (!(clear >= ShowerShort - 1e-6 && lng >= ShowerLong - 1e-6)) errs.Add($"bath {clear:0.00}");
            }
            else if (need > 0 && clear < need - 1e-6) errs.Add($"clear:{r.Key} {clear:0.00}<{need}");
            if ((IsLiving(r.Key) || (plan.Wing && (r.Key is "kitchen" or "dining" or "study"))) && ratio > RoomRatio + 1e-6) errs.Add($"ratio:{r.Key} {ratio:0.00}");
            if ((IsLiving(r.Key) || r.Key == "kitchen") && !facadeEdges.Any(e => pts.Select((q, i) => (q, pts[(i + 1) % pts.Count])).Any(x => Overlap(e.Item1, e.Item2, x.Item1, x.Item2) >= 1.5)))
                errs.Add("window:" + r.Key);
            sizes.Add(new RoomSize(r.Key, r.Area, axis, clear, lng, ratio));
        }
        foreach (var door in plan.Doors)
        {
            if (door.A < 0 || door.B < 0) { errs.Add("door"); continue; }
            var common = CommonEdge(plan.Local[door.A].Poly, plan.Local[door.B].Poly);
            if (common < 0.05) { errs.Add("door"); continue; }
            if (!door.Open && Math.Min(door.Width, common - 0.3) < 0.7 - 1e-6) errs.Add("doorWidth");
        }
        if (rooms > 0 && plan.Local.All(q => q.Key != "kitchen")) errs.Add("kitchen");
        return errs;
    }

    // Самая узкая хорда прямоугольного многоугольника (прихожая «Г»): поперёк каждой полосы между линиями его вершин.
    private static double Chord(IReadOnlyList<P> pts)
    {
        var xs = pts.Select(q => Math.Round(q.X, 6)).Distinct().Order().ToList();
        var ys = pts.Select(q => Math.Round(q.Y, 6)).Distinct().Order().ToList();
        var best = double.MaxValue;
        void Scan(List<double> along, List<double> across, bool vertical)
        {
            for (var i = 1; i < along.Count; i++)
            {
                var mid = (along[i - 1] + along[i]) / 2;
                double run = 0;
                double? last = null;
                for (var j = 1; j < across.Count; j++)
                {
                    var c = (across[j - 1] + across[j]) / 2;
                    var inside = Contains(pts, vertical ? new P(mid, c) : new P(c, mid));
                    if (inside)
                    {
                        if (last is not null && Math.Abs(last.Value - across[j - 1]) > 1e-6) { best = Math.Min(best, run); run = 0; }
                        run += across[j] - across[j - 1];
                        last = across[j];
                    }
                }
                if (run > 0) best = Math.Min(best, run);
            }
        }
        Scan(xs, ys, true);
        Scan(ys, xs, false);
        return best;
    }

    private static bool Contains(IReadOnlyList<P> ring, P p)
    {
        var inside = false;
        for (int i = 0, j = ring.Count - 1; i < ring.Count; j = i++)
        {
            var (a, b) = (ring[i], ring[j]);
            if ((a.Y > p.Y) != (b.Y > p.Y) && p.X < (b.X - a.X) * (p.Y - a.Y) / (b.Y - a.Y) + a.X) inside = !inside;
        }
        return inside;
    }

    private static class Thick { public const double Outer = 0.4, Party = 0.2, Inner = 0.12; }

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
