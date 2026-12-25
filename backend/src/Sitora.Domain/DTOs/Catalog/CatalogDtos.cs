using System.Text.Json.Serialization;
using Sitora.Domain.DTOs.Settings;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Catalog;

// Name и Description — на языке запроса (Accept-Language), для tg без перевода описания — русский текст.
public record BuildingResponse(
    Guid Id,
    string Name,
    string NameRu,
    string NameTg,
    string Address,
    int FloorsCount,
    string? Description,
    string? DescriptionRu,
    string? DescriptionTg,
    string? ModelUrl,
    int TotalApartments,
    int FreeApartments,
    int? CompletionYear = null,
    int? PlannedApartments = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] BuildingEcoResponse? Eco = null,
    // Данные застройщика помечены как демонстрационные (на сайте — бейдж «Демо-данные»).
    bool IsDemo = false,
    // Удобства дома (ключи BuildingAmenities); пустой список в JSON не попадает.
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] IReadOnlyList<string>? Amenities = null,
    // Условия рассрочки застройщика; не заданы — поля нет.
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] InstallmentTermsResponse? Installment = null,
    // Точка дома на карте и высота этажа (м); не заданы — полей нет (на сайте нет окружения, высота — оценка 3,0 м).
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? Latitude = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? Longitude = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? FloorHeight = null,
    // Английские название и описание (A-10): не заданы — полей нет, сайт на EN показывает русский текст с пометкой.
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? NameEn = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? DescriptionEn = null,
    // Блок ЖК: буква, порядок, контур в плане (м; точка [x, y] или [x, y, r]), место на участке, уступы. Не заданы — полей нет.
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? BlockCode = null,
    int SortOrder = 0,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] List<double[]>? Footprint = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] SitePlacement? SitePosition = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] List<BuildingSetback>? Setbacks = null,
    // Правило цены блока: ступени по этажам, цена м² пентхаусов, валюта каталога; не задано — полей нет.
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] List<PriceStep>? PriceSteps = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? PenthousePricePerM2 = null,
    Currency PriceCurrency = Currency.TJS,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? CommercialPricePerM2 = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? ParkingSpotPrice = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] int? ElevatorsCount = null,
    // Коммерческих помещений и машино-мест (TotalApartments — только квартиры и пентхаусы).
    int CommercialUnits = 0,
    int ParkingSpots = 0,
    // Дом на публичном сайте; false — скрыт (сотрудники видят его в CRM с пометкой).
    bool IsPublished = true,
    // Дата ввода в эксплуатацию; не задана — поля нет (акт приёма-передачи не формируется).
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] DateOnly? CommissionedOn = null,
    // Для договора: разрешение на строительство, описание объекта, состояние при передаче (сотрудникам; на сайте — тоже честно).
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] Sitora.Domain.DTOs.Documents.BuildingContractInfoDto? ContractInfo = null,
    // Ответы покупателю в 3D-туре: только заданные поля; ничего не задано и коридор не посчитан — поля нет.
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] BuildingTourResponse? Tour = null,
    // Класс квартир дома по умолчанию (KLASS_REMONT_RAQAM, PR Б); не задан — поля нет.
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] ApartmentClass? DefaultClass = null);

// Параметры дома для 3D-тура (GET дома — поле tour). null в JSON не попадает. CorridorLengthM — считается из геометрии
// этажа (оценка, сайт так и пишет); VerifiedAt — когда руководитель отметил «Проверено» (для CRM).
public record BuildingTourResponse(
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] int? FacadeAzimuthDeg,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] int? EntrancesCount,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] int? LiftsPerEntrance,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] int? FreightLiftsPerEntrance,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] StairType? StairType,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] bool? CorridorHasWindow,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? CeilingHeightM,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] bool? ParkingUnderground,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] int? ParkingSpaces,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] CardinalSide? ParkingEntranceSide,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] bool? GroundFloorCommercial,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? CorridorLengthM,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] DateTime? VerifiedAt)
{
    [JsonIgnore]
    public bool IsEmpty => FacadeAzimuthDeg is null && EntrancesCount is null && LiftsPerEntrance is null && FreightLiftsPerEntrance is null
        && StairType is null && CorridorHasWindow is null && CeilingHeightM is null && ParkingUnderground is null && ParkingSpaces is null
        && ParkingEntranceSide is null && GroundFloorCommercial is null && CorridorLengthM is null;
}

