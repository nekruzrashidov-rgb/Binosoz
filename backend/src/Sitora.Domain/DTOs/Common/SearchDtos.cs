namespace Sitora.Domain.DTOs.Common;

// Поиск Ctrl+K в CRM: Kind — customer, apartment, deal, document; DealId — что открыть (сделка клиента или документа).
// Квартира: Building, Floor и Status отдельно — подпись на языке страницы собирает сайт.
public record SearchHit(string Kind, Guid Id, string Title, string? Subtitle, Guid? DealId, Guid? BuildingId,
    string? Building = null, int? Floor = null, string? Status = null);
