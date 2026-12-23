namespace Sitora.Domain.Enums;

public enum PaymentMethod
{
    Cash,
    BankTransfer,
    Card,
    Other
}

public enum ScheduleItemKind
{
    DownPayment,
    Monthly,
    // Согласованный ремонт на выбор (XONAI_MAN PR 4) — отдельная строка графика.
    Renovation
}

public enum ScheduleItemStatus
{
    Pending,
    PartiallyPaid,
    Paid
}

public enum RateSource
{
    Manual,
    Nbt
}

// Хранится строкой (DocumentConfiguration, varchar(32)): новые значения добавляются в конец без миграции данных.
public enum DocumentType
{
    Contract,
    Annex,
    Act,
    Invoice,
    Receipt,
    Other,
    // Документы, которые формирует сама система (OfficialDocumentService): номер по серии, QR проверки, версии.
    BookingConfirmation,
    DebtNotice,
    PaymentCertificate,
    AcceptanceAct,
    Termination,
    // PR 2: переуступка, уведомление о готовности, табель рабочих, акт приёма материалов, отчёт о ходе стройки.
    Assignment,
    ReadinessNotice,
    Timesheet,
    MaterialsAct,
    ConstructionReport,
    // KLASS_REMONT_RAQAM PR В: акт приёма ремонта — подписывает покупатель в кабинете (РҚ-).
    RenovationAcceptance
}

// Статус документа на странице проверки /verify: действует, заменён новой версией, аннулирован.
public enum DocumentStatus
{
    Valid,
    Replaced,
    Annulled
}
