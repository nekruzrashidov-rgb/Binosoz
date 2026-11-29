using Sitora.Domain.DTOs.Documents;

namespace Sitora.Domain.Interfaces;

// Договоры из шаблонов: шаблоны и реквизиты организации (владелец), проверка и генерация PDF по сделке (продажи).
public interface IContractService
{
    Task<IReadOnlyList<ContractTemplateResponse>> TemplatesAsync(CancellationToken ct = default);
    Task<ContractTemplateResponse> CreateTemplateAsync(ContractTemplateRequest request, CancellationToken ct = default);
    Task<ContractTemplateResponse> UpdateTemplateAsync(Guid id, ContractTemplateRequest request, CancellationToken ct = default);
    IReadOnlyList<ContractFieldResponse> Fields(string lang);

    Task<RequisitesDto> GetRequisitesAsync(CancellationToken ct = default);
    Task<RequisitesDto> UpdateRequisitesAsync(RequisitesDto request, CancellationToken ct = default);

    Task<ContractPreviewResponse> PreviewAsync(Guid dealId, Guid templateId, string lang, CancellationToken ct = default);
    Task<GeneratedContractResponse> GenerateAsync(Guid dealId, Guid templateId, CancellationToken ct = default);
}
