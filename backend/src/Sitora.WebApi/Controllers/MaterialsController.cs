using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sitora.Domain.DTOs.Construction;
using Sitora.Domain.DTOs.Materials;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Services;

namespace Sitora.WebApi.Controllers;

// Стройматериалы квартир. Чужая квартира, дом или организация — 404.
[ApiController]
[Route("api/v1")]
[Produces("application/json")]
public class MaterialsController(IMaterialService materials) : ControllerBase
{
    /// <summary>Материалы квартиры: сотрудникам — с ценой, покупателю — только своей квартиры и без цены.</summary>
    [HttpGet("apartments/{apartmentId:guid}/materials")]
    [Authorize(Roles = Roles.MaterialViewers)]
    [ProducesResponseType<IReadOnlyList<MaterialResponse>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> List(Guid apartmentId, CancellationToken ct) =>
        User.IsInRole(Roles.Customer)
            ? Ok(await materials.ListForCustomerAsync(apartmentId, ct))
            : Ok(await materials.ListAsync(apartmentId, ct));

    /// <summary>Материалы дома по этажам и квартирам с итогами; apartmentId — только одна квартира.</summary>
    [HttpGet("buildings/{buildingId:guid}/materials")]
    [Authorize(Roles = Roles.MaterialReports)]
    [ProducesResponseType<BuildingMaterialsResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<BuildingMaterialsResponse> Building(Guid buildingId, Guid? apartmentId, CancellationToken ct) =>
        materials.GetBuildingAsync(buildingId, apartmentId, ct);

    /// <summary>Материалы этажа по квартирам с итогами; apartmentId — только одна квартира.</summary>
    [HttpGet("floors/{floorId:guid}/materials")]
    [Authorize(Roles = Roles.MaterialReports)]
    [ProducesResponseType<FloorMaterials>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<FloorMaterials> Floor(Guid floorId, Guid? apartmentId, CancellationToken ct) =>
        materials.GetFloorAsync(floorId, apartmentId, ct);

    [HttpPost("apartments/{apartmentId:guid}/materials")]
    [Authorize(Roles = Roles.MaterialEditors)]
    [ProducesResponseType<MaterialResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<ActionResult<MaterialResponse>> Create(Guid apartmentId, SaveMaterialRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await materials.CreateAsync(apartmentId, request, ct));

    [HttpPut("apartments/{apartmentId:guid}/materials/{materialId:guid}")]
    [Authorize(Roles = Roles.MaterialEditors)]
    [ProducesResponseType<MaterialResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public Task<MaterialResponse> Update(Guid apartmentId, Guid materialId, SaveMaterialRequest request, CancellationToken ct) =>
        materials.UpdateAsync(apartmentId, materialId, request, ct);

    /// <summary>Фото материала: PNG или JPG до 10 МБ; прежнее заменяется.</summary>
    [HttpPost("apartments/{apartmentId:guid}/materials/{materialId:guid}/photo")]
    [Authorize(Roles = Roles.MaterialEditors)]
    [RequestSizeLimit(MaterialService.MaxPhotoSize + 64 * 1024)]
    [ProducesResponseType<MaterialResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<MaterialResponse> Photo(Guid apartmentId, Guid materialId, IFormFile file, CancellationToken ct)
    {
        await using var stream = file.OpenReadStream();
        return await materials.SetPhotoAsync(apartmentId, materialId, new UploadPhotoRequest(file.FileName, file.Length, stream, null, null), ct);
    }

    [HttpDelete("apartments/{apartmentId:guid}/materials/{materialId:guid}")]
    [Authorize(Roles = Roles.MaterialEditors)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid apartmentId, Guid materialId, CancellationToken ct)
    {
        await materials.DeleteAsync(apartmentId, materialId, ct);
        return NoContent();
    }
}
