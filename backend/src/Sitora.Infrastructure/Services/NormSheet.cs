using System.Globalization;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Sitora.Domain.Common;
using Sitora.Domain.Interfaces;
using QuestDocument = QuestPDF.Fluent.Document;

namespace Sitora.Infrastructure.Services;

// «Проверка норм» в PDF, A4: дом, подъезды, правила по квартирам (худший случай) и список квартир. На каждой странице —
// «Концепт, не заключение экспертизы». Шрифт Lato: в нём есть таджикские буквы. Галочки — рисунок, в Lato их нет.
internal static class NormSheet
{
    private const string Good = "#2f6b4a", Bad = "#a33327", Warn = "#8a5a12";

    private static readonly Dictionary<string, (string Ru, string Tg, string En)> Texts = new()
    {
        ["title"] = ("Проверка норм", "Санҷиши меъёрҳо", "Norms check"),
        ["mark"] = ("Концепт, не заключение экспертизы", "Консепсия, хулосаи экспертиза нест", "Concept, not an expert review"),
        ["note"] = ("Действующие нормы Таджикистана в открытом доступе не найдены: пороги взяты из источников в таблице. Соответствие подтверждают архитектор и экспертиза.",
            "Меъёрҳои амалкунандаи Тоҷикистон дар дастрасии кушод ёфт нашуданд: ҳудудҳо аз сарчашмаҳои ҷадвал гирифта шудаанд. Мувофиқатро меъмор ва экспертиза тасдиқ мекунанд.",
            "Tajikistan's current norms were not found in open sources: the limits come from the sources in the table. An architect and an expert review confirm compliance."),
        ["house"] = ("Дом", "Бино", "Building"),
        ["entrance"] = ("Подъезд", "Даромадгоҳ", "Entrance"),
        ["flats"] = ("Квартиры: худший случай по каждому правилу", "Хонаҳо: ҳолати бадтарин аз рӯи ҳар қоида", "Apartments: the worst case of every rule"),
        ["list"] = ("Квартиры по номерам", "Хонаҳо аз рӯи рақам", "Apartments by number"),
        ["rule"] = ("Правило", "Қоида", "Rule"),
        ["norm"] = ("Норма", "Меъёр", "Norm"),
        ["ours"] = ("У нас", "Дар мо", "Ours"),
        ["source"] = ("Источник", "Сарчашма", "Source"),
        ["apt"] = ("Кв.", "Хона", "Apt."),
        ["floor"] = ("Этаж", "Ошёна", "Floor"),
        ["rooms"] = ("Комнат", "Ҳуҷра", "Rooms"),
        ["area"] = ("Площадь", "Масоҳат", "Area"),
        ["sun"] = ("Солнце 22.02", "Офтоб 22.02", "Sun 22 Feb"),
        ["fails"] = ("Не проходит", "Намегузарад", "Not met"),
        ["studio"] = ("студия", "студия", "studio"),
        ["pent"] = ("пентхаус", "пентхаус", "penthouse"),
        ["failed"] = ("не проходит {0} из {1}", "{0} аз {1} намегузарад", "{0} of {1} not met"),
        ["worst"] = ("хуже всего — кв. {0}", "бадтарин — хонаи {0}", "the worst is apt. {0}"),
        ["estimate"] = ("оценка: высота этажа не задана", "баҳо: баландии ошёна дода нашудааст", "estimate: the floor height is not set"),
        ["techLayer"] = ("пентхаусы — поднятый пол 0,25 м", "пентхаусҳо — фарши баландшудаи 0,25 м", "penthouses have a 0.25 m raised floor"),
        ["terrace"] = ("на террасе", "дар айвон", "on the terrace"),
        ["noData"] = ("нет данных", "маълумот нест", "no data"),
        ["m"] = ("м", "м", "m"),
        ["m2"] = ("м²", "м²", "m²"),
        ["h"] = ("ч", "соат", "h"),
        ["page"] = ("Стр.", "Саҳ.", "Page"),
        ["min"] = ("не меньше", "на кам аз", "at least"),
        ["max"] = ("не больше", "на зиёд аз", "at most"),
    };

    static NormSheet() => QuestPDF.Settings.License = LicenseType.Community;

