using Sitora.Domain.Enums;

namespace Sitora.Domain.Entities;

// Документ: загруженный сотрудником файл, договор из шаблона (ContractService) или документ системы
// (OfficialDocumentService: подтверждение брони, уведомление о долге, справка, акт, расторжение).
// Принадлежит сделке, а подтверждение брони до сделки — брони (DealId пуст). Организация и дом записаны в самом
// документе: по ним работают фильтры доступа и страница проверки /verify.
public class Document : BaseEntity
{
    public Guid? DealId { get; set; }
    public Deal? Deal { get; set; }
    public Guid? BookingId { get; set; }
    public Booking? Booking { get; set; }
    public Guid OrganizationId { get; set; }
    public Guid? BuildingId { get; set; }

    public DocumentType Type { get; set; }

    public string FileKey { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public DateTime? SignedAt { get; set; }
    public Guid? UploadedById { get; set; }
    // Страниц в PDF (из самого файла при загрузке); null — не PDF или число не определилось (тогда не считается).
    public int? PageCount { get; set; }

    // Договор из шаблона (ContractService): вид, шаблон и его версия. У загруженного вручную документа — null.
    public ContractKind? ContractKind { get; set; }
    // Номер документа: договор — по маске шаблона, документ системы — по серии («БР-2026-0001»). Повторное создание —
    // тот же номер, версия + 1, прежняя версия — «заменён».
    public string? ContractNumber { get; set; }
    public Guid? TemplateId { get; set; }
    public int? TemplateVersion { get; set; }
    public int? Version { get; set; }

    // Язык документа (ru / tg), дата документа, код проверки для QR (/verify/{код}) и статус на странице проверки.
    public string? Lang { get; set; }
    public DateOnly? DocumentDate { get; set; }
    public string? VerifyCode { get; set; }
    public DocumentStatus Status { get; set; } = DocumentStatus.Valid;
    // Серия версий: документы одной серии — версии одного документа (тот же номер).
    public string? SeriesKey { get; set; }
    // Ключ автоматического создания («booking:…», «debt:…»): уникален в организации — триггер создаёт ровно один документ.
    public string? TriggerKey { get; set; }
    // Снимок условий сделки на дату документа (договор, доп. соглашение, акт): цена, площадь, срок, график — JSON.
    // По нему доп. соглашение показывает «было / стало».
    public string? Snapshot { get; set; }
}
