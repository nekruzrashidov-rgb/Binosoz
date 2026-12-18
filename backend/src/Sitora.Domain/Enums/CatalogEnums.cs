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

// Сторона света, куда выходят окна квартиры (шахматка владельца, карточка квартиры). Не задана — не показывается.
public enum ApartmentSide
{
    North,
    South,
    East,
    West
}

// Окна во двор или на улицу. Не задано — не показывается.
public enum ApartmentOutlook
{
    Courtyard,
    Street
}
