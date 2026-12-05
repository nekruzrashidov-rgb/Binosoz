namespace Sitora.Domain.DTOs.Sales;

// LeadId — если клиент заводится из заявки: заявка закрывается, её брони переходят на клиента.
// BuildingId — дом, где заводят клиента (для сотрудника с доступом к части домов подставляется его дом).
public record CreateCustomerRequest(string FullName, string Phone, string? Email, string? PassportData, Guid? LeadId, Guid? BuildingId = null);

// Правка карточки клиента в CRM (аудит 03.12, п. 34). У покупателя с кабинетом (UserId) почта и телефон — его вход:
// их меняет он сам, CRM правит имя и паспорт.
public record UpdateCustomerRequest(string FullName, string Phone, string? Email, string? PassportData);

public record CustomerListItem(Guid Id, string FullName, string Phone, string? Email, DateTime CreatedAt, int DealsCount = 0);

public record CustomerResponse(
    Guid Id,
    string FullName,
    string Phone,
    string? Email,
    string? PassportData,
    Guid? UserId,
    DateTime CreatedAt);
