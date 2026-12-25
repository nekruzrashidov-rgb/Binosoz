using Sitora.Domain.Entities;

namespace Sitora.Domain.Common;

// Площади комнат для сметы ремонта (XONAI_MAN PR 4) — на сервере, из того же генератора планировок, что сайт и 3D:
// пол = площадь комнаты; потолок = пол; стены = периметр × высота − окна − двери. Высота потолка — из данных дома
// (CeilingHeightM); нет — 2,7 м с пометкой «оценка». Окно — 1,5 × 1,5 м, дверь — 0,9 × 2,1 м (оценка размеров проёмов):
// число окон — как BuildingTourMath (стена комнаты на фасаде ≥ 0,9 м — окно), двери — из плана.
public static class RenovationAreas
{
    public const double DefaultCeiling = 2.7;
    public const double WindowArea = 1.5 * 1.5;
    public const double DoorHeight = 2.1;
    private static readonly HashSet<string> NoWindow = ["hall", "bath", "wc", "dressing"];

    public sealed record RoomArea(string Key, double Floor, double Walls, double Ceiling, int Windows, int Doors);

    public sealed record Result(IReadOnlyList<RoomArea> Rooms, double CeilingHeight, bool HeightEstimated);

    // units — квартиры этажа (как BuildingTourMath.ForFloor), target — индекс нужной квартиры в этом списке.
    public static Result? ForApartment(Building b, int floor, IReadOnlyList<BuildingTourMath.UnitInput> units, int target)
    {
        var fp = BuildingTourMath.FootprintOf(b, floor);
        if (fp is null || target < 0 || target >= units.Count)
            return null;
        var height = b.CeilingHeightM is { } h and > 0 ? (double)h : DefaultCeiling;
        try
        {
            var ordered = units.Select((u, i) => (u, i)).OrderBy(x => x.u.PlanSlot).ThenBy(x => x.i).ToList();
            var slot = ordered.FindIndex(x => x.i == target);
            var bands = PlanGenerator.Band(fp, BuildingTourMath.DepthOf(b, floor), ordered.Select(x => (double)x.u.Area).ToArray());
            if (slot < 0 || slot >= bands.Count)
                return null;
            var unit = bands[slot];
            var plan = PlanGenerator.Generate(unit, ordered[slot].u.Rooms, slot);
            var rooms = new List<RoomArea>();
            for (var r = 0; r < plan.Rooms.Count; r++)
            {
                var room = plan.Rooms[r];
                var perimeter = room.Poly.Select((p, i) => Dist(p, room.Poly[(i + 1) % room.Poly.Count])).Sum();
                var windows = NoWindow.Contains(room.Key) ? 0 : unit.Facade.Count(f =>
                    room.Poly.Select((p, i) => BuildingTourMath.Overlap(f.A, f.B, p, room.Poly[(i + 1) % room.Poly.Count])).DefaultIfEmpty(0).Max() >= BuildingTourMath.MinWindowWall);
                var doors = plan.Doors.Where(d => d.A == r || d.B == r).ToList();
                var walls = perimeter * height - windows * WindowArea - doors.Sum(d => d.Width * DoorHeight);
                rooms.Add(new RoomArea(room.Key, Round(room.Area), Round(Math.Max(0, walls)), Round(room.Area), windows, doors.Count));
            }
            return new Result(rooms, height, b.CeilingHeightM is null);
        }
        catch (Exception e) when (e is ArgumentException or InvalidOperationException or IndexOutOfRangeException or DivideByZeroException)
        {
            return null;
        }
    }

    private static double Dist(PlanGenerator.P a, PlanGenerator.P b) => Math.Sqrt((a.X - b.X) * (a.X - b.X) + (a.Y - b.Y) * (a.Y - b.Y));
    private static double Round(double v) => Math.Round(v, 2, MidpointRounding.AwayFromZero);
}
