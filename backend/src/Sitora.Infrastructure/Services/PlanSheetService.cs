using System.Globalization;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Sitora.Domain.Common;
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
public sealed partial class PlanSheetService(AppDbContext db, IOptions<PlanSheetOptions> options, TimeProvider time, IMemoryCache cache, ICurrentUser currentUser) : IPlanSheetService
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
            .Select(a => new { a.Number, a.Rooms, a.Area, a.PlanSlot, a.Kind, a.LayoutCode, Floor = a.Floor.Number, a.Floor.Building.BlockCode, a.Floor.Building.OrganizationId })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Квартира не найдена");
        // Чертежи — одного застройщика (manifest.org): квартира другой организации с тем же блоком и площадью их не получает.
        if (apt.Kind is not (ApartmentKind.Residential or ApartmentKind.Penthouse) || apt.BlockCode is null || !await OwnsDrawingsAsync(apt.OrganizationId, ct))
            throw new NotFoundException(PlanNotFound);
        var key = Manifest().KeyOf(apt.BlockCode, apt.Floor, apt.PlanSlot, apt.Rooms, apt.Area, apt.LayoutCode) ?? throw new NotFoundException(PlanNotFound);
        var svg = Fill(await ReadAsync($"img/plans/{key}.{l}.svg", ct), apt.Number.ToString(CultureInfo.InvariantCulture), apt.Floor.ToString(CultureInfo.InvariantCulture));
        var pdf = QuestDocument.Create(c => SvgPage(c, svg)).WithMetadata(new DocumentMetadata { Title = Text(l, "flat") + " " + apt.Number }).GeneratePdf();
        return new PlanSheetFile(pdf, $"plan-{apt.BlockCode}-{apt.Number}.pdf");
    }

    // Объединение квартир (PROMPT_PLANHO_GUNOGUN, PR Б): первый лист — общий план, его строит сервер из геометрии
    // (PlanGenerator.Merge — тот же план, что на сайте; у двухуровневой — оба уровня и лестница), с пометкой «Объединение
    // квартир № …, концепт, требуется согласование проекта»; дальше — листы самих квартир, если их чертежи есть. Объединение
    // задаёт застройщик в CRM в любой момент, поэтому заранее нарисованного листа (Blender) у него нет.
    public async Task<PlanSheetFile> MergePdfAsync(Guid mergeId, string? lang, CancellationToken ct = default)
    {
        var l = Lang(lang);
        var publicOnly = currentUser.OrganizationId is null || currentUser.IsInRole(Sitora.Domain.Enums.RoleNames.Customer);
        var merge = await db.ApartmentMerges.AsNoTracking().Include(m => m.Building)
            .FirstOrDefaultAsync(m => m.Id == mergeId && (!publicOnly || (m.Building.IsPublished && m.Building.AllowMerge)), ct)
            ?? throw new NotFoundException("Объединение квартир не найдено");
        var b = merge.Building;
        var apts = await db.Apartments.AsNoTracking().Where(a => merge.ApartmentIds.Contains(a.Id))
            .Select(a => new { a.Id, a.Number, a.Rooms, a.Area, a.PlanSlot, a.Kind, a.LayoutCode, Floor = a.Floor.Number }).ToListAsync(ct);
        if (apts.Count != merge.ApartmentIds.Count) throw new NotFoundException("Объединение квартир не найдено");
        var ordered = merge.ApartmentIds.Select(id => apts.Single(a => a.Id == id)).ToList();
        // планы квартир — как у каталога: секция этажа, вариант квартиры (LayoutCode или группа этажей)
        var plans = new List<(PlanGenerator.Unit Unit, PlanGenerator.Plan Plan)>();
        foreach (var a in ordered)
        {
            var fp = BuildingTourMath.FootprintOf(b, a.Floor) ?? throw new NotFoundException(PlanNotFound);
            var units = await db.Apartments.AsNoTracking().Where(x => x.Floor.BuildingId == b.Id && x.Floor.Number == a.Floor
                    && (x.Kind == ApartmentKind.Residential || x.Kind == ApartmentKind.Penthouse)).OrderBy(x => x.PlanSlot).Select(x => new { x.PlanSlot, x.Area }).ToListAsync(ct);
            var bands = PlanGenerator.Band(fp, BuildingTourMath.DepthOf(b, a.Floor), units.Select(u => (double)u.Area).ToArray(), WingMath.Of(b, a.Floor));
            var i = units.FindIndex(u => u.PlanSlot == a.PlanSlot);
            if (i < 0 || i >= bands.Count) throw new NotFoundException(PlanNotFound);
            var variants = PlanGenerator.Variants(bands[i], a.Rooms, i);
            if (variants.Count == 0) throw new NotFoundException(PlanNotFound);
            plans.Add((bands[i], variants[PlanGenerator.LayoutOf(a.LayoutCode, a.Floor, i, variants.Count) - 1]));
        }
        var numbers = string.Join(", ", ordered.Select(a => (b.BlockCode is null ? "" : b.BlockCode + "-") + a.Number.ToString(CultureInfo.InvariantCulture)));
        List<PlanGenerator.Plan> levels = merge.Kind == MergeKind.Vertical
            ? [plans[0].Plan, PlanGenerator.UpperLevel(plans[1].Plan)]
            : [PlanGenerator.Merge(plans) ?? throw new NotFoundException(PlanNotFound)];
        double[]? stair = merge.StairX is { } sx && merge.StairY is { } sy ? [sx, sy, 1.0, 2.8] : null;
        var cover = MergeSheet.Svg(levels, stair, l, numbers, (double)ordered.Sum(a => a.Area), time.GetUtcNow().UtcDateTime);
        var pages = new List<string> { cover };
        if (b.BlockCode is not null && await OwnsDrawingsAsync(b.OrganizationId, ct))
            foreach (var a in ordered)
                if (Manifest().KeyOf(b.BlockCode, a.Floor, a.PlanSlot, a.Rooms, a.Area, a.LayoutCode) is { } key && File.Exists(Path.Combine(options.Value.WebRoot, $"img/plans/{key}.{l}.svg")))
                    pages.Add(Fill(await ReadAsync($"img/plans/{key}.{l}.svg", ct), a.Number.ToString(CultureInfo.InvariantCulture), a.Floor.ToString(CultureInfo.InvariantCulture)));
        var pdf = QuestDocument.Create(c => { foreach (var svg in pages) SvgPage(c, svg); }).WithMetadata(new DocumentMetadata { Title = MergeSheet.Title(l) + " " + numbers }).GeneratePdf();
        return new PlanSheetFile(pdf, $"merge-{(b.BlockCode ?? "")}-{string.Join("-", ordered.Select(a => a.Number))}.pdf");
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
        // Название на обложке — организации (ревью PR #45: не «Rich Tower» в коде).
        var name = await db.Organizations.IgnoreQueryFilters().AsNoTracking().Where(o => o.Id == mine.OrganizationId).Select(o => o.Name).FirstOrDefaultAsync(ct) ?? "";
        var date = Today();
        var bytes = await cache.GetOrCreateAsync($"plan-album:{mine.OrganizationId}:{l}:{date}", async e =>
        {
            e.AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1);
            e.Size = 1;
            return await BuildAlbumAsync(l, manifest, name, org, ct);
        });
        return new PlanSheetFile(bytes!, $"rich-tower-album-{l}.pdf");
    }

    private async Task<byte[]> BuildAlbumAsync(string l, PlanManifest manifest, string name, string address, CancellationToken ct)
    {
        var sheets = JsonSerializer.Deserialize<List<SheetInfo>>(await ReadAsync("img/estate/sheets.json", ct), Json) ?? [];
        var svgs = new Dictionary<string, string>();
        foreach (var s in sheets)
            svgs[s.Id] = Fill(await ReadAsync($"img/estate/{s.Id}.{l}.svg", ct), "—", "—");
        // Типы квартир: по одному чертежу на тип (студия, 1–4 комнаты, пентхаус) — первый по блоку и позиции.
        var types = manifest.Plans.Values.GroupBy(p => p.Kind == "Penthouse" ? 5 : Math.Min(4, p.Rooms)).OrderBy(g => g.Key)
            .Select(g => g.OrderBy(p => p.Block).ThenBy(p => p.Slot).ThenBy(p => p.Layout).First()).ToList();
        var typeSvgs = new List<string>();
        foreach (var p in types)
        {
            var floors = manifest.Blocks[p.Block].First(f => f.Slots.Contains(p.Key) || (f.Variants?.Any(v => v.Contains(p.Key)) ?? false));
            typeSvgs.Add(Fill(await ReadAsync($"img/plans/{p.Key}.{l}.svg", ct), "—", floors.From == floors.To ? floors.From.ToString(CultureInfo.InvariantCulture) : $"{floors.From}–{floors.To}"));
        }
        var colour = new List<(byte[] Img, string Caption)>();
        foreach (var p in types)
            if (await TryReadBytesAsync($"img/plans/{p.Key}-1600.webp", ct) is { } b)
                colour.Add((b, Text(l, "block") + " " + p.Block + " · " + Area(p.Area, l)));
        var date = Today();

        return QuestDocument.Create(c =>
        {
            // Обложка — текст и генплан-чертёж дальше; рендеров дома в альбоме нет (решение владельца 22.12: дом на сайте и в
            // материалах — только в стиле 3D-тура).
            c.Page(page =>
            {
                page.Size(PageSizes.A3.Landscape());
                page.Margin(56);
                page.Content().AlignBottom().Column(col =>
                {
                    col.Item().Text(name).FontSize(48).Bold();
                    col.Item().Text(Text(l, "album")).FontSize(24);
                    col.Item().PaddingTop(8).Text(address).FontSize(13).FontColor(Colors.Grey.Darken2);
                    col.Item().PaddingTop(14).Text(Text(l, "concept")).FontSize(13).Bold();
                    col.Item().Text(date).FontSize(11).FontColor(Colors.Grey.Darken2);
                });
            });
            void Sheet(string id) { if (svgs.TryGetValue(id, out var s)) SvgPage(c, s); }
            Sheet("genplan");
            foreach (var s in sheets.Where(s => s.Kind == "floor"))
                Sheet(s.Id);
            foreach (var s in sheets.Where(s => s.Kind == "facade"))
                Sheet(s.Id);
            Sheet("section");
            foreach (var s in typeSvgs)
                SvgPage(c, s);
            if (colour.Count > 0)
                GridPage(c, colour, l, 3, Text(l, "vizFlat"));
        }).WithMetadata(new DocumentMetadata { Title = (name.Length > 0 ? name + " — " : "") + Text(l, "album") }).GeneratePdf();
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

    // Шрифт листов в PDF — всегда Lato, встроенный в QuestPDF: системные шрифты QuestPDF не читает (UseSystemFonts = false),
    // в образе aspnet их и нет, а Onest сайта подключён как woff2. Так PDF одинаков на любой машине и в контейнере.
    private const string SiteFont = "font-family=\"Onest, Arial, Helvetica, sans-serif\"";
    public static string ForPdf(string svg) => svg.Replace(SiteFont, "font-family=\"Lato\"", StringComparison.Ordinal);

    private static void SvgPage(IDocumentContainer c, string svg) =>
        c.Page(page =>
        {
            page.Size(PageSizes.A3.Landscape());
            page.Margin(0);
            page.Content().Svg(ForPdf(svg)).FitArea();
        });

    // Буквы всех подписей листов (img/plans, img/estate), которых нет в Lato. Проверка не зависит от шрифтов машины:
    // QuestPDF рисует только свои и зарегистрированные шрифты. Пустой список — все буквы ru/tg/en (ӣ ӯ ҳ қ ҷ ғ) на месте.
    // Включает ThrowOnMissingTextGlyphs на время проверки (настройка общая: вызывать без параллельных PDF).
    public static IReadOnlyList<char> MissingGlyphs(string webRoot)
    {
        var chars = new SortedSet<char>();
        foreach (var dir in new[] { "img/plans", "img/estate" })
        {
            var path = Path.Combine(webRoot, dir);
            if (!Directory.Exists(path))
                continue;
            foreach (var file in Directory.EnumerateFiles(path, "*.svg"))
                foreach (Match m in SvgText().Matches(File.ReadAllText(file)))
                    foreach (var ch in System.Net.WebUtility.HtmlDecode(m.Groups[1].Value))
                        if (!char.IsWhiteSpace(ch))
                            chars.Add(ch);
        }
        return MissingGlyphsOf(chars);
    }

    public static IReadOnlyList<char> MissingGlyphsOf(IEnumerable<char> text)
    {
        var chars = new SortedSet<char>(text.Where(ch => !char.IsWhiteSpace(ch)));
        var before = QuestPDF.Settings.ThrowOnMissingTextGlyphs;
        QuestPDF.Settings.ThrowOnMissingTextGlyphs = true;
        try
        {
            bool Renders(string text)
            {
                try
                {
                    QuestDocument.Create(c => c.Page(p => p.Content().Text(text).FontFamily("Lato"))).GeneratePdf();
                    return true;
                }
                catch (QuestPDF.Drawing.Exceptions.DocumentDrawingException)
                {
                    return false;
                }
            }
            return chars.Count == 0 || Renders(new string(chars.ToArray())) ? [] : chars.Where(ch => !Renders(ch.ToString())).ToList();
        }
        finally
        {
            QuestPDF.Settings.ThrowOnMissingTextGlyphs = before;
        }
    }

    [GeneratedRegex("<text[^>]*>([^<]*)</text>")]
    private static partial Regex SvgText();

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
            page.Footer().Text((footer ?? Text(l, "vizFlat")) + " · " + Text(l, "concept")).FontSize(9).FontColor(Colors.Grey.Darken2);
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
        ["vizFlat"] = ("Визуализация, мебель и отделка — пример", "Визуализатсия, мебел ва ороиш — намуна", "Visualisation, furniture and finishes are an example"),
        ["block"] = ("Блок", "Блок", "Block"),
    };

    private static string Text(string l, string key) =>
        Texts.TryGetValue(key, out var t) ? l switch { "tg" => t.Tg, "en" => t.En, _ => t.Ru } : key;

    // ---------- the manifest (export_data.mjs) ----------
    private sealed record SheetInfo(string Id, string Kind);

    public sealed record PlanInfo(string Block, int Slot, int Rooms, double Area, string Kind)
    {
        public string Key { get; set; } = "";
        public int Layout { get; set; } = 1;
    }

    // Slots — первый вариант по позиции; Variants — все варианты раскладки позиции (1…3, PROMPT_PLANHO_GUNOGUN).
    public sealed record FloorGroup(int From, int To, List<int> Floors, List<string> Slots, List<List<string>>? Variants = null);

    public sealed class PlanManifest
    {
        public static readonly PlanManifest Empty = new();
        public string Org { get; set; } = "";
        public Dictionary<string, PlanInfo> Plans { get; set; } = [];
        public Dictionary<string, List<FloorGroup>> Blocks { get; set; } = [];

        // Ключ чертежа квартиры: блок, этаж, позиция, вариант раскладки (LayoutCode v1…v3 или по группе этажей —
        // PlanGenerator.LayoutOf); площадь (±0,05 м²) и комнаты — как у чертежа.
        public string? KeyOf(string block, int floor, int slot, int rooms, decimal area, string? layoutCode = null)
        {
            if (!Blocks.TryGetValue(block, out var groups))
                return null;
            var g = groups.FirstOrDefault(x => x.Floors.Contains(floor));
            if (g is null || slot < 0 || slot >= g.Slots.Count)
                return null;
            if (layoutCode is not null && !Sitora.Domain.Common.PlanGenerator.IsVariantCode(layoutCode))
                return null;
            var list = g.Variants is { } vs && slot < vs.Count && vs[slot].Count > 0 ? vs[slot] : [g.Slots[slot]];
            var key = list[Sitora.Domain.Common.PlanGenerator.LayoutOf(layoutCode, floor, slot, list.Count) - 1];
            if (!KeyFormat().IsMatch(key) || !Plans.TryGetValue(key, out var p))
                return null;
            return p.Rooms == rooms && Math.Abs(p.Area - (double)area) < 0.05 ? key : null;
        }
    }

    [GeneratedRegex("^p[0-9a-f]{8}$")]
    private static partial Regex KeyFormat();
}
