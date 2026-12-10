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
    string? LegalAddress,
    string? Rym = null,
    string? DirectorPosition = null);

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
    DateTime GeneratedAtUtc,
    DocumentFrame? Frame = null);

public record ContractScheduleRow(int No, DateOnly DueDate, ScheduleItemKind Kind, decimal Amount);

// Общая рамка документа (все PDF): шапка с логотипом, названием и реквизитами организации; внизу — номер документа,
// страница «1 / 3» и QR-код проверки. Null-поля не рисуются (документ на лету — без номера и QR).
public record DocumentFrame(
    string OrganizationName,
    byte[]? Logo,
    string? RequisitesLine,
    string? Number,
    string? VerifyUrl,
    string Lang = "ru");
