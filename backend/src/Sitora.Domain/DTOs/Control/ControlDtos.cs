using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Control;

public record ControlSettingsDto(decimal DiscountPercent, decimal CashAmountTjs, List<ControlKind> RequireApproval, bool DailySummary, int DailySummaryHour);

public record ApprovalResponse(
    Guid Id,
    ControlKind Kind,
    ApprovalStatus Status,
    string Summary,
    Guid? BuildingId,
    Guid RequestedById,
    string? RequestedBy,
    DateTime CreatedAt,
    Guid? DecidedById,
    string? DecidedBy,
    DateTime? DecidedAt,
    string? DecisionNote);

// Ответ 202 на критичное действие, ждущее одобрения: изменение не применено.
public record ApprovalPendingResponse(Guid ApprovalId, ControlKind Kind, string Summary, string Code, string Message);

public record DecideApprovalRequest(string? Note);
