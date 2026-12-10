using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sitora.Domain.DTOs.Common;
using Sitora.Infrastructure.Services;

namespace Sitora.WebApi.Controllers;

// Поиск Ctrl+K в шапке CRM: q от 2 до 100 знаков, до 6 результатов каждого вида, только видимое сотруднику.
[ApiController]
[Route("api/v1/search")]
[Authorize(Roles = Roles.AllStaff)]
[Produces("application/json")]
public class SearchController(SearchService search) : ControllerBase
{
    [HttpGet]
    public Task<List<SearchHit>> Get(string? q, CancellationToken ct) => search.SearchAsync(q, ct);
}
