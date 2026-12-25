namespace Sitora.Domain.Entities;

// Место блока на общем участке ЖК (метры): сдвиг начала координат его контура и поворот по часовой стрелке.
public class SitePlacement
{
    public double X { get; set; }
    public double Y { get; set; }
    public double RotationDeg { get; set; }
}

// Уступ: с этажа FromFloor и выше — контур меньше основного (террасы на крыше уступа).
public class BuildingSetback
{
    public int FromFloor { get; set; }
    public List<double[]> Footprint { get; set; } = [];
    // Глубина полосы квартир этих этажей, м (пентхаусы глубже типовых); не задано — FloorPlanMath.PenthouseDepth.
    public double? PlanDepth { get; set; }
}

// План общего участка ЖК (метры, те же оси, что у SitePosition блоков): контур участка и зоны двора. Зона рисуется на сайте
// только если её удобство есть в Amenities хотя бы одного блока (честные данные): площадка — playground, поле —
// football_field, рампа паркинга — underground_parking; дорожки и газон — без условия.
public class SitePlan
{
    public List<double[]> Boundary { get; set; } = [];
    public List<SiteZone> Zones { get; set; } = [];
    // Мин. расстояние от детской площадки до дороги, въезда и рампы, м (PROMPT_GENPLAN_PODYEZD): значение по нормам задаёт
    // застройщик; не задано — проверки нет (не придумываем).
    public double? PlaygroundMinDistanceM { get; set; }
}

public class SiteZone
{
    // playground | football_field | parking_ramp | path | lawn | road (дорога, с названием улицы) | driveway (въезд) |
    // sidewalk | entrance (вход в подъезд) | construction (стройплощадка, с датой «до») | parking_surface | fence
    public string Kind { get; set; } = string.Empty;
    public List<double[]> Polygon { get; set; } = [];
    // Название улицы у дороги (ru/tg/en) и признак главной дороги; у остальных зон — пусто.
    public string? NameRu { get; set; }
    public string? NameTg { get; set; }
    public string? NameEn { get; set; }
    public bool Main { get; set; }
    // Стройплощадка — до этой даты.
    public DateOnly? Until { get; set; }
}
