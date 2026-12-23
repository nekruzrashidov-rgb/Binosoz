using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.AspNetCore.RateLimiting;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Infrastructure.Services;
using Sitora.WebApi.Extensions;

namespace Sitora.WebApi.Controllers;

// Ремонт на выбор (XONAI_MAN PR 4): материалы застройщика, площади комнат и смета (сайт, кабинет), варианты покупателя,
// ссылка «только чтение», PDF, заявки на ремонт в CRM.
[ApiController]
[Route("api/v1")]
[Produces("application/json")]
public class RenovationController(RenovationService renovation) : ControllerBase
{
    [HttpGet("buildings/{buildingId:guid}/renovation-materials")]
    [AllowAnonymous]
    [OutputCache(PolicyName = CachingSetup.Catalog)]
    public Task<IReadOnlyList<RenovationMaterialResponse>> Materials(Guid buildingId, CancellationToken ct) => renovation.MaterialsOfBuildingAsync(buildingId, ct);

    [HttpPost("renovation-materials")]
    [Authorize(Roles = Roles.CatalogEditors)]
    public async Task<ActionResult<RenovationMaterialResponse>> Create(SaveRenovationMaterialRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await renovation.SaveMaterialAsync(null, request, ct));

    [HttpPut("renovation-materials/{id:guid}")]
    [Authorize(Roles = Roles.CatalogEditors)]
    public Task<RenovationMaterialResponse> Update(Guid id, SaveRenovationMaterialRequest request, CancellationToken ct) => renovation.SaveMaterialAsync(id, request, ct);

    /// <summary>Текстура материала: PNG, JPG или WebP до 1 МБ (лучше WebP до 512 px).</summary>
    [HttpPost("renovation-materials/{id:guid}/texture")]
    [Authorize(Roles = Roles.CatalogEditors)]
    [RequestSizeLimit(RenovationService.MaxTextureSize + 64 * 1024)]
    public async Task<RenovationMaterialResponse> Texture(Guid id, IFormFile file, CancellationToken ct)
    {
        await using var stream = file.OpenReadStream();
        return await renovation.UploadTextureAsync(id, file.FileName, file.Length, stream, ct);
    }

    [HttpGet("renovation-materials/{id:guid}/texture")]
    [AllowAnonymous]
    public async Task<IActionResult> OpenTexture(Guid id, CancellationToken ct)
    {
        var t = await renovation.OpenTextureAsync(id, ct);
        Response.Headers.CacheControl = "public, max-age=86400";
        return File(t.Content, t.ContentType);
    }

    /// <summary>Площади комнат квартиры (пол, стены за вычетом проёмов, потолок) — считает сервер по плану.</summary>
    [HttpGet("apartments/{id:guid}/rooms")]
    [AllowAnonymous]
    [OutputCache(PolicyName = CachingSetup.Catalog)]
    public Task<RoomAreasResponse> Rooms(Guid id, CancellationToken ct) => renovation.RoomsAsync(id, ct);

    /// <summary>Смета по выбору: площади сервера × цены каталога; нет цены — «по запросу».</summary>
    [HttpPost("apartments/{id:guid}/renovation/estimate")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Verify)]
    public Task<RenovationEstimateResponse> Estimate(Guid id, RenovationEstimateRequest request, CancellationToken ct) =>
        renovation.EstimateAsync(id, request.Selections, ct);

    [HttpGet("cabinet/renovation-variants")]
    [Authorize(Roles = Roles.Customer)]
    public Task<IReadOnlyList<RenovationVariantResponse>> Mine(CancellationToken ct) => renovation.MyVariantsAsync(ct);

    [HttpGet("cabinet/renovation-variants/{id:guid}")]
    [Authorize(Roles = Roles.Customer)]
    public Task<RenovationVariantResponse> MyOne(Guid id, CancellationToken ct) => renovation.MyVariantAsync(id, ct);

    [HttpPost("cabinet/renovation-variants")]
    [Authorize(Roles = Roles.Customer)]
    public async Task<ActionResult<RenovationVariantResponse>> Save(SaveRenovationVariantRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await renovation.SaveVariantAsync(null, request, ct));

    [HttpPut("cabinet/renovation-variants/{id:guid}")]
    [Authorize(Roles = Roles.Customer)]
    public Task<RenovationVariantResponse> Resave(Guid id, SaveRenovationVariantRequest request, CancellationToken ct) => renovation.SaveVariantAsync(id, request, ct);

    [HttpDelete("cabinet/renovation-variants/{id:guid}")]
    [Authorize(Roles = Roles.Customer)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct) { await renovation.DeleteVariantAsync(id, ct); return NoContent(); }

    [HttpPost("cabinet/renovation-variants/{id:guid}/send")]
    [Authorize(Roles = Roles.Customer)]
    public Task<RenovationVariantResponse> Send(Guid id, CancellationToken ct) => renovation.SendAsync(id, ct);

    [HttpGet("cabinet/renovation-variants/{id:guid}/pdf")]
    [Authorize(Roles = Roles.Customer)]
    public async Task<IActionResult> Pdf(Guid id, CancellationToken ct) => File(await renovation.PdfAsync(id, ct), "application/pdf", "remont.pdf");

    /// <summary>Вариант по ссылке «только чтение» — без персональных данных и сделки.</summary>
    [HttpGet("public/renovation/{token}")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Verify)]
    public Task<RenovationVariantResponse> Shared(string token, CancellationToken ct) => renovation.SharedAsync(token, ct);

    [HttpGet("renovation-requests")]
    [Authorize(Roles = Roles.Sales)]
    public Task<IReadOnlyList<RenovationRequestResponse>> Requests(bool pending = true, CancellationToken ct = default) => renovation.RequestsAsync(pending, ct);

    [HttpPost("renovation-requests/{id:guid}/approve")]
    [Authorize(Roles = Roles.Sales)]
    public Task<RenovationRequestResponse> Approve(Guid id, DecideRenovationRequest request, CancellationToken ct) => renovation.ApproveAsync(id, request, ct);

    [HttpPost("renovation-requests/{id:guid}/reject")]
    [Authorize(Roles = Roles.Sales)]
    public Task<RenovationRequestResponse> Reject(Guid id, DecideRenovationRequest request, CancellationToken ct) => renovation.RejectAsync(id, request, ct);
}
