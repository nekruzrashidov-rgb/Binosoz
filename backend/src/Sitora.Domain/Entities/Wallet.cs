using Sitora.Domain.Enums;

namespace Sitora.Domain.Entities;

// Демонстрационный электронный кошелёк покупателя: номер карты, срок и CVV сгенерированы сервером, настоящего банка за ними нет.
public class Wallet : BaseEntity
{
    public Guid CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    public Guid OrganizationId { get; set; }

    // 16 цифр с заведомо неверной контрольной цифрой (Луна): настоящей картой такой номер быть не может.
    public string CardNumberFull { get; set; } = string.Empty;
    public int ExpiryMonth { get; set; }
    public int ExpiryYear { get; set; }

    // Зашифрован (AES-256-GCM), а не хеширован: покупателю его нужно показать после кода кошелька.
    public string CvvEncrypted { get; set; } = string.Empty;

    // Хеш 4-значного кода кошелька (не код входа в кабинет); null — ещё не задан.
    public string? PinHash { get; set; }
    public int FailedPinAttempts { get; set; }
    public DateTime? LockedUntil { get; set; }

    public decimal Balance { get; set; }
    public Currency Currency { get; set; } = Currency.TJS;
    public DateTime? LastOperationAt { get; set; }
}
