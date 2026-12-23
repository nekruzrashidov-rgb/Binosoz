using Sitora.Domain.Enums;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Common;

namespace Sitora.Domain.Interfaces;

public interface ICatalogService
{
    // organization — slug застройщика (публичный сайт одного застройщика); null — все дома.
    Task<PagedResult<BuildingResponse>> GetBuildingsAsync(int page, int pageSize, string? organization = null, CancellationToken ct = default);

    // Id активной организации по slug (для публичного сайта); null, если такой нет.
    Task<Guid?> FindOrganizationIdAsync(string slug, CancellationToken ct = default);
    Task<BuildingResponse> GetBuildingAsync(Guid id, CancellationToken ct = default);
    Task<PagedResult<FloorResponse>> GetFloorsAsync(Guid buildingId, int page, int pageSize, CancellationToken ct = default);
    Task<PagedResult<ApartmentResponse>> GetApartmentsAsync(Guid floorId, int page, int pageSize, CancellationToken ct = default, ApartmentClass? cls = null);
    Task<PagedResult<ApartmentResponse>> GetBuildingApartmentsAsync(Guid buildingId, int page, int pageSize, CancellationToken ct = default, ApartmentClass? cls = null);
    // «Карта дома» (тур, план этажа): все помещения, закрытые для гостя — «Продана» без цены.
    Task<PagedResult<ApartmentResponse>> GetBuildingUnitsAsync(Guid buildingId, CancellationToken ct = default);
    Task<ApartmentResponse> GetApartmentAsync(Guid id, CancellationToken ct = default);

    Task<BuildingResponse> CreateBuildingAsync(SaveBuildingRequest request, CancellationToken ct = default);
    Task<BuildingResponse> UpdateBuildingAsync(Guid id, SaveBuildingRequest request, CancellationToken ct = default);
    Task<BuildingResponse> UpdateBuildingEcoAsync(Guid id, SaveBuildingEcoRequest request, CancellationToken ct = default);
    Task<BuildingResponse> UpdateBuildingAmenitiesAsync(Guid id, SaveBuildingAmenitiesRequest request, CancellationToken ct = default);
    Task<BuildingResponse> UpdateBuildingLocationAsync(Guid id, SaveBuildingLocationRequest request, CancellationToken ct = default);
    Task<BuildingResponse> UpdateBuildingTourAsync(Guid id, SaveBuildingTourRequest request, CancellationToken ct = default);
    Task<BuildingResponse> VerifyBuildingTourAsync(Guid id, CancellationToken ct = default);
    Task<BuildingResponse> UpdateBuildingShapeAsync(Guid id, SaveBuildingShapeRequest request, CancellationToken ct = default);
    Task<BuildingResponse> SetPublishedAsync(Guid id, bool isPublished, CancellationToken ct = default);
    Task<BuildingResponse> SetCommissionedAsync(Guid id, DateOnly? commissionedOn, CancellationToken ct = default);
    Task<BuildingResponse> SetContractInfoAsync(Guid id, Sitora.Domain.DTOs.Documents.BuildingContractInfoDto request, CancellationToken ct = default);
    Task<BuildingResponse> UpdatePriceRuleAsync(Guid id, SavePriceRuleRequest request, CancellationToken ct = default);
    Task<ApplyPriceRuleResponse> ApplyPriceRuleAsync(Guid id, CancellationToken ct = default);
    Task<Sitora.Domain.Entities.SitePlan?> GetSitePlanAsync(CancellationToken ct = default);
    Task<Sitora.Domain.Entities.SitePlan?> UpdateSitePlanAsync(SaveSitePlanRequest request, CancellationToken ct = default);
    Task<FloorResponse> CreateFloorAsync(CreateFloorRequest request, CancellationToken ct = default);
    Task<FloorResponse> UpdateFloorAsync(Guid id, UpdateFloorRequest request, CancellationToken ct = default);
    Task<ApartmentResponse> CreateApartmentAsync(CreateApartmentRequest request, CancellationToken ct = default);
    Task<ApartmentResponse> UpdateApartmentAsync(Guid id, UpdateApartmentRequest request, CancellationToken ct = default);
    Task<ApartmentResponse> SetOnRequestAsync(Guid id, bool onRequest, CancellationToken ct = default);

    Task<ImportResult> ImportApartmentsAsync(Guid buildingId, Stream excelFile, CancellationToken ct = default);
    // Пустой файл .xlsx с заголовками столбцов для импорта и листом-инструкцией.
    byte[] BuildImportTemplate();
}
