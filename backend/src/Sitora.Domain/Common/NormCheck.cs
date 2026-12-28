using Sitora.Domain.Entities;
using Sitora.Domain.Enums;

namespace Sitora.Domain.Common;

// «Проверка норм» (этап 2): каждая квартира каждого этажа, подъезды и дом — против порогов norms.json. Геометрия — та же, что у
// каталога, чертежей и тура (WingMath, PlanGenerator, PlanOpenings). Это проверка концепта, не заключение экспертизы.
public static class NormCheck
{
    // Плита 0,2 м и пол 0,1 м: столько высота этажа теряет до потолка в чистоте.
    public const double SlabAndFloor = 0.3, DefaultFloorHeight = 3.0;

    // Технический слой в мокрых зонах пентхауса (решение в docs/DECISIONS.md): пентхаусы шире типовых квартир и стояков под собой
    // не имеют — трубы и вентканалы собираются в поднятом полу до ближайшего общего стояка, санузел не лежит на перекрытии комнаты.
    public const double TechLayer = 0.25;

    // Have = null — данных нет; Note — короткое пояснение (число комнат, место).
    public sealed record Row(string Key, double Need, double? Have, bool? Ok, string? Note = null);

    public sealed record Flat(Guid Id, int Number, int Floor, int? Entrance, int Rooms, double Area, int Layout, bool Penthouse, IReadOnlyList<Row> Rows)
    {
        public IEnumerable<string> Failed => Rows.Where(r => r.Ok == false).Select(r => r.Key);
    }

    public sealed record Entrance(int Number, IReadOnlyList<Row> Rows);

    public sealed record Report(IReadOnlyList<Row> House, IReadOnlyList<Entrance> Entrances, IReadOnlyList<Flat> Flats);

    private sealed record Built(Apartment Apt, int Floor, PlanGenerator.Unit Unit, PlanGenerator.Plan Plan);

    private static readonly Norms N = Norms.Current;

    // b — дом с этажами и квартирами; neighbours — остальные блоки участка (тень).
    public static Report Of(Building b, IReadOnlyList<Building> neighbours)
    {
        var height = (double)(b.FloorHeight ?? (decimal)DefaultFloorHeight);
        var ceiling = (double?)b.CeilingHeightM ?? height - SlabAndFloor;
        var house = new List<Row> { Make("ceiling", ceiling, b.CeilingHeightM is null && b.FloorHeight is null ? "estimate" : null) };
        var floors = b.Floors.OrderBy(f => f.Number).ToDictionary(f => f.Number, f => Build(b, f));
        var blocks = neighbours.Append(b).Select(Shadow).OfType<SunMath.Block>().ToList();
        var flats = floors.SelectMany(f => f.Value.Select(x => FlatOf(b, x, blocks, height))).ToList();
        var entrances = b.Wings is null ? [] : new[] { 1, 2 }.Select(e => EntranceOf(b, e, floors)).ToList();
        return new Report(house, entrances, flats);
    }

    private static Row Make(string key, double have, string? note = null, double? need = null)
    {
        var rule = N[key];
        var limit = need ?? rule.Value;
        return new Row(key, limit, Math.Round(have, 3), rule.Holds(have, limit), note);
    }

    private static List<Built> Build(Building b, Floor floor)
    {
        var homes = floor.Apartments.Where(a => a.Kind is ApartmentKind.Residential or ApartmentKind.Penthouse).OrderBy(a => a.PlanSlot).ToList();
        if (homes.Count == 0 || BuildingTourMath.FootprintOf(b, floor.Number) is not { } fp) return [];
        var units = PlanGenerator.Band(fp, BuildingTourMath.DepthOf(b, floor.Number), homes.Select(a => (double)a.Area).ToArray(), WingMath.Of(b, floor.Number));
        var list = new List<Built>();
        for (var i = 0; i < Math.Min(units.Count, homes.Count); i++)
        {
            if (units[i].Sec is null) continue;
            var variants = PlanGenerator.Variants(units[i], homes[i].Rooms, i);
            if (variants.Count > 0) list.Add(new Built(homes[i], floor.Number, units[i], variants[PlanGenerator.LayoutOf(homes[i].LayoutCode, floor.Number, i, variants.Count) - 1]));
        }
        return list;
    }

