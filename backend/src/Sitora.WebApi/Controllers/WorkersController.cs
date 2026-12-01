using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sitora.Domain.DTOs.Workers;
using Sitora.Domain.Interfaces;

namespace Sitora.WebApi.Controllers;

// Рабочие (усто) на объекте и их явка: только владелец и админ объекта. Рабочие — не пользователи системы.
// Чужой дом, рабочий чужого дома или чужой организации — 404 (фильтры домов в AppDbContext).
[ApiController]
[Route("api/v1")]
[Authorize(Roles = Roles.Workforce)]
[Produces("application/json")]
public class WorkersController(IWorkerService workers) : ControllerBase
{
    /// <summary>Рабочие дома: активные; с includeInactive=true — и выведенные из списка.</summary>
    [HttpGet("buildings/{buildingId:guid}/workers")]
    [ProducesResponseType<IReadOnlyList<WorkerResponse>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<IReadOnlyList<WorkerResponse>> List(Guid buildingId, bool includeInactive, CancellationToken ct) =>
        workers.ListAsync(buildingId, includeInactive, ct);

    [HttpPost("buildings/{buildingId:guid}/workers")]
    [ProducesResponseType<WorkerResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<ActionResult<WorkerResponse>> Create(Guid buildingId, SaveWorkerRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await workers.CreateAsync(buildingId, request, ct));

    /// <summary>Имя, телефон, специальность; isActive: true — вернуть в список.</summary>
    [HttpPut("workers/{workerId:guid}")]
    [ProducesResponseType<WorkerResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public Task<WorkerResponse> Update(Guid workerId, SaveWorkerRequest request, CancellationToken ct) =>
        workers.UpdateAsync(workerId, request, ct);

    /// <summary>Без отметок явки рабочий удаляется; с отметками — деактивируется, журнал явки остаётся.</summary>
    [HttpDelete("workers/{workerId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid workerId, CancellationToken ct)
    {
        await workers.DeleteAsync(workerId, ct);
        return NoContent();
    }

    /// <summary>Журнал явки рабочего за период (по умолчанию — последние 7 дней, не больше 62 дней).</summary>
    [HttpGet("workers/{workerId:guid}/attendance")]
    [ProducesResponseType<IReadOnlyList<AttendanceResponse>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<IReadOnlyList<AttendanceResponse>> Attendance(Guid workerId, DateOnly? from, DateOnly? to, CancellationToken ct) =>
        workers.GetAttendanceAsync(workerId, from, to, ct);

    /// <summary>Отметить приход или уход: mark=in|out — текущее время по Душанбе (за сегодня); checkIn/checkOut — вручную.
    /// Одна запись на рабочего и дату: повторная отметка того же дня правит её.</summary>
    [HttpPost("workers/{workerId:guid}/attendance")]
    [ProducesResponseType<AttendanceResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public Task<AttendanceResponse> Mark(Guid workerId, MarkAttendanceRequest request, CancellationToken ct) =>
        workers.MarkAsync(workerId, request, ct);

    /// <summary>Таблица «рабочий × даты» по дому за период: рабочие и все их отметки.</summary>
    [HttpGet("buildings/{buildingId:guid}/attendance")]
    [ProducesResponseType<BuildingAttendanceResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<BuildingAttendanceResponse> BuildingAttendance(Guid buildingId, DateOnly? from, DateOnly? to, CancellationToken ct) =>
        workers.GetBuildingAttendanceAsync(buildingId, from, to, ct);
}
