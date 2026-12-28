namespace Sitora.Domain.Common;

// Солнце в окне квартиры (этап 2): высота и азимут по широте и дню, тень соседних блоков, своего блока (уступ крыльев) и плиты
// балкона над окном. Время — солнечное (полдень = 12). Участок: x — восток, y — юг (как у SitePosition).
public static class SunMath
{
    // Блок-преграда: контур на участке и высота крыши, м.
    public sealed record Block(IReadOnlyList<PlanGeometry.P> Ring, double Height);

    // Окно: точка у стекла, направление наружу (единичное), высота центра над землёй; Slab — вылет плиты над окном и сколько до неё вверх.
    public sealed record Window(PlanGeometry.P At, double OutX, double OutY, double Z, double SlabReach = 0, double SlabUp = 0);

    // Высота и азимут (по часовой от севера), градусы.
    public static (double Altitude, double Azimuth) Position(double latitude, int month, int day, double hour)
    {
        var n = new DateOnly(2027, month, day).DayOfYear;
        var decl = 23.45 * Math.PI / 180 * Math.Sin(2 * Math.PI * (284 + n) / 365);
        var (lat, h) = (latitude * Math.PI / 180, (hour - 12) * 15 * Math.PI / 180);
        var alt = Math.Asin(Math.Sin(lat) * Math.Sin(decl) + Math.Cos(lat) * Math.Cos(decl) * Math.Cos(h));
        var az = Math.Atan2(-Math.Cos(decl) * Math.Sin(h), Math.Cos(lat) * Math.Sin(decl) - Math.Sin(lat) * Math.Cos(decl) * Math.Cos(h));
        return (alt * 180 / Math.PI, (az * 180 / Math.PI + 360) % 360);
    }

    public static (double Rise, double Set) DayOf(double latitude, int month, int day)
    {
        double rise = 12, set = 12;
        while (rise > 0 && Position(latitude, month, day, rise).Altitude > 0) rise -= 1 / 60.0;
        while (set < 24 && Position(latitude, month, day, set).Altitude > 0) set += 1 / 60.0;
        return (rise, set);
    }

    // Засчитанные часы солнца: самый длинный непрерывный отрезок; если отрезков несколько — их сумма за вычетом надбавки
    // PartsExtra, когда хотя бы один не короче MinPart.
    public static double Hours(Window w, IReadOnlyList<Block> blocks, Norms.SunRule rule)
    {
        const double step = 5 / 60.0;
        var (rise, set) = DayOf(rule.Latitude, rule.Month, rule.Day);
        var parts = new List<double>();
        double run = 0;
        for (var t = rise + rule.SkipHours + step / 2; t < set - rule.SkipHours; t += step)
        {
            var (alt, az) = Position(rule.Latitude, rule.Month, rule.Day, t);
            if (Lit(w, alt, az, blocks)) run += step;
            else if (run > 0) { parts.Add(run); run = 0; }
        }
        if (run > 0) parts.Add(run);
        if (parts.Count == 0) return 0;
        var longest = parts.Max();
        return Math.Round(longest >= rule.MinPart ? Math.Max(longest, parts.Sum() - rule.PartsExtra) : longest, 2);
    }

    public static bool Lit(Window w, double altitude, double azimuth, IReadOnlyList<Block> blocks)
    {
        var (dx, dy) = (Math.Sin(azimuth * Math.PI / 180), -Math.Cos(azimuth * Math.PI / 180));
        var cos = dx * w.OutX + dy * w.OutY;
        if (cos < 0.17) return false; // скользящий луч (меньше 10° к стене) в комнату не входит
        var tan = Math.Tan(altitude * Math.PI / 180);
        if (w.SlabReach > 0 && tan * w.SlabReach / cos > w.SlabUp) return false;
        foreach (var b in blocks)
            if (Entry(b.Ring, w.At.X + w.OutX * 0.3, w.At.Y + w.OutY * 0.3, dx, dy) is { } dist && w.Z + tan * dist < b.Height) return false;
        return true;
    }

    // Расстояние по лучу до первой стены контура.
    private static double? Entry(IReadOnlyList<PlanGeometry.P> ring, double x, double y, double dx, double dy)
    {
        double? best = null;
        for (var i = 0; i < ring.Count; i++)
        {
            var (a, b) = (ring[i], ring[(i + 1) % ring.Count]);
            var (ex, ey) = (b.X - a.X, b.Y - a.Y);
            var den = dx * ey - dy * ex;
            if (Math.Abs(den) < 1e-12) continue;
            var t = ((a.X - x) * ey - (a.Y - y) * ex) / den;
            var s = ((a.X - x) * dy - (a.Y - y) * dx) / den;
            if (t > 0 && s is >= 0 and <= 1 && (best is null || t < best)) best = t;
        }
        return best;
    }
}
