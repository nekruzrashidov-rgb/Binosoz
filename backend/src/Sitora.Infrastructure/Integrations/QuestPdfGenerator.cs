using System.Globalization;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Cash;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.DTOs.Reports;
using Sitora.Domain.Enums;
using Sitora.Domain.Interfaces;
using QuestDocument = QuestPDF.Fluent.Document;

namespace Sitora.Infrastructure.Integrations;

public class QuestPdfGenerator : IPdfGenerator
{
    // «Объект»: дом без блока — «Некруз Резиденс, этаж 5, кв. №1201» (как раньше); блок ЖК — «Блок A, кв. 45, этаж 5».
    private static string ObjectLine(string building, int floor, int number, string? block, ApartmentKind kind) =>
        block is null ? $"{building}, этаж {floor}, {UnitNames.Full(null, kind, number)}" : $"{UnitNames.Full(block, kind, number)}, этаж {floor}";

    // Пробел как разделитель разрядов и запятая для копеек, как принято в документах.
    private static readonly NumberFormatInfo MoneyFormat = new() { NumberGroupSeparator = " ", NumberDecimalSeparator = "," };

    static QuestPdfGenerator()
    {
        QuestPDF.Settings.License = LicenseType.Community;

        // Используем только встроенный в QuestPDF шрифт Lato: в нём есть кириллица и таджикские буквы,
        // и документ выглядит одинаково на любой машине. Редкий символ без глифа заменяется, а не роняет акт.
        QuestPDF.Settings.ThrowOnMissingTextGlyphs = false;
    }

    public static string Money(decimal amount) => amount.ToString("#,0.00", MoneyFormat);

    public byte[] RenderStatement(StatementData data)
    {
        return QuestDocument.Create(container => container.Page(page =>
        {
            Setup(page, 10);

            page.Header().Column(column =>
            {
                OrgHeader(column, data.Frame);
                column.Item().Text("Акт сверки взаиморасчётов").FontSize(16).Bold();
                column.Item().Text($"на {data.AsOf:dd.MM.yyyy}");
            });

            page.Content().PaddingVertical(10).Column(column =>
            {
                column.Spacing(4);
                column.Item().Text(t => { t.Span("Покупатель: ").SemiBold(); t.Span(data.CustomerName); });
                column.Item().Text(t =>
                {
                    t.Span("Объект: ").SemiBold();
                    t.Span(ObjectLine(data.BuildingName, data.FloorNumber, data.ApartmentNumber, data.BlockCode, data.ApartmentKind));
                });
                column.Item().Text(t => { t.Span("Сделка: ").SemiBold(); t.Span(data.DealId.ToString()); });
                column.Item().Text(t => { t.Span("Валюта договора: ").SemiBold(); t.Span(data.Currency.ToString()); });

                column.Item().PaddingTop(10).Text("Платежи").FontSize(12).Bold();
                column.Item().Table(table =>
                {
                    table.ColumnsDefinition(c =>
                    {
                        c.RelativeColumn(2);
                        c.RelativeColumn(3);
                        c.RelativeColumn(2);
                        c.RelativeColumn(3);
                        c.RelativeColumn(2);
                    });

                    table.Header(header =>
                    {
                        foreach (var title in new[] { "Дата", "Сумма", "Курс", $"В валюте договора", "Вид" })
                            header.Cell().BorderBottom(1).PaddingBottom(3).Text(title).SemiBold();
                    });

                    foreach (var payment in data.Payments)
                    {
                        table.Cell().PaddingVertical(2).Text($"{payment.PaidAt:dd.MM.yyyy}");
                        table.Cell().PaddingVertical(2).Text($"{Money(payment.Amount)} {payment.Currency}");
                        table.Cell().PaddingVertical(2).Text(payment.RateUsed?.ToString("0.0000", MoneyFormat) ?? "—");
                        table.Cell().PaddingVertical(2).Text(Money(payment.AmountInDealCurrency));
                        table.Cell().PaddingVertical(2).Text(payment.IsReversal ? "сторно" : "оплата");
                    }
                });

                if (data.Payments.Count == 0)
                    column.Item().Text("Платежей на эту дату нет").Italic();

                column.Item().PaddingTop(12).Text("Итоги").FontSize(12).Bold();
                Total(column, "Сумма договора", data.ContractTotal, data.Currency);
                Total(column, "Начислено по графику", data.Accrued, data.Currency);
                Total(column, "Оплачено", data.Paid, data.Currency);
                Total(column, "Задолженность", data.Debt, data.Currency);
                Total(column, "Остаток по договору", data.Remaining, data.Currency);
            });

            Footer(page, data.Frame, data.GeneratedAtUtc);
        })).GeneratePdf();
    }

