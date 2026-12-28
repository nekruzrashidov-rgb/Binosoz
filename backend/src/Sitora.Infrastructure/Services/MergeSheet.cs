using System.Globalization;
using System.Text;
using Sitora.Domain.Common;

namespace Sitora.Infrastructure.Services;

// Лист A3 объединения квартир (PROMPT_PLANHO_GUNOGUN, PR Б): план из геометрии генератора (комнаты, их названия и площади,
// проём в общей стене), у двухуровневой — два уровня и лестница; штамп с номерами квартир, площадью, датой и пометкой
// «концепт, требуется согласование проекта». Чертёж квартиры (Blender) так же A3 со штампом — лист выглядит в том же ряду.
public static class MergeSheet
{
    private const double W = 420, H = 297;
    private static readonly CultureInfo Ru = CultureInfo.GetCultureInfo("ru-RU");

    private static readonly Dictionary<string, (string Ru, string Tg, string En)> Names = new()
    {
        ["kitchen"] = ("Кухня", "Ошхона", "Kitchen"),
        ["living"] = ("Гостиная", "Меҳмонхона", "Living room"),
        ["living2"] = ("Вторая гостиная", "Меҳмонхонаи дуюм", "Second living room"),
        ["dining"] = ("Столовая", "Хӯрокхона", "Dining room"),
        ["study"] = ("Кабинет", "Утоқи корӣ", "Study"),
        ["bath"] = ("Санузел", "Ҳаммом", "Bathroom"),
        ["bath2"] = ("Второй санузел", "Ҳаммоми дуюм", "Second bathroom"),
        ["wc"] = ("Уборная", "Ҳоҷатхона", "WC"),
        ["hall"] = ("Прихожая", "Даҳлез", "Hall"),
        ["dressing"] = ("Гардеробная", "Либосхона", "Dressing room"),
        ["storage"] = ("Кладовая-постирочная", "Анбор ва ҷомашӯйхона", "Storage and laundry"),
        ["bedroom"] = ("Спальня", "Хобгоҳ", "Bedroom"),
        ["title"] = ("Объединение квартир", "Якҷоякунии хонаҳо", "Merged apartments"),
        ["note"] = ("Концепт, требуется согласование проекта", "Консепсия, мувофиқаи лоиҳа лозим аст", "Concept, the project needs approval"),
        ["level"] = ("Уровень", "Сатҳ", "Level"),
        ["stair"] = ("Лестница", "Зинапоя", "Stairs"),
        ["area"] = ("Общая площадь", "Масоҳати умумӣ", "Total area"),
        ["date"] = ("Дата", "Сана", "Date"),
        ["m2"] = ("м²", "м²", "m²"),
    };

    private static string T(string l, string key) =>
        Names.TryGetValue(key, out var t) ? l switch { "tg" => t.Tg, "en" => t.En, _ => t.Ru } : key;

    public static string Title(string l) => T(l, "title");

    // Название комнаты: спальни с номером («Спальня 2»).
    public static string RoomName(string l, string key)
    {
        if (key.StartsWith("bedroom", StringComparison.Ordinal) && key.Length > 7) return T(l, "bedroom") + (l == "tg" ? "и " : " ") + key[7..];
        return T(l, key);
    }