// PUT /buildings/{id}/tour: параметры целиком; пустое — «не задано». Сохранение снимает отметку «Проверено».
public record SaveBuildingTourRequest(
    int? FacadeAzimuthDeg = null,
    int? EntrancesCount = null,
    int? LiftsPerEntrance = null,
    int? FreightLiftsPerEntrance = null,
    StairType? StairType = null,
    bool? CorridorHasWindow = null,
    decimal? CeilingHeightM = null,
    bool? ParkingUnderground = null,
    int? ParkingSpaces = null,
    CardinalSide? ParkingEntranceSide = null,
    bool? GroundFloorCommercial = null);

// PUT /buildings/{id}/commissioning: дата ввода дома в эксплуатацию (null — снять).
public record CommissioningRequest(DateOnly? CommissionedOn);

// PUT /buildings/{id}/published: показать дом на сайте или скрыть (сделки, графики и платежи не меняются).
public record SetPublishedRequest(bool IsPublished);

// PUT /buildings/{id}/price-rule: правило целиком (валюта, ступени, цена м² пентхаусов); квартиры не меняет.
public record SavePriceRuleRequest(Currency Currency = Currency.TJS, List<PriceStep>? Steps = null, decimal? PenthousePricePerM2 = null,
    decimal? CommercialPricePerM2 = null, decimal? ParkingSpotPrice = null);

// POST /buildings/{id}/price-rule/apply: сколько свободных квартир получили новую цену и сколько не тронуто
// (бронь, продажа, «под запрос» или цена не изменилась).
public record ApplyPriceRuleResponse(int Updated, int Unchanged, int Skipped);

// PUT /buildings/{id}/shape: блок ЖК целиком. Пустой контур — «не блок» (сайт рисует обычный дом), места и уступов тогда нет.
public record SaveBuildingShapeRequest(
    string? BlockCode = null,
    int SortOrder = 0,
    List<double[]>? Footprint = null,
    SitePlacement? SitePosition = null,
    List<BuildingSetback>? Setbacks = null);

// PUT /owner/site-plan: план участка ЖК целиком; пустой контур — плана нет.
public record SaveSitePlanRequest(List<double[]>? Boundary = null, List<SiteZone>? Zones = null);

// PUT /buildings/{id}/location: координаты задаются парой (обе или ни одной), пустое значение — «не задано».
public record SaveBuildingLocationRequest(decimal? Latitude = null, decimal? Longitude = null, decimal? FloorHeight = null);

// PUT /buildings/{id}/amenities: весь список целиком (ключи BuildingAmenities); пустой — удобств на сайте нет.
public record SaveBuildingAmenitiesRequest(List<string>? Amenities = null);

// Эко-паспорт в ответе: только заполненные поля (null в JSON не попадает); весь объект — только если что-то заполнено.
// WallInsulation и Windows — на языке запроса; Ru/Tg — для формы в CRM.
public record BuildingEcoResponse(
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] EnergyClass? EnergyClass,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? WallInsulation,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? WallInsulationRu,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? WallInsulationTg,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? Windows,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? WindowsRu,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? WindowsTg,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? SolarPanelsKw,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] bool? HasHeatMeters,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] bool? HasWaterMeters,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] bool? HasLedCommonAreas,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] bool? HasEvCharging,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] bool? HasRainwaterReuse,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] bool? HasWasteSorting,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? GreenAreaM2,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] HeatingType? HeatingType,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? EstimatedKwhPerM2Year,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? WallInsulationEn = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? WindowsEn = null)
{
    public bool IsEmpty => this == new BuildingEcoResponse(null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null);
}

// PUT /buildings/{id}/eco: весь паспорт целиком; пустые поля — «не заполнено».
public record SaveBuildingEcoRequest(
    EnergyClass? EnergyClass = null,
    string? WallInsulationRu = null,
    string? WallInsulationTg = null,
    string? WindowsRu = null,
    string? WindowsTg = null,
    decimal? SolarPanelsKw = null,
    bool? HasHeatMeters = null,
    bool? HasWaterMeters = null,
    bool? HasLedCommonAreas = null,
    bool? HasEvCharging = null,
    bool? HasRainwaterReuse = null,
    bool? HasWasteSorting = null,
    decimal? GreenAreaM2 = null,
    HeatingType? HeatingType = null,
    decimal? EstimatedKwhPerM2Year = null,
    string? WallInsulationEn = null,
    string? WindowsEn = null);

public record FloorResponse(
    Guid Id,
    Guid BuildingId,
    int Number,
    bool IsCommercial,
    string? PlanImageUrl,
    int TotalApartments,
    int FreeApartments,
    // Подземный этаж паркинга (−1, −2).
    bool IsParking = false);

