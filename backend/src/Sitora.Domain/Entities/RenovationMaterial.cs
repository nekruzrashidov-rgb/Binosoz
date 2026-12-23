using Sitora.Domain.Enums;

namespace Sitora.Domain.Entities;

// Категория материала конфигуратора ремонта (XONAI_MAN PR 4).
public enum RenovationCategory
{
    WallPaint,
    Wallpaper,
    Ceiling,
    Floor,
    Door,
    BathTile,
    KitchenSplash,
    Plumbing,
    Sockets
}

public enum RenovationUnit
{
    M2,
    Piece
}

// Пакет стиля (как у отделки «под ключ»): готовый набор — по материалу этого стиля в каждой категории.
public enum RenovationStyle
{
    Modern,
    Classic,
    Dark
}

// Материал каталога застройщика: название (ru/tg/en), цвет, текстура (WebP до 512 px, размер плитки или доски в метрах — для
// масштаба в 3D), цена за м² или штуку (нет цены — «цена по запросу»), наличие. Ведёт контент и руководители в CRM.
public class RenovationMaterial : BaseEntity
{
    public const int NameMaxLength = 100;

    public Guid OrganizationId { get; set; }
    public RenovationCategory Category { get; set; }
    public string NameRu { get; set; } = string.Empty;
    public string? NameTg { get; set; }
    public string? NameEn { get; set; }
    // Цвет образца #rrggbb — для 3D и плашки, если нет текстуры.
    public string Color { get; set; } = "#cccccc";
    public RenovationUnit Unit { get; set; } = RenovationUnit.M2;
    public decimal? Price { get; set; }
    public Currency Currency { get; set; } = Currency.TJS;
    public bool InStock { get; set; } = true;
    public RenovationStyle? Style { get; set; }
    // Размер повторяющегося рисунка текстуры, м (плитка 0,6, доска 1,2); нет — 1 м.
    public decimal? TileSizeM { get; set; }
    public string? TextureFileKey { get; set; }
    public string? TextureContentType { get; set; }
    public long? TextureVersion { get; set; }
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;

    public string Name(string? lang) => lang switch
    {
        "tg" when !string.IsNullOrWhiteSpace(NameTg) => NameTg!,
        "en" when !string.IsNullOrWhiteSpace(NameEn) => NameEn!,
        _ => NameRu
    };

    // Поверхность, к которой категория относится: стены, пол, потолок; штучные — количество задаёт покупатель.
    public static string? SurfaceOf(RenovationCategory c) => c switch
    {
        RenovationCategory.WallPaint or RenovationCategory.Wallpaper or RenovationCategory.BathTile => "walls",
        RenovationCategory.Floor => "floor",
        RenovationCategory.Ceiling => "ceiling",
        _ => null
    };
}

public enum RenovationVariantStatus
{
    Draft,
    Sent,
    Approved,
    Rejected
}

// Вариант ремонта покупателя для квартиры своей сделки: выбор по комнатам (JSON) и смета на момент сохранения. Ссылка
// «только чтение» (ShareToken) — без персональных данных. «Отправить застройщику» → менеджер согласует → ДС- и строка графика.
public class RenovationVariant : BaseEntity
{
    public const int NameMaxLength = 100;

    public Guid OrganizationId { get; set; }
    public Guid ApartmentId { get; set; }
    public Apartment Apartment { get; set; } = null!;
    public Guid CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    public Guid? DealId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string SelectionsJson { get; set; } = "[]";
    public decimal Total { get; set; }
    public Currency Currency { get; set; } = Currency.TJS;
    public bool HasOnRequest { get; set; }
    public string ShareToken { get; set; } = string.Empty;
    public RenovationVariantStatus Status { get; set; } = RenovationVariantStatus.Draft;
    public DateTime? SentAt { get; set; }
    public DateTime? DecidedAt { get; set; }
    public Guid? DecidedById { get; set; }
    public string? DecisionComment { get; set; }

    // «Утвердить ремонт»: снимок сметы (материалы, площади, цены) на момент утверждения — дальше вариант не меняется,
    // согласование и заказ берут суммы отсюда. Пусто — черновик (смета по текущему каталогу).
    public string? FrozenEstimateJson { get; set; }
}
