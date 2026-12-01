using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Ai;

// 3D-помощник дома: Claude читает материалы застройщика (фото фасада, поэтажный план, описание) и предлагает этажность и
// квартиры типового этажа. Это только предложение: в базу ничего не пишется, пока человек не проверит и не нажмёт «Сохранить».

// Предложенное значение. NeedsReview — «проверьте вручную»: модель не уверена, значения нет на материалах, оно вне разумных
// границ или противоречит другим цифрам. Тогда Value = null (не подставляем приблизительное число молча), Note — почему.
public record ProposedInt(int? Value, bool NeedsReview, string? Note = null);

public record ProposedDecimal(decimal? Value, bool NeedsReview, string? Note = null);

// Квартира типового этажа: Slot — позиция по порядку обхода этажа (PlanSlot), Rooms 0 — студия, Area — общая площадь, м².
public record ProposedApartment(int Slot, ProposedInt Rooms, ProposedDecimal Area);

// Вход генератора планировок (PlanGenerator.Band/Generate, на сайте — S.geom.band и S.plans.generate) в том же виде, что
// plans-golden.json: контур этажа, глубина полосы квартир, площади и комнаты по слотам. FootprintEstimated — контура у дома
// нет, взят прямоугольник по сумме площадей (только для превью, фасад задаёт человек).
public record PlanInput(double Depth, double[][] Footprint, double[] Areas, int[] Rooms, bool FootprintEstimated);

public record Building3dProposal(
    ProposedInt FloorsCount,
    ProposedInt FirstResidentialFloor,
    ProposedInt ApartmentsPerFloor,
    ProposedDecimal FloorHeight,
    IReadOnlyList<ProposedApartment> Apartments,
    IReadOnlyList<string> Warnings,
    // null — пока есть квартиры без площади или комнат: превью строится, когда человек их заполнит.
    PlanInput? Plan,
    // Сколько разборов осталось у организации сегодня (лимит Claude:Building3dDailyLimit).
    int RemainingToday);

// «Сохранить» после проверки человеком: этажи FirstResidentialFloor..FloorsCount, на каждом — квартиры типового этажа.
// Confirmed — явное подтверждение; без него ничего не сохраняется. Цена за м² — только от человека (модель её не знает).
public record ApplyBuilding3dRequest(
    int FloorsCount,
    int FirstResidentialFloor,
    decimal? FloorHeight,
    decimal PricePerM2,
    Currency? Currency,
    IReadOnlyList<ApplyApartment> Apartments,
    bool Confirmed);

public record ApplyApartment(int Slot, int Rooms, decimal Area);

public record ApplyBuilding3dResult(Guid BuildingId, int FloorsCreated, int ApartmentsCreated, bool IsPublished);
