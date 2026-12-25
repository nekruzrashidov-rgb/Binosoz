using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;

namespace Sitora.Domain.Entities;

public class Deal : BaseEntity
{
    public Guid ApartmentId { get; set; }
    public Apartment Apartment { get; set; } = null!;
    public Guid CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    public Guid ManagerId { get; set; }
    public AppUser Manager { get; set; } = null!;
    public Guid? BookingId { get; set; }
    // Время приёмки квартиры, которое покупатель выбрал в кабинете после уведомления о готовности (UTC).
    public DateTime? AcceptanceAt { get; set; }
    public Booking? Booking { get; set; }

    public DealStage Stage { get; private set; } = DealStage.Lead;
    public string? StageReason { get; private set; }
    public decimal Price { get; private set; }
    public decimal Discount { get; private set; }
    public string? DiscountReason { get; private set; }
    public Currency Currency { get; private set; } = Currency.TJS;

    // Отделка (XONAI_MAN PR 3): выбранный уровень и его цена в валюте сделки. Цена сделки Price уже включает отделку
    // (Price = цена квартиры + FinishPrice), поэтому график, договор, долг и отчёты считают её без изменений; отдельной
    // строкой показывается FinishPrice. FinishName — название на момент выбора (уровень могут переименовать).
    public Guid? FinishLevelId { get; private set; }
    public FinishLevel? FinishLevel { get; set; }
    public decimal FinishPrice { get; private set; }
    public string? FinishName { get; private set; }

    // Ремонт на выбор (XONAI_MAN PR 4): согласованный вариант покупателя; его сумма тоже входит в Price.
    public Guid? RenovationVariantId { get; private set; }
    public decimal RenovationPrice { get; private set; }

    public decimal ApartmentPrice => Price - FinishPrice - RenovationPrice;

    public void SetRenovation(Guid? variantId, decimal price)
    {
        if (price < 0)
            throw new BusinessRuleException("Сумма ремонта не может быть отрицательной");
        var apartmentPrice = ApartmentPrice;
        Price = apartmentPrice + FinishPrice + price;
        RenovationPrice = variantId is null ? 0 : price;
        RenovationVariantId = variantId;
    }

    public void SetFinish(Guid? levelId, string? name, decimal finishPrice)
    {
        if (finishPrice < 0)
            throw new BusinessRuleException("Цена отделки не может быть отрицательной");
        if (levelId is null && finishPrice != 0)
            throw new BusinessRuleException("Без уровня отделки цена отделки — ноль");
        var apartmentPrice = ApartmentPrice;
        if (Discount >= apartmentPrice + finishPrice + RenovationPrice)
            throw new BusinessRuleException("Скидка должна быть не меньше нуля и меньше цены");
        Price = apartmentPrice + finishPrice + RenovationPrice;
        FinishPrice = finishPrice;
        FinishLevelId = levelId;
        FinishName = levelId is null ? null : name;
    }

    public decimal FinalPrice => Price - Discount;
    public bool IsClosed => Stage is DealStage.Completed or DealStage.Cancelled;

    public static bool HoldsApartment(DealStage stage) => stage is >= DealStage.Booking and <= DealStage.Completed;
    public static bool SellsApartment(DealStage stage) => stage is >= DealStage.Contract and <= DealStage.Completed;

    public void SetPrice(decimal price, Currency currency, decimal discount, string? discountReason)
    {
        if (discount < 0 || discount >= price + FinishPrice + RenovationPrice)
            throw new BusinessRuleException("Скидка должна быть не меньше нуля и меньше цены");
        if (discount > 0 && string.IsNullOrWhiteSpace(discountReason))
            throw new BusinessRuleException("Укажите причину скидки");

        // price — цена квартиры; выбранная отделка остаётся сверху.
        Price = price + FinishPrice + RenovationPrice;
        Currency = currency;
        Discount = discount;
        DiscountReason = discount > 0 ? discountReason!.Trim() : null;
    }

    public void ChangeStage(DealStage target, string? reason, Apartment apartment)
    {
        if (IsClosed)
            throw new BusinessRuleException("Сделка закрыта, этап менять нельзя");
        if (target == Stage)
            throw new BusinessRuleException("Сделка уже на этом этапе");

        var backward = target == DealStage.Cancelled || target < Stage;
        if (backward && string.IsNullOrWhiteSpace(reason))
            throw new BusinessRuleException("Для возврата сделки на прошлый этап или отмены укажите причину");

        ApplyApartmentStatus(target, apartment);
        Stage = target;
        StageReason = string.IsNullOrWhiteSpace(reason) ? null : reason.Trim();
    }

    private void ApplyApartmentStatus(DealStage target, Apartment apartment)
    {
        var wasHeld = HoldsApartment(Stage);

        if (SellsApartment(target))
        {
            if (apartment.Status != ApartmentStatus.Sold)
                apartment.Sell();
        }
        else if (HoldsApartment(target))
        {
            if (apartment.Status == ApartmentStatus.Sold)
                apartment.RevertSale();
            else if (apartment.Status != ApartmentStatus.Booked)
                apartment.Book();
        }
        else if (wasHeld)
        {
            if (apartment.Status == ApartmentStatus.Sold)
                apartment.RevertSale();
            apartment.ReleaseBooking();
        }
    }
}
