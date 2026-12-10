using System.Globalization;
using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Logging;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Reports;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using QuestDocument = QuestPDF.Fluent.Document;

namespace Sitora.Infrastructure.Services;

// Шахматка на 45 секунд. Ключи зависят от поколений каталога (статус квартиры, бронь, сделка, цена) и статистики
// (платежи, графики, правки сделок): любое из этих изменений сбрасывает шахматку сразу.
public class ChessboardCache(IDistributedCache cache, CatalogCache catalog, StatsCache stats, ILogger<ChessboardCache> logger)
    : GenerationCache(cache, logger, "chess", TimeSpan.FromSeconds(45))
{
    protected override async Task<string> ScopeAsync(CancellationToken ct) =>
        await catalog.GenerationAsync(ct) + ":" + await stats.GenerationAsync(ct) + ":" + await GenerationAsync(ct);
}

// Шахматка владельца: все квартиры блока одним набором запросов (квартиры, сделки с оплатой, просрочки, брони) — без N+1.
// Какие дома видны, решают фильтры AppDbContext (организация и дома сотрудника); деньги покупателей — только тем, кому видны
// сделки (IsDealStaff). Суммы итогов — как в «Деньгах» кабинета владельца: договоры проданных (Contract, Payment,
// Completed) за вычетом скидки, получено — не больше суммы договора, USD — по курсу НБТ на сегодня.
public class ChessboardService(AppDbContext db, ICurrentUser currentUser, IExchangeRateService rates, ChessboardCache cache,
    CatalogCache catalogCache, IAuditService audit, TimeProvider timeProvider)
{
    public const string BuildingNotFound = "Дом не найден";
    public const string SidesEmpty = "Укажите хотя бы одну позицию на этаже";
    public const string SidesBadFloors = "Этаж «с» больше этажа «по»";
    private static readonly DealStage[] SoldStages = [DealStage.Contract, DealStage.Payment, DealStage.Completed];
    // Стадия хранится строкой: сравнение «>=» в SQL шло бы по алфавиту, поэтому — список.
    private static readonly DealStage[] HoldStages = [DealStage.Booking, DealStage.Contract, DealStage.Payment, DealStage.Completed];

    static ChessboardService()
    {
        QuestPDF.Settings.License = LicenseType.Community;
        QuestPDF.Settings.ThrowOnMissingTextGlyphs = false;
    }

    public async Task<ChessboardResponse> GetAsync(Guid? buildingId, CancellationToken ct = default)
    {
        var tg = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "tg";
        var money = currentUser.IsDealStaff;
        var visible = await db.Buildings.AsNoTracking().Select(b => b.Id).ToListAsync(ct);
        if (buildingId is { } only && !visible.Contains(only))
            throw new NotFoundException(BuildingNotFound);
        var scope = buildingId is { } one ? [one] : visible.OrderBy(x => x).ToList();
        var key = $"{currentUser.OrganizationId}:{(buildingId?.ToString() ?? "all:" + string.Join(',', scope))}:{money}:{(tg ? "tg" : "ru")}";
        return await cache.GetOrCreateAsync(key, () => BuildAsync(scope, money, tg, ct), ct);
    }

    private async Task<ChessboardResponse> BuildAsync(List<Guid> scope, bool money, bool tg, CancellationToken ct)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var today = DushanbeTime.Today(now);
        var usd = (await rates.FindCurrentAsync(Currency.USD, currentUser.OrganizationId, ct))?.RateToTjs;
        decimal Tjs(decimal amount, Currency c) => c == Currency.TJS ? amount : usd is { } r ? amount * r : 0m;

        var buildings = await db.Buildings.AsNoTracking().Where(b => scope.Contains(b.Id))
            .OrderBy(b => b.SortOrder).ThenBy(b => b.NameRu)
            .Select(b => new { b.Id, Name = tg && b.NameTg != "" ? b.NameTg : b.NameRu, b.BlockCode, b.FloorsCount })
            .ToListAsync(ct);

        var units = await db.Apartments.AsNoTracking().Where(a => scope.Contains(a.Floor.BuildingId))
            .Select(a => new
            {
                a.Id, a.Floor.BuildingId, Floor = a.Floor.Number, a.Number, a.PlanSlot, a.Rooms, a.Kind, a.Area, a.Price, a.PricePerM2,
                a.Currency, a.Status, a.Side, a.Outlook
            })
            .ToListAsync(ct);

        // Сделка, которая держит квартиру (бронь…завершена); при нескольких — самая новая.
        var dealRows = await db.Deals.AsNoTracking()
            .Where(d => scope.Contains(d.Apartment.Floor.BuildingId) && HoldStages.Contains(d.Stage))
            .Select(d => new
            {
                d.Id, d.ApartmentId, d.Stage, d.CreatedAt, Total = d.Price - d.Discount, d.Currency,
                Customer = d.Customer.FullName, Manager = d.Manager.FullName,
                Paid = db.Payments.Where(p => p.DealId == d.Id).Sum(p => (decimal?)p.AmountInDealCurrency) ?? 0m
            })
            .ToListAsync(ct);
        var deals = dealRows.GroupBy(d => d.ApartmentId).ToDictionary(g => g.Key, g => g.OrderByDescending(d => d.CreatedAt).First());
        var dealIds = deals.Values.Select(d => d.Id).ToList();

        var late = await db.PaymentScheduleItems.AsNoTracking()
            .Where(i => dealIds.Contains(i.Plan.DealId) && i.DueDate < today && i.AmountPaid < i.AmountDue)
            .Select(i => new { i.Plan.DealId, i.DueDate, Left = i.AmountDue - i.AmountPaid })
            .ToListAsync(ct);
        var lateByDeal = late.GroupBy(i => i.DealId).ToDictionary(g => g.Key, g => (Sum: g.Sum(i => i.Left), Since: g.Min(i => i.DueDate)));

        var bookings = await db.Bookings.AsNoTracking()
            .Where(b => scope.Contains(b.Apartment.Floor.BuildingId) && b.Status == BookingStatus.Active)
            .Select(b => new { b.Id, b.ApartmentId, b.ExpiresAt, Name = b.Customer != null ? b.Customer.FullName : b.Lead != null ? b.Lead.Name : null })
            .ToListAsync(ct);
        var bookingOf = bookings.GroupBy(b => b.ApartmentId).ToDictionary(g => g.Key, g => g.OrderByDescending(b => b.ExpiresAt).First());

        var blocks = new List<ChessBlock>();
        var allUnits = new List<(ChessUnit Unit, decimal ContractTjs, decimal ReceivedTjs, decimal OverdueTjs, bool SoldDeal)>();
        foreach (var b in buildings)
        {
            var mine = new List<(ChessUnit Unit, int Floor, decimal ContractTjs, decimal ReceivedTjs, decimal OverdueTjs, bool SoldDeal)>();
            foreach (var a in units.Where(u => u.BuildingId == b.Id))
            {
                ChessDeal? deal = null;
                var overdue = false;
                decimal contractTjs = 0, receivedTjs = 0, overdueTjs = 0;
                var soldDeal = false;
                if (deals.TryGetValue(a.Id, out var d))
                {
                    var lateInfo = lateByDeal.TryGetValue(d.Id, out var li) ? li : default;
                    overdue = lateInfo.Sum > 0;
                    soldDeal = SoldStages.Contains(d.Stage);
                    if (soldDeal)
                    {
                        contractTjs = Tjs(d.Total, d.Currency);
                        receivedTjs = Tjs(Math.Min(d.Paid, d.Total), d.Currency);
                        overdueTjs = Tjs(lateInfo.Sum, d.Currency);
                    }
                    if (money)
                    {
                        var paid = Math.Max(0m, d.Paid);
                        deal = new ChessDeal(d.Id, d.Stage, d.Customer, d.Manager, d.Total, paid, Math.Max(0m, d.Total - paid), lateInfo.Sum,
                            overdue ? today.DayNumber - lateInfo.Since.DayNumber : null,
                            d.Total > 0 ? (int)Math.Min(100m, Math.Round(paid * 100m / d.Total, 0, MidpointRounding.AwayFromZero)) : 0, d.Currency);
                    }
                }
                ChessBooking? booking = null;
                if (money && deal is null && bookingOf.TryGetValue(a.Id, out var bk))
                    booking = new ChessBooking(bk.Id, bk.Name, bk.ExpiresAt);
                var unit = new ChessUnit(a.Id, a.Number, a.PlanSlot, a.Rooms, a.Kind, a.Area, a.Price, a.PricePerM2, a.Currency, a.Status,
                    a.Side, a.Outlook, overdue, deal, booking);
                mine.Add((unit, a.Floor, contractTjs, receivedTjs, overdueTjs, soldDeal));
            }
            var floors = mine.GroupBy(x => x.Floor).OrderByDescending(g => g.Key)
                .Select(g => new ChessFloor(g.Key, g.Count(), g.Count(x => x.Unit.Status == ApartmentStatus.Sold),
                    g.Select(x => x.Unit).OrderBy(u => u.PlanSlot).ThenBy(u => u.Number).ToList()))
                .ToList();
            var rows = mine.Select(x => (x.Unit, x.ContractTjs, x.ReceivedTjs, x.OverdueTjs, x.SoldDeal)).ToList();
            blocks.Add(new ChessBlock(b.Id, b.Name, b.BlockCode, b.FloorsCount, Totals(rows, money), floors));
            allUnits.AddRange(rows);
        }

        return new ChessboardResponse(now, money, Currency.TJS, blocks, Totals(allUnits, money));
    }

    private static ChessTotals Totals(List<(ChessUnit Unit, decimal ContractTjs, decimal ReceivedTjs, decimal OverdueTjs, bool SoldDeal)> rows, bool money)
    {
        decimal Area(ApartmentStatus? s) => rows.Where(r => s is null || r.Unit.Status == s).Sum(r => r.Unit.Area);
        int Count(ApartmentStatus s) => rows.Count(r => r.Unit.Status == s);
        var contracts = Math.Round(rows.Sum(r => r.ContractTjs), 2, MidpointRounding.AwayFromZero);
        var received = Math.Round(rows.Sum(r => r.ReceivedTjs), 2, MidpointRounding.AwayFromZero);
        var overdue = Math.Round(rows.Sum(r => r.OverdueTjs), 2, MidpointRounding.AwayFromZero);
        return new ChessTotals(rows.Count, Count(ApartmentStatus.Free), Count(ApartmentStatus.Booked), Count(ApartmentStatus.Sold), Count(ApartmentStatus.OnRequest),
            Area(null), Area(ApartmentStatus.Free), Area(ApartmentStatus.Booked), Area(ApartmentStatus.Sold),
            money ? contracts : null, money ? received : null, money ? contracts - received : null, money ? overdue : null);
    }

    // Стороны по позиции на этаже: все квартиры дома с этой позицией (на этажах from–to) получают сторону и вид.
    public async Task<SidesResult> SetSidesAsync(Guid buildingId, SidesRequest request, CancellationToken ct = default)
    {
        if (request.Items is not { Count: > 0 })
            throw new BusinessRuleException(SidesEmpty);
        if (request.FromFloor is { } f1 && request.ToFloor is { } f2 && f1 > f2)
            throw new BusinessRuleException(SidesBadFloors);
        if (!await db.Buildings.AnyAsync(b => b.Id == buildingId, ct) || !currentUser.CanAccessBuilding(buildingId))
            throw new NotFoundException(BuildingNotFound);
        var slots = request.Items.GroupBy(i => i.PlanSlot).ToDictionary(g => g.Key, g => g.Last());
        var keys = slots.Keys.ToList();
        var query = db.Apartments.Where(a => a.Floor.BuildingId == buildingId && keys.Contains(a.PlanSlot));
        if (request.FromFloor is { } from) query = query.Where(a => a.Floor.Number >= from);
        if (request.ToFloor is { } to) query = query.Where(a => a.Floor.Number <= to);
        var list = await query.ToListAsync(ct);
        var changed = 0;
        foreach (var a in list)
        {
            var s = slots[a.PlanSlot];
            if (a.Side == s.Side && a.Outlook == s.Outlook) continue;
            a.Side = s.Side;
            a.Outlook = s.Outlook;
            changed++;
        }
        audit.Record(nameof(Building), buildingId, "SidesChanged", null,
            new { request.FromFloor, request.ToFloor, Items = slots.Values.OrderBy(i => i.PlanSlot).ToList(), Updated = changed });
        await db.SaveChangesAsync(ct);
        await cache.InvalidateAsync(ct);
        await catalogCache.InvalidateAsync(ct);
        return new SidesResult(changed);
    }

    // ---------- выгрузка ----------
    private static readonly NumberFormatInfo Num = new() { NumberGroupSeparator = " ", NumberDecimalSeparator = "," };
    private static string M(decimal v) => v.ToString("#,0", Num);

    private static string StatusRu(ChessUnit u) => u.Status switch
    {
        ApartmentStatus.Free => "Свободна",
        ApartmentStatus.Booked => "Бронь",
        ApartmentStatus.Sold => u.Overdue ? "Продана, просрочка" : "Продана",
        _ => "Не в продаже"
    };

    private static string SideRu(ChessUnit u)
    {
        var side = u.Side switch { ApartmentSide.North => "север", ApartmentSide.South => "юг", ApartmentSide.East => "восток", ApartmentSide.West => "запад", _ => null };
        var view = u.Outlook switch { ApartmentOutlook.Courtyard => "во двор", ApartmentOutlook.Street => "на улицу", _ => null };
        return string.Join(", ", new[] { side, view }.Where(x => x is not null));
    }

    public async Task<byte[]> ExportExcelAsync(Guid? buildingId, CancellationToken ct = default)
    {
        var data = await GetAsync(buildingId, ct);
        using var wb = new XLWorkbook();
        foreach (var b in data.Blocks)
        {
            var name = (b.BlockCode is { Length: > 0 } code ? "Блок " + code : b.Name);
            var ws = wb.Worksheets.Add(SheetName(wb, name));
            var maxUnits = Math.Max(1, b.Floors.Count == 0 ? 1 : b.Floors.Max(f => f.Units.Count));
            ws.Cell(1, 1).Value = name;
            ws.Cell(1, 1).Style.Font.Bold = true;
            ws.Cell(1, 1).Style.Font.FontSize = 14;
            var t = b.Totals;
            ws.Cell(2, 1).Value = $"Всего {t.Total} ({M(t.Area)} м²) · свободно {t.Free} · бронь {t.Booked} · продано {t.Sold} ({M(t.SoldArea)} м²)"
                                  + (t.ContractsSum is { } cs ? $" · договоры {M(cs)} TJS · получено {M(t.Received ?? 0)} · осталось {M(t.Remaining ?? 0)}" : "");
            ws.Cell(4, 1).Value = "Этаж";
            for (var i = 0; i < maxUnits; i++) ws.Cell(4, i + 2).Value = $"Позиция {i + 1}";
            ws.Cell(4, maxUnits + 2).Value = "Продано";
            ws.Row(4).Style.Font.Bold = true;
            var row = 5;
            foreach (var f in b.Floors)
            {
                ws.Cell(row, 1).Value = f.Number;
                for (var i = 0; i < f.Units.Count; i++)
                {
                    var u = f.Units[i];
                    var c = ws.Cell(row, i + 2);
                    c.Value = $"№{u.Number} · {u.Rooms}к · {u.Area.ToString("0.#", Num)} м²\n{StatusRu(u)}"
                              + (u.Deal is { } d ? $"\n{d.Customer} · {d.PaidPercent}%" : "");
                    c.Style.Alignment.WrapText = true;
                    c.Style.Fill.BackgroundColor = u.Status switch
                    {
                        ApartmentStatus.Free => XLColor.FromHtml("#DDF3E6"),
                        ApartmentStatus.Booked => XLColor.FromHtml("#FCEBC9"),
                        ApartmentStatus.Sold => XLColor.FromHtml("#E2E4EA"),
                        _ => XLColor.FromHtml("#F3F1EC")
                    };
                    if (u.Overdue)
                    {
                        c.Style.Border.OutsideBorder = XLBorderStyleValues.Thick;
                        c.Style.Border.OutsideBorderColor = XLColor.FromHtml("#B42318");
                    }
                }
                ws.Cell(row, maxUnits + 2).Value = $"{f.Sold} из {f.Total}";
                row++;
            }
            ws.Column(1).Width = 7;
            for (var i = 0; i < maxUnits; i++) ws.Column(i + 2).Width = 24;
            ws.Column(maxUnits + 2).Width = 11;
            ws.SheetView.FreezeRows(4);

            // Список: одна строка на квартиру — для фильтров Excel.
            var list = wb.Worksheets.Add(SheetName(wb, name + " — список"));
            string[] head = data.Money
                ? ["Этаж", "№", "Вид", "Комнат", "Площадь, м²", "Цена", "Цена м²", "Валюта", "Статус", "Сторона", "Покупатель", "Менеджер", "Договор", "Оплачено", "Оплачено, %", "Долг", "Просрочка", "Дней просрочки"]
                : ["Этаж", "№", "Вид", "Комнат", "Площадь, м²", "Цена", "Цена м²", "Валюта", "Статус", "Сторона"];
            for (var i = 0; i < head.Length; i++) list.Cell(1, i + 1).Value = head[i];
            list.Row(1).Style.Font.Bold = true;
            var r = 2;
            foreach (var f in b.Floors)
                foreach (var u in f.Units)
                {
                    object?[] v = [f.Number, u.Number, u.Kind.ToString(), u.Rooms, u.Area, u.Price, u.PricePerM2, u.Currency.ToString(), StatusRu(u), SideRu(u)];
                    if (data.Money)
                        v = [.. v, u.Deal?.Customer ?? u.Booking?.Customer, u.Deal?.Manager, u.Deal?.Total, u.Deal?.Paid, u.Deal?.PaidPercent, u.Deal?.Debt, u.Deal?.Overdue, u.Deal?.OverdueDays];
                    for (var i = 0; i < v.Length; i++) list.Cell(r, i + 1).Value = XLCellValue.FromObject(v[i]);
                    r++;
                }
            list.Range(1, 1, Math.Max(1, r - 1), head.Length).SetAutoFilter();
            list.Columns().AdjustToContents();
        }
        if (!data.Blocks.Any()) wb.Worksheets.Add("Шахматка").Cell(1, 1).Value = "Нет домов";
        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return ms.ToArray();
    }

    private static string SheetName(XLWorkbook wb, string name)
    {
        var clean = new string(name.Where(c => !"[]:*?/\\".Contains(c)).ToArray());
        clean = clean.Length > 28 ? clean[..28] : clean;
        var result = clean; var n = 2;
        while (wb.Worksheets.Any(w => w.Name == result)) result = clean + " " + n++;
        return result;
    }

    // PDF на A3 альбомом: блок на странице, сетка этаж × позиция, цвет статуса, итоги блока и этажей.
    public async Task<byte[]> ExportPdfAsync(Guid? buildingId, CancellationToken ct = default)
    {
        var data = await GetAsync(buildingId, ct);
        var asOf = DushanbeTime.ToLocal(data.AsOf);
        return QuestDocument.Create(container =>
        {
            foreach (var b in data.Blocks.DefaultIfEmpty())
                container.Page(page =>
                {
                    page.Size(PageSizes.A3.Landscape());
                    page.Margin(1.2f, Unit.Centimetre);
                    page.DefaultTextStyle(s => s.FontSize(7.5f).FontFamily("Lato"));
                    page.Header().Column(col =>
                    {
                        col.Item().Text(b is null ? "Шахматка" : "Шахматка — " + (b.BlockCode is { Length: > 0 } c ? "Блок " + c : b.Name)).FontSize(16).Bold();
                        col.Item().Text($"на {asOf:dd.MM.yyyy HH:mm} (Душанбе)").FontSize(9).FontColor(Colors.Grey.Darken1);
                        if (b is not null)
                        {
                            var t = b.Totals;
                            col.Item().PaddingTop(4).Text($"Всего {t.Total} ({M(t.Area)} м²) · свободно {t.Free} ({M(t.FreeArea)} м²) · бронь {t.Booked} · продано {t.Sold} ({M(t.SoldArea)} м²)"
                                + (t.ContractsSum is { } cs ? $" · договоры {M(cs)} TJS · получено {M(t.Received ?? 0)} TJS · осталось {M(t.Remaining ?? 0)} TJS" : "")).FontSize(9);
                        }
                    });
                    page.Content().PaddingTop(8).Element(e =>
                    {
                        if (b is null || b.Floors.Count == 0) { e.Text("Нет квартир"); return; }
                        var maxUnits = Math.Max(1, b.Floors.Max(f => f.Units.Count));
                        e.Table(table =>
                        {
                            table.ColumnsDefinition(cols =>
                            {
                                cols.ConstantColumn(28);
                                for (var i = 0; i < maxUnits; i++) cols.RelativeColumn();
                                cols.ConstantColumn(44);
                            });
                            foreach (var f in b.Floors)
                            {
                                table.Cell().AlignMiddle().Text(f.Number.ToString(CultureInfo.InvariantCulture)).Bold();
                                for (var i = 0; i < maxUnits; i++)
                                {
                                    var u = i < f.Units.Count ? f.Units[i] : null;
                                    var cell = table.Cell().Padding(1);
                                    if (u is null) { cell.Text(""); continue; }
                                    var bg = u.Status switch { ApartmentStatus.Free => "#DDF3E6", ApartmentStatus.Booked => "#FCEBC9", ApartmentStatus.Sold => "#E2E4EA", _ => "#F3F1EC" };
                                    cell.Border(u.Overdue ? 1.6f : 0.4f).BorderColor(u.Overdue ? "#B42318" : "#C9C4B8").Background(bg).Padding(2).Column(cc =>
                                    {
                                        cc.Item().Text($"№{u.Number} · {u.Rooms}к · {u.Area.ToString("0.#", Num)} м²").SemiBold();
                                        cc.Item().Text(u.Deal is { } d ? $"{d.PaidPercent}% · {d.Customer}" : StatusRu(u)).FontSize(6.5f);
                                    });
                                }
                                table.Cell().AlignMiddle().AlignRight().Text($"{f.Sold}/{f.Total}");
                            }
                        });
                    });
                    page.Footer().AlignRight().Text(x => { x.CurrentPageNumber(); x.Span(" / "); x.TotalPages(); });
                });
        }).GeneratePdf();
    }
}
