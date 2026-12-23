using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Infrastructure.Services;
using Sitora.WebApi.Extensions;

namespace Sitora.WebApi.Controllers;

// Уровни отделки дома (XONAI_MAN PR 3): сайт читает активные уровни опубликованного дома, CRM «Дом → Отделка» их ведёт.
[ApiController]
[Route("api/v1")]
[Produces("application/json")]
public class FinishLevelsController(FinishLevelService levels) : ControllerBase
{
    /// <summary>Уровни отделки дома: гостю и покупателю — активные уровни опубликованного дома, сотруднику — все уровни своего дома.</summary>
    [HttpGet("buildings/{buildingId:guid}/finish-levels")]
    [AllowAnonymous]
    [OutputCache(PolicyName = CachingSetup.Catalog)]
    [ProducesResponseType<IReadOnlyList<FinishLevelResponse>>(StatusCodes.Status200OK)]
    public Task<IReadOnlyList<FinishLevelResponse>> List(Guid buildingId, CancellationToken ct) => levels.ListAsync(buildingId, ct);

    [HttpPost("buildings/{buildingId:guid}/finish-levels")]
    [Authorize(Roles = Roles.CatalogEditors)]
    [ProducesResponseType<FinishLevelResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<FinishLevelResponse>> Create(Guid buildingId, SaveFinishLevelRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await levels.CreateAsync(buildingId, request, ct));

    [HttpPut("finish-levels/{id:guid}")]
    [Authorize(Roles = Roles.CatalogEditors)]
    [ProducesResponseType<FinishLevelResponse>(StatusCodes.Status200OK)]
    public Task<FinishLevelResponse> Update(Guid id, SaveFinishLevelRequest request, CancellationToken ct) => levels.UpdateAsync(id, request, ct);

    /// <summary>Фото или рендер уровня: PNG или JPG до 5 МБ.</summary>
    [HttpPost("finish-levels/{id:guid}/image")]
    [Authorize(Roles = Roles.CatalogEditors)]
    [RequestSizeLimit(FinishLevelService.MaxImageSize + 64 * 1024)]
    [ProducesResponseType<FinishLevelResponse>(StatusCodes.Status200OK)]
    public async Task<FinishLevelResponse> UploadImage(Guid id, IFormFile file, CancellationToken ct)
    {
        await using var stream = file.OpenReadStream();
        return await levels.UploadImageAsync(id, file.FileName, file.Length, stream, ct);
    }

    [HttpDelete("finish-levels/{id:guid}/image")]
    [Authorize(Roles = Roles.CatalogEditors)]
    public Task<FinishLevelResponse> DeleteImage(Guid id, CancellationToken ct) => levels.DeleteImageAsync(id, ct);

    [HttpGet("finish-levels/{id:guid}/image")]
    [AllowAnonymous]
    [Produces("image/png", "image/jpeg")]
    public async Task<IActionResult> Image(Guid id, CancellationToken ct)
    {
        var image = await levels.OpenImageAsync(id, ct);
        Response.Headers.CacheControl = "public, max-age=86400";
        return File(image.Content, image.ContentType);
    }
}
