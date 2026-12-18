using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Documents;

public record UploadDocumentRequest(DocumentType Type, DateTime? SignedAt, string FileName, string ContentType, long Length, Stream Content);

public record DocumentResponse(
    Guid Id,
    Guid? DealId,
    DocumentType Type,
    string FileName,
    string ContentType,
    long SizeBytes,
    DateTime? SignedAt,
    DateTime CreatedAt,
    // Номер и версия файла (договор из шаблона и документ системы); у загруженного вручную — null.
    string? ContractNumber = null,
    int? Version = null,
    DocumentStatus Status = DocumentStatus.Valid,
    string? Lang = null,
    // Код для QR и страницы /verify/{код}: есть у договора и документа системы.
    string? VerifyCode = null,
    Guid? BookingId = null);

// Создание документа системы по сделке. Lang — ru или tg (пусто — язык организации). Acceptance — поля акта
// приёма-передачи (только для AcceptanceAct).
public record GenerateDocumentRequest(DocumentType Type, string? Lang = null, AcceptanceActRequest? Acceptance = null,
    // Счёт на оплату: платёж графика (null — ближайший неоплаченный).
    Guid? ScheduleItemId = null,
    // Доп. соглашение: причина изменения (необязательно).
    string? Reason = null);

// Переуступка: новый покупатель (карточка с заполненными данными), язык. Только руководитель (согласие Owner).
public record AssignmentRequest(Guid NewCustomerId, string? Lang = null);

// Время приёмки квартиры, выбранное покупателем (местное время Душанбе).
public record AcceptanceTimeRequest(DateTime At);

// Табель за месяц «2026-11».
public record TimesheetRequest(string Month, string? Lang = null);

// Акт приёма-передачи: фактическая площадь по обмеру, показания счётчиков, ключи, замечания покупателя.
public record AcceptanceActRequest(
    decimal ActualArea,
    string? ElectricityMeter,
    string? ColdWaterMeter,
    string? HotWaterMeter,
    string? GasMeter,
    int KeysCount,
    string? Remarks);

// Созданный документ и подсказка (акт: площадь по обмеру другая — оформить доп. соглашение).
public record GeneratedDocumentResponse(DocumentResponse Document, string? Hint);

public record GenerateBookingConfirmationRequest(string? Lang = null);

// Данные покупателя для документа: как в паспорте. Все поля обязательны для документов, где покупатель — сторона.
public record BuyerIdentityDto(
    string? FullName,
    string? PassportSeries,
    string? PassportNumber,
    string? PassportIssuedBy,
    DateOnly? PassportIssuedOn,
    DateOnly? BirthDate,
    string? RegistrationAddress,
    string? Phone);

// Ответ: данные и чего не хватает (ключи полей BuyerIdentityDto в camelCase).
public record BuyerIdentityResponse(BuyerIdentityDto Identity, IReadOnlyList<string> Missing, DateTime? UpdatedAt);

// Условия документов организации (настройки владельца).
public record DocumentSettingsDto(
    decimal? TerminationRetentionPct,
    decimal? PenaltyDailyPct,
    decimal? PenaltyCapPct,
    int? BookingHours,
    int? RefundDays,
    int? AcceptanceDays,
    string? DefaultLang);

// Публичная страница проверки: без персональных данных и без сумм.
public record DocumentVerifyResponse(
    DocumentType Type,
    string? Number,
    int? Version,
    DateOnly? Date,
    string Organization,
    DocumentStatus Status,
    string? Lang);
