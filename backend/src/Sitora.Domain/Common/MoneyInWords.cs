using Sitora.Domain.Enums;

namespace Sitora.Domain.Common;

// Сумма прописью для договоров: целая часть — словами, копейки — цифрами, как принято в документах.
// ru: «сто двадцать тысяч пятьсот сомони 50 дирамов»; tg: «саду бист ҳазору панҷсад сомонӣ 50 дирам».
// USD: «… долларов США 05 центов» / «… доллари ИМА 05 сент».
// Таджикские формы перед запуском должен вычитать носитель языка (как и тексты ErrorCatalog).
public static class MoneyInWords
{
    public static string Format(decimal amount, Currency currency, string lang = "ru")
    {
        if (amount < 0)
            throw new ArgumentOutOfRangeException(nameof(amount), "Сумма прописью — только для неотрицательной суммы");
        var rounded = Math.Round(amount, 2, MidpointRounding.AwayFromZero);
        var whole = (long)Math.Truncate(rounded);
        var minor = (int)((rounded - whole) * 100);
        return lang == "tg" ? Tajik(whole, minor, currency) : Russian(whole, minor, currency);
    }

    // Только число словами (без валюты): для «{{deal.priceInWords}}» и тестов.
    public static string Number(long value, string lang = "ru") => lang == "tg" ? TajikNumber(value) : RussianNumber(value, feminine: false);

    // ---------- русский ----------

    private static readonly string[] RuUnitsM = ["", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"];
    private static readonly string[] RuUnitsF = ["", "одна", "две", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"];
    private static readonly string[] RuTeens =
        ["десять", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать", "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать"];
    private static readonly string[] RuTens = ["", "", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто"];
    private static readonly string[] RuHundreds = ["", "сто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот"];

    // Разряды: (форма для 1, 2–4, 5–20; женский род).
    private static readonly (string One, string Few, string Many, bool Feminine)[] RuScales =
    [
        ("", "", "", false),
        ("тысяча", "тысячи", "тысяч", true),
        ("миллион", "миллиона", "миллионов", false),
        ("миллиард", "миллиарда", "миллиардов", false),
        ("триллион", "триллиона", "триллионов", false),
    ];

    private static string Russian(long whole, int minor, Currency currency)
    {
        var (major, minorWord) = currency switch
        {
            // «Сомони» в русском не склоняется.
            Currency.TJS => ("сомони", Plural(minor, "дирам", "дирама", "дирамов")),
            _ => (Plural(whole, "доллар", "доллара", "долларов") + " США", Plural(minor, "цент", "цента", "центов")),
        };
        return $"{RussianNumber(whole, feminine: false)} {major} {minor:00} {minorWord}";
    }

    private static string RussianNumber(long value, bool feminine)
    {
        if (value == 0)
            return "ноль";
        var words = new List<string>();
        var groups = Groups(value);
        for (var i = groups.Count - 1; i >= 0; i--)
        {
            var g = groups[i];
            if (g == 0)
                continue;
            var scale = RuScales[i];
            words.AddRange(RussianTriple(g, i == 0 ? feminine : scale.Feminine));
            if (i > 0)
                words.Add(Plural(g, scale.One, scale.Few, scale.Many));
        }
        return string.Join(' ', words);
    }

    private static IEnumerable<string> RussianTriple(int n, bool feminine)
    {
        if (n / 100 > 0)
            yield return RuHundreds[n / 100];
        var rest = n % 100;
        if (rest is >= 10 and < 20)
        {
            yield return RuTeens[rest - 10];
            yield break;
        }
        if (rest / 10 > 0)
            yield return RuTens[rest / 10];
        if (rest % 10 > 0)
            yield return (feminine ? RuUnitsF : RuUnitsM)[rest % 10];
    }

    // 1 — one, 2–4 — few, остальное (и 11–14) — many.
    private static string Plural(long n, string one, string few, string many)
    {
        var last2 = n % 100;
        var last = n % 10;
        if (last2 is >= 11 and <= 14)
            return many;
        return last switch { 1 => one, >= 2 and <= 4 => few, _ => many };
    }

    // ---------- таджикский ----------
    // Части числа соединяются союзом «-у» (после гласной — «-ю»): 21 — «бисту як», 31 — «сию як», 1500 — «як ҳазору панҷсад».
    // Существительное после числа — в единственном числе: «панҷ сомонӣ», «50 дирам».

    private static readonly string[] TgUnits = ["", "як", "ду", "се", "чор", "панҷ", "шаш", "ҳафт", "ҳашт", "нӯҳ"];
    private static readonly string[] TgTeens =
        ["даҳ", "ёздаҳ", "дувоздаҳ", "сенздаҳ", "чордаҳ", "понздаҳ", "шонздаҳ", "ҳабдаҳ", "ҳаждаҳ", "нуздаҳ"];
    private static readonly string[] TgTens = ["", "", "бист", "сӣ", "чил", "панҷоҳ", "шаст", "ҳафтод", "ҳаштод", "навад"];
    private static readonly string[] TgHundreds = ["", "сад", "дусад", "сесад", "чорсад", "панҷсад", "шашсад", "ҳафтсад", "ҳаштсад", "нӯҳсад"];
    private static readonly string[] TgScales = ["", "ҳазор", "миллион", "миллиард", "триллион"];

    private static string Tajik(long whole, int minor, Currency currency)
    {
        var (major, minorWord) = currency == Currency.TJS ? ("сомонӣ", "дирам") : ("доллари ИМА", "сент");
        return $"{TajikNumber(whole)} {major} {minor:00} {minorWord}";
    }

    private static string TajikNumber(long value)
    {
        if (value == 0)
            return "сифр";
        // Сначала все слова числа, потом соединяем их «-у/-ю» по разрядам.
        var parts = new List<string>();
        var groups = Groups(value);
        for (var i = groups.Count - 1; i >= 0; i--)
        {
            var g = groups[i];
            if (g == 0)
                continue;
            var triple = TajikTriple(g);
            parts.Add(i > 0 ? triple + " " + TgScales[i] : triple);
        }
        return Join(parts);
    }

    private static string TajikTriple(int n)
    {
        var parts = new List<string>();
        if (n / 100 > 0)
            parts.Add(TgHundreds[n / 100]);
        var rest = n % 100;
        if (rest is >= 10 and < 20)
            parts.Add(TgTeens[rest - 10]);
        else
        {
            if (rest / 10 > 0)
                parts.Add(TgTens[rest / 10]);
            if (rest % 10 > 0)
                parts.Add(TgUnits[rest % 10]);
        }
        return Join(parts);
    }

    // «бист» + «як» → «бисту як»; «сӣ» + «як» → «сию як».
    private static string Join(List<string> parts)
    {
        for (var i = 0; i < parts.Count - 1; i++)
            parts[i] = parts[i].EndsWith('ӣ') ? parts[i][..^1] + "ию" : parts[i] + "у";
        return string.Join(' ', parts);
    }

    // Число по три разряда, младшие первыми: 1 234 567 → [567, 234, 1].
    private static List<int> Groups(long value)
    {
        if (value >= 1_000_000_000_000_000)
            throw new ArgumentOutOfRangeException(nameof(value), "Слишком большая сумма");
        var groups = new List<int>();
        while (value > 0)
        {
            groups.Add((int)(value % 1000));
            value /= 1000;
        }
        return groups;
    }
}
