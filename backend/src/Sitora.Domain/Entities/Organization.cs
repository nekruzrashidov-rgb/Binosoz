namespace Sitora.Domain.Entities;

// Владелец-компания (застройщик). Ей принадлежат дома, сотрудники, клиенты и заявки.
public class Organization : BaseEntity
{
    // Организация, к которой при переходе на мультиарендность привязаны все прежние дома и сотрудники.
    public static readonly Guid DefaultId = new("01a20000-0000-7000-8000-000000000001");
    public const string DefaultSlug = "nekruz";

    public string Name { get; set; } = string.Empty;

    // Короткое имя для адреса публичного сайта застройщика: латиница, цифры, дефис.
    // Оно же поддомен: richtower → richtower.sitora.tj.
    public string Slug { get; set; } = string.Empty;

    // Префикс постоянных кодов квартир (2–4 латинские буквы, UnitCodes): RT → RT-A-12-05. Меняется только для новых квартир —
    // выданные коды постоянны.
    public string? UnitCodePrefix { get; set; }
    public bool IsActive { get; set; } = true;

    // Бренд на сайте и в письмах (white-label).
    // LogoUrl — адрес логотипа для сайта; загруженный файл лежит в хранилище под LogoFileKey.
    public string? LogoUrl { get; set; }
    public string? LogoFileKey { get; set; }
    public string? LogoContentType { get; set; }
    public string? PrimaryColor { get; set; }
    public string? Phone { get; set; }
    public string? Telegram { get; set; }
    public string? Address { get; set; }
    // Адрес на таджикском и английском для сайта на этих языках (аудит 03.12, п. 11); пусто — сайт берёт русский
    // (на английском — латиницей, транслитом).
    public string? AddressTg { get; set; }
    public string? AddressEn { get; set; }
    // Точка ЖК на карте (общая для блоков): задаёт владелец в CRM; нет — сайт берёт центр блоков с координатами.
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }
    // Почта для связи на сайте застройщика (не для входа).
    public string? Email { get; set; }

    // Свой домен застройщика (например, richtower.tj). Задаёт только создатель платформы.
    public string? CustomDomain { get; set; }

    // Тарифы, коэффициенты «Зелёного эффекта» и признак демо-данных (столбцы Green*).
    public OrganizationGreenSettings Green { get; set; } = new();

    // Условия рассрочки для сайта (столбцы Installment*).
    public OrganizationInstallmentSettings Installment { get; set; } = new();

    // План общего участка ЖК (контур, двор, площадки) — для 3D всего ЖК; не задан — сайт рисует только блоки.
    // Меняется через PUT /owner/site-plan (AuditLog).
    public SitePlan? SitePlan { get; set; }

    // Реквизиты для договоров и счетов (поле {{org.requisites}} и отдельные {{org.*}}).
    public OrganizationRequisites Requisites { get; set; } = new();

    // Условия документов: удержание при расторжении, неустойка, сроки, язык (столбцы Doc*).
    public OrganizationDocumentSettings Documents { get; set; } = new();

    // «О компании»: описание, год основания, галочки цифр (столбцы Company*). Меняет только владелец (AuditLog).
    public OrganizationCompanyProfile Company { get; set; } = new();

    public List<Building> Buildings { get; set; } = [];
}

// Дом, к которому у сотрудника есть доступ. У ObjectAdmin ровно одна такая запись;
// сотрудник без записей видит все дома своей организации.
public class UserBuilding
{
    public Guid UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public Guid BuildingId { get; set; }
    public Building Building { get; set; } = null!;
}
