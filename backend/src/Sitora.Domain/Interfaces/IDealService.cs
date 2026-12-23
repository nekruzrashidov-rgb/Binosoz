using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Enums;

namespace Sitora.Domain.Interfaces;

public interface IDealService
{
    Task<PagedResult<DealResponse>> GetAsync(DealStage? stage, Guid? customerId, int page, int pageSize, CancellationToken ct = default);
    Task<DealResponse> GetByIdAsync(Guid id, CancellationToken ct = default);

    // Сделки текущего покупателя для личного кабинета.
    Task<IReadOnlyList<DealResponse>> GetMyDealsAsync(CancellationToken ct = default);
    Task<DealResponse> CreateAsync(CreateDealRequest request, CancellationToken ct = default);
    Task<DealResponse> ChangeStageAsync(Guid id, ChangeDealStageRequest request, CancellationToken ct = default);

    // «Сменить квартиру» (Owner, ObjectAdmin) и заявка менеджера на смену.
    Task<DealResponse> ChangeApartmentAsync(Guid id, ChangeDealApartmentRequest request, CancellationToken ct = default);
    Task<ApartmentChangeRequestResponse> RequestApartmentChangeAsync(Guid id, CreateApartmentChangeRequest request, CancellationToken ct = default);
    Task<IReadOnlyList<ApartmentChangeRequestResponse>> GetApartmentChangeRequestsAsync(bool pendingOnly, CancellationToken ct = default);
    Task<ApartmentChangeRequestResponse> ApproveApartmentChangeAsync(Guid requestId, CancellationToken ct = default);
    Task<ApartmentChangeRequestResponse> RejectApartmentChangeAsync(Guid requestId, RejectApartmentChangeRequest request, CancellationToken ct = default);

    // Отделка (XONAI_MAN PR 3): уровень в сделке и отчёт «сколько продано с каким уровнем».
    Task<DealResponse> SetFinishAsync(Guid id, SetDealFinishRequest request, CancellationToken ct = default);
    Task<IReadOnlyList<FinishSalesRow>> FinishSalesAsync(Guid? buildingId, CancellationToken ct = default);
}
