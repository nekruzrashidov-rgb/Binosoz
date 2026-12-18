using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Reports;

// Шахматка владельца (GET /dashboard/chessboard): блоки → этажи (сверху вниз) → квартиры по порядку на этаже.
// Money = false — у роли нет доступа к деньгам покупателей (контент-менеджер): покупатель, оплата и долг не приходят.
// Суммы итогов — в сомони (USD-сделки — по курсу НБТ на сегодня, как в «Деньгах»).
public record ChessboardResponse(DateTime AsOf, bool Money, Currency Currency, List<ChessBlock> Blocks, ChessTotals Total);

public record ChessBlock(Guid Id, string Name, string? BlockCode, int FloorsCount, ChessTotals Totals, List<ChessFloor> Floors);

// Итоги этажа: «продано X из Y».
public record ChessFloor(int Number, int Total, int Sold, List<ChessUnit> Units);

public record ChessUnit(
    Guid Id,
    int Number,
    int PlanSlot,
    int Rooms,
    ApartmentKind Kind,
    decimal Area,
    decimal Price,
    decimal PricePerM2,
    Currency Currency,
    ApartmentStatus Status,
    ApartmentSide? Side,
    ApartmentOutlook? Outlook,
    // Есть просроченный платёж по графику (красная рамка).
    bool Overdue,
    ChessDeal? Deal,
    ChessBooking? Booking);

// Сделка квартиры (не отменённая): покупатель, менеджер, сумма договора, оплачено, долг, просрочка — в валюте сделки.
public record ChessDeal(
    Guid Id,
    DealStage Stage,
    string? Customer,
    string? Manager,
    decimal Total,
    decimal Paid,
    decimal Debt,
    decimal Overdue,
    int? OverdueDays,
    // 0–100, округлено до целого.
    int PaidPercent,
    Currency Currency);

// Активная бронь без сделки: на кого и до какого времени.
public record ChessBooking(Guid Id, string? Customer, DateTime ExpiresAt);

public record ChessTotals(
    int Total,
    int Free,
    int Booked,
    int Sold,
    int OnRequest,
    decimal Area,
    decimal FreeArea,
    decimal BookedArea,
    decimal SoldArea,
    // Деньги (null без прав): сумма договоров проданных, получено, осталось получить — в сомони.
    decimal? ContractsSum,
    decimal? Received,
    decimal? Remaining,
    decimal? Overdue);

// Стороны квартир по позиции на этаже: для всех этажей from–to (не заданы — все) квартиры с этой позицией получают
// сторону и вид; null — стереть.
public record SidesRequest(List<SideItem> Items, int? FromFloor, int? ToFloor);

public record SideItem(int PlanSlot, ApartmentSide? Side, ApartmentOutlook? Outlook);

public record SidesResult(int Updated);

// Лента дня владельца (GET /dashboard/day?date=): события с автором и временем, итоги дня.
public record DayFeedResponse(DateOnly Date, DateTime AsOf, DaySummary Summary, List<DayEvent> Events);

public record DaySummary(
    int SoldCount,
    decimal SoldArea,
    decimal ReceivedTjs,
    decimal ReceivedUsd,
    int NewBookings,
    int Cancellations,
    decimal DebtEndOfDay);

// Kind: booking, bookingCancelled, deal, contract, dealCancelled, payment, reversal, price, cash.
// Amount — в валюте события (Currency); Before/After — для изменения цены.
public record DayEvent(
    DateTime At,
    string Kind,
    string? Actor,
    bool BySystem,
    string? Subject,
    int? ApartmentNumber,
    string? BlockCode,
    decimal? Amount,
    Currency? Currency,
    decimal? Before,
    decimal? After,
    Guid? DealId);

// График за 30/90 дней: по дням — продано квартир, поступления (TJS), отмены.
public record DaySeriesResponse(DateOnly From, DateOnly To, List<DayPoint> Days);

public record DayPoint(DateOnly Date, int Sold, decimal Received, int Cancelled);
