using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sitora.Domain.DTOs.Control;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Services;
using Sitora.WebApi.Control;

namespace Sitora.WebApi.Controllers;

// Контроль владельца: настройки (пороги, что ждёт одобрения, сводка дня) и запросы на одобрение. Решает только владелец;
// сотрудник видит свои запросы и их решения.
[ApiController]
[Route("api/v1")]
[Produces("application/json")]
public class ControlController(ControlService control, ApprovalExecutor executor) : ControllerBase
{
    [HttpGet("owner/control-settings")]
    [Authorize(Roles = Roles.Owner)]
    public Task<ControlSettingsDto> Settings(CancellationToken ct) => control.GetSettingsAsync(ct);

    [HttpPut("owner/control-settings")]
    [Authorize(Roles = Roles.Owner)]
    public Task<ControlSettingsDto> SaveSettings(ControlSettingsDto request, CancellationToken ct) => control.SaveSettingsAsync(request, ct);

    /// <summary>Запросы на одобрение: владелец — все организации, сотрудник — свои. status — Pending/Approved/Rejected/Failed.</summary>
    [HttpGet("approvals")]
    [Authorize(Roles = Roles.AllStaff)]
    public Task<List<ApprovalResponse>> List(ApprovalStatus? status, CancellationToken ct) => control.ListApprovalsAsync(status, ct);

    /// <summary>«Да»: действие выполняется от имени сотрудника; не удалось — статус Failed с причиной. Уже решён — 409.</summary>
    [HttpPost("approvals/{id:guid}/approve")]
    [Authorize(Roles = Roles.Owner)]
    public Task<ApprovalResponse> Approve(Guid id, DecideApprovalRequest? request, CancellationToken ct) => executor.DecideAsync(id, true, request?.Note, ct);

    [HttpPost("approvals/{id:guid}/reject")]
    [Authorize(Roles = Roles.Owner)]
    public Task<ApprovalResponse> Reject(Guid id, DecideApprovalRequest? request, CancellationToken ct) => executor.DecideAsync(id, false, request?.Note, ct);
}