    private static SunMath.Block? Shadow(Building b)
    {
        if (b.Footprint is not { Count: >= 3 } fp) return null;
        var ring = PlanGeometry.Expand(fp);
        if (b.SitePosition is { } p) ring = PlanGeometry.Place(ring, p.X, p.Y, p.RotationDeg);
        return new SunMath.Block(ring, b.FloorsCount * (double)(b.FloorHeight ?? (decimal)DefaultFloorHeight));
    }

    // ---------- квартира ----------
    public static IReadOnlyList<Row> PlanRows(PlanGenerator.Unit unit, PlanGenerator.Plan plan, int rooms, double area, bool penthouse, bool terrace)
    {
        var local = plan.Local!;
        var rows = new List<Row>();
        var errs = PlanGenerator.CheckV2(plan, rooms, out var sizes);
        int Count(params string[] kinds) => errs.Count(e => kinds.Any(k => e.StartsWith(k, StringComparison.Ordinal)));
        string? Names(params string[] kinds) => string.Join(", ", errs.Where(e => kinds.Any(k => e.StartsWith(k, StringComparison.Ordinal))).Select(e => e.Split(':', ' ')[^1])) is { Length: > 0 } s ? s : null;
        rows.Add(Make("squareAngles", Count("slanted", "notRect"), Names("slanted", "notRect")));
        rows.Add(Make("clearSizes", Count("clear:", "bath ")));
        if (sizes.Where(s => s.Ratio is not null && s.Key is not ("hall" or "bath" or "bath2" or "wc" or "dressing" or "storage")).ToList() is { Count: > 0 } long1)
            rows.Add(Make("roomRatio", long1.Max(s => s.Ratio!.Value), long1.MaxBy(s => s.Ratio)!.Key));

        var doors = PlanOpenings.Doors(plan);
        var windows = PlanOpenings.Windows(plan);
        // спальня проходная: через неё идут не только в её же ванную и гардеробную
        var pass = local.Select((r, i) => (r, i)).Count(x => x.r.Key.StartsWith("bedroom", StringComparison.Ordinal)
            && doors.Count(d => (d.RoomA == x.i || d.RoomB == x.i) && !Own(local, d, x.i)) > 1);
        rows.Add(Make("passBedroom", pass));
        rows.Add(Make("windowless", local.Select((r, i) => (r, i)).Count(x => NeedsWindow(x.r.Key) && windows.All(w => w.Room != x.i))));
        var light = local.Select((r, i) => (r.Key, Share: windows.Where(w => w.Room == i).Sum(w => w.Width) * N.WindowHeight / r.Area)).Where(x => NeedsWindow(x.Key)).MinBy(x => x.Share);
        rows.Add(Make("daylight", light.Share, light.Key));

        if (plan.Wing && N.Flat(rooms, area, penthouse) is { } t)
        {
            double Sum(string key) => local.Where(r => r.Key == key).Sum(r => r.Area);
            var main = Sum("living") is > 0 and var lv ? lv : Sum("bedroom");
            rows.Add(Make("livingArea", main, null, t.Living));
            if (t.LivingMax is { } max) rows.Add(Make("livingMax", main, null, max));
            if (t.Bedroom is { } bed) rows.Add(Make("bedroomArea", local.Where(r => r.Key.StartsWith("bedroom", StringComparison.Ordinal)).Min(r => r.Area), null, bed));
            if (t.Kitchen is { } kitchen) rows.Add(Make("kitchenArea", Sum("kitchen"), null, kitchen));
            var missing = t.Need.Where(k => local.All(r => r.Key != k)).ToList();
            rows.Add(Make("roomSet", missing.Count, missing.Count > 0 ? string.Join(", ", missing) : null));
        }

        bool Wet(PlanOpenings.DoorAt d) => new[] { d.RoomA, d.RoomB }.Any(i => i >= 0 && (local[i].Key is "bath" or "bath2" or "wc" or "storage" || (local[i].Key == "dressing" && rooms == 0)));
        rows.Add(Make("entryDoor", PlanOpenings.EntryWidth));
        if (doors.Where(d => d.RoomB >= 0 && !d.Open && !Wet(d)).ToList() is { Count: > 0 } dry) rows.Add(Make("roomDoor", dry.Min(d => d.Width)));
        if (doors.Where(d => d.RoomB >= 0 && !d.Open && Wet(d)).ToList() is { Count: > 0 } wet) rows.Add(Make("wetDoor", wet.Min(d => d.Width)));
        var leaves = doors.Where(d => !d.Open).Select(d => PlanOpenings.Swing(plan, d)).ToList();
        rows.Add(Make("doorClash", leaves.SelectMany((a, i) => leaves.Skip(i + 1).Where(a.Hits)).Count()));
        rows.Add(Make("carry", Carry(plan, doors)));

        var bad = Enumerable.Range(0, local.Count).Where(i => FurnitureFit.Fit(plan, i, rooms, doors, windows) is null).Select(i => local[i].Key).ToList();
        rows.Add(Make("furniture", bad.Count, bad.Count > 0 ? string.Join(", ", bad) : null));
        rows.Add(Make("acPlace", terrace ? Math.Max(N["acPlace"].Value, 1.2) : AcPlace(unit, plan, windows), terrace ? "terrace" : null));
        return rows;
    }

