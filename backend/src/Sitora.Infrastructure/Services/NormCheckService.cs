using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.Entities;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// Отчёт «Проверка норм»: дом с квартирами — из базы, расчёт — NormCheck (Domain), ничего не сохраняется.
public sealed class NormCheckService(AppDbContext db, TimeProvider time) : INormCheckService
{
    private const string BuildingNotFound = "Дом не найден";
    private const string NoShape = "У этого дома нет формы — проверять нечего";

    public async Task<NormReportResponse> GetAsync(Guid buildingId, CancellationToken ct = default)
    {
        var (b, report) = await CheckAsync(buildingId, ct);
        var rules = Norms.Current.Rules.Select(r => new NormRuleResponse(r.Key, r.Unit, r.Op, r.Soft, r.Ru, r.Tg, r.En, Norms.Current.Sources[r.Source])).ToList();
        return new NormReportResponse(b.Id, b.NameRu, b.BlockCode, rules, report.House.Select(Row).ToList(),
            report.Entrances.Select(e => new NormEntranceResponse(e.Number, e.Rows.Select(Row).ToList())).ToList(),
            Worst(report.Flats), report.Flats.OrderBy(f => f.Number).Select(Flat).ToList());
    }

    public async Task<NormFlatDetailResponse> FlatAsync(Guid buildingId, Guid apartmentId, CancellationToken ct = default)
    {
        var (_, report) = await CheckAsync(buildingId, ct);
        var flat = report.Flats.FirstOrDefault(f => f.Id == apartmentId) ?? throw new NotFoundException("Квартира не найдена");
        return new NormFlatDetailResponse(Flat(flat), flat.Rows.Select(Row).ToList());
    }

    public async Task<PlanSheetFile> PdfAsync(Guid buildingId, string? lang, CancellationToken ct = default)
    {
        var data = await GetAsync(buildingId, ct);
        var org = await db.Buildings.AsNoTracking().Where(b => b.Id == buildingId).Select(b => b.Organization.Name).FirstAsync(ct);
        var l = lang is "tg" or "en" ? lang : "ru";
        var name = "norms" + (data.BlockCode is { } c && c.All(char.IsAsciiLetterOrDigit) ? "-" + c : "") + ".pdf";
        return new PlanSheetFile(NormSheet.Render(data, org, l, time.GetUtcNow().UtcDateTime), name);
    }

    // Соседние блоки берутся только ради тени: их видят и у руководителя одного дома, но в ответ они не попадают.
    private async Task<(Building Building, NormCheck.Report Report)> CheckAsync(Guid id, CancellationToken ct)
    {
        var b = await db.Buildings.AsNoTracking().Include(x => x.Floors).ThenInclude(f => f.Apartments).AsSplitQuery()
            .FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException(BuildingNotFound);
        if (b.Footprint is not { Count: >= 3 }) throw new BusinessRuleException(NoShape);
        var others = await db.Buildings.IgnoreQueryFilters().AsNoTracking()
            .Where(x => x.OrganizationId == b.OrganizationId && x.Id != id && x.Footprint != null && x.SitePosition != null).ToListAsync(ct);
        return (b, NormCheck.Of(b, b.SitePosition is null ? [] : others));
    }

    private static NormRowResponse Row(NormCheck.Row r) => new(r.Key, r.Need, r.Have, r.Ok, r.Note);

    private static NormFlatResponse Flat(NormCheck.Flat f) =>
        new(f.Id, f.Number, f.Floor, f.Entrance, f.Rooms, f.Area, f.Penthouse, f.Failed.ToList(), f.Rows.FirstOrDefault(r => r.Key == "sun")?.Have);

    // Худшая квартира правила: сначала нарушение, затем наименьший запас до порога.
    private static List<NormFlatRuleResponse> Worst(IReadOnlyList<NormCheck.Flat> flats) =>
        Norms.Current.Rules.Where(r => r.Scope == "flat").Select(rule =>
        {
            var all = flats.SelectMany(f => f.Rows.Where(r => r.Key == rule.Key).Select(r => (f.Number, Row: r))).ToList();
            if (all.Count == 0) return null;
            var (number, row) = all.MinBy(x => (x.Row.Ok == true ? 1 : 0, x.Row.Have is { } h ? (rule.Op == "max" ? x.Row.Need - h : h - x.Row.Need) : double.MinValue));
            return new NormFlatRuleResponse(rule.Key, row.Need, row.Have, row.Note, number, all.Count, all.Count(x => x.Row.Ok == false));
        }).OfType<NormFlatRuleResponse>().ToList();
}
