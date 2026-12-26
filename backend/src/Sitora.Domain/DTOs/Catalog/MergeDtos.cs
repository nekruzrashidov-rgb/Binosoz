using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Catalog;

// Объединение квартир (PROMPT_PLANHO_GUNOGUN, PR Б).
public record SaveMergeSettingsRequest(bool AllowMerge);

// Квартиры: 2–3 соседние на этаже (по порядку вдоль этажа) или 2 одна над другой (нижняя, верхняя) с местом лестницы.
public record CreateMergeRequest(
    List<Guid> ApartmentIds,
    MergeKind Kind,
    double? StairX = null,
    double? StairY = null,
    decimal Adjustment = 0,
    string? AdjustmentReason = null);

public record MergeApartmentResponse(Guid Id, int Number, int Floor, int PlanSlot, int Rooms, decimal Area, decimal Price, Currency Currency, ApartmentStatus Status, ApartmentKind Kind);

// Цена = BasePrice (сумма цен квартир) + Adjustment (доплата > 0, скидка < 0); Available — все квартиры свободны.
public record MergeResponse(
    Guid Id,
    Guid BuildingId,
    string? BlockCode,
    MergeKind Kind,
    IReadOnlyList<MergeApartmentResponse> Apartments,
    decimal TotalArea,
    int Rooms,
    decimal BasePrice,
    decimal Adjustment,
    string? AdjustmentReason,
    decimal Price,
    Currency Currency,
    bool Available,
    double? StairX,
    double? StairY,
    // форму дома изменили, и квартиры больше не соседние: забронировать нельзя, на сайте объединение не показывается
    bool NotNeighbours = false);
