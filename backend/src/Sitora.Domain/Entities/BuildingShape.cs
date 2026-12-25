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

// Два крыла блока (PROMPT_RICH_TOWER_MAKSIMUM, решение владельца 25.12): каждое — своя секция со своим подъездом, между ними
// ядро шириной Core на крыло; правое крыло сдвинуто назад на Shift. Метры, оси контура блока (Footprint). Раскладка рядов —
// данные, порядок позиций её не определяет. Геометрия — WingMath и S.geom.wingSection на сайте.
public class BuildingWings
{
    // x границы левого крыла и ядра.
    public double CoreX { get; set; }
    public double Core { get; set; }
    public double Shift { get; set; }
    public double Corridor { get; set; }
    public WingSlab? Slab { get; set; }
    // Раскладка с этажа FromFloor и выше (магазины, типовой этаж, пентхаусы).
    public List<WingFloor> Floors { get; set; } = [];
}

// Волна плит перекрытия: вылет = Base + Amp·(0,5 + 0,5·sin(…)), четыре формы по этажам Order.
public class WingSlab
{
    public int FromFloor { get; set; }
    public double Base { get; set; }
    public double Amp { get; set; }
    // Волн на длину крыла; выпуск плиты за торец и к ядру; радиус скругления углов.
    public double Waves { get; set; }
    public double End { get; set; }
    public double Inner { get; set; }
    public double Radius { get; set; }
    // Сдвиг фазы: между формами, у правого крыла, у заднего фасада.
    public double Step { get; set; }
    public double RightPhase { get; set; }
    public double BackPhase { get; set; }
    public int[] Order { get; set; } = [];
}

public class WingFloor
{
    public int FromFloor { get; set; }
    // Глубина ряда, м; у крыла без заднего ряда (магазины) — глубина всего крыла.
    public double Depth { get; set; }
    // Левое (подъезд 1) и правое (подъезд 2) крыло.
    public List<WingRows> Wings { get; set; } = [];
}

public class WingRows
{
    public double Width { get; set; }
    // Позиции квартир (PlanSlot) от торца крыла к ядру: ряд главного фасада и задний ряд.
    public int[] Front { get; set; } = [];
    public int[] Back { get; set; } = [];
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
