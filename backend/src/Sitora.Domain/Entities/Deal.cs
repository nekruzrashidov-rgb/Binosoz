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
    // Сделка на объединение квартир: одна на все его квартиры (ApartmentId — первая); статус меняется у всех сразу.
    public Guid? MergeId { get; set; }

    public DealStage Stage { get; private set; } = DealStage.Lead;
    public string? StageReason { get; private set; }
    public decimal Price { get; private set; }
    public decimal Discount { get; private set; }
    public string? DiscountReason { get; private set; }
    public Currency Currency { get; private set; } = Currency.TJS;

    public decimal FinalPrice => Price - Discount;
    public bool IsClosed => Stage is DealStage.Completed or DealStage.Cancelled;

    public static bool HoldsApartment(DealStage stage) => stage is >= DealStage.Booking and <= DealStage.Completed;
    public static bool SellsApartment(DealStage stage) => stage is >= DealStage.Contract and <= DealStage.Completed;

    public void SetPrice(decimal price, Currency currency, decimal discount, string? discountReason)
    {
        if (discount < 0 || discount >= price)
            throw new BusinessRuleException("Скидка должна быть не меньше нуля и меньше цены");
        if (discount > 0 && string.IsNullOrWhiteSpace(discountReason))
            throw new BusinessRuleException("Укажите причину скидки");

        Price = price;
        Currency = currency;
        Discount = discount;
        DiscountReason = discount > 0 ? discountReason!.Trim() : null;
    }

    public void ChangeStage(DealStage target, string? reason, Apartment apartment) => ChangeStage(target, reason, [apartment]);

    // Этап сделки на объединение квартир: статус меняется у каждой квартиры объединения (только методами Apartment).
    public void ChangeStage(DealStage target, string? reason, IReadOnlyList<Apartment> apartments)
    {
        if (IsClosed)
            throw new BusinessRuleException("Сделка закрыта, этап менять нельзя");
        if (target == Stage)
            throw new BusinessRuleException("Сделка уже на этом этапе");

        var backward = target == DealStage.Cancelled || target < Stage;
        if (backward && string.IsNullOrWhiteSpace(reason))
            throw new BusinessRuleException("Для возврата сделки на прошлый этап или отмены укажите причину");

        foreach (var apartment in apartments)
            ApplyApartmentStatus(target, apartment);
        Stage = target;
        StageReason = string.IsNullOrWhiteSpace(reason) ? null : reason.Trim();
    }

    // Квартира, добавленная к сделке (покупатель объединил её с купленной, PR Б PROMPT_PLANHO_GUNOGUN): статус — как у сделки.
    public void TakeApartment(Apartment apartment)
    {
        if (IsClosed)
            throw new BusinessRuleException("Сделка закрыта, этап менять нельзя");
        if (SellsApartment(Stage)) apartment.Sell();
        else if (HoldsApartment(Stage)) apartment.Book();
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
