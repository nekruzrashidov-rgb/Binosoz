using System.Globalization;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using QuestDocument = QuestPDF.Fluent.Document;

namespace Sitora.Infrastructure.Services;

// Где лежат чертежи: корень статики сайта (wwwroot; в разработке — frontend/).
public class PlanSheetOptions
{
    public string WebRoot { get; set; } = string.Empty;
}

// Листы чертежей в PDF (PROMPT_3D_BLENDER_FULL, этап 1). Чертежи и рендеры делают скрипты frontend/tools/blender из тех же
// данных, что у сайта; здесь они только собираются в PDF: квартира — её лист A3 со штампом (номер, этаж, дата), альбом —
// листы дома, типы квартир и рендеры. Квартира берёт чертёж по блоку, этажу и позиции (img/plans/manifest.json) и только
// если площадь и комнаты совпадают: планировку изменили в CRM — старый чертёж не выдаётся за её.
public sealed partial class PlanSheetService(AppDbContext db, IOptions<PlanSheetOptions> options, TimeProvider time, IMemoryCache cache) : IPlanSheetService
{
    private const string PlanNotFound = "Чертёж этой квартиры ещё не готов";
    private const string AlbumNotFound = "Альбом проекта ещё не собран";
    private static readonly string[] Langs = ["ru", "tg", "en"];
    private static readonly TimeZoneInfo Dushanbe = TimeZoneInfo.CreateCustomTimeZone("Asia/Dushanbe", TimeSpan.FromHours(5), "Dushanbe", "Dushanbe");

    static PlanSheetService()
    {
        QuestPDF.Settings.License = LicenseType.Community;
        QuestPDF.Settings.ThrowOnMissingTextGlyphs = false;
    }

    public async Task<PlanSheetFile> ApartmentPdfAsync(Guid apartmentId, string? lang, CancellationToken ct = default)
    {
        var l = Lang(lang);
        var apt = await db.Apartments.AsNoTracking().Where(a => a.Id == apartmentId)
            .Select(a => new { a.Number, a.Rooms, a.Area, a.PlanSlot, a.Kind, Floor = a.Floor.Number, a.Floor.Building.BlockCode, a.Floor.Building.OrganizationId })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Квартира не найдена");
        // Чертежи — одного застройщика (manifest.org): квартира другой организации с тем же блоком и площадью их не получает.
        if (apt.Kind is not (ApartmentKind.Residential or ApartmentKind.Penthouse) || apt.BlockCode is null || !await OwnsDrawingsAsync(apt.OrganizationId, ct))
            throw new NotFoundException(PlanNotFound);
        var key = Manifest().KeyOf(apt.BlockCode, apt.Floor, apt.PlanSlot, apt.Rooms, apt.Area) ?? throw new NotFoundException(PlanNotFound);
        var svg = Fill(await ReadAsync($"img/plans/{key}.{l}.svg", ct), apt.Number.ToString(CultureInfo.InvariantCulture), apt.Floor.ToString(CultureInfo.InvariantCulture));
        var pdf = QuestDocument.Create(c => SvgPage(c, svg)).WithMetadata(new DocumentMetadata { Title = Text(l, "flat") + " " + apt.Number }).GeneratePdf();
        return new PlanSheetFile(pdf, $"plan-{apt.BlockCode}-{apt.Number}.pdf");
    }

