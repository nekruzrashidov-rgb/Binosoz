using System.Globalization;
using System.Text.RegularExpressions;

namespace Sitora.Domain.Common;

// Постоянный код квартиры: ПРЕФИКС-БЛОК-ЭТАЖ-МЕСТО, например RT-A-12-05 (Rich Tower, блок A, 12-й этаж, 5-я на этаже).
// Этаж — две цифры, подземный — P1, P2; место — позиция на плане этажа (PlanSlot + 1), две цифры; дом без блока — без
// части блока (RT-12-05). Совпадение с уже выданным (два дома без блока) — суффикс -2, -3… Формат — docs/DECISIONS.md.
public static partial class UnitCodes
{
    public const int PrefixMinLength = 2;
    public const int PrefixMaxLength = 4;

    [GeneratedRegex("^[A-Z]{2,4}$")]
    private static partial Regex PrefixPattern();

    [GeneratedRegex("^[A-Z]{2,4}(-[A-Z0-9]{1,3})?-(P?\\d{1,2})-\\d{2,3}(-\\d{1,3})?$")]
    private static partial Regex CodePattern();

    public static bool IsPrefix(string? prefix) => prefix is not null && PrefixPattern().IsMatch(prefix);

    public static bool LooksLikeCode(string? text) => text is not null && CodePattern().IsMatch(text.Trim().ToUpperInvariant());

    public static string Make(string prefix, string? block, int floor, int planSlot)
    {
        var f = floor < 0 ? "P" + (-floor).ToString(CultureInfo.InvariantCulture) : floor.ToString("00", CultureInfo.InvariantCulture);
        var place = (planSlot + 1).ToString("00", CultureInfo.InvariantCulture);
        return string.IsNullOrWhiteSpace(block) ? $"{prefix}-{f}-{place}" : $"{prefix}-{block.Trim().ToUpperInvariant()}-{f}-{place}";
    }

    // Префикс по умолчанию: заглавные буквы двух первых латинских слов названия («Rich Tower» → RT), иначе две первые
    // латинские буквы короткого имени, иначе AP. Владелец может задать свой (2–4 латинские буквы).
    public static string DefaultPrefix(string? name, string? slug)
    {
        var words = (name ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries)
            .Where(w => w.Length > 0 && char.IsAsciiLetter(w[0])).Take(PrefixMaxLength).ToList();
        if (words.Count >= 2)
            return string.Concat(words.Select(w => char.ToUpperInvariant(w[0])));
        var letters = new string((slug ?? "").Where(char.IsAsciiLetter).Take(2).ToArray()).ToUpperInvariant();
        return letters.Length == 2 ? letters : "AP";
    }
}
