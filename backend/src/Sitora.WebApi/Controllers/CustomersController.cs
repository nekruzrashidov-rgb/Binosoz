using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Interfaces;

namespace Sitora.WebApi.Controllers;

// Паспортные данные отдаются только здесь, поэтому весь контроллер — для Manager и Admin.
[ApiController]
[Route("api/v1/customers")]
[Authorize(Roles = Roles.Sales)]
[Produces("application/json")]
public class CustomersController(ICustomerService customers) : ControllerBase
{
    [HttpGet]
    public Task<PagedResult<CustomerListItem>> List(string? search, int page = 1, int pageSize = PageRequest.DefaultPageSize, bool telegram = false,
        bool noBuilding = false, string? segment = null, CancellationToken ct = default) =>
        customers.GetAsync(search, page, pageSize, ct, telegram, noBuilding, segment);

    /// <summary>Excel вкладки «Клиентов»: та же выборка, что в списке (поиск, вкладка new/buyers, «без дома»).</summary>
    [HttpGet("export.xlsx")]
    [Produces("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")]
    [ProducesResponseType<FileContentResult>(StatusCodes.Status200OK)]
    public async Task<IActionResult> Export(string? search, string? segment, bool noBuilding = false, CancellationToken ct = default) =>
        File(await customers.ExportAsync(search, segment, noBuilding, ct), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            segment == CustomerSegments.New ? "klienty-novye.xlsx" : segment == CustomerSegments.Buyers ? "klienty-pokupateli.xlsx" : "klienty.xlsx");

    /// <summary>Ответственный менеджер клиента: руководитель — любой сотрудник продаж, менеджер — только себя.</summary>
    [HttpPut("{id:guid}/manager")]
    [ProducesResponseType<CustomerResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<CustomerResponse> SetManager(Guid id, SetCustomerManagerRequest request, CancellationToken ct) =>
        customers.SetManagerAsync(id, request, ct);

    [HttpGet("{id:guid}")]
    [ProducesResponseType<CustomerResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<CustomerResponse> Get(Guid id, CancellationToken ct) =>
        customers.GetByIdAsync(id, ct);

    [HttpPost]
    [ProducesResponseType<CustomerResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<CustomerResponse>> Create(CreateCustomerRequest request, CancellationToken ct)
    {
        var customer = await customers.CreateAsync(request, ct);
        return CreatedAtAction(nameof(Get), new { id = customer.Id }, customer);
    }

    /// <summary>Изменить карточку клиента: имя, телефон, почта, паспорт (у покупателя с кабинетом — без почты и телефона).</summary>
    [HttpPut("{id:guid}")]
    [ProducesResponseType<CustomerResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public Task<CustomerResponse> Update(Guid id, UpdateCustomerRequest request, CancellationToken ct) =>
        customers.UpdateAsync(id, request, ct);

    /// <summary>Выбрать дом клиента (клиент «без дома» → в доме): владелец и руководитель дома.</summary>
    [HttpPut("{id:guid}/building")]
    [Authorize(Roles = Roles.Leaders)]
    [ProducesResponseType<CustomerResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<CustomerResponse> SetBuilding(Guid id, SetCustomerBuildingRequest request, CancellationToken ct) =>
        customers.SetBuildingAsync(id, request, ct);
}
