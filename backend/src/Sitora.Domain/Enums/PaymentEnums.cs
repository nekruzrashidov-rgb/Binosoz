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
    Monthly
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
    Termination
}

// Статус документа на странице проверки /verify: действует, заменён новой версией, аннулирован.
public enum DocumentStatus
{
    Valid,
    Replaced,
    Annulled
}
