using Sitora.Domain.Enums;

namespace Sitora.Domain.Entities;

// Объединение квартир (PROMPT_PLANHO_GUNOGUN, PR Б): 2–3 соседние квартиры одного этажа (общая стена) или две одна над
// другой (двухуровневая, с местом лестницы). Задаёт застройщик (руководители) у дома с включённым Building.AllowMerge.
// Площадь — сумма площадей квартир из базы, цена — сумма их цен плюс Adjustment (доплата > 0, скидка < 0) отдельной
// строкой; валюта — общая валюта квартир. Бронь и сделка на объединение — одни на все квартиры (Booking/Deal.MergeId).
public class ApartmentMerge : BaseEntity
{
    public Guid BuildingId { get; set; }
    public Building Building { get; set; } = null!;
    // Квартиры объединения, по порядку: у горизонтального — вдоль этажа, у двухуровневого — нижняя, потом верхняя.
    public List<Guid> ApartmentIds { get; set; } = [];
    public MergeKind Kind { get; set; }
    // Место лестницы двухуровневой квартиры: точка в плане квартиры (м, x вдоль фасада, y от фасада); у горизонтальной — нет.
    public double? StairX { get; set; }
    public double? StairY { get; set; }
    public decimal Adjustment { get; set; }
    public string? AdjustmentReason { get; set; }
}
