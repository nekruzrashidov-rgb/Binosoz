namespace Sitora.Domain.Enums;

// Критичные действия сотрудников (контроль владельца): о каждом — сразу в Telegram и колокольчик владельцу; для отмеченных
// в настройках — только после одобрения владельца.
public enum ControlKind
{
    PriceChange,      // цена квартиры (правка квартиры, «Пересчитать цены»)
    Discount,         // скидка в сделке больше порога, %
    DealCancel,       // отмена сделки
    BookingCancel,    // снятие брони вручную
    PaymentReversal,  // сторно платежа
    CashOperation,    // касса: задним числом, больше порога или сторно
    Requisites,       // реквизиты застройщика
    RoleChange        // смена роли сотрудника
}

public enum ApprovalStatus
{
    Pending,
    Approved,
    Rejected,
    // Одобрено, но применить не удалось (квартира уже продана и т. п.): изменение не применено.
    Failed
}