    public byte[] RenderSchedule(ScheduleDocumentData data)
    {
        var schedule = data.Schedule;
        var equivalent = schedule.Equivalent;

        return QuestDocument.Create(container => container.Page(page =>
        {
            Setup(page, 10);

            page.Header().Column(column =>
            {
                OrgHeader(column, data.Frame);
                column.Item().Text("График платежей").FontSize(16).Bold();
                column.Item().Text($"по состоянию на {data.AsOf:dd.MM.yyyy}");
            });

            page.Content().PaddingVertical(10).Column(column =>
            {
                column.Spacing(4);
                DealHeaderLines(column, data.Deal, schedule.Currency);
                column.Item().Text(t =>
                {
                    t.Span("Условия: ").SemiBold();
                    t.Span($"первоначальный взнос {schedule.DownPaymentPct:0.##}%, {schedule.Months} мес., " +
                           $"платёж {schedule.PaymentDay}-го числа, начало {schedule.StartDate:dd.MM.yyyy}");
                });

                column.Item().PaddingTop(10).Table(table =>
                {
                    table.ColumnsDefinition(c =>
                    {
                        c.ConstantColumn(28);
                        c.RelativeColumn(2);
                        c.RelativeColumn(2);
                        c.RelativeColumn(3);
                        c.RelativeColumn(3);
                        c.RelativeColumn(2);
                        if (equivalent is not null)
                            c.RelativeColumn(3);
                    });

                    table.Header(header =>
                    {
                        var titles = new List<string> { "№", "Дата", "Вид", $"К оплате, {schedule.Currency}", $"Оплачено, {schedule.Currency}", "Статус" };
                        if (equivalent is not null)
                            titles.Add($"≈ {equivalent.Currency}*");
                        foreach (var title in titles)
                            header.Cell().BorderBottom(1).PaddingBottom(3).Text(title).SemiBold();
                    });

                    var number = 1;
                    foreach (var item in schedule.Items)
                    {
                        table.Cell().PaddingVertical(2).Text($"{number++}");
                        table.Cell().PaddingVertical(2).Text($"{item.DueDate:dd.MM.yyyy}");
                        table.Cell().PaddingVertical(2).Text(item.Kind == ScheduleItemKind.DownPayment ? "взнос" : item.Kind == ScheduleItemKind.Renovation ? "ремонт" : "месячный");
                        table.Cell().PaddingVertical(2).Text(Money(item.AmountDue));
                        table.Cell().PaddingVertical(2).Text(Money(item.AmountPaid));
                        table.Cell().PaddingVertical(2).Text(StatusText(item));
                        if (equivalent is not null)
                            table.Cell().PaddingVertical(2).Text(item.AmountDueEquivalent is { } eq ? Money(eq) : "—");
                    }
                });

                column.Item().PaddingTop(12).Text("Итоги").FontSize(12).Bold();
                Total(column, "Сумма договора", schedule.Total, schedule.Currency);
                Total(column, "Оплачено", schedule.Paid, schedule.Currency);
                Total(column, "Остаток", schedule.Remaining, schedule.Currency);
                Total(column, "Просрочено", schedule.Overdue, schedule.Currency);

                if (equivalent is not null)
                {
                    column.Item().PaddingTop(8).Text(
                        $"* Остаток ≈ {Money(equivalent.Remaining)} {equivalent.Currency}. {equivalent.Note}").FontSize(8).Italic();
                }
            });

            Footer(page, data.Frame, data.GeneratedAtUtc);
        })).GeneratePdf();
    }