    private static bool NeedsWindow(string key) => key is "living" or "kitchen" or "dining" or "study" || key.StartsWith("bedroom", StringComparison.Ordinal);

    // Дверь спальни в её собственную ванную не делает её проходной (вход в главную спальню — через гардеробную).
    private static bool Own(IReadOnlyList<PlanGenerator.Room> rooms, PlanOpenings.DoorAt d, int bedroom)
    {
        var other = d.RoomA == bedroom ? d.RoomB : d.RoomA;
        return other >= 0 && rooms[other].Key == "bath2";
    }

    // Самый длинный предмет толщиной 0,35 м (кровать или диван на ребре), который проходит поворот из прихожей в дверь комнаты.
    private static double Carry(PlanGenerator.Plan plan, IReadOnlyList<PlanOpenings.DoorAt> doors)
    {
        const double thick = 0.35;
        var hall = plan.Local!.ToList().FindIndex(r => r.Key == "hall");
        var width = double.MaxValue;
        foreach (var d in doors.Where(d => d.RoomA == hall && d.RoomB >= 0 && !d.Open && NeedsWindow(plan.Local![d.RoomB].Key)))
        {
            // ширина прихожей перед дверью, в чистоте
            var (mx, my) = ((d.A.X + d.B.X) / 2, (d.A.Y + d.B.Y) / 2);
            var poly = plan.Local![hall].Poly;
            var (dx, dy) = d.AlongX ? (0.0, PlanOpenings.InPoly(poly, mx, my + 0.05) ? 1.0 : -1.0) : (PlanOpenings.InPoly(poly, mx + 0.05, my) ? 1.0 : -1.0, 0.0);
            double hallWidth = 0;
            while (hallWidth < 6 && PlanOpenings.InPoly(poly, mx + dx * (hallWidth + 0.05), my + dy * (hallWidth + 0.05))) hallWidth += 0.05;
            var clear = hallWidth - (PlanOpenings.Party + PlanOpenings.Inner) / 2;
            var best = double.MaxValue;
            for (var a = 5; a <= 85; a++)
            {
                var r = a * Math.PI / 180;
                best = Math.Min(best, clear / Math.Sin(r) + d.Width / Math.Cos(r) - 2 * thick / Math.Sin(2 * r));
            }
            width = Math.Min(width, best);
        }
        return width == double.MaxValue ? 9 : width;
    }

    // Место кондиционера: самый длинный прямой кусок балкона глубиной 0,5 м не перед балконной дверью.
    private static double AcPlace(PlanGenerator.Unit unit, PlanGenerator.Plan plan, IReadOnlyList<PlanOpenings.WindowAt> windows)
    {
        if (plan.Balcony is null || unit.Sec?.Reach is not { } reach) return 0;
        double best = 0, run = 0;
        for (var x = 0.0; x < plan.F; x += 0.1)
        {
            var free = reach(x) >= 0.5 && windows.Where(w => w.Door).All(w => x + 0.1 <= Math.Min(w.A.X, w.B.X) || x >= Math.Max(w.A.X, w.B.X));
            run = free ? run + 0.1 : 0;
            best = Math.Max(best, run);
        }
        return best;
    }

