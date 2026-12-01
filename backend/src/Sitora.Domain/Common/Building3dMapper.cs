using System.Globalization;
using System.Text.Json;
using Sitora.Domain.DTOs.Ai;

namespace Sitora.Domain.Common;

// Разбор ответа модели 3D-помощника и перевод проверенных данных во вход генератора планировок (PlanGenerator, на сайте —
// S.plans). Здесь же — «честные данные»: всё, в чём модель не уверена, чего нет на материалах, что вне разумных границ
// или противоречит другим цифрам, помечается «проверьте вручную»; вне границ — без значения, а не с приблизительным числом.
public static class Building3dMapper
{
    public const int MaxFloors = 60, MaxApartmentsPerFloor = 20, MaxRooms = 6, MinFirstFloor = 1, MaxFirstFloor = 5;
    public const decimal MinArea = 15m, MaxArea = 400m, MinFloorHeight = 2.5m, MaxFloorHeight = 4.5m;

    // Минимальная правдоподобная площадь по числу комнат (студия, 1, 2, … 6): меньше — цифры противоречат друг другу.
    private static readonly decimal[] MinAreaByRooms = [15m, 25m, 38m, 52m, 68m, 85m, 100m];

    public const string Unreadable = "Не удалось прочитать материалы: заполните данные вручную";

    public sealed record Parsed(
        ProposedInt FloorsCount,
        ProposedInt FirstResidentialFloor,
        ProposedInt ApartmentsPerFloor,
        ProposedDecimal FloorHeight,
        IReadOnlyList<ProposedApartment> Apartments,
        IReadOnlyList<string> Warnings);

    public static Parsed Parse(string? raw)
    {
        if (!TryParseObject(raw, out var json))
        {
            var none = new ProposedInt(null, true, Unreadable);
            return new Parsed(none, new ProposedInt(null, true, Unreadable), none, new ProposedDecimal(null, true, Unreadable), [], [Unreadable]);
        }

        var warnings = new List<string>();
        if (Get(json, "warnings") is { ValueKind: JsonValueKind.Array } w)
            warnings.AddRange(w.EnumerateArray().Where(x => x.ValueKind == JsonValueKind.String)
                .Select(x => x.GetString()!.Trim()).Where(s => s.Length > 0).Take(10).Select(s => s.Length > 300 ? s[..300] : s));

        var floors = Int(json, "floorsCount", 1, MaxFloors, "этажей");
        var first = Int(json, "firstResidentialFloor", MinFirstFloor, MaxFirstFloor, "первый жилой этаж");
        var perFloor = Int(json, "apartmentsPerFloor", 1, MaxApartmentsPerFloor, "квартир на этаже");
        var height = Dec(json, "floorHeight", MinFloorHeight, MaxFloorHeight, "высота этажа, м");

        var apartments = new List<ProposedApartment>();
        if (Get(json, "apartments") is { ValueKind: JsonValueKind.Array } list)
        {
            var items = list.EnumerateArray().Where(a => a.ValueKind == JsonValueKind.Object).ToList();
            if (items.Count > MaxApartmentsPerFloor)
                warnings.Add($"На плане больше {MaxApartmentsPerFloor} квартир — взяты первые {MaxApartmentsPerFloor}");
            // Позиции — по порядку обхода, без пропусков и повторов (PlanSlot 0..n−1).
            var ordered = items.Take(MaxApartmentsPerFloor)
                .Select((a, i) => (Slot: Get(a, "slot") is { ValueKind: JsonValueKind.Number } s && s.TryGetInt32(out var n) ? n : i, Item: a, Index: i))
                .OrderBy(x => x.Slot).ThenBy(x => x.Index).ToList();
            for (var slot = 0; slot < ordered.Count; slot++)
            {
                var a = ordered[slot].Item;
                var rooms = Int(a, "rooms", 0, MaxRooms, "комнат");
                var area = Dec(a, "area", MinArea, MaxArea, "площадь, м²");
                // Комнаты и площадь противоречат друг другу (3 комнаты на 30 м²): оба поля — на проверку, значения видны.
                if (rooms.Value is { } r && area.Value is { } s && s < MinAreaByRooms[r])
                {
                    const string note = "Комнаты и площадь противоречат друг другу";
                    rooms = rooms with { NeedsReview = true, Note = note };
                    area = area with { NeedsReview = true, Note = note };
                }
                apartments.Add(new ProposedApartment(slot, rooms, area));
            }
        }

        // Число квартир на этаже должно совпасть с квартирами плана; нет числа — считаем по плану, но на проверку.
        if (apartments.Count > 0)
        {
            if (perFloor.Value is null)
                perFloor = new ProposedInt(apartments.Count, true, "Посчитано по квартирам на плане — проверьте");
            else if (perFloor.Value != apartments.Count)
                perFloor = new ProposedInt(perFloor.Value, true, $"На плане {apartments.Count} кв., в описании {perFloor.Value}");
        }
        if (first.Value is { } f && floors.Value is { } total && f > total)
            first = new ProposedInt(null, true, "Первый жилой этаж выше последнего");

        return new Parsed(floors, first, perFloor, height, apartments, warnings);
    }

    // Квартиры этажа → вход генератора. null — пока у какой-нибудь квартиры нет площади или комнат.
    public static PlanInput? ToPlanInput(IReadOnlyList<ProposedApartment> apartments, IReadOnlyList<double[]>? footprint, double depth = FloorPlanMath.Depth)
    {
        if (apartments.Count == 0 || apartments.Any(a => a.Rooms.Value is null || a.Area.Value is null))
            return null;
        return ToPlanInput(apartments.OrderBy(a => a.Slot).Select(a => (a.Rooms.Value!.Value, a.Area.Value!.Value)).ToList(), footprint, depth);
    }

