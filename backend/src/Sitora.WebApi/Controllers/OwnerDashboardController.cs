using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sitora.Domain.DTOs.Reports;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Services;

namespace Sitora.WebApi.Controllers;

// Кабинет владельца (Обзор / Деньги / Продажи / Объекты): один запрос на экран. Владелец — вся организация, руководитель
// дома — свои дома (фильтры AppDbContext); в ответе только опубликованные дома.
[ApiController]
[Route("api/v1/dashboard")]
[Authorize(Roles = Roles.Workforce)]
[Produces("application/json")]
public class OwnerDashboardController(OwnerDashboardService dashboard) : ControllerBase
{
    /// <summary>
    /// Период from–to (по умолчанию — с 1 января по сегодня, не длиннее 3 лет), дом, менеджер, вид помещения, валюта
    /// (USD — по курсу НБТ на сегодня; без курса — 422). Дом не из опубликованных — 404.
    /// </summary>
    [HttpGet("owner")]
    [ProducesResponseType<OwnerDashboardResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public Task<OwnerDashboardResponse> Owner(DateOnly? from, DateOnly? to, Guid? buildingId, Guid? managerId, ApartmentKind? kind,
        Currency? currency, CancellationToken ct) =>
        dashboard.GetAsync(new OwnerDashboardQuery(from, to, buildingId, managerId, kind, currency), ct);
}
