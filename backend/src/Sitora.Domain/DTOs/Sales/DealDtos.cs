using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Sales;

public record CreateDealRequest(
    Guid ApartmentId,
    Guid CustomerId,
    DealStage? Stage,
    Currency? Currency,
    decimal? Discount,
    string? DiscountReason);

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
    string? ApartmentCode = null);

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
