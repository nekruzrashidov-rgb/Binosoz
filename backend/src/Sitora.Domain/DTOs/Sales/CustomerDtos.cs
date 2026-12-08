namespace Sitora.Domain.DTOs.Sales;

// LeadId — если клиент заводится из заявки: заявка закрывается, её брони переходят на клиента.
// BuildingId — дом, где заводят клиента (для сотрудника с доступом к части домов подставляется его дом).
public record CreateCustomerRequest(string FullName, string Phone, string? Email, string? PassportData, Guid? LeadId, Guid? BuildingId = null);

// Правка карточки клиента в CRM (аудит 03.12, п. 34). У покупателя с кабинетом (UserId) почта и телефон — его вход:
// их меняет он сам, CRM правит имя и паспорт.
public record UpdateCustomerRequest(string FullName, string Phone, string? Email, string? PassportData);

// HomeBuildingId null — клиент «без дома» (сам зарегистрировался, сделок нет): его видят все сотрудники продаж.
// IsBuyer — у клиента есть бронь, сделка или заявка (вкладка «Покупатели»); false — вкладка «Новые». Считается на лету.
public record CustomerListItem(Guid Id, string FullName, string Phone, string? Email, DateTime CreatedAt, int DealsCount = 0,
    Guid? HomeBuildingId = null, bool IsBuyer = false, Guid? ManagerId = null, string? ManagerName = null);

// Вкладки «Клиентов»: new — без брони, сделки и заявки; buyers — с ними; null — все.
public static class CustomerSegments
{
    public const string New = "new";
    public const string Buyers = "buyers";
}

// Ответственный менеджер клиента; null — снять.
public record SetCustomerManagerRequest(Guid? ManagerId);

// Дом клиента выбирает владелец или руководитель дома (клиент «без дома» → в доме).
public record SetCustomerBuildingRequest(Guid BuildingId);

public record CustomerResponse(
    Guid Id,
    string FullName,
    string Phone,
    string? Email,
    string? PassportData,
    Guid? UserId,
    DateTime CreatedAt,
    Guid? HomeBuildingId = null,
    Guid? ManagerId = null);