    public static string Svg(IReadOnlyList<PlanGenerator.Plan> levels, double[]? stair, string l, string numbers, double area, DateTime now)
    {
        var sb = new StringBuilder();
        sb.Append(CultureInfo.InvariantCulture, $"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"{W}mm\" height=\"{H}mm\" viewBox=\"0 0 {W} {H}\" font-family=\"Lato\">");
        sb.Append(CultureInfo.InvariantCulture, $"<rect x=\"0\" y=\"0\" width=\"{W}\" height=\"{H}\" fill=\"#ffffff\"/><rect x=\"20\" y=\"10\" width=\"{W - 30}\" height=\"{H - 20}\" fill=\"none\" stroke=\"#1e2a2b\" stroke-width=\"0.7\"/>");
        // место под планы: над штампом, поровну на каждый уровень
        double ax = 30, ay = 25, aw = W - 60, ah = H - 95;
        var cell = aw / levels.Count;
        for (var k = 0; k < levels.Count; k++)
        {
            var rooms = levels[k].Local ?? levels[k].Rooms;
            var (minX, minY) = (rooms.SelectMany(r => r.Poly).Min(p => p.X), rooms.SelectMany(r => r.Poly).Min(p => p.Y));
            var (maxX, maxY) = (rooms.SelectMany(r => r.Poly).Max(p => p.X), rooms.SelectMany(r => r.Poly).Max(p => p.Y));
            var scale = Math.Min((cell - 10) / Math.Max(1, maxX - minX), (ah - 12) / Math.Max(1, maxY - minY));
            var ox = ax + k * cell + (cell - (maxX - minX) * scale) / 2 - minX * scale;
            var oy = ay + 8 + (ah - 12 - (maxY - minY) * scale) / 2 - minY * scale;
            string X(double v) => (ox + v * scale).ToString("0.##", CultureInfo.InvariantCulture);
            string Y(double v) => (oy + v * scale).ToString("0.##", CultureInfo.InvariantCulture);
            if (levels.Count > 1)
                Text(sb, ax + k * cell + cell / 2, ay + 2, T(l, "level") + " " + (k + 1).ToString(CultureInfo.InvariantCulture), 4, true);
            foreach (var r in rooms)
            {
                var wet = r.Key is "bath" or "bath2" or "wc";
                sb.Append("<polygon points=\"").Append(string.Join(" ", r.Poly.Select(p => X(p.X) + "," + Y(p.Y))))
                  .Append(wet ? "\" fill=\"#eef3f4\"" : "\" fill=\"#ffffff\"").Append(" stroke=\"#1e2a2b\" stroke-width=\"0.9\"/>");
                var (cx, cy) = (r.Poly.Average(p => p.X), r.Poly.Average(p => p.Y));
                // the stair inside this room: its label goes to the free part of the room, beside the stair
                if (stair is { Length: 4 } && stair[0] >= r.Poly.Min(p => p.X) - 0.01 && stair[0] + stair[2] <= r.Poly.Max(p => p.X) + 0.01
                    && stair[1] >= r.Poly.Min(p => p.Y) - 0.01 && stair[1] + stair[3] <= r.Poly.Max(p => p.Y) + 0.01)
                {
                    var (left, right) = (stair[0] - r.Poly.Min(p => p.X), r.Poly.Max(p => p.X) - stair[0] - stair[2]);
                    cx = right >= left ? stair[0] + stair[2] + right / 2 : r.Poly.Min(p => p.X) + left / 2;
                }
                var small = Math.Min(r.Poly.Max(p => p.X) - r.Poly.Min(p => p.X), r.Poly.Max(p => p.Y) - r.Poly.Min(p => p.Y)) * scale < 16;
                Text(sb, ox + cx * scale, oy + cy * scale - 1.4, RoomName(l, r.Key), small ? 2.1 : 2.8, false);
                Text(sb, ox + cx * scale, oy + cy * scale + 2.6, r.Area.ToString("0.0", Ru) + " " + T(l, "m2"), small ? 2.1 : 2.6, true);
            }
            // проём в общей стене (последняя дверь плана объединения): белая полоса поверх стены
            if (levels.Count == 1 && levels[0].Doors.Count > 0)
            {
                var d = levels[0].Doors[^1];
                var (pa, pb) = (rooms[d.A].Poly, rooms[d.B].Poly);
                var wallX = pa.Max(p => p.X) <= pb.Min(p => p.X) + 0.05 ? pa.Max(p => p.X) : pb.Max(p => p.X);
                var y0 = Math.Max(pa.Min(p => p.Y), pb.Min(p => p.Y));
                var y1 = Math.Min(pa.Max(p => p.Y), pb.Max(p => p.Y));
                var mid = (y0 + y1) / 2;
                sb.Append(CultureInfo.InvariantCulture, $"<line x1=\"{X(wallX)}\" y1=\"{Y(mid - 0.45)}\" x2=\"{X(wallX)}\" y2=\"{Y(mid + 0.45)}\" stroke=\"#ffffff\" stroke-width=\"1.6\"/>");
            }
            if (stair is { Length: 4 })
            {
                sb.Append(CultureInfo.InvariantCulture, $"<rect x=\"{X(stair[0])}\" y=\"{Y(stair[1])}\" width=\"{(stair[2] * scale).ToString("0.##", CultureInfo.InvariantCulture)}\" height=\"{(stair[3] * scale).ToString("0.##", CultureInfo.InvariantCulture)}\" fill=\"#f1ece2\" stroke=\"#1e2a2b\" stroke-width=\"0.6\"/>");
                for (var s = 1; s < 10; s++)
                {
                    var yy = stair[1] + stair[3] * s / 10;
                    sb.Append(CultureInfo.InvariantCulture, $"<line x1=\"{X(stair[0])}\" y1=\"{Y(yy)}\" x2=\"{X(stair[0] + stair[2])}\" y2=\"{Y(yy)}\" stroke=\"#1e2a2b\" stroke-width=\"0.25\"/>");
                }
                Text(sb, ox + (stair[0] + stair[2] / 2) * scale, oy + (stair[1] - 0.4) * scale, T(l, "stair"), 2.2, false);
            }
        }
        // штамп
        double sx = W - 200, sy = H - 60;
        sb.Append(CultureInfo.InvariantCulture, $"<rect x=\"{sx}\" y=\"{sy}\" width=\"190\" height=\"50\" fill=\"#ffffff\" stroke=\"#1e2a2b\" stroke-width=\"0.7\"/>");
        Text(sb, sx + 6, sy + 10, T(l, "title") + " № " + numbers, 5, true, "start");
        Text(sb, sx + 6, sy + 21, T(l, "area") + ": " + area.ToString("0.0", Ru) + " " + T(l, "m2"), 3.6, false, "start");
        Text(sb, sx + 6, sy + 31, T(l, "date") + ": " + now.AddHours(5).ToString("dd.MM.yyyy", CultureInfo.InvariantCulture), 3.2, false, "start");
        Text(sb, sx + 6, sy + 43, T(l, "note"), 3.8, true, "start");
        sb.Append("</svg>");
        return sb.ToString();
    }

    private static void Text(StringBuilder sb, double x, double y, string s, double size, bool bold, string anchor = "middle") =>
        sb.Append(CultureInfo.InvariantCulture, $"<text x=\"{x:0.##}\" y=\"{y:0.##}\" font-size=\"{size:0.##}\" text-anchor=\"{anchor}\" font-weight=\"{(bold ? 700 : 400)}\" fill=\"#1e2a2b\">")
          .Append(System.Security.SecurityElement.Escape(s)).Append("</text>");
}
