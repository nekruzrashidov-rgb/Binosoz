using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Wallets;

// Кошелёк для покупателя без кода: только маска карты, срок и баланс. canPay — включён тестовый банк (оплата с кошелька доступна).
public record WalletResponse(
    string CardMask,
    int ExpiryMonth,
    int ExpiryYear,
    string HolderName,
    decimal Balance,
    Currency Currency,
    bool HasPin,
    DateTime? LockedUntil,
    DateTime? LastOperationAt,
    bool CanPay);

// Полные данные карты — только самому покупателю и только после верного кода кошелька.
// Операция кошелька для истории в кабинете (аудит 03.12, п. 24): списание (Amount < 0) или возврат (Amount > 0),
// баланс после неё. Источник — записи AuditLog «WalletDebited» и «WalletReturned» этого кошелька.
public record WalletOperation(DateTime At, string Kind, decimal Amount, decimal BalanceAfter, Currency Currency);

public record WalletCardResponse(string CardNumber, int ExpiryMonth, int ExpiryYear, string Cvv);

public record WalletPinRequest(string? Pin);

// amount — в валюте договора; без него — ближайший неоплаченный платёж графика.
public record WalletPayRequest(Guid DealId, string? Pin, decimal? Amount = null);

// Строка раздела «Кошельки» в CRM: ни полного номера, ни CVV, ни кода здесь нет.
public record WalletListItem(
    Guid Id,
    Guid CustomerId,
    string CustomerName,
    string CardMask,
    decimal Balance,
    Currency Currency,
    DateTime? LastOperationAt,
    DateTime CreatedAt,
    IReadOnlyList<WalletDealItem> Deals);

public record WalletDealItem(Guid DealId, string BuildingName, int ApartmentNumber, string? BlockCode, ApartmentKind Kind);
