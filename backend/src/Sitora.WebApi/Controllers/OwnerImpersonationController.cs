using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.Interfaces;

namespace Sitora.WebApi.Controllers;

// «Войти как» владельца организации: под бухгалтером или админом объекта своей организации.
[ApiController]
[Route("api/v1/crm")]
[Produces("application/json")]
public class OwnerImpersonationController(IOwnerImpersonationService owners, IPlatformService platform) : ControllerBase
{
    /// <summary>
    /// Войти как сотрудник своей организации (бухгалтер или админ объекта): access-токен без refresh с пометкой imp.
    /// Чужая организация — 404; владелец, создатель платформы, менеджер, контент — 403. Каждое действие — в аудит.
    /// </summary>
    [HttpPost("users/{id:guid}/impersonate")]
    [Authorize(Roles = Roles.Owner)]
    [ProducesResponseType<AccessTokenResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<AccessTokenResponse> Impersonate(Guid id, CancellationToken ct) => owners.ImpersonateAsync(id, ct);

    /// <summary>Вернуться к себе: обычный access-токен владельца (его refresh-сессия не менялась).</summary>
    [HttpPost("impersonate/stop")]
    [Authorize]
    [ProducesResponseType<AccessTokenResponse>(StatusCodes.Status200OK)]
    public Task<AccessTokenResponse> Stop(CancellationToken ct) => platform.StopImpersonationAsync(ct);
}
