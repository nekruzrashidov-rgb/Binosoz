using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Sales;

namespace Sitora.Domain.Interfaces;

public interface ICustomerService
{
    // telegram=true — только покупатели с привязанным и включённым Telegram (диалог «Отправить в Telegram», R-12).
    Task<PagedResult<CustomerListItem>> GetAsync(string? search, int page, int pageSize, CancellationToken ct = default, bool telegram = false);
    Task<CustomerResponse> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<CustomerResponse> CreateAsync(CreateCustomerRequest request, CancellationToken ct = default);
    Task<CustomerResponse> UpdateAsync(Guid id, UpdateCustomerRequest request, CancellationToken ct = default);
}
