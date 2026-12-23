using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.Entities;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Services;

namespace Sitora.WebApi.Controllers;

// Заказ на ремонт застройщику (KLASS_REMONT_RAQAM PR В): CRM «Ремонт» (владелец, руководитель дома, контент) и кабинет
// покупателя (свой заказ, фото этапов, подпись приёмки — акт РҚ-).
[ApiController]
[Route("api/v1")]
[Produces("application/json")]
public class RenovationOrdersController(RenovationOrderService orders, AppDbContext db) : ControllerBase
{
    [HttpGet("renovation-orders")]
    [Authorize(Roles = Roles.RenovationCrew)]
    public Task<IReadOnlyList<RenovationOrderResponse>> List(bool active = false, CancellationToken ct = default) => orders.ListAsync(active, ct);

    [HttpGet("renovation-orders/{id:guid}")]
    [Authorize(Roles = Roles.RenovationCrew)]
    public Task<RenovationOrderResponse> Get(Guid id, CancellationToken ct) => orders.GetAsync(id, ct);

    /// <summary>Срок и рабочие (активные рабочие дома из «Рабочих»).</summary>
    [HttpPut("renovation-orders/{id:guid}")]
    [Authorize(Roles = Roles.RenovationCrew)]
    public Task<RenovationOrderResponse> Update(Guid id, UpdateRenovationOrderRequest request, CancellationToken ct) => orders.UpdateAsync(id, request, ct);

    /// <summary>Этап: Measure, Purchase, Rough, Finishing, Acceptance. «Принят» ставит только подпись покупателя.</summary>
    [HttpPost("renovation-orders/{id:guid}/stage")]
    [Authorize(Roles = Roles.RenovationCrew)]
    public Task<RenovationOrderResponse> Stage(Guid id, ChangeRenovationStageRequest request, CancellationToken ct) => orders.ChangeStageAsync(id, request, ct);

    /// <summary>Рабочие дома заказа, которых можно назначить.</summary>
    [HttpGet("renovation-orders/{id:guid}/workers")]
    [Authorize(Roles = Roles.RenovationCrew)]
    public async Task<IReadOnlyList<RenovationOrderWorkerResponse>> Workers(Guid id, CancellationToken ct)
    {
        var buildingId = await db.RenovationOrders.Where(o => o.Id == id).Select(o => (Guid?)o.BuildingId).FirstOrDefaultAsync(ct)
                         ?? throw new Sitora.Domain.Exceptions.NotFoundException(RenovationOrderService.OrderNotFound);
        return await db.Workers.IgnoreQueryFilters().AsNoTracking().Where(w => w.BuildingId == buildingId && w.IsActive).OrderBy(w => w.FullName)
            .Select(w => new RenovationOrderWorkerResponse(w.Id, w.FullName, w.Specialty)).ToListAsync(ct);
    }

    /// <summary>Фото этапа (PNG, JPG, WebP до 8 МБ) с датой съёмки.</summary>
    [HttpPost("renovation-orders/{id:guid}/photos")]
    [Authorize(Roles = Roles.RenovationCrew)]
    [RequestSizeLimit(RenovationOrderService.MaxPhotoSize + 64 * 1024)]
    public async Task<RenovationOrderPhotoResponse> AddPhoto(Guid id, [FromForm] RenovationStage stage, [FromForm] DateOnly? takenOn, [FromForm] string? caption,
        IFormFile file, CancellationToken ct)
    {
        await using var stream = file.OpenReadStream();
        return await orders.AddPhotoAsync(id, stage, takenOn, caption, file.FileName, file.Length, stream, ct);
    }

    [HttpDelete("renovation-orders/{id:guid}/photos/{photoId:guid}")]
    [Authorize(Roles = Roles.RenovationCrew)]
    public async Task<IActionResult> DeletePhoto(Guid id, Guid photoId, CancellationToken ct)
    {
        await orders.DeletePhotoAsync(id, photoId, ct);
        return NoContent();
    }

    [HttpGet("renovation-orders/{id:guid}/photos/{photoId:guid}")]
    [Authorize(Roles = Roles.RenovationCrew)]
    public async Task<IActionResult> Photo(Guid id, Guid photoId, CancellationToken ct)
    {
        var f = await orders.OpenPhotoAsync(id, photoId, ct);
        Response.Headers.CacheControl = "private, max-age=3600";
        return File(f.Content, f.ContentType);
    }

    /// <summary>Лист закупки: материалы утверждённой сметы, сложенные по позиции.</summary>
    [HttpGet("renovation-orders/{id:guid}/purchase-list")]
    [Authorize(Roles = Roles.RenovationCrew)]
    public Task<RenovationPurchaseListResponse> PurchaseList(Guid id, CancellationToken ct) => orders.PurchaseListAsync(id, ct);

    /// <summary>Перенести лист закупки в CRM «Материалы» квартиры (один раз).</summary>
    [HttpPost("renovation-orders/{id:guid}/purchase-list/to-materials")]
    [Authorize(Roles = Roles.RenovationCrew)]
    public Task<RenovationPurchaseListResponse> ToMaterials(Guid id, CancellationToken ct) => orders.AddToMaterialsAsync(id, ct);

    // ---------- кабинет ----------

    [HttpGet("cabinet/renovation-orders")]
    [Authorize(Roles = Roles.Customer)]
    public Task<IReadOnlyList<RenovationOrderResponse>> Mine(CancellationToken ct) => orders.MyOrdersAsync(ct);

    [HttpGet("cabinet/renovation-orders/{id:guid}/photos/{photoId:guid}")]
    [Authorize(Roles = Roles.Customer)]
    public async Task<IActionResult> MyPhoto(Guid id, Guid photoId, CancellationToken ct)
    {
        var f = await orders.OpenMyPhotoAsync(id, photoId, ct);
        Response.Headers.CacheControl = "private, max-age=3600";
        return File(f.Content, f.ContentType);
    }

    /// <summary>Подписать приёмку ремонта: акт РҚ- (один раз), заказ «Принят».</summary>
    [HttpPost("cabinet/renovation-orders/{id:guid}/accept")]
    [Authorize(Roles = Roles.Customer)]
    public Task<RenovationOrderResponse> Accept(Guid id, CancellationToken ct) => orders.AcceptAsync(id, ct);
}
