using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;

namespace Sitora.Domain.Entities;

public class Booking : BaseEntity
{
    // Срок брони по умолчанию; организация задаёт свой в условиях документов (Organization.Documents.BookingHours).
    public static readonly TimeSpan Duration = TimeSpan.FromHours(48);

    public static TimeSpan DurationFor(int? hours) => hours is > 0 ? TimeSpan.FromHours(hours.Value) : Duration;

    public Guid ApartmentId { get; set; }
    public Apartment Apartment { get; set; } = null!;
    public Guid? CustomerId { get; set; }
    public Customer? Customer { get; set; }
    public Guid? LeadId { get; set; }
    public Lead? Lead { get; set; }

    // IP-адрес гостя или покупателя, забронировавшего с сайта (у брони менеджера — null): по нему ограничивается
    // число активных броней с одного адреса, чтобы один человек не снял с продажи весь дом.
    public string? ClientIp { get; set; }

    // Бронь сделал сотрудник (менеджер или руководитель): сама по сроку не истекает (ExpireBookingsJob её пропускает),
    // снять её может только Owner или ObjectAdmin с причиной. Бронь с сайта (гость или покупатель) — false, истекает сама.
    // Брони до этого поля остались false: их судьба прежняя (docs/DECISIONS.md, «Блок проданных»).
    public bool CreatedByStaff { get; set; }

    // Истекает ли бронь сама по сроку.
    public bool ExpiresByItself => !CreatedByStaff;

    public DateTime ExpiresAt { get; set; }
    public BookingStatus Status { get; private set; } = BookingStatus.Active;
    public string? CancelReason { get; private set; }

    public void Extend(DateTime now, TimeSpan? duration = null)
    {
        EnsureActive();
        ExpiresAt = (ExpiresAt > now ? ExpiresAt : now).Add(duration ?? Duration);
    }

    public void Cancel(string reason)
    {
        EnsureActive();
        Status = BookingStatus.Cancelled;
        CancelReason = reason;
    }

    public void Expire()
    {
        EnsureActive();
        Status = BookingStatus.Expired;
    }

    public void Convert()
    {
        EnsureActive();
        Status = BookingStatus.Converted;
    }

    private void EnsureActive()
    {
        if (Status != BookingStatus.Active)
            throw new BusinessRuleException("Бронь уже не активна");
    }
}
