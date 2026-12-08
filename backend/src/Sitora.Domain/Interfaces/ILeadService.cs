using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Enums;

namespace Sitora.Domain.Interfaces;

public interface ILeadService
{
    Task<LeadResponse> CreateAsync(CreateLeadRequest request, CancellationToken ct = default);
    // Заявка застройщику, известному заранее (обращение из кабинета покупателя без дома).
    Task<LeadResponse> CreateForOrganizationAsync(CreateLeadRequest request, Guid organizationId, CancellationToken ct = default);
    // noBuilding=true — только заявки «без дома».
    Task<PagedResult<LeadResponse>> GetAsync(LeadStatus? status, int page, int pageSize, CancellationToken ct = default, bool noBuilding = false);
    Task<LeadResponse> UpdateAsync(Guid id, UpdateLeadRequest request, CancellationToken ct = default);
}
