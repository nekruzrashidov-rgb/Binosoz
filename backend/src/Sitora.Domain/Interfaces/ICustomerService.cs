using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Sales;

namespace Sitora.Domain.Interfaces;

public interface ICustomerService
{
    // telegram=true — только покупатели с привязанным и включённым Telegram (диалог «Отправить в Telegram», R-12).
    // noBuilding=true — только клиенты «без дома»; segment — вкладка (CustomerSegments: new, buyers; null — все).
    Task<PagedResult<CustomerListItem>> GetAsync(string? search, int page, int pageSize, CancellationToken ct = default, bool telegram = false,
        bool noBuilding = false, string? segment = null);
    // Excel той же выборки, что на вкладке (поиск и вкладка), без страниц.
    Task<byte[]> ExportAsync(string? search, string? segment, bool noBuilding, CancellationToken ct = default);
    Task<CustomerResponse> SetManagerAsync(Guid id, SetCustomerManagerRequest request, CancellationToken ct = default);
    Task<CustomerResponse> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<CustomerResponse> CreateAsync(CreateCustomerRequest request, CancellationToken ct = default);
    Task<CustomerResponse> UpdateAsync(Guid id, UpdateCustomerRequest request, CancellationToken ct = default);
    Task<CustomerResponse> SetBuildingAsync(Guid id, SetCustomerBuildingRequest request, CancellationToken ct = default);
}
