namespace Sitora.Domain.Entities;

// Реестр выданных кодов квартир организации: код, однажды выданный, не выдаётся снова — даже после удаления квартиры
// (строка остаётся). Уникальность (OrganizationId, Code) — защита и от гонки двух созданий.
public class IssuedUnitCode
{
    public Guid OrganizationId { get; set; }
    public string Code { get; set; } = string.Empty;
    public Guid ApartmentId { get; set; }
    public DateTime IssuedAt { get; set; }
}
