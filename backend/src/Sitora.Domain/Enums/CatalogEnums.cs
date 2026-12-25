namespace Sitora.Domain.Enums;

public enum ApartmentStatus
{
    Free,
    Booked,
    Sold,
    OnRequest
}

// Вид помещения: квартира, пентхаус (квартира последнего этажа), коммерческое помещение (магазин 1–2 этажа), машино-место
// подземного паркинга (−1/−2). Бронь, продажа и оплата — по одним правилам; «квартиры» в счётчиках — Residential и Penthouse.
public enum ApartmentKind
{
    Residential,
    Penthouse,
    Commercial,
    Parking
}

public enum Currency
{
    TJS,
    USD
}

// Лестница блока: закрытая незадымляемая (отдельная клетка с дверями) или открытая.
public enum StairType
{
    Enclosed,
    Open
}

// Сторона света (въезд в паркинг, окна квартир): север, восток, юг, запад.
public enum CardinalSide
{
    N,
    E,
    S,
    W
}

// Объединение квартир: соседние на этаже или одна над другой (двухуровневая).
public enum MergeKind
{
    Horizontal,
    Vertical,
}