    private static string T(string l, string key) => l switch { "tg" => Texts[key].Tg, "en" => Texts[key].En, _ => Texts[key].Ru };

    private static string Num(string l, double v, int digits = 2) =>
        Math.Round(v, digits).ToString("0." + new string('#', digits), CultureInfo.InvariantCulture).Replace('.', l == "en" ? '.' : ',');

    // Значение с единицей: доля окна — как «1 : 8», штуки — числом.
    internal static string Value(string l, string unit, double v) => unit switch
    {
        "share" => v <= 0 ? "0" : "1 : " + Num(l, 1 / v, 1),
        "ratio" => Num(l, v) + " : 1",
        "pcs" => Num(l, v, 0),
        _ => Num(l, v) + " " + T(l, unit),
    };

    internal static string? Note(string l, string? note) =>
        note is null ? null
        : Texts.ContainsKey(note) ? T(l, note)
        : note.StartsWith("№ ", StringComparison.Ordinal) ? T(l, "apt") + " " + note[2..]
        : string.Join(", ", note.Split(", ").Select(k => MergeSheet.RoomName(l, k)));

    public static byte[] Render(NormReportResponse data, string organization, string l, DateTime utc)
    {
        var rules = data.Rules.ToDictionary(r => r.Key);
        string Name(string key) => l switch { "tg" => rules[key].Tg, "en" => rules[key].En, _ => rules[key].Ru };
        return QuestDocument.Create(doc => doc.Page(page =>
        {
            page.Size(PageSizes.A4);
            page.Margin(16, Unit.Millimetre);
            page.DefaultTextStyle(s => s.FontSize(9).FontFamily("Lato").LineHeight(1.2f));
            page.Header().PaddingBottom(8).Column(c =>
            {
                c.Item().Row(row =>
                {
                    row.RelativeItem().Text(organization).FontSize(9).FontColor(Colors.Grey.Darken2);
                    row.AutoItem().Text(T(l, "mark")).FontSize(9).SemiBold().FontColor(Bad);
                });
                c.Item().PaddingTop(4).Text(T(l, "title") + ": " + data.Building).FontSize(16).Bold();
            });
            page.Content().Column(c =>
            {
                c.Spacing(12);
                c.Item().Text(T(l, "note")).FontSize(8.5f).FontColor(Colors.Grey.Darken2);
                c.Item().Element(e => Rows(e, T(l, "house"), data.House));
                foreach (var entrance in data.Entrances)
                    c.Item().Element(e => Rows(e, T(l, "entrance") + " " + entrance.Number.ToString(CultureInfo.InvariantCulture), entrance.Rows));
                c.Item().Element(e => Rows(e, T(l, "flats"), data.FlatRules.Select(r => new NormRowResponse(r.Key, r.Need, r.Have, r.Have is null ? null : r.Failed == 0, r.Note)).ToList(),
                    row => data.FlatRules.Single(r => r.Key == row.Key) is var r && r.Failed > 0
                        ? string.Format(CultureInfo.InvariantCulture, T(l, "failed"), r.Failed, r.Checked) + "; " + string.Format(CultureInfo.InvariantCulture, T(l, "worst"), r.WorstNumber) : null));
                c.Item().Element(Flats);
            });
            page.Footer().PaddingTop(6).Row(row =>
            {
                row.RelativeItem().Text(T(l, "mark") + " · " + DushanbeTime.ToLocal(utc).ToString("dd.MM.yyyy", CultureInfo.InvariantCulture)).FontSize(7.5f).FontColor(Colors.Grey.Darken1);
                row.AutoItem().Text(t => { t.DefaultTextStyle(x => x.FontSize(7.5f)); t.Span(T(l, "page") + " "); t.CurrentPageNumber(); t.Span(" / "); t.TotalPages(); });
            });
        })).WithMetadata(new DocumentMetadata { Title = T(l, "title") + ": " + data.Building }).GeneratePdf();

        void Rows(IContainer e, string title, IReadOnlyList<NormRowResponse> rows, Func<NormRowResponse, string?>? extra = null) => e.Column(c =>
        {
            c.Item().EnsureSpace(60).PaddingBottom(3).Text(title).FontSize(11).Bold();
            c.Item().Table(table =>
            {
                table.ColumnsDefinition(d => { d.RelativeColumn(5); d.RelativeColumn(2.3f); d.RelativeColumn(1.6f); d.RelativeColumn(3); d.ConstantColumn(18); });
                table.Header(h =>
                {
                    foreach (var k in new[] { "rule", "norm", "ours", "source" }) h.Cell().Element(Head).Text(T(l, k)).SemiBold();
                    h.Cell().Element(Head).Text("");
                });
                foreach (var r in rows)
                {
                    var rule = rules[r.Key];
                    var note = string.Join("; ", new[] { Note(l, r.Note), extra?.Invoke(r) }.Where(x => x is not null));
                    table.Cell().Element(Cell).Column(x =>
                    {
                        x.Item().Text(Name(r.Key));
                        if (note.Length > 0) x.Item().Text(note).FontSize(7.5f).FontColor(Colors.Grey.Darken2);
                    });
                    table.Cell().Element(Cell).Text(T(l, rule.Op) + " " + Value(l, rule.Unit, r.Need));
                    table.Cell().Element(Cell).Text(r.Have is { } v ? Value(l, rule.Unit, v) : T(l, "noData"));
                    table.Cell().Element(Cell).Text(rule.Source.Name(l)).FontSize(7.5f);
                    table.Cell().Element(Cell).Element(x => Mark(x, r.Ok, rule.Soft));
                }
            });
        });

        void Flats(IContainer e) => e.Column(c =>
        {
            c.Item().EnsureSpace(60).PaddingBottom(3).Text(T(l, "list")).FontSize(11).Bold();
            c.Item().Table(table =>
            {
                table.ColumnsDefinition(d => { d.RelativeColumn(1); d.RelativeColumn(1); d.RelativeColumn(1.4f); d.RelativeColumn(1.6f); d.RelativeColumn(1.6f); d.RelativeColumn(1.8f); d.RelativeColumn(4); d.ConstantColumn(18); });
                table.Header(h =>
                {
                    foreach (var k in new[] { "apt", "floor", "entrance", "rooms", "area", "sun", "fails" }) h.Cell().Element(Head).Text(T(l, k)).SemiBold();
                    h.Cell().Element(Head).Text("");
                });
                foreach (var f in data.Flats)
                {
                    table.Cell().Element(Cell).Text(f.Number.ToString(CultureInfo.InvariantCulture));
                    table.Cell().Element(Cell).Text(f.Floor.ToString(CultureInfo.InvariantCulture));
                    table.Cell().Element(Cell).Text(f.Entrance?.ToString(CultureInfo.InvariantCulture) ?? "—");
                    table.Cell().Element(Cell).Text(f.Penthouse ? T(l, "pent") : f.Rooms == 0 ? T(l, "studio") : f.Rooms.ToString(CultureInfo.InvariantCulture));
                    table.Cell().Element(Cell).Text(Value(l, "m2", f.Area));
                    table.Cell().Element(Cell).Text(f.SunHours is { } s ? Value(l, "h", s) : "—");
                    table.Cell().Element(Cell).Text(f.Failed.Count == 0 ? "—" : string.Join(", ", f.Failed.Select(Name))).FontSize(7.5f);
                    table.Cell().Element(Cell).Element(x => Mark(x, f.Failed.Count == 0, f.Failed.All(k => rules[k].Soft)));
                }
            });
        });
    }

    private static IContainer Head(IContainer c) => c.Background("#efe9df").PaddingVertical(4).PaddingHorizontal(4).DefaultTextStyle(s => s.FontSize(8));

    private static IContainer Cell(IContainer c) => c.BorderBottom(0.5f).BorderColor(Colors.Grey.Lighten2).PaddingVertical(3).PaddingHorizontal(4);

    private static void Mark(IContainer c, bool? ok, bool soft)
    {
        if (ok is null) { c.Text("—"); return; }
        var (path, color) = ok.Value ? ("M2 6 L5 9 L10 3", Good) : ("M3 3 L9 9 M9 3 L3 9", soft ? Warn : Bad);
        c.AlignMiddle().Width(9).Height(9).Svg($"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 12 12\"><path d=\"{path}\" fill=\"none\" stroke=\"{color}\" stroke-width=\"1.8\"/></svg>");
    }
}
