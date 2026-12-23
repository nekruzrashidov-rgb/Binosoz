using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;

namespace Sitora.Domain.Entities;

// Как считается цена отделки: за м² площади квартиры или одна сумма на квартиру.
public enum FinishPricing
{
    PerM2,
    Fixed
}

// Как уровень выглядит в 3D (квартира изнутри): коробка — серый бетон, черновая — штукатурка и стяжка, предчистовая — белые
// стены и стяжка, под ключ — отделка с мебелью-примером. Выбирает застройщик для своего уровня; состав и название — его.
public enum FinishVisual
{
    Shell,
    Rough,
    WhiteBox,
    Turnkey
}

// Уровень отделки дома (XONAI_MAN PR 3): «Коробка», «Черновая», «Предчистовая», «Под ключ» — названия, состав и цену задаёт
// застройщик в CRM («Дом → Отделка»). Покупатель выбирает уровень; цена квартиры = база + отделка.
public class FinishLevel : BaseEntity
{
    public const int CodeMaxLength = 32;
    public const int NameMaxLength = 100;
    public const int IncludesMaxLength = 2000;

    public Guid BuildingId { get; set; }
    public Building Building { get; set; } = null!;

    public string Code { get; set; } = string.Empty;
    public string NameRu { get; set; } = string.Empty;
    public string? NameTg { get; set; }
    public string? NameEn { get; set; }
    // Что входит — по строке на пункт.
    public string? IncludesRu { get; set; }
    public string? IncludesTg { get; set; }
    public string? IncludesEn { get; set; }

    public FinishPricing Pricing { get; set; }
    public decimal Price { get; set; }
    public Currency Currency { get; set; } = Currency.TJS;
    // Срок готовности отделки, месяцев после ввода дома; не задан — не показывается.
    public int? ReadyMonths { get; set; }
    public FinishVisual Visual { get; set; } = FinishVisual.Turnkey;

    // Фото или рендер уровня, загруженные застройщиком; нет — «изображение уровня появится позже».
    public string? ImageFileKey { get; set; }
    public string? ImageContentType { get; set; }
    public long? ImageVersion { get; set; }

    public int SortOrder { get; set; }
    // Снятый с продажи уровень остаётся в сделках, где его выбрали, но новым покупателям не предлагается.
    public bool IsActive { get; set; } = true;

    // Цена отделки для квартиры этой площади, в валюте уровня: за м² — до целой единицы валюты.
    public decimal PriceFor(decimal area)
    {
        if (area <= 0)
            throw new BusinessRuleException("Площадь должна быть больше нуля");
        return Pricing == FinishPricing.PerM2 ? Math.Round(area * Price, 0, MidpointRounding.AwayFromZero) : Price;
    }

    public string Name(string? lang) => lang switch
    {
        "tg" when !string.IsNullOrWhiteSpace(NameTg) => NameTg!,
        "en" when !string.IsNullOrWhiteSpace(NameEn) => NameEn!,
        _ => NameRu
    };
}
