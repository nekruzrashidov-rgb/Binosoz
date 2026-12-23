namespace Sitora.Domain.Entities;

public enum CompanyProjectStatus
{
    Completed,
    UnderConstruction
}

// Объект застройщика для страницы «О компании» (KLASS_REMONT_RAQAM PR В): то, что построено до платформы или вне её. Вносит
// только владелец (AuditLog); дома самой платформы добавляются на страницу из каталога (сданные — по CommissionedOn).
public class CompanyProject : BaseEntity
{
    public const int NameMaxLength = 150;
    public const int AddressMaxLength = 300;

    public Guid OrganizationId { get; set; }
    public string NameRu { get; set; } = string.Empty;
    public string? NameTg { get; set; }
    public string? NameEn { get; set; }
    public string? Address { get; set; }
    public int? Year { get; set; }
    public int? ApartmentsCount { get; set; }
    public CompanyProjectStatus Status { get; set; } = CompanyProjectStatus.Completed;
    public string? PhotoFileKey { get; set; }
    public string? PhotoContentType { get; set; }
    public long? PhotoVersion { get; set; }
    public int SortOrder { get; set; }

    public string Name(string? lang) => lang switch
    {
        "tg" when !string.IsNullOrWhiteSpace(NameTg) => NameTg!,
        "en" when !string.IsNullOrWhiteSpace(NameEn) => NameEn!,
        _ => NameRu
    };
}

// «О компании» организации (столбцы Company*): описание ru/tg/en, год основания и галочки владельца — какие цифры показывать.
public class OrganizationCompanyProfile
{
    public const int AboutMaxLength = 4000;

    public string? AboutRu { get; set; }
    public string? AboutTg { get; set; }
    public string? AboutEn { get; set; }
    public int? FoundedYear { get; set; }
    public bool ShowCompletedBuildings { get; set; } = true;
    public bool ShowCompletedApartments { get; set; } = true;
    public bool ShowUnderConstruction { get; set; } = true;
    public bool ShowPlatformBuildings { get; set; } = true;

    public string? About(string? lang) => lang switch
    {
        "tg" when !string.IsNullOrWhiteSpace(AboutTg) => AboutTg,
        "en" when !string.IsNullOrWhiteSpace(AboutEn) => AboutEn,
        _ => AboutRu
    };
}
