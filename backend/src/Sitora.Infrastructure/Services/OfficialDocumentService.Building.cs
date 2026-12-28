using System.Globalization;
using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Infrastructure.Integrations;

namespace Sitora.Infrastructure.Services;

// PR 2, документы дома (без сделки): табель учёта и расчёт оплаты рабочих (Т-, PDF и Excel), акт приёма материалов (М-),
// отчёт о ходе строительства (ҲС-, кнопка руководителя и раз в квартал; видят покупатели дома).
public partial class OfficialDocumentService
{
    private record BuildingInfo(Guid Id, Guid OrganizationId, string NameRu, string NameTg, string Address);

    private async Task<BuildingInfo> StaffBuildingAsync(Guid buildingId, CancellationToken ct) =>
        await db.Buildings.AsNoTracking().Where(b => b.Id == buildingId)
            .Select(b => new BuildingInfo(b.Id, b.OrganizationId, b.NameRu, b.NameTg, b.Address)).FirstOrDefaultAsync(ct)
        ?? throw new NotFoundException("Дом не найден");

    // Документы дома (табели, акты материалов, отчёты о стройке) — для сотрудников этого дома.
    public async Task<IReadOnlyList<DocumentResponse>> BuildingDocumentsAsync(Guid buildingId, CancellationToken ct)
    {
        await StaffBuildingAsync(buildingId, ct);
        return await db.Documents.AsNoTracking().Where(d => d.BuildingId == buildingId && d.DealId == null && d.BookingId == null)
            .OrderByDescending(d => d.CreatedAt).Select(DocumentService.ToResponse).ToListAsync(ct);
    }

    private string Author() => currentUser.UserId is { } id
        ? db.Users.IgnoreQueryFilters().Where(u => u.Id == id).Select(u => u.FullName).FirstOrDefault() ?? "—"
        : "—";

    // ---------- табель (Т-) ----------

    private record TimesheetRow(string Name, string? Specialty, int Days, double Hours, decimal? Rate, decimal? Pay, HashSet<int> Marks);

