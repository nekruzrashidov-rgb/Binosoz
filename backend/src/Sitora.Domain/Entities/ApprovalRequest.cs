using Sitora.Domain.Enums;

namespace Sitora.Domain.Entities;

// Запрос сотрудника на критичное действие, которое ждёт одобрения владельца. Само действие (метод API и его аргументы)
// сохранено и выполняется от имени сотрудника только после «Да»; до этого ничего не меняется.
public class ApprovalRequest : BaseEntity
{
    public const int SummaryMaxLength = 500;

    public Guid OrganizationId { get; set; }
    public Guid? BuildingId { get; set; }
    public ControlKind Kind { get; set; }
    public ApprovalStatus Status { get; set; } = ApprovalStatus.Pending;

    // Человеку понятно: «Блок A, кв. 45: цена 700 000 → 650 000 TJS».
    public string Summary { get; set; } = string.Empty;

    public Guid RequestedById { get; set; }
    public string? RequestedIp { get; set; }

    // Что выполнить: контроллер, метод и аргументы (JSON) и права автора (claims) на момент запроса.
    public string Action { get; set; } = string.Empty;
    public string Arguments { get; set; } = "{}";
    public string Claims { get; set; } = "[]";

    public Guid? DecidedById { get; set; }
    public DateTime? DecidedAt { get; set; }
    public string? DecisionNote { get; set; }
}
