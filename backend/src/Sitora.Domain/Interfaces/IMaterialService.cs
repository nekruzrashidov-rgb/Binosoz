using Sitora.Domain.DTOs.Construction;
using Sitora.Domain.DTOs.Materials;

namespace Sitora.Domain.Interfaces;

// Стройматериалы квартир. Какие дома видны сотруднику, решают фильтры организации и домов: чужая квартира — 404.
public interface IMaterialService
{
    Task<IReadOnlyList<MaterialResponse>> ListAsync(Guid apartmentId, CancellationToken ct = default);
    // Покупатель: только квартира своей действующей сделки, без цены; иначе — 404.
    Task<IReadOnlyList<CustomerMaterialResponse>> ListForCustomerAsync(Guid apartmentId, CancellationToken ct = default);
    Task<BuildingMaterialsResponse> GetBuildingAsync(Guid buildingId, Guid? apartmentId, CancellationToken ct = default);
    Task<FloorMaterials> GetFloorAsync(Guid floorId, Guid? apartmentId, CancellationToken ct = default);

    Task<MaterialResponse> CreateAsync(Guid apartmentId, SaveMaterialRequest request, CancellationToken ct = default);
    Task<MaterialResponse> UpdateAsync(Guid apartmentId, Guid materialId, SaveMaterialRequest request, CancellationToken ct = default);
    Task<MaterialResponse> SetPhotoAsync(Guid apartmentId, Guid materialId, UploadPhotoRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid apartmentId, Guid materialId, CancellationToken ct = default);
}