    // Квитанция к кассовому ордеру — как на практике в Душанбе: «Квитансия бо ордери воридотӣ», «Хазина №», «Қабул шуд аз»,
    // «Асос», сумма цифрами и прописью (сомони, дирам), дата; «Сармуҳосиб» и «Хазинадор» — пустые линии, место печати.
    // Язык — языка документов организации (рамка); у сторно — красная полоса «СТОРНО».
    public byte[] RenderCashReceipt(CashReceiptData data) => CashReceipt(data).GeneratePdf();

    public static byte[] CashReceiptFirstPagePng(CashReceiptData data) => FirstPage(CashReceipt(data));

    private static QuestDocument CashReceipt(CashReceiptData data)
    {
        var tx = data.Transaction;
        var income = tx.Direction == CashDirection.Income;
        var tg = data.Frame?.Lang == "tg";
        string T(string ru, string t) => tg ? t : ru;
        var amount = Math.Abs(tx.Amount);
        return QuestDocument.Create(container => container.Page(page =>
        {
            Setup(page, 10.5f);

            page.Header().Column(column =>
            {
                if (data.Frame is null)
                    column.Item().Text(data.OrganizationName).SemiBold();
                else
                    OrgHeader(column, data.Frame);
            });

            page.Content().PaddingVertical(8).Column(column =>
            {
                column.Spacing(7);
                column.Item().AlignCenter().Text(income
                    ? T("КВИТАНЦИЯ К ПРИХОДНОМУ КАССОВОМУ ОРДЕРУ", "КВИТАНСИЯ БО ОРДЕРИ ВОРИДОТӢ")
                    : T("РАСХОДНЫЙ КАССОВЫЙ ОРДЕР", "ОРДЕРИ ХАРОҶОТӢ")).FontSize(14).Bold();
                column.Item().AlignCenter().Text(T("Касса № ", "Хазина № ") + data.Number).FontSize(11.5f).SemiBold();
                column.Item().AlignRight().Text(T("Дата: ", "Сана: ") + tx.OperationDate.ToString("dd.MM.yyyy", CultureInfo.InvariantCulture));
                column.Item().Table(table =>
                {
                    table.ColumnsDefinition(c => { c.RelativeColumn(2); c.RelativeColumn(5); });
                    void Row(string label, string value)
                    {
                        table.Cell().BorderBottom(0.5f).BorderColor(Colors.Grey.Lighten1).PaddingVertical(5).Text(label).FontColor(Colors.Grey.Darken2);
                        table.Cell().BorderBottom(0.5f).BorderColor(Colors.Grey.Lighten1).PaddingVertical(5).Text(value);
                    }
                    Row(income ? T("Принято от", "Қабул шуд аз") : T("Выдано", "Дода шуд ба"), data.Counterparty ?? "______________________________");
                    Row(T("Основание", "Асос"), data.CategoryText + (string.IsNullOrWhiteSpace(tx.Description) ? "" : ": " + tx.Description));
                    Row(T("Объект", "Объект"), data.BuildingName + (data.DealText is null ? "" : " · " + data.DealText));
                    if (data.ReversalOfNumber is not null)
                        Row(T("Сторно операции", "Сторнои амалиёт"), "№ " + data.ReversalOfNumber);
                    Row(T("Сумма", "Маблағ"), $"{Money(amount)} {tx.Currency}");
                    Row(T("Прописью", "Бо ҳарф"), MoneyInWords.Format(amount, tx.Currency, tg ? "tg" : "ru"));
                    if (tx.Currency != Currency.TJS)
                        Row(T("В сомони по курсу на дату", "Бо сомонӣ аз рӯи қурб ба сана"), $"{Money(Math.Abs(tx.AmountTjs))} TJS");
                    Row(T("Внёс в кассовую книгу", "Ба дафтари хазина ворид кард"), tx.CreatedByName);
                });

                column.Item().PaddingTop(30).Row(row =>
                {
                    row.Spacing(24);
                    row.RelativeItem().Column(c =>
                    {
                        c.Item().Text(T("Главный бухгалтер", "Сармуҳосиб")).SemiBold();
                        c.Item().PaddingTop(18).Text("__________________ /                    /");
                    });
                    row.RelativeItem().Column(c =>
                    {
                        c.Item().Text(T("Кассир", "Хазинадор")).SemiBold();
                        c.Item().PaddingTop(18).Text("__________________ /                    /");
                    });
                });
                column.Item().PaddingTop(10).Text(T("М.П.", "Ҷ.М.")).FontSize(9);
            });

            if (tx.IsReversal)
                page.Foreground().AlignMiddle().AlignCenter().Rotate(-20)
                    .Background(Colors.Red.Medium).PaddingVertical(6).PaddingHorizontal(40)
                    .Text("СТОРНО").FontSize(32).Bold().FontColor(Colors.White);

            Footer(page, data.Frame, data.GeneratedAtUtc);
        }));
    }

