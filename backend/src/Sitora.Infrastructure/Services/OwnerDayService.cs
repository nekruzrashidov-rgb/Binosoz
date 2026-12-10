using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Reports;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// «День» владельца: что произошло за день (брони, сделки, договоры, платежи, отмены, изменения цен) — каждое событие из
// журнала аудита с автором и временем; итоги дня и график за 30/90 дней. Дом события берётся из его сделки, брони,
// квартиры или кассы через фильтры AppDbContext: события чужих домов (руководитель дома) не попадают. День — по Душанбе.
public class OwnerDayService(AppDbContext db, ICurrentUser currentUser, IExchangeRateService rates, TimeProvider timeProvider)
{
    public const int MaxEvents = 300;
    public const string BadDate = "Дата в будущем или раньше 2000 года";
    public const string BadDays = "График — за 7–365 дней";

    private static readonly string[] Entities = [nameof(Deal), nameof(Booking), nameof(Payment), nameof(Apartment), nameof(CashTransaction)];

    private static DateTime UtcStart(DateOnly d) => d.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc) - DushanbeTime.Offset;

    public async Task<DayFeedResponse> GetAsync(DateOnly? date, CancellationToken ct = default)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var today = DushanbeTime.Today(now);
        var day = date ?? today;
        if (day > today || day.Year < 2000)
            throw new BusinessRuleException(BadDate);
        var fromUtc = UtcStart(day);
        var toUtc = UtcStart(day.AddDays(1));

        var logs = await db.AuditLogs.AsNoTracking()
            .Where(l => l.At >= fromUtc && l.At < toUtc && Entities.Contains(l.Entity))
            .Where(l => (l.Entity == nameof(Deal) && (l.Action == "Created" || l.Action == "StageChanged"))
                        || (l.Entity == nameof(Booking) && (l.Action == "Created" || l.Action == "Cancelled" || l.Action == "Expired"))
                        || (l.Entity == nameof(Payment) && (l.Action == "Created" || l.Action == "Reversed"))
                        || (l.Entity == nameof(Apartment) && (l.Action == "PriceChanged" || l.Action == "Updated" || l.Action == "StatusChanged"))
                        || (l.Entity == nameof(CashTransaction) && (l.Action == "Created" || l.Action == "Reversed")))
            .OrderByDescending(l => l.At)
            .Select(l => new { l.Id, l.UserId, l.Entity, l.EntityId, l.Action, l.Before, l.After, l.At })
            .ToListAsync(ct);

        // Объекты событий — через фильтры домов сотрудника; не найден — событие не его.
        Guid[] Ids(string e) => logs.Where(l => l.Entity == e).Select(l => l.EntityId).Distinct().ToArray();
        var dealIds = Ids(nameof(Deal)); var bookingIds = Ids(nameof(Booking)); var paymentIds = Ids(nameof(Payment));
        var aptIds = Ids(nameof(Apartment)); var cashIds = Ids(nameof(CashTransaction));
        var dealInfo = await db.Deals.AsNoTracking().Where(d => dealIds.Contains(d.Id))
            .Select(d => new { d.Id, d.Customer.FullName, d.Apartment.Number, d.Apartment.Floor.Building.BlockCode, Total = d.Price - d.Discount, d.Currency })
            .ToDictionaryAsync(d => d.Id, ct);
        var bookingInfo = await db.Bookings.AsNoTracking().Where(b => bookingIds.Contains(b.Id))
            .Select(b => new { b.Id, Name = b.Customer != null ? b.Customer.FullName : b.Lead != null ? b.Lead.Name : null, b.Apartment.Number, b.Apartment.Floor.Building.BlockCode })
            .ToDictionaryAsync(b => b.Id, ct);
        var paymentInfo = await db.Payments.AsNoTracking().Where(p => paymentIds.Contains(p.Id))
            .Select(p => new { p.Id, p.DealId, p.Deal.Customer.FullName, p.Deal.Apartment.Number, p.Deal.Apartment.Floor.Building.BlockCode, p.Amount, p.Currency })
            .ToDictionaryAsync(p => p.Id, ct);
        var aptInfo = await db.Apartments.AsNoTracking().Where(a => aptIds.Contains(a.Id))
            .Select(a => new { a.Id, a.Number, a.Floor.Building.BlockCode, a.Currency, a.Area })
            .ToDictionaryAsync(a => a.Id, ct);
        var cashInfo = await db.CashTransactions.AsNoTracking().Where(t => cashIds.Contains(t.Id))
            .Select(t => new { t.Id, t.Description, t.Amount, t.Currency, t.DealId, t.Building.BlockCode })
            .ToDictionaryAsync(t => t.Id, ct);

        var actorIds = logs.Select(l => l.UserId).OfType<Guid>().Distinct().ToArray();
        var actors = await db.Users.IgnoreQueryFilters().AsNoTracking().Where(u => actorIds.Contains(u.Id))
            .Select(u => new { u.Id, u.FullName }).ToDictionaryAsync(u => u.Id, u => u.FullName, ct);

        var events = new List<DayEvent>();
        int soldCount = 0, cancellations = 0, newBookings = 0;
        decimal soldArea = 0;
        foreach (var l in logs)
        {
            var actor = l.UserId is { } uid && actors.TryGetValue(uid, out var n) ? n : null;
            var system = l.UserId is null;
            DayEvent Ev(string kind, string? subject, int? number, string? block, decimal? amount = null, Currency? cur = null, decimal? before = null, decimal? after = null, Guid? deal = null) =>
                new(l.At, kind, actor, system, subject, number, block, amount, cur, before, after, deal);
            switch (l.Entity)
            {
                case nameof(Deal) when dealInfo.TryGetValue(l.EntityId, out var d):
                    if (l.Action == "Created") events.Add(Ev("deal", d.FullName, d.Number, d.BlockCode, d.Total, d.Currency, deal: d.Id));
                    else if (Json.Has(l.After, "Stage", nameof(DealStage.Contract))) events.Add(Ev("contract", d.FullName, d.Number, d.BlockCode, d.Total, d.Currency, deal: d.Id));
                    else if (Json.Has(l.After, "Stage", nameof(DealStage.Cancelled))) { events.Add(Ev("dealCancelled", d.FullName, d.Number, d.BlockCode, d.Total, d.Currency, deal: d.Id)); cancellations++; }
                    break;
                case nameof(Booking) when bookingInfo.TryGetValue(l.EntityId, out var b):
                    if (l.Action == "Created") { events.Add(Ev("booking", b.Name, b.Number, b.BlockCode)); newBookings++; }
                    else { events.Add(Ev("bookingCancelled", b.Name, b.Number, b.BlockCode)); cancellations++; }
                    break;
                case nameof(Payment) when paymentInfo.TryGetValue(l.EntityId, out var p):
                    events.Add(Ev(l.Action == "Created" ? "payment" : "reversal", p.FullName, p.Number, p.BlockCode, l.Action == "Created" ? p.Amount : -p.Amount, p.Currency, deal: p.DealId));
                    break;
                case nameof(Apartment) when aptInfo.TryGetValue(l.EntityId, out var a):
                    if (l.Action == "StatusChanged")
                    {
                        if (Json.Has(l.After, "Status", nameof(ApartmentStatus.Sold))) { soldCount++; soldArea += a.Area; }
                        break;
                    }
                    var was = Json.Number(l.Before, "Price"); var now2 = Json.Number(l.After, "Price");
                    if (was is { } w && now2 is { } v && w != v) events.Add(Ev("price", null, a.Number, a.BlockCode, null, a.Currency, w, v));
                    break;
                case nameof(CashTransaction) when cashInfo.TryGetValue(l.EntityId, out var c):
                    // Платёж за квартиру из кассы уже есть как «платёж»; здесь — прочие операции кассы.
                    if (c.DealId is null) events.Add(Ev("cash", c.Description, null, c.BlockCode, l.Action == "Created" ? c.Amount : -c.Amount, c.Currency));
                    break;
            }
        }

        var payments = await db.Payments.AsNoTracking().Where(p => p.PaidAt == day)
            .Select(p => new { p.AmountTjs, p.Amount, p.Currency }).ToListAsync(ct);
        var debt = await DebtAtAsync(day, ct);
        var summary = new DaySummary(soldCount, soldArea,
            payments.Where(p => p.Currency == Currency.TJS).Sum(p => p.Amount),
            payments.Where(p => p.Currency == Currency.USD).Sum(p => p.Amount),
            newBookings, cancellations, debt);
        return new DayFeedResponse(day, now, summary, events.Take(MaxEvents).ToList());
    }

    // Долг на конец дня в сомони: по каждой сделке — сколько должно быть оплачено по графику к этой дате минус платежи
    // по эту дату (не меньше нуля); USD — по курсу НБТ на сегодня.
    private async Task<decimal> DebtAtAsync(DateOnly day, CancellationToken ct)
    {
        var usd = (await rates.FindCurrentAsync(Currency.USD, currentUser.OrganizationId, ct))?.RateToTjs;
        var rows = await db.Deals.AsNoTracking().Where(d => d.Stage != DealStage.Cancelled)
            .Select(d => new
            {
                d.Currency,
                Due = db.PaymentScheduleItems.Where(i => i.Plan.DealId == d.Id && i.DueDate <= day).Sum(i => (decimal?)i.AmountDue) ?? 0m,
                Paid = db.Payments.Where(p => p.DealId == d.Id && p.PaidAt <= day).Sum(p => (decimal?)p.AmountInDealCurrency) ?? 0m
            })
            .Where(x => x.Due > x.Paid)
            .ToListAsync(ct);
        var sum = rows.Sum(r => r.Currency == Currency.TJS ? r.Due - r.Paid : usd is { } rate ? (r.Due - r.Paid) * rate : 0m);
        return Math.Round(sum, 2, MidpointRounding.AwayFromZero);
    }

    public async Task<DaySeriesResponse> SeriesAsync(int days, CancellationToken ct = default)
    {
        if (days is < 7 or > 365)
            throw new BusinessRuleException(BadDays);
        var today = DushanbeTime.Today(timeProvider.GetUtcNow().UtcDateTime);
        var from = today.AddDays(-(days - 1));
        var fromUtc = UtcStart(from);

        // Продано — квартира перешла в «Продана»; отмены — сделка отменена или бронь снята вручную. Только видимые дома.
        var visibleApts = db.Apartments.Select(a => a.Id);
        var visibleDeals = db.Deals.Select(d => d.Id);
        var visibleBookings = db.Bookings.Select(b => b.Id);
        // jsonb хранит JSON по-своему (пробелы), поэтому поле «стало» читается уже в памяти; строк за 90 дней немного.
        var soldRows = await db.AuditLogs.AsNoTracking()
            .Where(l => l.At >= fromUtc && l.Entity == nameof(Apartment) && l.Action == "StatusChanged" && visibleApts.Contains(l.EntityId))
            .Select(l => new { l.At, l.After }).ToListAsync(ct);
        var dealRows = await db.AuditLogs.AsNoTracking()
            .Where(l => l.At >= fromUtc && ((l.Entity == nameof(Deal) && l.Action == "StageChanged" && visibleDeals.Contains(l.EntityId))
                                            || (l.Entity == nameof(Booking) && l.Action == "Cancelled" && visibleBookings.Contains(l.EntityId))))
            .Select(l => new { l.At, l.Entity, l.After }).ToListAsync(ct);
        var sold = soldRows.Where(r => Json.Has(r.After, "Status", nameof(ApartmentStatus.Sold))).Select(r => r.At).ToList();
        var cancelled = dealRows.Where(r => r.Entity == nameof(Booking) || Json.Has(r.After, "Stage", nameof(DealStage.Cancelled))).Select(r => r.At).ToList();
        var received = await db.Payments.AsNoTracking().Where(p => p.PaidAt >= from && p.PaidAt <= today)
            .GroupBy(p => p.PaidAt).Select(g => new { Day = g.Key, Sum = g.Sum(p => p.AmountTjs) }).ToListAsync(ct);
        var recv = received.ToDictionary(x => x.Day, x => x.Sum);
        var soldBy = sold.GroupBy(at => DushanbeTime.Today(at)).ToDictionary(g => g.Key, g => g.Count());
        var cancBy = cancelled.GroupBy(at => DushanbeTime.Today(at)).ToDictionary(g => g.Key, g => g.Count());
        var list = new List<DayPoint>();
        for (var d = from; d <= today; d = d.AddDays(1))
            list.Add(new DayPoint(d, soldBy.GetValueOrDefault(d), recv.GetValueOrDefault(d), cancBy.GetValueOrDefault(d)));
        return new DaySeriesResponse(from, today, list);
    }

    // Чтение полей из JSON аудита (до/после) без схемы.
    private static class Json
    {
        public static bool Has(string? json, string field, string value)
        {
            if (string.IsNullOrEmpty(json)) return false;
            try
            {
                using var doc = System.Text.Json.JsonDocument.Parse(json);
                return doc.RootElement.ValueKind == System.Text.Json.JsonValueKind.Object
                       && doc.RootElement.TryGetProperty(field, out var p)
                       && p.ValueKind == System.Text.Json.JsonValueKind.String && p.GetString() == value;
            }
            catch (System.Text.Json.JsonException) { return false; }
        }

        public static decimal? Number(string? json, string field)
        {
            if (string.IsNullOrEmpty(json)) return null;
            try
            {
                using var doc = System.Text.Json.JsonDocument.Parse(json);
                return doc.RootElement.ValueKind == System.Text.Json.JsonValueKind.Object
                       && doc.RootElement.TryGetProperty(field, out var p) && p.ValueKind == System.Text.Json.JsonValueKind.Number
                    ? p.GetDecimal() : null;
            }
            catch (System.Text.Json.JsonException) { return null; }
        }
    }
}
