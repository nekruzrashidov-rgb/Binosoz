using System.Text.Json;

namespace Sitora.Domain.Common;

// Пороги «Проверки норм» (PROMPT_RICH_TOWER_MAKSIMUM, этап 2) — один файл настроек norms.json с источником у каждого числа;
// в коде чисел нет. Действующие нормы Таджикистана в открытом доступе не найдены — нигде не писать «соответствует нормам РТ».
public sealed class Norms
{
    public sealed record Rule(string Key, string Scope, double Value, string Op, string Unit, string Source, string Ru, string Tg, string En, bool Soft = false)
    {
        public string Name(string lang) => lang switch { "tg" => Tg, "en" => En, _ => Ru };
        public bool Holds(double have, double need) => Op == "max" ? have <= need + 1e-6 : have >= need - 1e-6;
    }

    public sealed record SourceName(string Ru, string Tg, string En)
    {
        public string Name(string lang) => lang switch { "tg" => Tg, "en" => En, _ => Ru };
    }

    public sealed record LiftRow(int FromFloors, double MaxArea, int Count);

    // Квартира по таблице владельца: наименьшие площади и обязательные помещения; берётся последняя подходящая строка.
    public sealed record FlatRow(int Rooms, double Living, string[] Need, double? FromArea = null, bool Penthouse = false, double? LivingMax = null, double? Bedroom = null, double? Kitchen = null);

    public sealed record ClearSizes(double Kitchen, double Hall, double Corridor, double[] Wc, double[] Tub, double[] Shower, double Bedroom, double Living, double Single);

    // Инсоляция: день расчёта, первый и последний час дня не считаются; прерывистая — одна часть не короче MinPart и на PartsExtra больше.
    public sealed record SunRule(double Latitude, int Month, int Day, double SkipHours, double MinPart, double PartsExtra);

    public string Note { get; init; } = "";
    public Dictionary<string, SourceName> Sources { get; init; } = [];
    public List<Rule> Rules { get; init; } = [];
    public List<LiftRow> Lifts { get; init; } = [];
    public List<FlatRow> Flats { get; init; } = [];
    public ClearSizes Clear { get; init; } = null!;
    public double WindowHeight { get; init; }
    public SunRule Sun { get; init; } = null!;

    public static Norms Current { get; } = Load();

    public Rule this[string key] => Rules.Single(r => r.Key == key);

    public FlatRow? Flat(int rooms, double area, bool penthouse) =>
        Flats.LastOrDefault(f => f.Rooms == Math.Min(4, rooms) && f.Penthouse == penthouse && area >= (f.FromArea ?? 0)) ?? Flats.LastOrDefault(f => f.Rooms == Math.Min(4, rooms) && !f.Penthouse && area >= (f.FromArea ?? 0));

    public int? LiftsFor(int floors, double area) => Lifts.Where(l => floors >= l.FromFloors && area <= l.MaxArea).OrderBy(l => l.MaxArea).FirstOrDefault()?.Count;

    private static Norms Load()
    {
        using var stream = typeof(Norms).Assembly.GetManifestResourceStream("norms.json") ?? throw new InvalidOperationException("Нет файла norms.json");
        return JsonSerializer.Deserialize<Norms>(stream, new JsonSerializerOptions(JsonSerializerDefaults.Web))!;
    }
}