    // Договор из шаблона: блоки текста (ContractMarkup) по порядку, {{schedule.table}} — таблица графика; внизу — номер
    // договора и страница «2 / 5». Язык подписей таблицы — язык шаблона (ru / tg).
    public byte[] RenderContract(ContractDocumentData data) => Contract(data).GeneratePdf();

    private static QuestDocument Contract(ContractDocumentData data)
    {
        var tg = data.Lang == "tg";
        return QuestDocument.Create(container => container.Page(page =>
        {
            Setup(page, 10.5f);
            if (data.Frame is not null)
                page.Header().Column(column => OrgHeader(column, data.Frame));

            page.Content().Column(column =>
            {
                column.Spacing(6);
                foreach (var block in data.Blocks)
                {
                    switch (block.Kind)
                    {
                        case ContractBlockKind.Title:
                            column.Item().PaddingBottom(4).AlignCenter().Text(t => Runs(t, block, 15, bold: true));
                            break;
                        case ContractBlockKind.Section:
                            column.Item().PaddingTop(6).Text(t => Runs(t, block, 11.5f, bold: true));
                            break;
                        case ContractBlockKind.Paragraph:
                            column.Item().Text(t => { t.Justify(); Runs(t, block, null, bold: false); });
                            break;
                        case ContractBlockKind.ScheduleTable:
                            column.Item().PaddingVertical(4).Table(table =>
                            {
                                table.ColumnsDefinition(c => { c.ConstantColumn(28); c.RelativeColumn(2); c.RelativeColumn(3); c.RelativeColumn(3); });
                                table.Header(header =>
                                {
                                    string[] titles = tg
                                        ? ["№", "Сана", "Намуд", $"Маблағ, {data.Currency}"]
                                        : ["№", "Дата", "Вид", $"Сумма, {data.Currency}"];
                                    foreach (var title in titles)
                                        header.Cell().Background(Colors.Grey.Lighten3).Padding(3).Text(title).SemiBold();
                                });
                                foreach (var row in data.Schedule)
                                {
                                    table.Cell().Padding(3).Text(row.No.ToString(CultureInfo.InvariantCulture));
                                    table.Cell().Padding(3).Text(row.DueDate.ToString("dd.MM.yyyy", CultureInfo.InvariantCulture));
                                    table.Cell().Padding(3).Text(row.Kind == ScheduleItemKind.DownPayment
                                        ? (tg ? "Пардохти аввалия" : "Первоначальный взнос")
                                        : row.Kind == ScheduleItemKind.Renovation ? (tg ? "Таъмири интихобӣ" : "Ремонт на выбор")
                                        : (tg ? "Пардохти моҳона" : "Ежемесячный платёж"));
                                    table.Cell().Padding(3).AlignRight().Text(Money(row.Amount));
                                }
                                table.Cell().ColumnSpan(3).Padding(3).Text(tg ? "Ҳамагӣ" : "Итого").SemiBold();
                                table.Cell().Padding(3).AlignRight().Text(Money(data.Schedule.Sum(r => r.Amount))).SemiBold();
                            });
                            break;
                    }
                }
            });

            Footer(page, data.Frame ?? new DocumentFrame("", null, null, data.ContractNumber, null, data.Lang), data.GeneratedAtUtc);
        }));
    }

