using Sitora.Domain.Entities;
using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Catalog;

// Конфигуратор ремонта (XONAI_MAN PR 4).
public record RenovationMaterialResponse(
    Guid Id,
    RenovationCategory Category,
    string Name,
    string NameRu,
    string? NameTg,
    string? NameEn,
    string Color,
    RenovationUnit Unit,
    decimal? Price,
    Currency Currency,
    bool InStock,
    RenovationStyle? Style,
    decimal? TileSizeM,
    string? TextureUrl,
    int SortOrder,
    bool IsActive);

public record SaveRenovationMaterialRequest(
    RenovationCategory Category,
    string NameRu,
    string? NameTg,
    string? NameEn,
    string Color,
    RenovationUnit Unit,
    decimal? Price,
    Currency Currency,
    bool InStock,
    RenovationStyle? Style,
    decimal? TileSizeM,
    int SortOrder,
    bool IsActive = true);

public record RoomAreaResponse(string Key, decimal Floor, decimal Walls, decimal Ceiling, int Windows, int Doors);

// Площади комнат квартиры, посчитанные сервером; высота потолка не задана в доме — оценка.
public record RoomAreasResponse(IReadOnlyList<RoomAreaResponse> Rooms, decimal CeilingHeight, bool HeightEstimated);

// Выбор: комната (ключ из плана), категория, материал; количество — только для штучных и фартука (м²), иначе площадь сервера.
public record RenovationSelection(string Room, RenovationCategory Category, Guid MaterialId, decimal? Quantity = null);

public record RenovationEstimateRequest(IReadOnlyList<RenovationSelection> Selections);

public record RenovationEstimateLine(string Room, RenovationCategory Category, Guid MaterialId, string Material, RenovationUnit Unit,
    decimal Quantity, decimal? Price, decimal? Sum, Currency Currency);

public record RenovationTotal(Currency Currency, decimal Sum);

// Смета: строки по комнатам, итоги по валютам; «цена по запросу» — сумма строки null и HasOnRequest.
public record RenovationEstimateResponse(IReadOnlyList<RenovationEstimateLine> Lines, IReadOnlyList<RenovationTotal> Totals, bool HasOnRequest,
    decimal CeilingHeight, bool HeightEstimated);

public record SaveRenovationVariantRequest(Guid ApartmentId, string Name, IReadOnlyList<RenovationSelection> Selections);

public record RenovationVariantResponse(
    Guid Id,
    Guid ApartmentId,
    string Unit,
    string? ApartmentCode,
    string Name,
    IReadOnlyList<RenovationSelection> Selections,
    RenovationEstimateResponse Estimate,
    RenovationVariantStatus Status,
    string ShareToken,
    DateTime CreatedAt,
    DateTime? SentAt,
    string? DecisionComment);

// Для CRM: заявка на ремонт — вариант покупателя с его именем и сделкой.
public record RenovationRequestResponse(
    Guid Id,
    Guid? DealId,
    string CustomerName,
    string Unit,
    string Name,
    IReadOnlyList<RenovationTotal> Totals,
    bool HasOnRequest,
    RenovationVariantStatus Status,
    DateTime? SentAt,
    string? DecisionComment);

public record DecideRenovationRequest(string? Comment);

// ---------- заказ на ремонт (KLASS_REMONT_RAQAM PR В) ----------

public record RenovationOrderPhotoResponse(Guid Id, RenovationStage Stage, DateOnly TakenOn, string? Caption, string Url);

public record RenovationOrderWorkerResponse(Guid Id, string FullName, string? Specialty);

// Заказ: квартира и код, этап, срок, строки утверждённой сметы, фото по этапам; для CRM — покупатель и рабочие.
public record RenovationOrderResponse(
    Guid Id,
    Guid DealId,
    Guid ApartmentId,
    string Unit,
    string? ApartmentCode,
    string? CustomerName,
    string VariantName,
    RenovationStage Stage,
    DateTime StageChangedAt,
    DateOnly? DueDate,
    decimal Total,
    Currency Currency,
    IReadOnlyList<RenovationEstimateLine> Lines,
    IReadOnlyList<RenovationOrderWorkerResponse> Workers,
    IReadOnlyList<RenovationOrderPhotoResponse> Photos,
    DateTime CreatedAt,
    DateTime? AcceptedAt,
    Guid? AcceptanceDocumentId);

public record UpdateRenovationOrderRequest(DateOnly? DueDate, IReadOnlyList<Guid>? WorkerIds);

public record ChangeRenovationStageRequest(RenovationStage Stage);

// Лист закупки: материалы заказа, сложенные по позиции (количество из площадей сервера).
public record RenovationPurchaseLine(Guid MaterialId, string Material, RenovationCategory Category, RenovationUnit Unit, decimal Quantity,
    decimal? Price, decimal? Sum, Currency Currency, bool AddedToMaterials);

public record RenovationPurchaseListResponse(Guid OrderId, string Unit, IReadOnlyList<RenovationPurchaseLine> Lines, IReadOnlyList<RenovationTotal> Totals);
