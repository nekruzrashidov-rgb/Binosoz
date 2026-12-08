using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Materials;

public record SaveMaterialRequest(string Name, MaterialUnit Unit, decimal Quantity, decimal PricePerUnit, Currency Currency = Currency.TJS, string? Supplier = null);

// Сотрудникам — с ценой; Amount = Quantity × PricePerUnit.
public record MaterialResponse(Guid Id, Guid ApartmentId, string Name, MaterialUnit Unit, decimal Quantity,
    decimal PricePerUnit, Currency Currency, decimal Amount, string? PhotoUrl, DateTime CreatedAt, string? Supplier = null);

// Покупателю — без цены и суммы: этих полей в ответе нет вообще.
public record CustomerMaterialResponse(Guid Id, string Name, MaterialUnit Unit, decimal Quantity, string? PhotoUrl);

// Стоимость по валютам: разные валюты не складываются.
public record MaterialCost(Currency Currency, decimal Amount);

// Итог по одному материалу (название + единица + валюта).
public record MaterialTotal(string Name, MaterialUnit Unit, decimal Quantity, Currency Currency, decimal Amount);

public record ApartmentMaterials(Guid ApartmentId, int Number, ApartmentKind Kind, string? BlockCode,
    IReadOnlyList<MaterialResponse> Materials, IReadOnlyList<MaterialCost> Cost);

public record FloorMaterials(Guid FloorId, int Number, IReadOnlyList<ApartmentMaterials> Apartments,
    IReadOnlyList<MaterialTotal> Totals, IReadOnlyList<MaterialCost> Cost);

// Только этажи и квартиры с материалами; пустой Floors — материалы ещё не внесены.
public record BuildingMaterialsResponse(Guid BuildingId, IReadOnlyList<FloorMaterials> Floors,
    IReadOnlyList<MaterialTotal> Totals, IReadOnlyList<MaterialCost> Cost);