    private static Flat FlatOf(Building b, Built x, IReadOnlyList<SunMath.Block> blocks, double height)
    {
        var pent = x.Apt.Kind == ApartmentKind.Penthouse;
        var rows = PlanRows(x.Unit, x.Plan, x.Apt.Rooms, (double)x.Apt.Area, pent, x.Apt.TerraceArea is > 0).ToList();
        rows.Add(SunRow(b, x, blocks, height));
        return new Flat(x.Apt.Id, x.Apt.Number, x.Floor, x.Unit.Entrance, x.Apt.Rooms, (double)x.Apt.Area, x.Plan.Layout, pent, rows);
    }

    // У квартиры до трёх комнат солнце нужно в одной, у четырёхкомнатной — в двух.
    private static Row SunRow(Building b, Built x, IReadOnlyList<SunMath.Block> blocks, double height)
    {
        var (sec, plan) = (x.Unit.Sec!, x.Plan);
        // плита над окном — волна этажа выше; над последним типовым этажом — плита пентхаусов такой же формы
        var above = AboveReach(b, x);
        var rot = (b.SitePosition?.RotationDeg ?? 0) * Math.PI / 180;
        var best = new Dictionary<int, double>();
        foreach (var win in PlanOpenings.Windows(plan))
        {
            var key = plan.Local![win.Room].Key;
            if (key is "kitchen" or "dining") continue;
            var (mx, my) = ((win.A.X + win.B.X) / 2, (win.A.Y + win.B.Y) / 2);
            // наружу в осях квартиры
            var (lx, ly) = Math.Abs(win.A.Y - win.B.Y) < 1e-6 ? (0.0, my < plan.D / 2 ? -1.0 : 1.0) : (mx < plan.F / 2 ? -1.0 : 1.0, 0.0);
            var at = new PlanGeometry.P(sec.O.X + sec.U.X * mx + sec.N.X * my, sec.O.Y + sec.U.Y * mx + sec.N.Y * my);
            var (ox, oy) = (sec.U.X * lx + sec.N.X * ly, sec.U.Y * lx + sec.N.Y * ly);
            if (b.SitePosition is { } p) at = PlanGeometry.Place([at], p.X, p.Y, p.RotationDeg)[0];
            var (sx, sy) = (ox * Math.Cos(rot) - oy * Math.Sin(rot), ox * Math.Sin(rot) + oy * Math.Cos(rot));
            var reach = ly < 0 && above is not null ? above(mx) : 0;
            var hours = SunMath.Hours(new SunMath.Window(at, sx, sy, (x.Floor - 1) * height + 1.6, reach, height - 0.2 - 1.6), blocks, N.Sun);
            best[win.Room] = Math.Max(best.GetValueOrDefault(win.Room), hours);
        }
        var sorted = best.Values.OrderDescending().ToList();
        var nth = x.Apt.Rooms >= 4 ? 2 : 1;
        return Make("sun", sorted.Count >= nth ? sorted[nth - 1] : 0);
    }

    // Вылет плиты этажа выше перед той же квартирой (форма волны меняется от этажа к этажу).
    private static Func<double, double>? AboveReach(Building b, Built x)
    {
        if (x.Unit.Sec!.Reach is null || WingMath.Of(b, x.Floor) is not { } layout || b.Wings is not { } w || x.Floor >= b.FloorsCount) return x.Unit.Sec.Reach;
        var next = WingMath.Units(layout with { Mould = WingMath.Mould(w, x.Floor + 1) }, b.Floors.Single(f => f.Number == x.Floor).Apartments
            .Where(a => a.Kind is ApartmentKind.Residential or ApartmentKind.Penthouse).OrderBy(a => a.PlanSlot).Select(a => (double)a.Area).ToList());
        return next.FirstOrDefault(u => Math.Abs(u.Sec!.O.X - x.Unit.Sec.O.X) < 1e-6 && Math.Abs(u.Sec.O.Y - x.Unit.Sec.O.Y) < 1e-6)?.Sec?.Reach;
    }

