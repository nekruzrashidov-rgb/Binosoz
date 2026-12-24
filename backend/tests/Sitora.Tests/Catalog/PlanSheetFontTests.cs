using Sitora.Infrastructure.Services;

namespace Sitora.Tests.Catalog;

[CollectionDefinition(Name, DisableParallelization = true)]
public sealed class PdfSettingsCollection
{
    public const string Name = "pdf-settings";
}

// Шрифт PDF чертежей не зависит от машины: QuestPDF не берёт системные шрифты (UseSystemFonts = false), а SVG-листы
// получают Lato — встроенный шрифт QuestPDF. Все буквы подписей (ru, tg, en) в нём есть: на сервере без шрифтов
// (образ aspnet) текст тот же, что здесь. Проверка в самом образе — шаг CI «Шрифт PDF чертежей в контейнере».
[Collection(PdfSettingsCollection.Name)]
public class PlanSheetFontTests
{
    private static string Frontend()
    {
        for (var dir = new DirectoryInfo(Directory.GetCurrentDirectory()); dir is not null; dir = dir.Parent)
            if (File.Exists(Path.Combine(dir.FullName, "frontend", "index.html")))
                return Path.Combine(dir.FullName, "frontend");
        throw new InvalidOperationException("frontend/ not found");
    }

    [Fact]
    public void EveryLetterOfTheDrawings_IsInTheEmbeddedPdfFont()
    {
        QuestPDF.Settings.License = QuestPDF.Infrastructure.LicenseType.Community;
        Assert.False(QuestPDF.Settings.UseSystemFonts);
        // Таджикские буквы — всегда (даже если сегодняшние подписи используют не все), затем — все буквы всех листов.
        Assert.Empty(PlanSheetService.MissingGlyphsOf("ӣӯҳқҷғӢӮҲҚҶҒ"));
        Assert.Empty(PlanSheetService.MissingGlyphs(Frontend()));
        var tg = File.ReadAllText(Directory.EnumerateFiles(Path.Combine(Frontend(), "img", "plans"), "*.tg.svg").First());
        // В PDF у листа нет шрифтов сайта: только Lato.
        var pdfSvg = PlanSheetService.ForPdf(tg);
        Assert.DoesNotContain("Onest", pdfSvg, StringComparison.Ordinal);
        Assert.Contains("font-family=\"Lato\"", pdfSvg, StringComparison.Ordinal);
    }
}