public record ApartmentResponse(
    Guid Id,
    Guid FloorId,
    Guid BuildingId,
    int FloorNumber,
    int Number,
    int Rooms,
    decimal Area,
    decimal PricePerM2,
    decimal Price,
    Currency Currency,
    ApartmentStatus Status,
    int PlanSlot,
    string? Model3dId,
    ApartmentKind Kind = ApartmentKind.Residential,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? TerraceArea = null,
    // Блок ЖК («A»): номер для людей — «Блок A, кв. 45», кратко «A-45» (UnitNames); у дома без блока — null.
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? BlockCode = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? LayoutCode = null,
    // Окна квартиры и их стороны света — считаются из геометрии планировки (BuildingTourMath), не хранятся. Нет контура
    // блока — полей нет; нет азимута фасада у дома — нет сторон (число окон есть).
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] int? Windows = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] IReadOnlyList<string>? WindowSides = null,
    // Постоянный код квартиры (UnitCodes, «RT-A-12-05»).
    string? Code = null,
    // Закрыта: продана или оплачена (KLASS_REMONT_RAQAM, PR А). Гостю такая квартира приходит только в «карте дома» — серой «Продана».
    bool IsClosed = false,
    // Уровень отделки открытой сделки на квартире — только сотруднику (фильтр и цвет в CRM, XONAI_MAN PR 3).
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? FinishName = null,
    // Класс квартиры: свой или класс дома по умолчанию (KLASS_REMONT_RAQAM, PR Б); OwnClass — только свой (для CRM).
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] ApartmentClass? Class = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] ApartmentClass? OwnClass = null);

// Описание класса организации (для сайта — на языке запроса, только заполненные; для CRM — все три языка).
public record ApartmentClassInfoResponse(ApartmentClass Class, string? Description, string? DescriptionRu, string? DescriptionTg, string? DescriptionEn);

public record SaveApartmentClassInfoRequest(ApartmentClass Class, string? DescriptionRu, string? DescriptionTg, string? DescriptionEn);

public record SetBuildingClassRequest(ApartmentClass? DefaultClass);

public record SetApartmentClassRequest(ApartmentClass? Class);

// Массово: класс квартирам выбранных этажей дома (null — «как у дома»).
public record AssignFloorsClassRequest(IReadOnlyList<Guid> FloorIds, ApartmentClass? Class);

// Продано по классам: сделки с договором и дальше, по действующему классу квартиры и валюте.
public record ClassSalesRow(ApartmentClass? Class, int Deals, decimal Sum, Currency Currency);

// Планировка застройщика: код, название, JSON в формате сайта (frontend/js/planirovki-data.js), когда изменена.
public record LayoutResponse(string Code, string Name, System.Text.Json.JsonElement Layout, DateTime UpdatedAt,
    // Экспликация помещений [{ name, area }]; не задана — поля нет.
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] IReadOnlyList<ExplicationRoom>? Explication = null);

public record ExplicationRoom(string Name, decimal Area);

// PUT /layouts/{code}: название и JSON планировки (контур, комнаты-многоугольники, двери, вход, балкон).
public record SaveLayoutRequest(string? Name, System.Text.Json.JsonElement Layout, IReadOnlyList<ExplicationRoom>? Explication = null);

public record SaveBuildingRequest(
    string NameRu,
    string NameTg,
    string Address,
    int FloorsCount,
    string? DescriptionRu,
    string? ModelUrl,
    string? DescriptionTg = null,
    int? CompletionYear = null,
    int? PlannedApartments = null,
    string? NameEn = null,
    string? DescriptionEn = null);

public record CreateFloorRequest(Guid BuildingId, int Number, string? PlanImageUrl);

public record UpdateFloorRequest(int Number, string? PlanImageUrl);

// PlanSlot — позиция на плане этажа (0–7), Model3dId — объект квартиры в 3D-модели (необязательно).
public record CreateApartmentRequest(Guid FloorId, int Number, int Rooms, decimal Area, decimal PricePerM2, int PlanSlot, string? Model3dId = null, string? LayoutCode = null);

public record UpdateApartmentRequest(int Number, int Rooms, decimal Area, decimal PricePerM2, int PlanSlot, string? Model3dId = null, string? LayoutCode = null);

public record SetOnRequestRequest(bool OnRequest);

public record ImportError(int Row, string Message);

public record ImportResult(int Created, int Updated, IReadOnlyList<ImportError> Errors)
{
    public bool Succeeded => Errors.Count == 0;
}

// План этажа: SVG, где каждая квартира — <rect id="apt-{apartmentId}">.
public record SaveFloorPlanRequest(string SvgTemplate);

// Занятые квартиры этажа для схемы «План» без загруженного чертежа (аудит 03.12, п. 32): сделка (не отменённая, последняя)
// и активная бронь — чтобы клик по проданной или забронированной квартире открывал карточку.
public record FloorOccupancyItem(Guid ApartmentId, Guid? DealId, Guid? BookingId);