    private static (DateOnly From, DateOnly To) Month(string month)
    {
        if (!DateOnly.TryParseExact((month ?? "").Trim() + "-01", "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var from))
            throw new BusinessRuleException("Месяц табеля — в виде 2026-11");
        return (from, from.AddMonths(1).AddDays(-1));
    }

    private async Task<List<TimesheetRow>> TimesheetRowsAsync(Guid buildingId, DateOnly from, DateOnly to, CancellationToken ct)
    {
        var workers = await db.Workers.AsNoTracking().Where(w => w.BuildingId == buildingId)
            .Select(w => new { w.Id, w.FullName, w.Specialty, w.DailyRate, w.IsActive }).ToListAsync(ct);
        var marks = await db.WorkerAttendance.AsNoTracking()
            .Where(a => a.Worker.BuildingId == buildingId && a.Date >= from && a.Date <= to)
            .Select(a => new { a.WorkerId, a.Date, a.CheckInTime, a.CheckOutTime }).ToListAsync(ct);
        return workers
            .Select(w =>
            {
                var mine = marks.Where(m => m.WorkerId == w.Id).ToList();
                var hours = mine.Where(m => m.CheckOutTime is not null && m.CheckOutTime > m.CheckInTime)
                    .Sum(m => (m.CheckOutTime!.Value - m.CheckInTime).TotalHours);
                var pay = w.DailyRate is { } rate ? Math.Round(rate * mine.Count, 2, MidpointRounding.AwayFromZero) : (decimal?)null;
                return new { w.IsActive, Row = new TimesheetRow(w.FullName, w.Specialty, mine.Count, Math.Round(hours, 1), w.DailyRate, pay, mine.Select(m => m.Date.Day).ToHashSet()) };
            })
            // Уволенные без явки в месяце в табель не попадают.
            .Where(x => x.IsActive || x.Row.Days > 0)
            .Select(x => x.Row).OrderBy(r => r.Name, StringComparer.CurrentCulture).ToList();
    }

    public async Task<DocumentResponse> TimesheetAsync(Guid buildingId, TimesheetRequest request, CancellationToken ct)
    {
        var b = await StaffBuildingAsync(buildingId, ct);
        var (from, to) = Month(request.Month);
        if (from > Today)
            throw new BusinessRuleException("Табель — за прошедший или текущий месяц");
        var rows = await TimesheetRowsAsync(buildingId, from, to, ct);
        if (rows.Count == 0)
            throw new BusinessRuleException("В доме нет рабочих — табель пуст");
        var author = Author();
        return (await CreateAsync(new Spec(DocumentType.Timesheet, b.OrganizationId, b.Id, null, null, request.Lang,
            $"timesheet:{b.Id:N}:{from:yyyyMM}", null, null, null, async (ctx, _, c) =>
            {
                var noRate = rows.Any(r => r.Rate is null);
                var table = rows.Select((r, n) => (IReadOnlyList<string>)
                [
                    (n + 1).ToString(CultureInfo.InvariantCulture), r.Name, r.Specialty ?? "—", r.Days.ToString(CultureInfo.InvariantCulture),
                    r.Hours > 0 ? r.Hours.ToString("0.#", CultureInfo.InvariantCulture) : "—",
                    r.Rate is { } rate ? QuestPdfGenerator.Money(rate) : ctx.T("не задана", "муқаррар нашуда"),
                    r.Pay is { } pay ? QuestPdfGenerator.Money(pay) : "—"
                ]).ToList();
                var total = rows.Where(r => r.Pay is not null).Sum(r => r.Pay!.Value);
                var blocks = new List<OfficialBlock>
                {
                    OfficialBlock.List(
                        F(ctx.T("Объект", "Объект"), $"{BuildingName(b.NameRu, b.NameTg, ctx)}, {b.Address}"),
                        F(ctx.T("Период", "Давра"), $"{from:dd.MM.yyyy} — {to:dd.MM.yyyy}"),
                        F(ctx.T("Основание", "Асос"), ctx.T("отметки явки в системе", "қайдҳои ҳозирӣ дар система"))),
                    OfficialBlock.Table(ctx.Tg ? ["№", "Ному насаб", "Ихтисос", "Рӯз", "Соат", "Музди рӯз, TJS", "Бояд пардохт, TJS"]
                                               : ["№", "ФИО", "Специальность", "Дней", "Часов", "Ставка/день, TJS", "К оплате, TJS"], table, 3, 4, 5, 6),
                    OfficialBlock.Total(ctx.T("Итого к оплате: ", "Ҳамагӣ бояд пардохт шавад: ") + await AmountAsync(total, Currency.TJS, ctx, true, c)),
                };
                if (noRate)
                    blocks.Add(OfficialBlock.Note(ctx.T("У части рабочих ставка не задана — им сумма не начислена; ставку указывают в карточке рабочего.",
                        "Барои баъзе коргарон музди рӯз муқаррар нашудааст — ба онҳо маблағ ҳисоб нашуд; музд дар корти коргар нишон дода мешавад.")));
                blocks.Add(OfficialBlock.Note(ctx.T("Часы считаются по отметкам прихода и ухода; день без отметки ухода — без часов.",
                    "Соатҳо аз рӯи қайдҳои омадан ва рафтан ҳисоб карда мешаванд; рӯзи бе қайди рафтан — бе соат.")));
                return new Built(ctx.T($"ТАБЕЛЬ УЧЁТА РАБОЧЕГО ВРЕМЕНИ И РАСЧЁТ ОПЛАТЫ ЗА {from:MM.yyyy}", $"ТАБЕЛИ ҲОЗИРӢ ВА ҲИСОБИ МУЗДИ МЕҲНАТ БАРОИ {from:MM.yyyy}"),
                    blocks, [Developer(ctx), new DocSignature(ctx.T("Составил", "Тартиб дод"), null, author, Stamp: false)]);
            }), ct)).Document;
    }

    // Excel табеля: строка на рабочего, столбец на день месяца («1» — явка), дни, часы, ставка, к оплате.
    public async Task<byte[]> TimesheetExcelAsync(Guid buildingId, string month, CancellationToken ct)
    {
        var b = await StaffBuildingAsync(buildingId, ct);
        var (from, to) = Month(month);
        var rows = await TimesheetRowsAsync(buildingId, from, to, ct);
        using var workbook = new XLWorkbook();
        var ws = workbook.Worksheets.Add("Табель");
        ws.Cell(1, 1).Value = $"Табель: {b.NameRu}, {from:MM.yyyy}";
        ws.Cell(1, 1).Style.Font.Bold = true;
        var days = to.Day;
        string[] head = ["№", "ФИО", "Специальность"];
        for (var i = 0; i < head.Length; i++)
            ws.Cell(3, i + 1).Value = head[i];
        for (var d = 1; d <= days; d++)
            ws.Cell(3, head.Length + d).Value = d;
        var tail = head.Length + days;
        ws.Cell(3, tail + 1).Value = "Дней";
        ws.Cell(3, tail + 2).Value = "Часов";
        ws.Cell(3, tail + 3).Value = "Ставка/день, TJS";
        ws.Cell(3, tail + 4).Value = "К оплате, TJS";
        ws.Row(3).Style.Font.Bold = true;
        var r = 4;
        foreach (var (row, n) in rows.Select((x, i) => (x, i + 1)))
        {
            ws.Cell(r, 1).Value = n;
            ws.Cell(r, 2).Value = row.Name;
            ws.Cell(r, 3).Value = row.Specialty ?? "";
            for (var d = 1; d <= days; d++)
                if (row.Marks.Contains(d))
                    ws.Cell(r, head.Length + d).Value = 1;
            ws.Cell(r, tail + 1).Value = row.Days;
            ws.Cell(r, tail + 2).Value = row.Hours;
            if (row.Rate is { } rate) ws.Cell(r, tail + 3).Value = rate;
            if (row.Pay is { } pay) ws.Cell(r, tail + 4).Value = pay;
            r++;
        }
        ws.Cell(r, 2).Value = "Итого";
        ws.Cell(r, tail + 4).Value = rows.Where(x => x.Pay is not null).Sum(x => x.Pay!.Value);
        ws.Row(r).Style.Font.Bold = true;
        ws.Range(4, tail + 3, r, tail + 4).Style.NumberFormat.Format = "#,##0.00";
        ws.Columns(1, 3).AdjustToContents();
        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

    // ---------- акт приёма материалов (М-) ----------

    public async Task<DocumentResponse> MaterialsActAsync(Guid materialId, string? lang, CancellationToken ct)
    {
        var m = await db.ConstructionMaterials.AsNoTracking().Where(x => x.Id == materialId)
            .Select(x => new
            {
                x.Id, x.Name, x.Unit, x.Quantity, x.PricePerUnit, x.Currency, x.Supplier, x.CreatedAt, x.Apartment.Number, x.Apartment.Kind, x.Apartment.Entrance,
                x.Apartment.Floor.Building.BlockCode, Floor = x.Apartment.Floor.Number, x.Apartment.Floor.BuildingId,
                x.Apartment.Floor.Building.OrganizationId, x.Apartment.Floor.Building.NameRu, x.Apartment.Floor.Building.NameTg, x.Apartment.Floor.Building.Address
            })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Материал не найден");
        var amount = Math.Round(m.Quantity * m.PricePerUnit, 2, MidpointRounding.AwayFromZero);
        return (await CreateAsync(new Spec(DocumentType.MaterialsAct, m.OrganizationId, m.BuildingId, null, null, lang,
            $"materials:{m.Id:N}", null, null, null, async (ctx, _, c) =>
            {
                var unit = MaterialUnitName(m.Unit, ctx.Tg);
                var blocks = new List<OfficialBlock>
                {
                    OfficialBlock.List(
                        F(ctx.T("Поставщик", "Таъминкунанда"), m.Supplier ?? ctx.T("не указан", "нишон дода нашудааст")),
                        F(ctx.T("Получатель", "Гиранда"), ctx.Org.Requisites.LegalName!),
                        F(ctx.T("Объект", "Объект"), $"{BuildingName(m.NameRu, m.NameTg, ctx)}, {m.Address}, {Unit(m.BlockCode, m.Kind, m.Number, ctx.Lang, m.Entrance)}, {ctx.T("этаж", "ошёнаи")} {m.Floor}"),
                        F(ctx.T("Запись внесена", "Сабт шуд"), DushanbeTime.ToLocal(m.CreatedAt).ToString("dd.MM.yyyy"))),
                    OfficialBlock.Table(ctx.Tg ? ["№", "Номгӯй", "Воҳид", "Миқдор", $"Нарх, {m.Currency}", $"Маблағ, {m.Currency}"]
                                               : ["№", "Наименование", "Ед.", "Количество", $"Цена, {m.Currency}", $"Сумма, {m.Currency}"],
                        [["1", m.Name, unit, m.Quantity.ToString("0.###", Num), QuestPdfGenerator.Money(m.PricePerUnit), QuestPdfGenerator.Money(amount)]], 3, 4, 5),
                    OfficialBlock.Total(ctx.T("Итого: ", "Ҳамагӣ: ") + await AmountAsync(amount, m.Currency, ctx, true, c)),
                    OfficialBlock.Paragraph(ctx.T("Материалы приняты по количеству. Претензий по комплектности и видимым дефектам нет, если они не указаны ниже.",
                        "Масолеҳ аз рӯи миқдор қабул карда шуд. Агар дар поён нишон дода нашуда бошад, ба пуррагӣ ва камбудиҳои намоён эрод нест.")),
                    OfficialBlock.Paragraph(ctx.T("Замечания: ______________________________________________", "Эродҳо: ______________________________________________"))
                };
                return new Built(ctx.T("АКТ ПРИЁМА МАТЕРИАЛОВ", "САНАДИ ҚАБУЛИ МАСОЛЕҲ"), blocks,
                    [new DocSignature(ctx.T("Сдал (поставщик)", "Супурд (таъминкунанда)"), null, m.Supplier ?? "__________", Stamp: false), Developer(ctx)]);
            }), ct)).Document;
    }

    private static string MaterialUnitName(MaterialUnit unit, bool tg) => unit switch
    {
        MaterialUnit.Piece => tg ? "дона" : "шт.",
        MaterialUnit.SquareMeter => "м²",
        MaterialUnit.CubicMeter => "м³",
        MaterialUnit.Kilogram => "кг",
        _ => unit.ToString()
    };

    // ---------- отчёт о ходе строительства (ҲС-) ----------

    private static string Quarter(DateOnly d) => $"{d.Year}Q{(d.Month - 1) / 3 + 1}";

    // Кнопка руководителя: отчёт за текущий квартал (повтор — новая версия); покупатели дома получают уведомление.
    public async Task<DocumentResponse> ConstructionReportAsync(Guid buildingId, string? lang, CancellationToken ct)
    {
        var b = await StaffBuildingAsync(buildingId, ct);
        return await ConstructionReportAsync(b, lang, null, ct);
    }

    // Раз в квартал (Hangfire): отчёт по каждому дому с этапами стройки — один раз за квартал.
    public async Task<int> RunConstructionReportsAsync(CancellationToken ct)
    {
        var quarter = Quarter(Today);
        var buildings = await db.Buildings.IgnoreQueryFilters().AsNoTracking()
            .Where(b => db.ConstructionStages.IgnoreQueryFilters().Any(s => s.BuildingId == b.Id))
            .Select(b => new BuildingInfo(b.Id, b.OrganizationId, b.NameRu, b.NameTg, b.Address)).ToListAsync(ct);
        var created = 0;
        foreach (var b in buildings)
        {
            await SafeAutoAsync("отчёт о ходе строительства", async () =>
            {
                await ConstructionReportAsync(b, null, $"progress:{b.Id:N}:{quarter}", ct);
                created++;
            });
            db.ChangeTracker.Clear();
        }
        return created;
    }

    private async Task<DocumentResponse> ConstructionReportAsync(BuildingInfo b, string? lang, string? trigger, CancellationToken ct)
    {
        var stages = await db.ConstructionStages.IgnoreQueryFilters().AsNoTracking().Where(s => s.BuildingId == b.Id)
            .OrderBy(s => s.SortOrder).Select(s => new { s.Name, s.Percent, s.UpdatedAt }).ToListAsync(ct);
        if (stages.Count == 0)
            throw new BusinessRuleException("У дома нет этапов стройки — отчёт пуст");
        var overall = (int)Math.Round(stages.Average(s => s.Percent));
        var photoKeys = await db.ConstructionPhotos.IgnoreQueryFilters().AsNoTracking().Where(p => p.Stage.BuildingId == b.Id)
            .OrderByDescending(p => p.TakenAt).Take(6).Select(p => p.FileKey).ToListAsync(ct);
        var photos = new List<byte[]>();
        foreach (var key in photoKeys)
        {
            try
            {
                await using var s = await storage.OpenReadAsync(key, ct);
                using var buffer = new MemoryStream();
                await s.CopyToAsync(buffer, ct);
                if (buffer.Length is > 0 and < 8 * 1024 * 1024)
                    photos.Add(buffer.ToArray());
            }
            catch (Exception e) when (e is not OperationCanceledException)
            {
                logger.LogWarning(e, "Фото стройки не прочитано — в отчёт не вошло");
            }
        }
        var buyers = await db.Deals.IgnoreQueryFilters().AsNoTracking()
            .Where(d => d.Apartment.Floor.BuildingId == b.Id && d.Stage >= DealStage.Contract && d.Stage != DealStage.Cancelled && d.Customer.UserId != null)
            .Select(d => d.Customer.UserId!.Value).Distinct().ToListAsync(ct);
        var quarter = Quarter(Today);

        var created = await CreateAsync(new Spec(DocumentType.ConstructionReport, b.OrganizationId, b.Id, null, null, lang,
            $"progress:{b.Id:N}:{quarter}", trigger, null, null, (ctx, _, _) =>
            {
                var blocks = new List<OfficialBlock>
                {
                    OfficialBlock.List(
                        F(ctx.T("Объект", "Объект"), $"{BuildingName(b.NameRu, b.NameTg, ctx)}, {b.Address}"),
                        F(ctx.T("Период", "Давра"), ctx.T($"{(ctx.Date.Month - 1) / 3 + 1}-й квартал {ctx.Date.Year} г.", $"семоҳаи {(ctx.Date.Month - 1) / 3 + 1}-уми соли {ctx.Date.Year}"))),
                    OfficialBlock.Total(ctx.T($"Общая готовность дома: {overall}%", $"Омодагии умумии бино: {overall}%")),
                    OfficialBlock.Table(ctx.Tg ? ["№", "Марҳила", "Омодагӣ", "Навсозӣ"] : ["№", "Этап", "Готовность", "Обновлено"],
                        stages.Select((s, n) => (IReadOnlyList<string>)[(n + 1).ToString(CultureInfo.InvariantCulture), s.Name, s.Percent + "%",
                            DushanbeTime.ToLocal(s.UpdatedAt).ToString("dd.MM.yyyy")]).ToList(), 2, 3)
                };
                if (photos.Count > 0)
                {
                    blocks.Add(OfficialBlock.Heading(ctx.T("Фото со стройки", "Аксҳо аз сохтмон")));
                    blocks.Add(OfficialBlock.Photos(photos));
                }
                blocks.Add(OfficialBlock.Note(ctx.T("Данные — из раздела «Ход стройки»; актуальные этапы и фото — в личном кабинете.",
                    "Маълумот — аз бахши «Рафти сохтмон»; марҳилаҳо ва аксҳои навтарин — дар кабинети шахсӣ.")));
                return Task.FromResult(new Built(ctx.T("ОТЧЁТ О ХОДЕ СТРОИТЕЛЬСТВА", "ҲИСОБОТИ РАФТИ СОХТМОН"), blocks, [Developer(ctx)]));
            }), ct);

        foreach (var userId in buyers)
        {
            try { await notifications.SendAsync(userId, $"Новый документ: отчёт о ходе строительства № {created.Document.ContractNumber}", ct); }
            catch (Exception e) { logger.LogError(e, "Не удалось уведомить покупателя об отчёте о стройке"); }
        }
        return created.Document;
    }
}
