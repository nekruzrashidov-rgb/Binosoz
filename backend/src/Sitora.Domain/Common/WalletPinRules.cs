namespace Sitora.Domain.Common;

// Код кошелька покупателя: ровно 4 цифры, не одинаковые и не подряд (1234, 4321). Отдельный от кода входа (PinRules).
public static class WalletPinRules
{
    public const int Length = 4;
    public const string FormatMessage = "Код кошелька — ровно 4 цифры";
    public const string SequenceMessage = "Код слишком простой: не используйте цифры подряд, как 1234 или 4321";

    // Текст ошибки или null, если код подходит.
    public static string? Check(string? pin)
    {
        if (pin is null || pin.Length != Length || !pin.All(char.IsAsciiDigit))
            return FormatMessage;
        if (pin.All(c => c == pin[0]))
            return PinRules.SameDigitsMessage;
        return PinRules.IsSequence(pin) ? SequenceMessage : null;
    }
}
