namespace Sitora.Domain.Enums;

public enum LeadStatus
{
    New,
    InProgress,
    Converted,
    Rejected
}

public enum LeadSource
{
    Website,
    Phone,
    Office,
    Social,
    Other,
    // Обращение покупателя из кабинета без сделки («Написать менеджеру»): POST /cabinet/requests.
    Cabinet
}