    public async Task<PlanSheetFile> AlbumPdfAsync(string? lang, CancellationToken ct = default)
    {
        var l = Lang(lang);
        var manifest = Manifest();
        // Дома руководителя (фильтры организации и домов в AppDbContext) и организация, чьи это чертежи.
        var own = await db.Buildings.AsNoTracking().Where(b => b.BlockCode != null).Select(b => new { b.OrganizationId, b.BlockCode, b.Address }).ToListAsync(ct);
        var mine = own.FirstOrDefault(b => manifest.Blocks.ContainsKey(b.BlockCode!));
        if (mine is null || !await OwnsDrawingsAsync(mine.OrganizationId, ct))
            throw new NotFoundException(AlbumNotFound);
        var org = mine.Address;
        var date = Today();
        var bytes = await cache.GetOrCreateAsync($"plan-album:{mine.OrganizationId}:{l}:{date}", async e =>
        {
            e.AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1);
            e.Size = 1;
            return await BuildAlbumAsync(l, manifest, org, ct);
        });
        return new PlanSheetFile(bytes!, $"rich-tower-album-{l}.pdf");
    }

    private async Task<byte[]> BuildAlbumAsync(string l, PlanManifest manifest, string address, CancellationToken ct)
    {
        var sheets = JsonSerializer.Deserialize<List<SheetInfo>>(await ReadAsync("img/estate/sheets.json", ct), Json) ?? [];
        var svgs = new Dictionary<string, string>();
        foreach (var s in sheets)
            svgs[s.Id] = Fill(await ReadAsync($"img/estate/{s.Id}.{l}.svg", ct), "—", "—");
        // Типы квартир: по одному чертежу на тип (студия, 1–4 комнаты, пентхаус) — первый по блоку и позиции.
        var types = manifest.Plans.Values.GroupBy(p => p.Kind == "Penthouse" ? 5 : Math.Min(4, p.Rooms)).OrderBy(g => g.Key)
            .Select(g => g.OrderBy(p => p.Block).ThenBy(p => p.Slot).First()).ToList();
        var typeSvgs = new List<string>();
        foreach (var p in types)
        {
            var floors = manifest.Blocks[p.Block].First(f => f.Slots.Contains(p.Key));
            typeSvgs.Add(Fill(await ReadAsync($"img/plans/{p.Key}.{l}.svg", ct), "—", floors.From == floors.To ? floors.From.ToString(CultureInfo.InvariantCulture) : $"{floors.From}–{floors.To}"));
        }
        var colour = new List<(byte[] Img, string Caption)>();
        foreach (var p in types)
            if (await TryReadBytesAsync($"img/plans/{p.Key}-1600.webp", ct) is { } b)
                colour.Add((b, Text(l, "block") + " " + p.Block + " · " + Area(p.Area, l)));
        var renders = new List<(byte[] Img, string Caption)>();
        foreach (var r in RenderOrder)
            if (await TryReadBytesAsync($"img/estate/house-{r}-2400.webp", ct) is { } b)
                renders.Add((b, Text(l, "r." + r)));
        var cover = await TryReadBytesAsync("img/estate/house-aerial-morning-2400.webp", ct);
        var facadeImgs = new Dictionary<string, List<byte[]>>();
        foreach (var code in manifest.Blocks.Keys)
        {
            var list = new List<byte[]>();
            for (var i = 1; i <= 4; i++)
                if (await TryReadBytesAsync($"img/estate/house-facade-{code}-{i}-1600.webp", ct) is { } b)
                    list.Add(b);
            facadeImgs[code] = list;
        }
        var date = Today();

        return QuestDocument.Create(c =>
        {
            // Обложка.
            c.Page(page =>
            {
                page.Size(PageSizes.A3.Landscape());
                page.Margin(0);
                page.Content().Layers(layers =>
                {
                    if (cover is not null)
                        layers.PrimaryLayer().Image(cover).FitUnproportionally();
                    else
                        layers.PrimaryLayer().Background(Colors.Grey.Lighten4);
                    layers.Layer().AlignBottom().Padding(36).Background(Colors.White).Padding(24).Column(col =>
                    {
                        col.Item().Text("Rich Tower").FontSize(40).Bold();
                        col.Item().Text(Text(l, "album")).FontSize(22);
                        col.Item().PaddingTop(6).Text(address).FontSize(12).FontColor(Colors.Grey.Darken2);
                        col.Item().PaddingTop(10).Text(Text(l, "concept")).FontSize(12).Bold();
                        col.Item().Text(Text(l, "viz") + " · " + date).FontSize(10).FontColor(Colors.Grey.Darken2);
                    });
                });
            });
            void Sheet(string id) { if (svgs.TryGetValue(id, out var s)) SvgPage(c, s); }
            Sheet("genplan");
            ImagePage(c, renders.FirstOrDefault(r => r.Caption == Text(l, "r.top")), l);
            foreach (var s in sheets.Where(s => s.Kind == "floor"))
                Sheet(s.Id);
            foreach (var s in sheets.Where(s => s.Kind == "facade"))
            {
                Sheet(s.Id);
                var code = s.Id["facades-".Length..];
                if (facadeImgs.TryGetValue(code, out var imgs) && imgs.Count > 0)
                    GridPage(c, imgs.Select((b, i) => (b, $"{Text(l, "facade")} {code}-{i + 1}")).ToList(), l, 4);
            }
            Sheet("section");
            foreach (var s in typeSvgs)
                SvgPage(c, s);
            if (colour.Count > 0)
                GridPage(c, colour, l, 3, Text(l, "vizFlat"));
            foreach (var r in renders.Where(r => r.Caption != Text(l, "r.top")))
                ImagePage(c, r, l);
        }).WithMetadata(new DocumentMetadata { Title = "Rich Tower — " + Text(l, "album") }).GeneratePdf();
    }

    private async Task<bool> OwnsDrawingsAsync(Guid organizationId, CancellationToken ct)
    {
        var org = Manifest().Org;
        if (string.IsNullOrEmpty(org))
            return false;
        // Slug — не секрет (он в адресе сайта); фильтр организаций гостю не мешает его прочесть.
        var slug = await db.Organizations.IgnoreQueryFilters().AsNoTracking().Where(o => o.Id == organizationId).Select(o => o.Slug).FirstOrDefaultAsync(ct);
        return string.Equals(slug, org, StringComparison.OrdinalIgnoreCase);
    }

    private static readonly string[] RenderOrder = ["top", "axon", "aerial-morning", "aerial-sunset", "aerial-ne", "yard", "street", "night"];

    private static void SvgPage(IDocumentContainer c, string svg) =>
        c.Page(page =>
        {
            page.Size(PageSizes.A3.Landscape());
            page.Margin(0);
            page.Content().Svg(svg).FitArea();
        });

    private static void ImagePage(IDocumentContainer c, (byte[] Img, string Caption) r, string l)
    {
        if (r.Img is null)
            return;
        c.Page(page =>
        {
            page.Size(PageSizes.A3.Landscape());
            page.Margin(28);
            page.Content().Column(col =>
            {
                col.Item().Extend().AlignCenter().AlignMiddle().Image(r.Img).FitArea();
                col.Item().PaddingTop(8).Text(r.Caption).FontSize(12).Bold();
            });
            page.Footer().Text(Text(l, "viz") + " · " + Text(l, "concept")).FontSize(9).FontColor(Colors.Grey.Darken2);
        });
    }

    private static void GridPage(IDocumentContainer c, List<(byte[] Img, string Caption)> items, string l, int columns, string? footer = null) =>
        c.Page(page =>
        {
            page.Size(PageSizes.A3.Landscape());
            page.Margin(28);
            page.Content().Table(t =>
            {
                t.ColumnsDefinition(cd => { for (var i = 0; i < columns; i++) cd.RelativeColumn(); });
                foreach (var (img, caption) in items)
                    t.Cell().Padding(6).Column(col =>
                    {
                        col.Item().Height(columns >= 4 ? 520 : 300).AlignCenter().AlignMiddle().Image(img).FitArea();
                        col.Item().PaddingTop(4).Text(caption).FontSize(10);
                    });
            });
            page.Footer().Text((footer ?? Text(l, "viz")) + " · " + Text(l, "concept")).FontSize(9).FontColor(Colors.Grey.Darken2);
        });

    // ---------- files ----------
    private static readonly JsonSerializerOptions Json = new() { PropertyNameCaseInsensitive = true };

    private PlanManifest Manifest() =>
        cache.GetOrCreate("plan-manifest", e =>
        {
            e.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10);
            e.Size = 1;
            var path = FullPath("img/plans/manifest.json");
            var m = File.Exists(path) ? JsonSerializer.Deserialize<PlanManifest>(File.ReadAllText(path), Json) ?? PlanManifest.Empty : PlanManifest.Empty;
            foreach (var (key, plan) in m.Plans)
                plan.Key = key;
            return m;
        })!;

    private string FullPath(string relative)
    {
        var root = Path.GetFullPath(options.Value.WebRoot);
        var full = Path.GetFullPath(Path.Combine(root, relative));
        if (!full.StartsWith(root, StringComparison.OrdinalIgnoreCase))
            throw new NotFoundException(PlanNotFound);
        return full;
    }

    private async Task<string> ReadAsync(string relative, CancellationToken ct)
    {
        var path = FullPath(relative);
        if (!File.Exists(path))
            throw new NotFoundException(PlanNotFound);
        return await File.ReadAllTextAsync(path, ct);
    }

    private async Task<byte[]?> TryReadBytesAsync(string relative, CancellationToken ct)
    {
        var path = FullPath(relative);
        return File.Exists(path) ? await File.ReadAllBytesAsync(path, ct) : null;
    }

    private string Today() => TimeZoneInfo.ConvertTime(time.GetUtcNow(), Dushanbe).ToString("dd.MM.yyyy", CultureInfo.InvariantCulture);

    // Штамп: номер квартиры, этаж, дата (в SVG — {{apt}}, {{floor}}, {{date}}).
    private string Fill(string svg, string apt, string floor) =>
        svg.Replace("{{apt}}", Escape(apt), StringComparison.Ordinal).Replace("{{floor}}", Escape(floor), StringComparison.Ordinal)
            .Replace("{{date}}", Today(), StringComparison.Ordinal);

    private static string Escape(string s) => s.Replace("&", "&amp;", StringComparison.Ordinal).Replace("<", "&lt;", StringComparison.Ordinal);

    private static string Lang(string? lang) => Langs.Contains(lang) ? lang! : "ru";

    private static string Area(double a, string l) => a.ToString("0.0", l == "en" ? CultureInfo.InvariantCulture : CultureInfo.GetCultureInfo("ru-RU")) + (l == "en" ? " m²" : " м²");

    private static readonly Dictionary<string, (string Ru, string Tg, string En)> Texts = new()
    {
        ["flat"] = ("План квартиры", "Нақшаи хона", "Apartment plan"),
        ["album"] = ("Альбом проекта", "Албоми лоиҳа", "Project album"),
        ["concept"] = ("Концепт, не проектная документация", "Консепсия, ҳуҷҷати лоиҳавӣ нест", "Concept, not design documentation"),
        ["viz"] = ("Визуализация 3D-модели, концепт", "Визуализатсияи модели 3D, консепсия", "3D model visualisation, concept"),
        ["vizFlat"] = ("Визуализация, мебель — пример", "Визуализатсия, мебел — намуна", "Visualisation, furniture is an example"),
        ["block"] = ("Блок", "Блок", "Block"),
        ["facade"] = ("Фасад", "Намо", "Elevation"),
        ["r.top"] = ("Генплан, вид сверху", "Нақшаи генералӣ, аз боло", "Site plan from above"),
        ["r.axon"] = ("Аксонометрия комплекса", "Аксонометрияи маҷмаа", "Axonometric view of the complex"),
        ["r.aerial-morning"] = ("С птичьего полёта, утро", "Аз баландӣ, субҳ", "Aerial view, morning"),
        ["r.aerial-sunset"] = ("С птичьего полёта, закат", "Аз баландӣ, ғуруб", "Aerial view, sunset"),
        ["r.aerial-ne"] = ("С северо-востока, день", "Аз шимолу шарқ, рӯз", "From the north-east, day"),
        ["r.yard"] = ("Двор", "Ҳавлӣ", "The yard"),
        ["r.street"] = ("С улицы", "Аз кӯча", "From the street"),
        ["r.night"] = ("Ночь", "Шаб", "Night"),
    };

    private static string Text(string l, string key) =>
        Texts.TryGetValue(key, out var t) ? l switch { "tg" => t.Tg, "en" => t.En, _ => t.Ru } : key;

    // ---------- the manifest (export_data.mjs) ----------
    private sealed record SheetInfo(string Id, string Kind);

    public sealed record PlanInfo(string Block, int Slot, int Rooms, double Area, string Kind)
    {
        public string Key { get; set; } = "";
    }

    public sealed record FloorGroup(int From, int To, List<int> Floors, List<string> Slots);

    public sealed class PlanManifest
    {
        public static readonly PlanManifest Empty = new();
        public string Org { get; set; } = "";
        public Dictionary<string, PlanInfo> Plans { get; set; } = [];
        public Dictionary<string, List<FloorGroup>> Blocks { get; set; } = [];

        // Ключ чертежа квартиры: блок, этаж, позиция; площадь (±0,05 м²) и комнаты — как у чертежа.
        public string? KeyOf(string block, int floor, int slot, int rooms, decimal area)
        {
            if (!Blocks.TryGetValue(block, out var groups))
                return null;
            var g = groups.FirstOrDefault(x => x.Floors.Contains(floor));
            if (g is null || slot < 0 || slot >= g.Slots.Count)
                return null;
            var key = g.Slots[slot];
            if (!KeyFormat().IsMatch(key) || !Plans.TryGetValue(key, out var p))
                return null;
            return p.Rooms == rooms && Math.Abs(p.Area - (double)area) < 0.05 ? key : null;
        }
    }

    [GeneratedRegex("^p[0-9a-f]{8}$")]
    private static partial Regex KeyFormat();
}
