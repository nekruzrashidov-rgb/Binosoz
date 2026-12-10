namespace Sitora.Domain.Entities;

public class Customer : BaseEntity
{
    public Guid OrganizationId { get; set; }
    public Guid? HomeBuildingId { get; set; }

    // Ответственный сотрудник продаж («Назначить менеджера» во вкладке «Новые»); null — не назначен.
    public Guid? ManagerId { get; set; }

    public string FullName { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? Email { get; set; }

    public string? PassportDataEncrypted { get; set; }

    // Данные покупателя для документов (паспорт полностью, дата рождения, адрес регистрации) — JSON BuyerIdentity,
    // зашифрованный AES-256-GCM. Видят только Owner/ObjectAdmin/Manager/Accountant его дома и сам покупатель;
    // каждое изменение — в журнал (без значений).
    public string? IdentityEncrypted { get; set; }
    public DateTime? IdentityUpdatedAt { get; set; }

    public Guid? UserId { get; set; }
    public AppUser? User { get; set; }

    public List<Deal> Deals { get; set; } = [];
}
