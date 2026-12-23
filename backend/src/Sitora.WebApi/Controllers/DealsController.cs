using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Enums;
using Sitora.Domain.Interfaces;

namespace Sitora.WebApi.Controllers;

[ApiController]
[Route("api/v1/deals")]
[Produces("application/json")]
// Права на методах: список и карточку читает и бухгалтер (ему нужно найти сделку, чтобы внести платёж),
// создают сделки и меняют этап только продажи. Атрибуты на классе и методе складывались бы через «и».
public class DealsController(IDealService deals) : ControllerBase
{
    [HttpGet]
    [Authorize(Roles = Roles.DealStaff)]
    public Task<PagedResult<DealResponse>> List(DealStage? stage, Guid? customerId, int page = 1, int pageSize = PageRequest.DefaultPageSize, CancellationToken ct = default) =>
        deals.GetAsync(stage, customerId, page, pageSize, ct);

    [HttpGet("{id:guid}")]
    [Authorize(Roles = Roles.DealStaff)]
    [ProducesResponseType<DealResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<DealResponse> Get(Guid id, CancellationToken ct) =>
        deals.GetByIdAsync(id, ct);

    [HttpPost]
    [Authorize(Roles = Roles.Sales)]
    [ProducesResponseType<DealResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<DealResponse>> Create(CreateDealRequest request, CancellationToken ct)
    {
        var deal = await deals.CreateAsync(request, ct);
        return CreatedAtAction(nameof(Get), new { id = deal.Id }, deal);
    }

    /// <summary>Вперёд — свободно; назад и отмена — только с причиной.</summary>
    [HttpPatch("{id:guid}/stage")]
    [Authorize(Roles = Roles.Sales)]
    [ProducesResponseType<DealResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public Task<DealResponse> ChangeStage(Guid id, ChangeDealStageRequest request, CancellationToken ct) =>
        deals.ChangeStageAsync(id, request, ct);

    /// <summary>«Сменить квартиру»: сделка, платежи и график — на новую квартиру, старая свободна, ДС- «было / стало».
    /// Только Owner или ObjectAdmin; новая квартира занята — 409.</summary>
    [HttpPost("{id:guid}/change-apartment")]
    [Authorize(Roles = Roles.HoldReleasers)]
    [ProducesResponseType<DealResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public Task<DealResponse> ChangeApartment(Guid id, ChangeDealApartmentRequest request, CancellationToken ct) =>
        deals.ChangeApartmentAsync(id, request, ct);

    /// <summary>Уровень отделки в сделке (null — без отделки): цена сделки = квартира + отделка, разница — на будущие платежи
    /// графика; после договора — ДС- «было / стало». Уровень — только дома квартиры и активный.</summary>
    [HttpPut("{id:guid}/finish")]
    [Authorize(Roles = Roles.Sales)]
    [ProducesResponseType<DealResponse>(StatusCodes.Status200OK)]
    public Task<DealResponse> SetFinish(Guid id, SetDealFinishRequest request, CancellationToken ct) => deals.SetFinishAsync(id, request, ct);

    /// <summary>Отчёт «сколько продано с каким уровнем отделки» (сделки с договором и дальше).</summary>
    [HttpGet("finish-sales")]
    [Authorize(Roles = Roles.DealStaff)]
    public Task<IReadOnlyList<FinishSalesRow>> FinishSales(Guid? buildingId, CancellationToken ct) => deals.FinishSalesAsync(buildingId, ct);

    /// <summary>«Запросить смену квартиры» (менеджер): заявку одобряет или отклоняет Owner или ObjectAdmin.</summary>
    [HttpPost("{id:guid}/apartment-change-requests")]
    [Authorize(Roles = Roles.Sales)]
    [ProducesResponseType<ApartmentChangeRequestResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ApartmentChangeRequestResponse>> RequestApartmentChange(Guid id, CreateApartmentChangeRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await deals.RequestApartmentChangeAsync(id, request, ct));
}

[ApiController]
[Route("api/v1/apartment-change-requests")]
[Produces("application/json")]
public class ApartmentChangeRequestsController(IDealService deals) : ControllerBase
{
    /// <summary>Заявки на смену квартиры (последние 100); pending=true — только ожидающие решения.</summary>
    [HttpGet]
    [Authorize(Roles = Roles.Sales)]
    public Task<IReadOnlyList<ApartmentChangeRequestResponse>> List(bool pending = true, CancellationToken ct = default) =>
        deals.GetApartmentChangeRequestsAsync(pending, ct);

    [HttpPost("{id:guid}/approve")]
    [Authorize(Roles = Roles.HoldReleasers)]
    [ProducesResponseType<ApartmentChangeRequestResponse>(StatusCodes.Status200OK)]
    public Task<ApartmentChangeRequestResponse> Approve(Guid id, CancellationToken ct) => deals.ApproveApartmentChangeAsync(id, ct);

    [HttpPost("{id:guid}/reject")]
    [Authorize(Roles = Roles.HoldReleasers)]
    [ProducesResponseType<ApartmentChangeRequestResponse>(StatusCodes.Status200OK)]
    public Task<ApartmentChangeRequestResponse> Reject(Guid id, RejectApartmentChangeRequest request, CancellationToken ct) =>
        deals.RejectApartmentChangeAsync(id, request, ct);
}