    private static void Runs(TextDescriptor text, ContractBlock block, float? size, bool bold)
    {
        foreach (var run in block.Runs)
        {
            var span = text.Span(run.Text);
            if (size is { } s)
                span.FontSize(s);
            if (bold || run.Bold)
                span.Bold();
        }
    }

    // Еженедельный отчёт владельцу на A4: сводка карточками и топ-5 должников.
    public byte[] RenderWeeklyReport(WeeklyReportData data)
    {
        const string gold = "#c9a227";
        var s = data.Summary;
        return QuestDocument.Create(container => container.Page(page =>
        {
            Setup(page, 10);

            page.Header().Column(column =>
            {
                if (data.Frame is not null)
                    OrgHeader(column, data.Frame);
                else
                    column.Item().Text(s.OrganizationName).FontSize(13).Bold();
                column.Item().PaddingTop(6).Text($"Еженедельный отчёт: {s.BuildingName}").FontSize(15).Bold();
                column.Item().Text($"Неделя {s.PeriodStart:dd.MM.yyyy} — {s.PeriodEnd:dd.MM.yyyy}").FontColor(Colors.Grey.Darken2);
                column.Item().PaddingTop(6).LineHorizontal(1.5f).LineColor(gold);
            });

            page.Content().PaddingVertical(14).Column(column =>
            {
                column.Spacing(14);
                column.Item().Row(row =>
                {
                    row.Spacing(10);
                    Card(row.RelativeItem(), "Поступления по кассе", $"{Money(s.IncomeTjs)} TJS", Colors.Green.Darken2);
                    Card(row.RelativeItem(), "Расходы по кассе", $"{Money(s.ExpenseTjs)} TJS", Colors.Red.Darken2);
                    Card(row.RelativeItem(), "Чистая прибыль", $"{Money(s.ProfitTjs)} TJS", s.ProfitTjs < 0 ? Colors.Red.Darken2 : Colors.Black);
                });
                column.Item().Row(row =>
                {
                    row.Spacing(10);
                    Card(row.RelativeItem(), "Новых сделок", s.NewDeals.ToString(CultureInfo.InvariantCulture), Colors.Black);
                    Card(row.RelativeItem(), $"Просрочек на {s.AsOf:dd.MM.yyyy}", s.OverdueItems.ToString(CultureInfo.InvariantCulture), s.OverdueItems > 0 ? Colors.Red.Darken2 : Colors.Black);
                    Card(row.RelativeItem(), "Готовность стройки", $"{s.ConstructionPercent}%", Colors.Black);
                });
                column.Item().Text($"Платежей покупателей за неделю: {data.Payments.Count(p => !p.IsReversal)}, операций по кассе: {data.Cash.Count}. Подробности — в Excel-файле отчёта.")
                    .FontSize(9).FontColor(Colors.Grey.Darken1);

                column.Item().Text($"Топ-{data.TopDebtors.Count} должников").FontSize(12).Bold();
                if (data.TopDebtors.Count == 0)
                    column.Item().Text("Просроченных платежей нет.");
                else
                    column.Item().Table(table =>
                    {
                        table.ColumnsDefinition(c => { c.RelativeColumn(4); c.RelativeColumn(1.4f); c.RelativeColumn(2.6f); c.RelativeColumn(1.6f); });
                        table.Header(h =>
                        {
                            foreach (var title in new[] { "Покупатель", "Кв.", "Просрочено", "Дней" })
                                h.Cell().Background(gold).Padding(4).Text(title).SemiBold().FontColor(Colors.White);
                        });
                        foreach (var d in data.TopDebtors)
                        {
                            table.Cell().BorderBottom(0.5f).BorderColor(Colors.Grey.Lighten2).Padding(4).Text(d.Customer);
                            table.Cell().BorderBottom(0.5f).BorderColor(Colors.Grey.Lighten2).Padding(4).Text(d.Apartment.ToString(CultureInfo.InvariantCulture));
                            table.Cell().BorderBottom(0.5f).BorderColor(Colors.Grey.Lighten2).Padding(4).AlignRight().Text($"{Money(d.Left)} {d.Currency}");
                            table.Cell().BorderBottom(0.5f).BorderColor(Colors.Grey.Lighten2).Padding(4).AlignRight().Text(d.MaxDaysOverdue.ToString(CultureInfo.InvariantCulture));
                        }
                    });
            });

            Footer(page, data.Frame, data.GeneratedAtUtc);
        })).GeneratePdf();
    }

