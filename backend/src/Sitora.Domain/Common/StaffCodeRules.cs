namespace Sitora.Domain.Common;

// Код входа сотрудника, который руководитель задаёт сам в форме приглашения и сообщает сотруднику лично
// (почта для этого не нужна). Ровно 8 цифр или латинских букв — можно и только цифры; не одинаковые символы
// и не цифры подряд. Только для этого экрана: смена пароля и «Забыли пароль?» — по обычным правилам Identity.
public static class StaffCodeRules
{
    public const int Length = 8;
    public const string RequiredMessage = "Укажите код входа сотрудника";
    public const string FormatMessage = "Код входа сотрудника — ровно 8 цифр или латинских букв";
    public const string SameMessage = "Код слишком простой: не используйте одинаковые символы";
    public const string SequenceMessage = "Код слишком простой: не используйте цифры подряд, как 12345678 или 87654321";

    // Текст ошибки или null, если код подходит.
    public static string? Check(string? code)
    {
        if (string.IsNullOrEmpty(code))
            return RequiredMessage;
        if (code.Length != Length || !code.All(char.IsAsciiLetterOrDigit))
            return FormatMessage;
        if (code.All(c => char.ToLowerInvariant(c) == char.ToLowerInvariant(code[0])))
            return SameMessage;
        if (code.All(char.IsAsciiDigit) && (IsStep(code, 1) || IsStep(code, -1)))
            return SequenceMessage;
        return null;
    }

    private static bool IsStep(string code, int step)
    {
        for (var i = 1; i < code.Length; i++)
            if (code[i] - code[i - 1] != step)
                return false;
        return true;
    }
}
