using Sitora.Domain.Enums;

namespace Sitora.Domain.Entities;

// Этап ремонта по заказу: замер → закупка материалов → черновые → чистовые → приёмка → принят (покупатель подписал акт).
// Отменён — заказ заменён новым согласованным вариантом (изменения после утверждения — только новым вариантом и новым ДС-).
public enum RenovationStage
{
    Measure,
    Purchase,
    Rough,
    Finishing,
    Acceptance,
    Done,
    Cancelled
}

// Заказ на ремонт для застройщика (KLASS_REMONT_RAQAM PR В): создаётся при согласовании варианта покупателя. Строки — снимок
// утверждённой сметы (комната, материал, количество из площадей сервера, цена, сумма); дальше застройщик ведёт этапы,
// назначает рабочих («Рабочие» дома), добавляет фото с датой. Приёмку подписывает покупатель в кабинете — акт РҚ- (один раз).
public class RenovationOrder : BaseEntity
{
    public Guid OrganizationId { get; set; }
    public Guid BuildingId { get; set; }
    public Guid DealId { get; set; }
    public Deal Deal { get; set; } = null!;
    public Guid ApartmentId { get; set; }
    public Apartment Apartment { get; set; } = null!;
    public Guid VariantId { get; set; }
    public RenovationVariant Variant { get; set; } = null!;
    public Guid CustomerId { get; set; }

    public RenovationStage Stage { get; set; } = RenovationStage.Measure;
    public DateTime StageChangedAt { get; set; }

    // Снимок сметы на момент утверждения покупателем (RenovationEstimateResponse, JSON) — не меняется.
    public string EstimateJson { get; set; } = "{}";
    public decimal Total { get; set; }
    public Currency Currency { get; set; } = Currency.TJS;

    // Срок окончания — задаёт застройщик.
    public DateOnly? DueDate { get; set; }
    public List<Guid> WorkerIds { get; set; } = [];

    // Лист закупки перенесён в CRM «Материалы» (ConstructionMaterial квартиры) — один раз.
    public DateTime? MaterialsAddedAt { get; set; }

    public DateTime? AcceptedAt { get; set; }
    public Guid? AcceptanceDocumentId { get; set; }

    public List<RenovationOrderPhoto> Photos { get; set; } = [];
}

// Фото этапа ремонта: дата съёмки (задаёт сотрудник, по умолчанию — день загрузки), файл в хранилище.
public class RenovationOrderPhoto : BaseEntity
{
    public const int CaptionMaxLength = 200;

    public Guid OrderId { get; set; }
    public RenovationOrder Order { get; set; } = null!;
    public RenovationStage Stage { get; set; }
    public DateOnly TakenOn { get; set; }
    public string? Caption { get; set; }
    public string FileKey { get; set; } = string.Empty;
    public string ContentType { get; set; } = "image/jpeg";
}
