using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Services;
using Sitora.WebApi.Extensions;

namespace Sitora.WebApi.Controllers;

// Объединение квартир (PROMPT_PLANHO_GUNOGUN, PR Б): включатель у дома и объединения — руководители (AuditLog); список —
// и гостю (только опубликованный дом с включённым объединением); бронь объединения — как бронь квартиры.
[ApiController]
[Route("api/v1")]
[Produces("application/json")]
public class MergesController(MergeService merges, IBookingService bookings) : ControllerBase
{
    public sealed record MergeSettingsResponse(bool AllowMerge);

    [HttpPut("buildings/{id:guid}/merge-settings")]
    [Authorize(Roles = Roles.Leaders)]
    [ProducesResponseType<MergeSettingsResponse>(StatusCodes.Status200OK)]
    public async Task<MergeSettingsResponse> SetAllowed(Guid id, SaveMergeSettingsRequest request, CancellationToken ct) =>
        new(await merges.SetAllowedAsync(id, request.AllowMerge, ct));

    [HttpGet("buildings/{id:guid}/merges")]
    [AllowAnonymous]
    [ProducesResponseType<IReadOnlyList<MergeResponse>>(StatusCodes.Status200OK)]
    public Task<IReadOnlyList<MergeResponse>> List(Guid id, CancellationToken ct) => merges.GetAsync(id, ct);

    [HttpGet("merges/{id:guid}")]
    [Authorize]
    [ProducesResponseType<MergeResponse>(StatusCodes.Status200OK)]
    public Task<MergeResponse> Get(Guid id, CancellationToken ct) => merges.GetByIdAsync(id, ct);

    [HttpPost("buildings/{id:guid}/merges")]
    [Authorize(Roles = Roles.Leaders)]
    [ProducesResponseType<MergeResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<ActionResult<MergeResponse>> Create(Guid id, CreateMergeRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await merges.CreateAsync(id, request, ct));

    [HttpDelete("merges/{id:guid}")]
    [Authorize(Roles = Roles.Leaders)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await merges.DeleteAsync(id, ct);
        return NoContent();
    }

    /// <summary>Бронь объединения: одна на все его квартиры; занята хоть одна — 409 merge_unit_busy.</summary>
    [HttpPost("merges/{id:guid}/bookings")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.PublicForms)]
    [ProducesResponseType<BookingResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<BookingResponse>> Book(Guid id, CreateBookingRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await bookings.CreateForMergeAsync(id, request, ct));
}
