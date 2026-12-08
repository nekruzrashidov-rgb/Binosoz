using Sitora.Domain.Enums;

namespace Sitora.Domain.Entities;

// Стройматериал (масолеҳ), использованный в квартире. Сумма (Quantity × PricePerUnit) в базе не хранится — считается в ответе.
public class ConstructionMaterial : BaseEntity
{
    public Guid ApartmentId { get; set; }
    public Apartment Apartment { get; set; } = null!;

    public string Name { get; set; } = string.Empty;
    public MaterialUnit Unit { get; set; } = MaterialUnit.Piece;
    public decimal Quantity { get; set; }
    public decimal PricePerUnit { get; set; }
    public Currency Currency { get; set; } = Currency.TJS;
    // Поставщик (для акта приёма материалов); не указан — в акте «не указан».
    public string? Supplier { get; set; }

    // Фото в IFileStorage; null — ещё не загружено.
    public string? PhotoPath { get; set; }
    public string? PhotoContentType { get; set; }

    public decimal Amount => Math.Round(Quantity * PricePerUnit, 2, MidpointRounding.AwayFromZero);
}
