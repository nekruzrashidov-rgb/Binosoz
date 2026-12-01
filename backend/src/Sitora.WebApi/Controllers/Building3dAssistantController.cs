using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Sitora.Domain.DTOs.Ai;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Services;
using Sitora.WebApi.Extensions;

namespace Sitora.WebApi.Controllers;

// 3D-помощник нового дома в CRM (контент, владелец, админ объекта). Разбор — платный вызов Claude: лимит запросов в минуту
// (как у AI-помощника) и суточный лимит организации (Claude:Building3dDailyLimit). Сохраняет только «apply» с подтверждением.
[ApiController]
[Route("api/v1/buildings/{id:guid}/assistant-3d")]
[Authorize(Roles = Roles.Assistant3d)]
[Produces("application/json")]
public class Building3dAssistantController(IBuilding3dAssistant assistant) : ControllerBase
{
    /// <summary>
    /// Разобрать материалы дома: до 5 файлов (изображения до 5 МБ, PDF до 10 МБ, вместе до 20 МБ) и описание до 2000 символов.
    /// Ответ — предложение с пометками «проверьте вручную»; в базу дома ничего не пишется. 503 — Claude не настроен.
    /// </summary>
    [HttpPost("analyze")]
    [EnableRateLimiting(RateLimitPolicies.Ai)]
    [RequestSizeLimit(Building3dAssistant.MaxTotalSize + 256 * 1024)]
    [ProducesResponseType<Building3dProposal>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status503ServiceUnavailable)]
    public async Task<Building3dProposal> Analyze(Guid id, [FromForm] List<IFormFile>? files, [FromForm] string? description, CancellationToken ct)
    {
        var list = files ?? [];
        var streams = new List<Stream>();
        try
        {
            var aiFiles = list.Select(f =>
            {
                var s = f.OpenReadStream();
                streams.Add(s);
                return new AiFile(f.FileName, f.ContentType, f.Length, s);
            }).ToList();
            return await assistant.AnalyzeAsync(id, aiFiles, description, ct);
        }
        finally
        {
            foreach (var s in streams)
                await s.DisposeAsync();
        }
    }

    /// <summary>
    /// Сохранить проверенные человеком данные (confirmed = true): этажи и квартиры типового этажа нового дома.
    /// Пустые этажи дома используются, лишние пустые удаляются. Дом скрывается с сайта до явной публикации. Есть квартиры — 409.
    /// </summary>
    [HttpPost("apply")]
    [ProducesResponseType<ApplyBuilding3dResult>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public Task<ApplyBuilding3dResult> Apply(Guid id, ApplyBuilding3dRequest request, CancellationToken ct) =>
        assistant.ApplyAsync(id, request, ct);
}
