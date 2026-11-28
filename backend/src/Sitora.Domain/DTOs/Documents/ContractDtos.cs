using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Documents;

// Шаблон договора. Lang — ru или tg; NumberMask — например «ДКП-{yyyy}-{0001}» (пусто — маска вида по умолчанию).
public record ContractTemplateRequest(ContractKind Kind, string Lang, string Name, string Body, string? NumberMask, bool IsActive);

public record ContractTemplateResponse(
    Guid Id,
    ContractKind Kind,
    string Lang,
    string Name,
    string Body,
    string NumberMask,
    int Version,
    bool IsActive,
    DateTime UpdatedAt);

// Поле-подстановка для редактора: ключ {{key}} и подпись на языке ответа.
public record ContractFieldResponse(string Key, string Label, bool Optional);

// Реквизиты организации для договоров.
public record RequisitesDto(
    string? LegalName,
    string? Inn,
    string? BankName,
    string? BankAccount,
    string? Bik,
    string? Director,
    string? LegalAddress);

public record GenerateContractRequest(Guid TemplateId);

// Проверка перед генерацией: каких полей не хватает (ключ и подпись) и какой номер получит договор.
public record ContractPreviewResponse(
    Guid TemplateId,
    ContractKind Kind,
    string NumberPreview,
    bool NumberIsNew,
    IReadOnlyList<ContractFieldResponse> Missing);

public record GeneratedContractResponse(DocumentResponse Document, string ContractNumber, int Version);

// Что рисует PDF договора: блоки текста (ContractMarkup) и строки графика для {{schedule.table}}.
public record ContractDocumentData(
    string Lang,
    string ContractNumber,
    IReadOnlyList<Sitora.Domain.Common.ContractBlock> Blocks,
    Currency Currency,
    IReadOnlyList<ContractScheduleRow> Schedule,
    DateTime GeneratedAtUtc);

public record ContractScheduleRow(int No, DateOnly DueDate, ScheduleItemKind Kind, decimal Amount);
