using System.Globalization;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// План квартиры из геометрии дома — тот же, что рисуют сайт и plan.pdf (PlanGenerator): комнаты и площади для экспликации
// в договоре. Планировка застройщика (CRM → «Планировки») важнее: её экспликация — из неё.
public static class ApartmentPlans
{
    private static readonly JsonSerializerOptions Web = new(JsonSerializerDefaults.Web);

    // Экспликация квартир договора одним предложением; пусто — если у квартиры нет ни планировки, ни формы дома (ничего не
    // выдумываем: у магазина и машино-места комнат нет).
    public static async Task<string> ExplicationAsync(AppDbContext db, Building building, IReadOnlyList<Guid> apartmentIds, string lang, CancellationToken ct)
    {
        var apts = await db.Apartments.AsNoTracking().IgnoreQueryFilters().Where(a => apartmentIds.Contains(a.Id))
            .Select(a => new { a.Id, a.Number, a.Rooms, a.Area, a.PlanSlot, a.Kind, a.LayoutCode, a.FloorId, Floor = a.Floor.Number }).ToListAsync(ct);
        var parts = new List<string>();
        var concept = false;
        foreach (var a in apartmentIds.Select(id => apts.FirstOrDefault(x => x.Id == id)))
        {
            if (a is null || a.Kind is not (ApartmentKind.Residential or ApartmentKind.Penthouse)) return "";
            var rooms = new List<(string Name, decimal Area)>();
            var layout = a.LayoutCode is null ? null : await db.Layouts.AsNoTracking().IgnoreQueryFilters()
                .Where(l => l.OrganizationId == building.OrganizationId && l.Code == a.LayoutCode).Select(l => new { l.Explication }).FirstOrDefaultAsync(ct);
            if (layout is not null)
            {
                if (string.IsNullOrEmpty(layout.Explication)) return "";
                rooms.AddRange((JsonSerializer.Deserialize<List<ExplicationRoom>>(layout.Explication, Web) ?? []).Select(r => (r.Name, r.Area)));
            }
            else if (BuildingTourMath.FootprintOf(building, a.Floor) is { } footprint)
            {
                var units = await db.Apartments.AsNoTracking().IgnoreQueryFilters().Where(x => x.FloorId == a.FloorId
                        && (x.Kind == ApartmentKind.Residential || x.Kind == ApartmentKind.Penthouse)).OrderBy(x => x.PlanSlot).Select(x => new { x.PlanSlot, x.Area }).ToListAsync(ct);
                var bands = PlanGenerator.Band(footprint, BuildingTourMath.DepthOf(building, a.Floor), units.Select(u => (double)u.Area).ToArray(), WingMath.Of(building, a.Floor));
                var i = units.FindIndex(u => u.PlanSlot == a.PlanSlot);
                if (i < 0 || i >= bands.Count) return "";
                var variants = PlanGenerator.Variants(bands[i], a.Rooms, i);
                if (variants.Count == 0) return "";
                var plan = variants[PlanGenerator.LayoutOf(a.LayoutCode, a.Floor, i, variants.Count) - 1];
                rooms.AddRange(Areas(plan.Rooms.Select(r => r.Area).ToList(), a.Area).Zip(plan.Rooms, (area, r) => (MergeSheet.RoomName(lang, r.Key), area)));
                concept = true;
            }
            if (rooms.Count == 0) return "";
            var list = string.Join("; ", rooms.Select(r => $"{Lower(r.Name)} — {Num(r.Area, lang)} {(lang == "en" ? "m²" : "м²")}"));
            parts.Add(apartmentIds.Count == 1 ? list : $"{UnitNames.Full(null, a.Kind, a.Number, lang)}: {list}");
        }
        if (parts.Count == 0) return "";
        var head = (lang, concept) switch
        {
            ("tg", true) => "Экспликатсияи ҳуҷраҳо (аз рӯи консепсияи тарҳ; масоҳати ниҳоӣ — аз рӯи ченкунӣ): ",
            ("tg", false) => "Экспликатсияи ҳуҷраҳо: ",
            ("en", true) => "Room schedule (by the concept layout; the final areas are by measurement): ",
            ("en", false) => "Room schedule: ",
            (_, true) => "Экспликация помещений (по концепции планировки; окончательные площади — по обмеру): ",
            _ => "Экспликация помещений: ",
        };
        return head + string.Join(". ", parts) + ".";
    }

    // Площади комнат до сотых с суммой ровно в площадь квартиры: сотые, потерянные на округлении, получает самая большая комната.
    public static IReadOnlyList<decimal> Areas(IReadOnlyList<double> rooms, decimal total)
    {
        var sum = rooms.Sum();
        if (sum <= 0) return [];
        var k = (double)total / sum;
        var list = rooms.Select(r => Math.Round((decimal)(r * k), 2, MidpointRounding.AwayFromZero)).ToList();
        list[list.IndexOf(list.Max())] += total - list.Sum();
        return list;
    }

    private static string Num(decimal v, string lang) => v.ToString("0.00", lang == "en" ? CultureInfo.InvariantCulture : CultureInfo.GetCultureInfo("ru-RU"));

    private static string Lower(string s) => s.Length == 0 || (s.Length > 1 && char.IsUpper(s[1])) ? s : char.ToLowerInvariant(s[0]) + s[1..];
}
