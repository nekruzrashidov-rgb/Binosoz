using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Services;
using Sitora.WebApi.Extensions;

namespace Sitora.WebApi.Controllers;

// Классы квартир (KLASS_REMONT_RAQAM, PR Б). Менять класс и описания может контент, владелец и руководитель объекта
// (менеджер — 403); сайт читает описания организации.
[ApiController]
[Route("api/v1")]
[Produces("application/json")]
public class ApartmentClassesController(ApartmentClassService classes, ICatalogService catalog) : ControllerBase
{
    [HttpPut("buildings/{id:guid}/class")]
    [Authorize(Roles = Roles.CatalogEditors)]
    public async Task<BuildingResponse> SetBuilding(Guid id, SetBuildingClassRequest request, CancellationToken ct)
    {
        await classes.SetBuildingDefaultAsync(id, request.DefaultClass, ct);
        return await catalog.GetBuildingAsync(id, ct);
    }

    [HttpPut("apartments/{id:guid}/class")]
    [Authorize(Roles = Roles.CatalogEditors)]
    public async Task<ApartmentResponse> SetApartment(Guid id, SetApartmentClassRequest request, CancellationToken ct)
    {
        await classes.SetApartmentAsync(id, request.Class, ct);
        return await catalog.GetApartmentAsync(id, ct);
    }

    /// <summary>Массово: класс жилым помещениям выбранных этажей (null — «как у дома»). Ответ — сколько квартир затронуто.</summary>
    [HttpPost("buildings/{id:guid}/class/floors")]
    [Authorize(Roles = Roles.CatalogEditors)]
    public async Task<object> AssignFloors(Guid id, AssignFloorsClassRequest request, CancellationToken ct) =>
        new { apartments = await classes.AssignFloorsAsync(id, request, ct) };

    [HttpGet("public/{orgSlug}/apartment-classes")]
    [AllowAnonymous]
    [OutputCache(PolicyName = CachingSetup.Catalog)]
    public Task<IReadOnlyList<ApartmentClassInfoResponse>> Public(string orgSlug, CancellationToken ct) => classes.PublicAsync(orgSlug, ct);

    [HttpGet("owner/apartment-classes")]
    [Authorize(Roles = Roles.CatalogEditors)]
    public Task<IReadOnlyList<ApartmentClassInfoResponse>> Own(CancellationToken ct) => classes.OwnAsync(ct);

    [HttpPut("owner/apartment-classes")]
    [Authorize(Roles = Roles.CatalogEditors)]
    public Task<IReadOnlyList<ApartmentClassInfoResponse>> SaveOwn(IReadOnlyList<SaveApartmentClassInfoRequest> request, CancellationToken ct) =>
        classes.SaveOwnAsync(request, ct);

    [HttpGet("deals/class-sales")]
    [Authorize(Roles = Roles.DealStaff + "," + Sitora.Domain.Enums.RoleNames.Content)]
    public Task<IReadOnlyList<ClassSalesRow>> Sales(Guid? buildingId, CancellationToken ct) => classes.SalesAsync(buildingId, ct);
}
