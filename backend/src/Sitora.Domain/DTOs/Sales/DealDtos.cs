using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Sales;

public record CreateDealRequest(
    Guid ApartmentId,
    Guid CustomerId,
    DealStage? Stage,
    Currency? Currency,
    decimal? Discount,
    string? DiscountReason,
    // Уровень отделки дома квартиры (XONAI_MAN PR 3); нет — без отделки.
    Guid? FinishLevelId = null);

public record ChangeDealStageRequest(DealStage Stage, string? Reason);

public record DealResponse(
    Guid Id,
    Guid ApartmentId,
    int ApartmentNumber,
    string BuildingName,
    Guid CustomerId,
    string CustomerName,
    Guid ManagerId,
    DealStage Stage,
    string? StageReason,
    decimal Price,
    decimal Discount,
    string? DiscountReason,
    decimal FinalPrice,
    Currency Currency,
    Guid? BookingId,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    // Блок ЖК и вид помещения — номер для людей «Блок A, кв. 45» (UnitNames); у дома без блока BlockCode = null.
    string? BlockCode = null,
    ApartmentKind ApartmentKind = ApartmentKind.Residential,
    // Имя ответственного менеджера: карточка сделки в CRM показывает его, а не «—» (справочник сотрудников есть не у всех ролей).
    string? ManagerName = null,
    // Время приёмки, выбранное покупателем в кабинете (после уведомления о готовности), UTC.
    DateTime? AcceptanceAt = null,
    // Постоянный код квартиры («RT-A-12-05»): поиск в CRM.
    string? ApartmentCode = null,
    // Отделка (XONAI_MAN PR 3): уровень, название на момент выбора и цена отдельной строкой (входит в Price).
    Guid? FinishLevelId = null,
    string? FinishName = null,
    decimal FinishPrice = 0);

// Выбор или смена уровня отделки в сделке (null — без отделки); после договора — доп. соглашение ДС-.
public record SetDealFinishRequest(Guid? FinishLevelId, string? Reason);

// Отчёт «сколько продано с каким уровнем»: сделки с договором и дальше (не отменённые).
public record FinishSalesRow(Guid? FinishLevelId, string? FinishName, int Deals, decimal FinishSum, Sitora.Domain.Enums.Currency Currency);

// «Сменить квартиру» (Owner, ObjectAdmin): сделка, платежи и график переходят на новую квартиру, старая освобождается.
public record ChangeDealApartmentRequest(Guid NewApartmentId, string Reason);

// Заявка менеджера на смену квартиры; решает Owner или ObjectAdmin.
public record CreateApartmentChangeRequest(Guid NewApartmentId, string Reason);

public record RejectApartmentChangeRequest(string Reason);

public record ApartmentChangeRequestResponse(
    Guid Id,
    Guid DealId,
    string CustomerName,
    Guid FromApartmentId,
    string FromUnit,
    Guid ToApartmentId,
    string ToUnit,
    string Reason,
    Sitora.Domain.Entities.ApartmentChangeRequestStatus Status,
    string? RequestedBy,
    DateTime CreatedAt,
    DateTime? DecidedAt,
    string? DecisionComment);