    // Документ системы: шапка организации, заголовок и номер по центру, место и дата, блоки, подписи с пустыми линиями.
    public byte[] RenderOfficial(OfficialDocumentData data) => Official(data).GeneratePdf();

    // Первая страница документа картинкой (PNG) — для скриншотов в docs/screens/documents (тест DocumentScreens).
    public static byte[] OfficialFirstPagePng(OfficialDocumentData data) => FirstPage(Official(data));

    public static byte[] ContractFirstPagePng(ContractDocumentData data) => FirstPage(Contract(data));

    private static byte[] FirstPage(QuestDocument document) =>
        document.GenerateImages(new ImageGenerationSettings { ImageFormat = ImageFormat.Png, RasterDpi = 110 }).First();

    private static QuestDocument Official(OfficialDocumentData data)
    {
        return QuestDocument.Create(container => container.Page(page =>
        {
            Setup(page, 10.5f);
            page.Header().Column(column => OrgHeader(column, data.Frame));

            page.Content().Column(column =>
            {
                column.Spacing(6);
                column.Item().AlignCenter().Text(data.Title).FontSize(15).Bold();
                column.Item().AlignCenter().Text(data.NumberLine).FontSize(11).SemiBold();
                column.Item().PaddingBottom(4).AlignRight().Text(data.PlaceAndDate);

                foreach (var block in data.Blocks)
                {
                    switch (block.Kind)
                    {
                        case OfficialBlockKind.Heading:
                            column.Item().PaddingTop(6).Text(block.Text ?? "").FontSize(11.5f).Bold();
                            break;
                        case OfficialBlockKind.Paragraph:
                            column.Item().Text(t => { t.Justify(); t.Span(block.Text ?? ""); });
                            break;
                        case OfficialBlockKind.Note:
                            column.Item().Text(block.Text ?? "").FontSize(8.5f).Italic().FontColor(Colors.Grey.Darken2);
                            break;
                        case OfficialBlockKind.Total:
                            column.Item().Background(Colors.Grey.Lighten4).Padding(6).Text(block.Text ?? "").FontSize(11).Bold();
                            break;
                        case OfficialBlockKind.Images:
                            var photos = (block.Images ?? []).Where(LogoFits).ToList();
                            for (var i = 0; i < photos.Count; i += 3)
                            {
                                var chunk = photos.Skip(i).Take(3).ToList();
                                column.Item().Row(row =>
                                {
                                    row.Spacing(6);
                                    foreach (var photo in chunk)
                                        row.RelativeItem().Height(120).Image(photo).FitArea();
                                    for (var k = chunk.Count; k < 3; k++)
                                        row.RelativeItem();
                                });
                            }
                            break;
                        case OfficialBlockKind.Fields:
                            column.Item().Table(table =>
                            {
                                table.ColumnsDefinition(c => { c.RelativeColumn(2); c.RelativeColumn(5); });
                                foreach (var f in block.Fields ?? [])
                                {
                                    table.Cell().PaddingVertical(2).PaddingRight(6).Text(f.Label).FontColor(Colors.Grey.Darken2);
                                    table.Cell().PaddingVertical(2).Text(f.Value);
                                }
                            });
                            break;
                        case OfficialBlockKind.Table:
                            var headers = block.Headers ?? [];
                            var right = block.RightColumns ?? [];
                            column.Item().PaddingVertical(2).Table(table =>
                            {
                                table.ColumnsDefinition(c =>
                                {
                                    for (var i = 0; i < headers.Count; i++)
                                    {
                                        if (i == 0 && headers[0] == "№")
                                            c.ConstantColumn(26);
                                        else
                                            c.RelativeColumn();
                                    }
                                });
                                table.Header(h =>
                                {
                                    for (var i = 0; i < headers.Count; i++)
                                    {
                                        var cell = h.Cell().Background(Colors.Grey.Lighten3).Padding(3);
                                        (right.Contains(i) ? cell.AlignRight() : cell).Text(headers[i]).SemiBold().FontSize(9.5f);
                                    }
                                });
                                foreach (var r in block.Rows ?? [])
                                {
                                    for (var i = 0; i < headers.Count; i++)
                                    {
                                        var cell = table.Cell().BorderBottom(0.5f).BorderColor(Colors.Grey.Lighten2).Padding(3);
                                        (right.Contains(i) ? cell.AlignRight() : cell).Text(i < r.Count ? r[i] : "").FontSize(9.5f);
                                    }
                                }
                            });
                            break;
                    }
                }

                if (data.Signatures.Count > 0)
                {
                    column.Item().PaddingTop(22).ShowEntire().Row(row =>
                    {
                        row.Spacing(24);
                        foreach (var sign in data.Signatures)
                        {
                            row.RelativeItem().Column(c =>
                            {
                                c.Spacing(3);
                                c.Item().Text(sign.Party).Bold();
                                // Строка должности есть у всех сторон (пустая — без должности): линии подписей на одной высоте.
                                c.Item().Text(string.IsNullOrWhiteSpace(sign.Position) ? " " : sign.Position).FontSize(9.5f);
                                c.Item().PaddingTop(18).Text("__________________ / " + ShortName(sign.Name) + " /");
                                if (sign.Stamp)
                                    c.Item().PaddingTop(4).Text(data.Frame.Lang == "tg" ? "Ҷ.М." : "М.П.").FontSize(9);
                            });
                        }
                    });
                }
            });

            Footer(page, data.Frame, data.GeneratedAtUtc);
        }));
    }

