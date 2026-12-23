using Sitora.Domain.Entities;
using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Catalog;

// Уровень отделки для сайта и CRM. Name и Includes — на языке запроса; NameRu/Tg/En и Includes* — для формы CRM.
public record FinishLevelResponse(
    Guid Id,
    Guid BuildingId,
    string Code,
    string Name,
    IReadOnlyList<string> Includes,
    FinishPricing Pricing,
    decimal Price,
    Currency Currency,
    int? ReadyMonths,
    FinishVisual Visual,
    string? ImageUrl,
    int SortOrder,
    bool IsActive,
    string NameRu,
    string? NameTg,
    string? NameEn,
    string? IncludesRu,
    string? IncludesTg,
    string? IncludesEn);

public record SaveFinishLevelRequest(
    string Code,
    string NameRu,
    string? NameTg,
    string? NameEn,
    string? IncludesRu,
    string? IncludesTg,
    string? IncludesEn,
    FinishPricing Pricing,
    decimal Price,
    Currency Currency,
    int? ReadyMonths,
    FinishVisual Visual,
    int SortOrder,
    bool IsActive = true);

public record FinishImageFile(Stream Content, string ContentType);
