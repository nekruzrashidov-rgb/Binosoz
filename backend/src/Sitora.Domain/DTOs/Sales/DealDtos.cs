using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Sales;

public record CreateDealRequest(
    Guid ApartmentId,
    Guid CustomerId,
    DealStage? Stage,
    Currency? Currency,
    decimal? Discount,
    string? DiscountReason,
    // Сделка на объединение квартир: цена — цена объединения, статус — у всех его квартир; ApartmentId — первая из них.
    Guid? MergeId = null);

public record ChangeDealStageRequest(DealStage Stage, string? Reason);

// Сделка становится сделкой объединения квартир (PROMPT_PLANHO_GUNOGUN, PR Б).
public record MergeDealRequest(Guid MergeId);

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
    // Сделка на объединение квартир (PR Б PROMPT_PLANHO_GUNOGUN); квартиры — GET /merges/{id}.
    Guid? MergeId = null);
