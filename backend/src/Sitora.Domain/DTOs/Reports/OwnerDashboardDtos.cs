using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Reports;

// Кабинет владельца (Обзор / Деньги / Продажи / Объекты): один запрос на экран — GET /dashboard/owner.
// Все суммы — в выбранной валюте (Currency): TJS как есть, USD — по курсу НБТ на сегодня (UsdRate, оценочно).
// Дома — только опубликованные и видимые сотруднику; фильтры: период, дом, менеджер, вид помещения.
public record OwnerDashboardQuery(DateOnly? From, DateOnly? To, Guid? BuildingId, Guid? ManagerId, ApartmentKind? Kind, Currency? Currency);

public record OwnerDashboardResponse(
    DateTime AsOf,
    DateOnly From,
    DateOnly To,
    Currency Currency,
    decimal? UsdRate,
    DateOnly? UsdRateDate,
    IReadOnlyList<OwnerFilterOption> Buildings,
    IReadOnlyList<OwnerFilterOption> Managers,
    OwnerMoney Money,
    OwnerSales Sales,
    OwnerObjects Objects,
    OwnerAttention Attention,
    // Тот же период, сдвинутый назад на свою длину в месяцах (1–8 дек → 1–8 ноя; квартал — на 3, год — на 12): сравнение
    // честное, с тем же числом дней, а не «8 дней декабря против целого ноября».
    OwnerPrevious? Previous = null,
    // Руководителю дома: рабочие и явка сегодня, брони на исходе.
    OwnerWorkforce? Workforce = null,
    IReadOnlyList<OwnerBookingItem>? ExpiringBookings = null);

public record OwnerPrevious(DateOnly From, DateOnly To, decimal Income, int Deals, int Leads);

public record OwnerWorkforce(int Workers, int PresentToday);

public record OwnerBookingItem(Guid BookingId, string Unit, string? Client, DateTime ExpiresAt);

public record OwnerFilterOption(Guid Id, string Name, string? BlockCode = null);

// Пришло — платежи покупателей за период плюс прочий приход кассы (аренда и т.п.; «Оплата покупателя» в кассе не
// считается второй раз). Потрачено — расходы кассы. Сальдо = пришло − потрачено.
public record OwnerMoney(
    decimal Income,
    decimal IncomePayments,
    decimal IncomeOther,
    decimal Expense,
    decimal Balance,
    // Собираемость: оплачено из того, что по графикам должно быть оплачено к сегодняшнему дню; null — сроков ещё не было.
    decimal? CollectionPercent,
    decimal DueToDate,
    decimal PaidToDate,
    // Структура суммы договоров (договор / оплата / завершена) на сегодня: получено, ждём, просрочено.
    decimal ContractsTotal,
    decimal Received,
    decimal Expected,
    decimal Overdue,
    int OverdueDeals,
    IReadOnlyList<OwnerMonth> ByMonth,
    IReadOnlyList<OwnerCategory> IncomeByCategory,
    IReadOnlyList<OwnerCategory> ExpenseByCategory,
    IReadOnlyList<OwnerFeedItem> Recent,
    IReadOnlyList<OwnerFeedItem> Upcoming,
    // Касса за период (все статьи, в том числе «Оплата покупателя»): приход, расход, остаток — для бухгалтера.
    decimal CashIncome = 0,
    decimal CashExpense = 0,
    // Просроченные платежи по сделкам: сумма, самая ранняя дата — для «Напомнить».
    IReadOnlyList<OwnerDebt>? Debts = null);

public record OwnerDebt(Guid DealId, string Customer, string Unit, decimal Amount, DateOnly OldestDue, int Items);

public record OwnerMonth(string Month, decimal Income, decimal Expense, int Deals, decimal DealsSum);

public record OwnerCategory(string Category, decimal Amount);

// Лента: дата, что произошло, сумма со знаком (приход +, расход −, ожидаемый платёж +), сделка — если есть.
public record OwnerFeedItem(DateOnly Date, string Kind, string Title, decimal Amount, Guid? DealId, bool Overdue = false);

public record OwnerSales(
    // «Путь клиента»: заявки → показ → бронь → договор → оплата → завершена; каждый шаг не больше предыдущего.
    IReadOnlyList<OwnerStep> Funnel,
    IReadOnlyList<OwnerCategory> Sources,
    int Leads,
    int Leads7Days,
    int OpenDeals,
    int UnassignedLeads,
    int DealsInPeriod,
    decimal DealsSumInPeriod,
    // Конверсия = новые сделки периода / заявки периода × 100; null — заявок не было.
    decimal? ConversionPercent = null);

public record OwnerStep(string Step, int Count);

public record OwnerObjects(IReadOnlyList<OwnerBuilding> Buildings, OwnerBuilding Total);

public record OwnerBuilding(
    Guid? Id,
    string Name,
    string? BlockCode,
    int Total,
    int Free,
    int Booked,
    int Sold,
    int OnRequest,
    decimal SoldPercent,
    // Средний процент этапов стройки; null — этапов нет.
    int? ConstructionPercent,
    int Stages,
    decimal Materials,
    decimal ContractsSum,
    // Текущий этап — первый незавершённый по порядку; фото стройки — сколько всего.
    string? CurrentStage = null,
    int Photos = 0);

public record OwnerAttention(int OverdueDeals, decimal OverdueAmount, int ExpiringBookings, int UnassignedLeads);