    // ---------- подъезд ----------
    private static Entrance EntranceOf(Building b, int number, Dictionary<int, List<Built>> floors)
    {
        var w = b.Wings!;
        var mine = floors.ToDictionary(f => f.Key, f => f.Value.Where(x => x.Unit.Entrance == number).ToList());
        var rows = new List<Row>();
        // лифты считают по типовому этажу, одну лестницу — по самому большому (у пентхаусов в блоке C — 456 м² на две квартиры)
        double Largest(bool all) => mine.Values.Where(v => v.Count > 0 && (all || v.All(x => x.Apt.Kind != ApartmentKind.Penthouse))).Select(v => v.Sum(x => (double)x.Apt.Area)).DefaultIfEmpty(0).Max();
        var area = Largest(true);
        if (N.LiftsFor(b.FloorsCount, Largest(false)) is { } lifts)
            rows.Add(b.LiftsPerEntrance is { } have ? Make("lifts", have, null, lifts) : new Row("lifts", lifts, null, null));
        rows.Add(Make("sectionArea", area));
        double route = 0;
        int? far = null;
        foreach (var x in mine.Values.SelectMany(v => v))
        {
            var (s, e) = (x.Unit.Sec!, x.Plan.EntryX ?? 0);
            var way = WingMath.Route(w, number, new PlanGenerator.P(s.O.X + s.U.X * e + s.N.X * s.D, s.O.Y + s.U.Y * e + s.N.Y * s.D));
            if (way > route) (route, far) = (way, x.Apt.Number);
        }
        rows.Add(Make("route", route, far is { } n ? "№ " + n : null));
        rows.Add(Make("corridor", w.Corridor));
        rows.Add(Make("liftHall", WingMath.LiftHall));
        rows.Add(Make("stairFlight", WingMath.StairFlight));
        rows.Add(Make("gallery", WingMath.Gallery));

        // мокрые зоны по высоте: санузел этажа над комнатами этажа ниже; у пентхаусов — технический слой
        int over = 0, off = 0;
        var layer = false;
        foreach (var (floor, list) in mine)
        {
            if (!mine.TryGetValue(floor - 1, out var below) || below.Count == 0) continue;
            foreach (var x in list)
            {
                var pent = x.Apt.Kind == ApartmentKind.Penthouse;
                foreach (var box in Boxes(x, r => r is "bath" or "bath2" or "wc"))
                    if (below.SelectMany(y => Boxes(y, NeedsWindow)).Any(q => Shared(box, q) > 0.01))
                    {
                        if (pent) layer = true; else over++;
                    }
                if (pent || below.FirstOrDefault(y => y.Apt.PlanSlot == x.Apt.PlanSlot) is not { } same) continue;
                var ducts = PlanOpenings.Shafts(same.Plan).Select(s => World(same, s.Box)).ToList();
                off += PlanOpenings.Shafts(x.Plan).Count(s => !ducts.Any(q => Shared(World(x, s.Box), q) > 0.08));
            }
        }
        rows.Add(Make("wetOverLiving", over, layer ? "techLayer" : null));
        rows.Add(Make("risers", off, layer ? "techLayer" : null));
        return new Entrance(number, rows);
    }

    private static IEnumerable<PlanOpenings.Box> Boxes(Built x, Func<string, bool> which) => x.Plan.Local!.Where(r => which(r.Key)).Select(r => World(x, PlanOpenings.BoxOf(r)));

    private static PlanOpenings.Box World(Built x, PlanOpenings.Box b)
    {
        var s = x.Unit.Sec!;
        var (x0, x1) = (s.O.X + s.U.X * b.X0 + s.N.X * b.Y0, s.O.X + s.U.X * b.X1 + s.N.X * b.Y1);
        var (y0, y1) = (s.O.Y + s.U.Y * b.X0 + s.N.Y * b.Y0, s.O.Y + s.U.Y * b.X1 + s.N.Y * b.Y1);
        return new(Math.Min(x0, x1), Math.Min(y0, y1), Math.Max(x0, x1), Math.Max(y0, y1));
    }

    private static double Shared(PlanOpenings.Box a, PlanOpenings.Box b) => Math.Max(0, Math.Min(a.X1, b.X1) - Math.Max(a.X0, b.X0)) * Math.Max(0, Math.Min(a.Y1, b.Y1) - Math.Max(a.Y0, b.Y0));
}
