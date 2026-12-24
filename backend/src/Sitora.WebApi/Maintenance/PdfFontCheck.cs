using QuestPDF.Fluent;
using Sitora.Infrastructure.Services;
using Sitora.WebApi.Extensions;
using QuestDocument = QuestPDF.Fluent.Document;

namespace Sitora.WebApi.Maintenance;

// Проверка образа `--pdf-font-check` (шаг CI «Docker-образ»): в контейнере без системных шрифтов собирает PDF листа
// квартиры на таджикском из wwwroot и проверяет, что все буквы подписей чертежей есть в шрифте PDF (Lato). База не нужна.
public static class PdfFontCheck
{
    public const string Command = "--pdf-font-check";

    public static int Run(TextWriter output)
    {
        QuestPDF.Settings.License = QuestPDF.Infrastructure.LicenseType.Community;
        var root = FrontendSetup.FindWebRoot();
        if (root is null)
        {
            output.WriteLine("pdf-font-check: wwwroot not found");
            return 1;
        }
        var sheet = Directory.EnumerateFiles(Path.Combine(root, "img", "plans"), "*.tg.svg").FirstOrDefault();
        if (sheet is null)
        {
            output.WriteLine("pdf-font-check: no drawings in img/plans");
            return 1;
        }
        var svg = PlanSheetService.ForPdf(File.ReadAllText(sheet));
        var pdf = QuestDocument.Create(c => c.Page(p => p.Content().Svg(svg))).GeneratePdf();
        var missing = PlanSheetService.MissingGlyphs(root);
        output.WriteLine($"pdf-font-check: {Path.GetFileName(sheet)} → {pdf.Length} bytes; missing glyphs: {(missing.Count == 0 ? "none" : string.Join(" ", missing))}");
        return pdf.Length > 1000 && missing.Count == 0 ? 0 : 1;
    }
}
