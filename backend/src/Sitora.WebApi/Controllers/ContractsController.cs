using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.Interfaces;

namespace Sitora.WebApi.Controllers;

// Договоры из шаблонов. Шаблоны и реквизиты настраивает владелец организации; выбрать шаблон и сформировать договор по
// сделке может отдел продаж и руководители. Чужая сделка или шаблон другой организации — 404.
[ApiController]
[Route("api/v1")]
[Produces("application/json")]
public class ContractsController(IContractService contracts) : ControllerBase
{
    /// <summary>Шаблоны договоров организации: вид, язык, текст с полями {{…}}, маска номера, версия, активный.</summary>
    [HttpGet("contract-templates")]
    [Authorize(Roles = Roles.Sales)]
    public Task<IReadOnlyList<ContractTemplateResponse>> Templates(CancellationToken ct) => contracts.TemplatesAsync(ct);

    /// <summary>Поля-подстановки для редактора шаблона; подписи — на языке lang (ru, tg, en).</summary>
    [HttpGet("contract-templates/fields")]
    [Authorize(Roles = Roles.Sales)]
    public IReadOnlyList<ContractFieldResponse> Fields([FromQuery] string? lang) => contracts.Fields(lang ?? "ru");

    /// <summary>Новый шаблон. IsActive — сделать активным для своего вида и языка (прежний активный снимается).</summary>
    [HttpPost("contract-templates")]
    [Authorize(Roles = Roles.OrganizationLeaders)]
    [ProducesResponseType<ContractTemplateResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<ActionResult<ContractTemplateResponse>> Create(ContractTemplateRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await contracts.CreateTemplateAsync(request, ct));

    /// <summary>Изменение шаблона: новый текст, вид, язык или маска — версия + 1 (прежние договоры помнят свою версию).</summary>
    [HttpPut("contract-templates/{id:guid}")]
    [Authorize(Roles = Roles.OrganizationLeaders)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<ContractTemplateResponse> Update(Guid id, ContractTemplateRequest request, CancellationToken ct) =>
        contracts.UpdateTemplateAsync(id, request, ct);

    /// <summary>Реквизиты организации для договоров.</summary>
    [HttpGet("owner/requisites")]
    [Authorize(Roles = Roles.OrganizationLeaders)]
    public Task<RequisitesDto> Requisites(CancellationToken ct) => contracts.GetRequisitesAsync(ct);

    [Sitora.WebApi.Control.Critical(Sitora.Domain.Enums.ControlKind.Requisites)]
    [HttpPut("owner/requisites")]
    [Authorize(Roles = Roles.OrganizationLeaders)]
    public Task<RequisitesDto> UpdateRequisites(RequisitesDto request, CancellationToken ct) => contracts.UpdateRequisitesAsync(request, ct);

    /// <summary>Условия документов: удержание при расторжении, неустойка в день и потолок, сроки брони, возврата, приёмки, язык.</summary>
    [HttpGet("owner/document-settings")]
    [Authorize(Roles = Roles.OrganizationLeaders)]
    public Task<DocumentSettingsDto> DocumentSettings(CancellationToken ct) => contracts.GetDocumentSettingsAsync(ct);

    [HttpPut("owner/document-settings")]
    [Authorize(Roles = Roles.OrganizationLeaders)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public Task<DocumentSettingsDto> UpdateDocumentSettings(DocumentSettingsDto request, CancellationToken ct) =>
        contracts.UpdateDocumentSettingsAsync(request, ct);

    /// <summary>Добавить готовые шаблоны договора (ru и tg): только те, которых ещё нет по названию; активными — если своего активного нет.</summary>
    [HttpPost("contract-templates/defaults")]
    [Authorize(Roles = Roles.OrganizationLeaders)]
    public Task<IReadOnlyList<ContractTemplateResponse>> AddDefaults(CancellationToken ct) => contracts.AddDefaultTemplatesAsync(ct);

    /// <summary>Проверка перед генерацией: каких данных не хватает и какой номер получит договор (номер не резервируется).</summary>
    [HttpPost("deals/{dealId:guid}/contracts/preview")]
    [Authorize(Roles = Roles.Sales)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<ContractPreviewResponse> Preview(Guid dealId, GenerateContractRequest request, [FromQuery] string? lang, CancellationToken ct) =>
        contracts.PreviewAsync(dealId, request.TemplateId, lang ?? "ru", ct);

    /// <summary>
    /// Сформировать договор (PDF) по шаблону и сохранить его в документах сделки. Не хватает данных — 422
    /// contract_fields_missing со списком полей в missing. Повтор того же вида — тот же номер, версия + 1.
    /// </summary>
    [HttpPost("deals/{dealId:guid}/contracts")]
    [Authorize(Roles = Roles.Sales)]
    [ProducesResponseType<GeneratedContractResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<GeneratedContractResponse>> Generate(Guid dealId, GenerateContractRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await contracts.GenerateAsync(dealId, request.TemplateId, ct));
}
