using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Payments;

public record CreatePlanRequest(decimal DownPaymentPct, int Months, int PaymentDay, DateOnly StartDate);

// Суммы в валюте договора; *Equivalent — во второй валюте по текущему курсу (null, если курса нет).
public record ScheduleItemResponse(
    Guid Id,
    ScheduleItemKind Kind,
    DateOnly DueDate,
    decimal AmountDue,
    decimal AmountPaid,
    ScheduleItemStatus Status,
    bool IsOverdue,
    decimal? AmountDueEquivalent,
    decimal? AmountPaidEquivalent);

// Оценочный эквивалент графика во второй валюте (TJS ↔ USD) по текущему курсу.
// К оплате принимается сумма по курсу на дату оплаты, поэтому эти цифры только для ориентира.
public record ScheduleEquivalent(
    Currency Currency,
    decimal Rate,
    DateOnly RateDate,
    bool IsEstimate,
    string Note,
    decimal Total,
    decimal Paid,
    decimal Remaining,
    decimal Overdue);

public record ScheduleResponse(
    Guid DealId,
    Currency Currency,
    decimal Total,
    decimal Paid,
    decimal Remaining,
    decimal Overdue,
    decimal DownPaymentPct,
    int Months,
    int PaymentDay,
    DateOnly StartDate,
    IReadOnlyList<ScheduleItemResponse> Items,
    IReadOnlyList<PaymentResponse> Payments,
    ScheduleEquivalent? Equivalent);

public record CreatePaymentRequest(decimal Amount, Currency Currency, DateOnly PaidAt, PaymentMethod Method, string? Comment);

public record ReversePaymentRequest(string Reason);

public record PaymentResponse(
    Guid Id,
    Guid DealId,
    decimal Amount,
    Currency Currency,
    decimal? RateUsed,
    decimal AmountInDealCurrency,
    decimal AmountTjs,
    DateOnly PaidAt,
    PaymentMethod Method,
    string? Comment,
    Guid? ReversalOfId,
    bool IsReversed,
    DateTime CreatedAt);

public record RateResponse(DateOnly Date, Currency Currency, decimal RateToTjs, RateSource Source);

// Последняя загрузка курса с сайта НБТ (C-09): когда пробовали, получилось ли (Ok), причина ошибки, когда загрузили
// удачно в последний раз и на какую дату последний курс НБТ в базе. Всё null — загрузок ещё не было.
public record RateUpdateStatus(DateTime? LastAttemptAt, bool? Ok, string? Error, DateTime? LastSuccessAt, DateOnly? LastNbtDate);

public record SetRateRequest(DateOnly Date, Currency Currency, decimal RateToTjs);

public record StatementPayment(DateOnly PaidAt, decimal Amount, Currency Currency, decimal? RateUsed, decimal AmountInDealCurrency, bool IsReversal);

public record DealHeader(Guid DealId, string BuildingName, int FloorNumber, int ApartmentNumber, string CustomerName, string? BlockCode = null, ApartmentKind ApartmentKind = ApartmentKind.Residential, int? Entrance = null);

// Данные PDF графика платежей: шапка сделки и тот же график, что отдаёт GET /deals/{id}/schedule.
public record ScheduleDocumentData(DealHeader Deal, ScheduleResponse Schedule, DateOnly AsOf, DateTime GeneratedAtUtc,
    Sitora.Domain.DTOs.Documents.DocumentFrame? Frame = null);

// Данные акта сверки на дату; по ним строится PDF.
public record StatementData(
    DateOnly AsOf,
    DateTime GeneratedAtUtc,
    string BuildingName,
    int FloorNumber,
    int ApartmentNumber,
    string CustomerName,
    Guid DealId,
    Currency Currency,
    decimal ContractTotal,
    decimal Accrued,
    decimal Paid,
    decimal Debt,
    decimal Remaining,
    IReadOnlyList<StatementPayment> Payments,
    // Блок ЖК и вид помещения — номер для людей «Блок A, кв. 45» (UnitNames); у дома без блока BlockCode = null.
    string? BlockCode = null,
    ApartmentKind ApartmentKind = ApartmentKind.Residential,
    Sitora.Domain.DTOs.Documents.DocumentFrame? Frame = null,
    int? Entrance = null);