    // «Рахимов Рустам Каримович» → «Рахимов Р.К.»; одно слово — как есть.
    public static string ShortName(string fullName)
    {
        var parts = fullName.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (parts.Length < 2)
            return fullName.Trim();
        return parts[0] + " " + string.Concat(parts.Skip(1).Take(2).Select(p => char.ToUpper(p[0]) + "."));
    }

    private static void Card(IContainer container, string title, string value, string color) =>
        container.Border(0.75f).BorderColor(Colors.Grey.Lighten2).Background(Colors.Grey.Lighten5).Padding(10).Column(c =>
        {
            c.Item().Text(title).FontSize(8.5f).FontColor(Colors.Grey.Darken1);
            c.Item().PaddingTop(3).Text(value).FontSize(14).Bold().FontColor(color);
        });

    private static void Line(ColumnDescriptor column, string title, string value) =>
        column.Item().Text(t => { t.Span($"{title}: ").SemiBold(); t.Span(value); });

    private static void DealHeaderLines(ColumnDescriptor column, DealHeader deal, Currency currency)
    {
        column.Item().Text(t => { t.Span("Покупатель: ").SemiBold(); t.Span(deal.CustomerName); });
        column.Item().Text(t =>
        {
            t.Span("Объект: ").SemiBold();
            t.Span(ObjectLine(deal.BuildingName, deal.FloorNumber, deal.ApartmentNumber, deal.BlockCode, deal.ApartmentKind));
        });
        column.Item().Text(t => { t.Span("Сделка: ").SemiBold(); t.Span(deal.DealId.ToString()); });
        column.Item().Text(t => { t.Span("Валюта договора: ").SemiBold(); t.Span(currency.ToString()); });
    }

    private static string StatusText(ScheduleItemResponse item) => item.Status switch
    {
        ScheduleItemStatus.Paid => "оплачен",
        _ when item.IsOverdue => "просрочен",
        ScheduleItemStatus.PartiallyPaid => "частично",
        _ => "ожидается"
    };

    // Страница всех документов: A4 книжная, поля 20 мм, Lato.
    private static void Setup(PageDescriptor page, float fontSize)
    {
        page.Size(PageSizes.A4);
        page.Margin(20, Unit.Millimetre);
        page.DefaultTextStyle(style => style.FontSize(fontSize).FontFamily("Lato").LineHeight(1.2f));
    }

