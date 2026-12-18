using Sitora.Domain.Enums;

namespace Sitora.Domain.Entities;

// Настройки контроля владельца (одна строка на организацию): пороги «критичности», какие действия ждут одобрения,
// ежедневная сводка в Telegram. Нет строки — значения по умолчанию (уведомления обо всём, одобрение не требуется).
public class ControlSettings
{
    public const decimal DefaultDiscountPercent = 5m;
    public const decimal DefaultCashAmountTjs = 50_000m;
    public const int DefaultSummaryHour = 20;

    public Guid OrganizationId { get; set; }

    // Скидка больше X % от цены — критична.
    public decimal DiscountPercent { get; set; } = DefaultDiscountPercent;

    // Кассовая операция больше Y сомони — критична (задним числом — всегда).
    public decimal CashAmountTjs { get; set; } = DefaultCashAmountTjs;

    // Какие действия применяются только после одобрения владельца.
    public List<ControlKind> RequireApproval { get; set; } = [];

    // Сводка дня владельцу в Telegram: включена и час по Душанбе (0–23).
    public bool DailySummary { get; set; } = true;
    public int DailySummaryHour { get; set; } = DefaultSummaryHour;

    public DateTime UpdatedAt { get; set; }
}