    public static PlanInput ToPlanInput(IReadOnlyList<(int Rooms, decimal Area)> apartments, IReadOnlyList<double[]>? footprint, double depth = FloorPlanMath.Depth)
    {
        var areas = apartments.Select(a => (double)a.Area).ToArray();
        var rooms = apartments.Select(a => a.Rooms).ToArray();
        if (footprint is { Count: >= 3 })
            return new PlanInput(depth, footprint.Select(p => p.ToArray()).ToArray(), areas, rooms, false);
        var (ring, d) = RectFootprint(areas.Sum(), depth);
        return new PlanInput(d, ring, areas, rooms, true);
    }

    // Прямоугольный этаж, полоса квартир глубиной depth вдоль всего периметра (коридор внутри) с площадью total:
    // 2·D·(L + W) − 4·D² = total, ширина W = 2·D + 2 (коридор 2 м). Маленький этаж — квадрат; совсем маленький — полоса мельче.
    public static (double[][] Ring, double Depth) RectFootprint(double total, double depth)
    {
        var d = depth;
        var w = 2 * d + 2;
        var l = (total + 4 * d * d) / (2 * d) - w;
        if (l < w)
        {
            if (total <= 4 * d * d * 1.05)
                d = Math.Round(0.45 * Math.Sqrt(total), 2);
            w = l = (total + 4 * d * d) / (4 * d);
        }
        l = Math.Round(l, 2);
        w = Math.Round(w, 2);
        return ([[0, 0], [l, 0], [l, w], [0, w]], d);
    }

    // ---------- чтение полей ----------

    // Поле — { value, sure, note } или просто число. sure != true, нет значения или вне границ — на проверку.
    private static ProposedInt Int(JsonElement json, string name, int min, int max, string label)
    {
        var (value, sure, note) = Field(json, name);
        int? v = value switch
        {
            { ValueKind: JsonValueKind.Number } n when n.TryGetDecimal(out var d) && d == Math.Floor(d) && Math.Abs(d) <= 100_000 => (int)d,
            { ValueKind: JsonValueKind.String } s when int.TryParse(s.GetString(), NumberStyles.Integer, CultureInfo.InvariantCulture, out var i) => i,
            _ => null
        };
        if (v is null)
            return new ProposedInt(null, true, note ?? "Нет на материалах — заполните вручную");
        if (v < min || v > max)
            return new ProposedInt(null, true, $"Прочитано {v} ({label}) — вне границ {min}–{max}, заполните вручную");
        return new ProposedInt(v, !sure, sure ? null : note ?? "Модель не уверена — проверьте");
    }

    private static ProposedDecimal Dec(JsonElement json, string name, decimal min, decimal max, string label)
    {
        var (value, sure, note) = Field(json, name);
        decimal? v = value switch
        {
            { ValueKind: JsonValueKind.Number } n when n.TryGetDecimal(out var d) => d,
            { ValueKind: JsonValueKind.String } s when decimal.TryParse(s.GetString()?.Replace(" ", "").Replace(',', '.'), NumberStyles.Number, CultureInfo.InvariantCulture, out var d) => d,
            _ => null
        };
        if (v is null)
            return new ProposedDecimal(null, true, note ?? "Нет на материалах — заполните вручную");
        if (v < min || v > max)
            return new ProposedDecimal(null, true, $"Прочитано {v.Value.ToString(CultureInfo.InvariantCulture)} ({label}) — вне границ {min.ToString(CultureInfo.InvariantCulture)}–{max.ToString(CultureInfo.InvariantCulture)}, заполните вручную");
        return new ProposedDecimal(Math.Round(v.Value, 2), !sure, sure ? null : note ?? "Модель не уверена — проверьте");
    }

    private static (JsonElement? Value, bool Sure, string? Note) Field(JsonElement json, string name)
    {
        var field = Get(json, name);
        if (field is not { ValueKind: JsonValueKind.Object } obj)
            return (field, false, null); // голое число без «sure» — на проверку
        var sure = Get(obj, "sure") is { ValueKind: JsonValueKind.True };
        var note = Get(obj, "note") is { ValueKind: JsonValueKind.String } n && !string.IsNullOrWhiteSpace(n.GetString()) ? Trim(n.GetString()!) : null;
        return (Get(obj, "value"), sure, note);
    }

    private static string Trim(string s) => (s = s.Trim()).Length > 200 ? s[..200] : s;

    private static JsonElement? Get(JsonElement json, string name) =>
        json.ValueKind == JsonValueKind.Object
        && json.EnumerateObject().FirstOrDefault(p => string.Equals(p.Name, name, StringComparison.OrdinalIgnoreCase)) is { Value.ValueKind: not JsonValueKind.Null and not JsonValueKind.Undefined } p
            ? p.Value
            : null;

    // Модель может обернуть JSON в ```json … ``` или добавить слова: берём первый объект целиком.
    private static bool TryParseObject(string? raw, out JsonElement json)
    {
        json = default;
        if (string.IsNullOrWhiteSpace(raw))
            return false;
        var start = raw.IndexOf('{');
        var end = raw.LastIndexOf('}');
        if (start < 0 || end <= start)
            return false;
        try
        {
            using var doc = JsonDocument.Parse(raw[start..(end + 1)]);
            json = doc.RootElement.Clone();
            return json.ValueKind == JsonValueKind.Object;
        }
        catch (JsonException)
        {
            return false;
        }
    }
}
