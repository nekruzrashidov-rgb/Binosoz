using Sitora.Domain.Common;

namespace Sitora.Domain.Interfaces;

// «Проверка норм» (PROMPT_RICH_TOWER_MAKSIMUM, этап 2): дом, подъезды и каждая квартира против порогов norms.json.
// Чужой дом или квартира — 404; дом без формы — 422 norms_no_shape. Это проверка концепта, не заключение экспертизы.
public interface INormCheckService
{
    Task<NormReportResponse> GetAsync(Guid buildingId, CancellationToken ct = default);

    Task<NormFlatDetailResponse> FlatAsync(Guid buildingId, Guid apartmentId, CancellationToken ct = default);

    Task<PlanSheetFile> PdfAsync(Guid buildingId, string? lang, CancellationToken ct = default);
}

// Правило: названия и источник — на трёх языках (сайт показывает язык сотрудника). Soft — не ошибка планировки, а сведение.
public sealed record NormRuleResponse(string Key, string Unit, string Op, bool Soft, string Ru, string Tg, string En, Norms.SourceName Source);

// Need — порог, Have — у нас (null — данных нет), Ok — null, когда сравнить не с чем. Note: estimate, techLayer, terrace,
// ключи комнат через запятую или «№ 12».
public sealed record NormRowResponse(string Key, double Need, double? Have, bool? Ok, string? Note);

public sealed record NormEntranceResponse(int Number, IReadOnlyList<NormRowResponse> Rows);

// Правило по всем квартирам: худшее значение и чья это квартира, сколько проверено и сколько не прошло.
public sealed record NormFlatRuleResponse(string Key, double Need, double? Have, string? Note, int WorstNumber, int Checked, int Failed);

public sealed record NormFlatResponse(Guid Id, int Number, int Floor, int? Entrance, int Rooms, double Area, bool Penthouse, IReadOnlyList<string> Failed, double? SunHours);

public sealed record NormFlatDetailResponse(NormFlatResponse Flat, IReadOnlyList<NormRowResponse> Rows);

public sealed record NormReportResponse(
    Guid BuildingId, string Building, string? BlockCode, IReadOnlyList<NormRuleResponse> Rules, IReadOnlyList<NormRowResponse> House,
    IReadOnlyList<NormEntranceResponse> Entrances, IReadOnlyList<NormFlatRuleResponse> FlatRules, IReadOnlyList<NormFlatResponse> Flats);
