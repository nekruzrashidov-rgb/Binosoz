using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;

namespace Sitora.Domain.Entities;

public class Apartment : BaseEntity
{
    public Guid FloorId { get; set; }
    public Floor Floor { get; set; } = null!;
    // Дом этажа — ставит AppDbContext при сохранении; нужен для уникальности номера в пределах дома (блока).
    public Guid BuildingId { get; set; }

    // Позиция на плане этажа: квартиры 0–7, магазины, машино-места паркинга — больше.
    public const int MaxPlanSlot = 99;
    public const int Model3dIdMaxLength = 100;

    public int Number { get; set; }

    public int PlanSlot { get; set; }

    public string? Model3dId { get; set; }

    public int Rooms { get; set; }

    public ApartmentKind Kind { get; set; } = ApartmentKind.Residential;

    // Планировка квартиры (Layout.Code застройщика или угловая/эркерная типовая сайта: corner-l, corner-round, bay-2, ph-4);
    // не задана — типовая по числу комнат.
    public string? LayoutCode { get; set; }

    // Своя терраса пентхауса на крыше уступа, м² — отдельно от площади, в цену м² не входит.
    public decimal? TerraceArea { get; set; }
    public decimal Area { get; private set; }
    public decimal PricePerM2 { get; private set; }
    public decimal Price { get; private set; }
    public Currency Currency { get; private set; } = Currency.TJS;

    public ApartmentStatus Status { get; private set; } = ApartmentStatus.Free;

    // Постоянный код квартиры («RT-A-12-05»: префикс организации, блок, этаж, место на этаже) — UnitCodes. Ставится один раз,
    // при первом сохранении (AppDbContext), не меняется при смене номера, цены и планировки, после удаления квартиры не
    // выдаётся снова (реестр IssuedUnitCode). Пустой — квартира ещё не сохранена.
    public const int CodeMaxLength = 32;
    public string Code { get; private set; } = string.Empty;

    public void AssignCode(string code)
    {
        if (!string.IsNullOrEmpty(Code))
            throw new BusinessRuleException("Код квартиры постоянный и не меняется");
        Code = code;
    }

    // Принят платёж по сделке, которая держит квартиру: квартира закрыта (KLASS_REMONT_RAQAM, PR А) — её нет в поиске сайта,
    // забронировать или выбрать её нельзя (409 apartment_closed). Проданная (договор) закрыта всегда. Снимается только вместе
    // с бронью (ReleaseBooking), а отпустить сделку с квартирой может только Owner или ObjectAdmin.
    // Свой класс квартиры (верхние этажи, пентхаусы — VIP); null — класс дома по умолчанию (Building.DefaultClass).
    public ApartmentClass? Class { get; set; }

    public bool PaidHold { get; private set; }

    public bool IsClosed => Status == ApartmentStatus.Sold || PaidHold;

    public void MarkPaid()
    {
        if (Status is not (ApartmentStatus.Booked or ApartmentStatus.Sold))
            throw new BusinessRuleException("Закрыть оплатой можно только забронированную или проданную квартиру");
        PaidHold = true;
    }

    public static decimal CalculatePrice(decimal area, decimal pricePerM2) =>
        Math.Round(area * pricePerM2 / 100m, 0, MidpointRounding.AwayFromZero) * 100m;

    // Цена = площадь × цена м², округление до сотни (CalculatePrice); валюта — валюта каталога дома (TJS или USD).
    public void SetPricing(decimal area, decimal pricePerM2, Currency? currency = null)
    {
        if (area <= 0)
            throw new BusinessRuleException("Площадь должна быть больше нуля");
        if (pricePerM2 <= 0)
            throw new BusinessRuleException("Цена за м² должна быть больше нуля");

        Area = area;
        PricePerM2 = pricePerM2;
        Price = CalculatePrice(area, pricePerM2);
        if (currency is { } c)
            Currency = c;
    }

    // Своя цена, не от площади (машино-место): цена за м² — для справки, цена / площадь до копейки.
    public void SetFixedPrice(decimal area, decimal price, Currency currency)
    {
        if (area <= 0)
            throw new BusinessRuleException("Площадь должна быть больше нуля");
        if (price <= 0)
            throw new BusinessRuleException("Цена должна быть больше нуля");
        Area = area;
        Price = price;
        PricePerM2 = Math.Round(price / area, 2, MidpointRounding.AwayFromZero);
        Currency = currency;
    }

    public void SetOnRequest(bool onRequest)
    {
        if (onRequest)
        {
            EnsureStatus(ApartmentStatus.Free, "Под запрос можно перевести только свободную квартиру");
            Status = ApartmentStatus.OnRequest;
        }
        else
        {
            EnsureStatus(ApartmentStatus.OnRequest, "Квартира не находится в статусе «под запрос»");
            Status = ApartmentStatus.Free;
        }
    }

    public void Book()
    {
        EnsureStatus(ApartmentStatus.Free, "Квартира недоступна для брони");
        Status = ApartmentStatus.Booked;
    }

    public void ReleaseBooking()
    {
        EnsureStatus(ApartmentStatus.Booked, "Квартира не забронирована");
        Status = ApartmentStatus.Free;
        PaidHold = false;
    }

    public void Sell()
    {
        if (Status is not (ApartmentStatus.Free or ApartmentStatus.Booked))
            throw new BusinessRuleException("Квартиру в текущем статусе нельзя продать");
        Status = ApartmentStatus.Sold;
    }

    public void RevertSale()
    {
        EnsureStatus(ApartmentStatus.Sold, "Квартира не продана");
        Status = ApartmentStatus.Booked;
    }

    private void EnsureStatus(ApartmentStatus expected, string message)
    {
        if (Status != expected)
            throw new BusinessRuleException(message);
    }
}