    // Шапка: логотип и название организации, реквизиты мелко, тонкая линия. Логотип, который не читается, пропускается.
    private static void OrgHeader(ColumnDescriptor column, DocumentFrame? frame)
    {
        if (frame is null || string.IsNullOrWhiteSpace(frame.OrganizationName))
            return;
        column.Item().PaddingBottom(8).Row(row =>
        {
            if (frame.Logo is { Length: > 0 } logo && LogoFits(logo))
                row.ConstantItem(40).Height(40).AlignMiddle().Element(e => DrawLogo(e, logo));
            row.RelativeItem().PaddingLeft(frame.Logo is null ? 0 : 8).AlignMiddle().Column(c =>
            {
                c.Item().Text(frame.OrganizationName).FontSize(12).Bold();
                if (!string.IsNullOrWhiteSpace(frame.RequisitesLine))
                    c.Item().Text(frame.RequisitesLine).FontSize(7.5f).FontColor(Colors.Grey.Darken2);
            });
        });
        column.Item().PaddingBottom(8).LineHorizontal(0.75f).LineColor(Colors.Grey.Medium);
    }

    private static bool LogoFits(byte[] logo)
    {
        if (IsSvg(logo))
            return true;
        try
        {
            using var _ = QuestPDF.Infrastructure.Image.FromBinaryData(logo);
            return true;
        }
        catch
        {
            return false;
        }
    }

    private static bool IsSvg(byte[] bytes)
    {
        var head = System.Text.Encoding.UTF8.GetString(bytes, 0, Math.Min(bytes.Length, 256)).TrimStart('\uFEFF', ' ', '\r', '\n', '\t');
        return head.StartsWith('<');
    }

    private static void DrawLogo(IContainer container, byte[] logo)
    {
        if (IsSvg(logo))
            container.Svg(System.Text.Encoding.UTF8.GetString(logo)).FitArea();
        else
            container.Image(logo).FitArea();
    }

    // Низ каждой страницы: номер документа, «1 / 3», дата формирования; у документа с кодом проверки — QR и адрес.
    private static void Footer(PageDescriptor page, DocumentFrame? frame, DateTime generatedAtUtc)
    {
        var tg = frame?.Lang == "tg";
        page.Footer().PaddingTop(6).Row(row =>
        {
            if (!string.IsNullOrWhiteSpace(frame?.VerifyUrl))
            {
                row.ConstantItem(46).Height(46).Image(QrCodes.Png(frame.VerifyUrl)).FitArea();
                row.ConstantItem(8);
            }
            row.RelativeItem().AlignBottom().Column(c =>
            {
                c.Item().Text(t =>
                {
                    t.DefaultTextStyle(x => x.FontSize(8));
                    if (!string.IsNullOrWhiteSpace(frame?.Number))
                        t.Span("№ " + frame.Number + "   ").SemiBold();
                    t.Span(tg ? "Саҳ. " : "Стр. ");
                    t.CurrentPageNumber();
                    t.Span(" / ");
                    t.TotalPages();
                });
                if (!string.IsNullOrWhiteSpace(frame?.VerifyUrl))
                    c.Item().Text((tg ? "Санҷиши ҳаққонияти ҳуҷҷат: " : "Проверка подлинности: ") + frame.VerifyUrl)
                        .FontSize(7).FontColor(Colors.Grey.Darken2);
                c.Item().Text((tg ? "Таҳия шуд " : "Сформировано ") +
                              $"{DushanbeTime.ToLocal(generatedAtUtc):dd.MM.yyyy HH:mm}" + (tg ? " (Душанбе)" : " (Душанбе)"))
                    .FontSize(7).FontColor(Colors.Grey.Darken1);
            });
        });
    }

    private static void Total(ColumnDescriptor column, string title, decimal amount, Currency currency) =>
        column.Item().Text(t =>
        {
            t.Span($"{title}: ");
            t.Span($"{Money(amount)} {currency}").SemiBold();
        });
}
