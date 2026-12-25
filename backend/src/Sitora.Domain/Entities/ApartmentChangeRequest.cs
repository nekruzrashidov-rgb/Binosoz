using Sitora.Domain.Exceptions;

namespace Sitora.Domain.Entities;

public enum ApartmentChangeRequestStatus
{
    Pending,
    Approved,
    Rejected
}

// «Запросить смену квартиры» (XONAI_MAN PR 1): покупатель передумал, менеджер просит перенести сделку на другую квартиру,
// а переносит Owner или ObjectAdmin (DealService.ChangeApartmentAsync). Заявка — история: кто, когда, почему и чем кончилось.
public class ApartmentChangeRequest : BaseEntity
{
    public const int ReasonMaxLength = 500;

    public Guid DealId { get; set; }
    public Deal Deal { get; set; } = null!;
    // Квартира сделки в момент заявки — «было»; новая — «стало».
    public Guid FromApartmentId { get; set; }
    public Guid ToApartmentId { get; set; }
    public Apartment ToApartment { get; set; } = null!;
    public string Reason { get; set; } = string.Empty;
    public Guid RequestedById { get; set; }

    public ApartmentChangeRequestStatus Status { get; private set; } = ApartmentChangeRequestStatus.Pending;
    public Guid? DecidedById { get; private set; }
    public DateTime? DecidedAt { get; private set; }
    public string? DecisionComment { get; private set; }

    public void Approve(Guid userId, DateTime now)
    {
        EnsurePending();
        (Status, DecidedById, DecidedAt) = (ApartmentChangeRequestStatus.Approved, userId, now);
    }

    public void Reject(Guid userId, DateTime now, string comment)
    {
        EnsurePending();
        if (string.IsNullOrWhiteSpace(comment))
            throw new BusinessRuleException("Укажите причину отказа");
        (Status, DecidedById, DecidedAt, DecisionComment) = (ApartmentChangeRequestStatus.Rejected, userId, now, comment.Trim());
    }

    private void EnsurePending()
    {
        if (Status != ApartmentChangeRequestStatus.Pending)
            throw new BusinessRuleException("Заявка на смену квартиры уже рассмотрена");
    }
}
