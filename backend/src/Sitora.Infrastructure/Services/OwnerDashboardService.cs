using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Reports;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// Кабинет владельца — один ответ на четыре страницы (Обзор, Деньги, Продажи, Объекты). Только реальные записи базы:
// платежи (со сторно), касса, графики, сделки, заявки, квартиры, этапы стройки, материалы. Что видит сотрудник, решают
// фильтры организации и домов в AppDbContext; из них — только опубликованные дома (скрытые и удалённые не показываются).
// Суммы считаются в сомони (USD — по курсу НБТ на сегодня) и при выборе USD делятся на тот же курс — «оценочно по курсу».
public class OwnerDashboardService(AppDbContext db, ICurrentUser currentUser, IExchangeRateService rates, TimeProvider timeProvider)
{
    public const int MaxMonths = 36;
    public const string BadPeriod = "Неверный период: дата «по» раньше даты «с» или период длиннее 3 лет";
    public const string NoUsdRate = "Нет курса USD — суммы в долларах показать нельзя. Введите курс в разделе «Курс»";
    public const string BuildingNotFound = "Дом не найден";
    private static readonly DealStage[] SoldStages = [DealStage.Contract, DealStage.Payment, DealStage.Completed];
    private static readonly DealStage[] FunnelStages = [DealStage.Showing, DealStage.Booking, DealStage.Contract, DealStage.Payment, DealStage.Completed];

    public async Task<OwnerDashboardResponse> GetAsync(OwnerDashboardQuery q, CancellationToken ct = default)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var today = DushanbeTime.Today(now);
        var from = q.From ?? new DateOnly(today.Year, 1, 1);
        var to = q.To ?? today;
        if (to < from || (to.Year - from.Year) * 12 + to.Month - from.Month + 1 > MaxMonths)
            throw new BusinessRuleException(BadPeriod);
        var fromUtc = UtcStart(from);
        var toUtc = UtcStart(to.AddDays(1));

        var rate = await rates.FindCurrentAsync(Currency.USD, currentUser.OrganizationId, ct);
        var currency = q.Currency ?? Currency.TJS;
        if (currency == Currency.USD && rate is null)
            throw new BusinessRuleException(NoUsdRate);
        var usd = rate?.RateToTjs;
        // В сомони: USD-суммы сделок — по курсу на сегодня; без курса USD-суммы не считаются (0), как в статистике.
        decimal Tjs(decimal amount, Currency c) => c == Currency.TJS ? amount : usd is { } r ? amount * r : 0m;
        decimal Out(decimal tjs) => Math.Round(currency == Currency.USD && usd is { } r ? tjs / r : tjs, 2, MidpointRounding.AwayFromZero);

        // Дома: опубликованные из видимых; фильтр по дому — только среди них.
        var tg = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "tg";
        var buildings = await db.Buildings.AsNoTracking().Where(b => b.IsPublished)
            .OrderBy(b => b.SortOrder).ThenBy(b => b.NameRu)
            .Select(b => new { b.Id, Name = tg && b.NameTg != "" ? b.NameTg : b.NameRu, b.BlockCode })
            .ToListAsync(ct);
        if (q.BuildingId is { } only && buildings.All(b => b.Id != only))
            throw new NotFoundException(BuildingNotFound);
        var scope = q.BuildingId is { } one ? [one] : buildings.Select(b => b.Id).ToList();

        // ---------- выборки ----------
        var deals = db.Deals.AsNoTracking().Where(d => scope.Contains(d.Apartment.Floor.BuildingId));
        if (q.ManagerId is { } manager) deals = deals.Where(d => d.ManagerId == manager);
        if (q.Kind is { } kind) deals = deals.Where(d => d.Apartment.Kind == kind);
        var payments = db.Payments.AsNoTracking().Where(p => deals.Any(d => d.Id == p.DealId));
        var items = db.PaymentScheduleItems.AsNoTracking()
            .Where(i => deals.Any(d => d.Id == i.Plan.DealId && SoldStages.Contains(d.Stage)));
        var cash = db.CashTransactions.AsNoTracking().Where(t => scope.Contains(t.BuildingId));
        var leads = db.Leads.AsNoTracking();
        if (q.BuildingId is not null) leads = leads.Where(l => l.BuildingId != null && scope.Contains(l.BuildingId.Value));
        else leads = leads.Where(l => l.BuildingId == null || scope.Contains(l.BuildingId.Value));
        if (q.ManagerId is { } m2) leads = leads.Where(l => l.ManagerId == m2);
        if (q.Kind is { } k2) leads = leads.Where(l => l.ApartmentId == null || l.Apartment!.Kind == k2);

        // ---------- деньги ----------
        var periodPayments = await payments.Where(p => p.PaidAt >= from && p.PaidAt <= to)
            .Select(p => new { p.PaidAt, p.AmountTjs }).ToListAsync(ct);
        // Касса не знает менеджера и вида помещения: при этих фильтрах прочий приход и расходы не показываются.
        var cashFiltered = q.ManagerId is null && q.Kind is null;
        var periodCash = cashFiltered
            ? await cash.Where(t => t.OperationDate >= from && t.OperationDate <= to)
                .Select(t => new { t.OperationDate, t.Direction, t.Category, t.AmountTjs, t.Description, t.DealId }).ToListAsync(ct)
            : [];
        var otherIncome = periodCash.Where(t => t.Direction == CashDirection.Income && t.Category != CashCategory.ApartmentPayment).ToList();
        var expenses = periodCash.Where(t => t.Direction == CashDirection.Expense).ToList();
        var incomePayments = periodPayments.Sum(p => p.AmountTjs);
        var incomeOther = otherIncome.Sum(t => t.AmountTjs);
        var expense = -expenses.Sum(t => t.AmountTjs);

        var sold = await deals.Where(d => SoldStages.Contains(d.Stage))
            .Select(d => new { d.Id, Price = d.Price - d.Discount, d.Currency, Paid = db.Payments.Where(p => p.DealId == d.Id).Sum(p => (decimal?)p.AmountInDealCurrency) ?? 0m })
            .ToListAsync(ct);
        var contractsTotal = sold.Sum(d => Tjs(d.Price, d.Currency));
        var received = sold.Sum(d => Tjs(Math.Min(d.Paid, d.Price), d.Currency));
        var dueRows = await items.Where(i => i.DueDate <= today)
            .Select(i => new { i.Plan.DealId, i.DueDate, i.AmountDue, i.AmountPaid, i.Plan.Deal.Currency }).ToListAsync(ct);
        var dueToDate = dueRows.Sum(i => Tjs(i.AmountDue, i.Currency));
        var paidToDate = dueRows.Sum(i => Tjs(Math.Min(i.AmountPaid, i.AmountDue), i.Currency));
        var late = dueRows.Where(i => i.DueDate < today && i.AmountPaid < i.AmountDue).ToList();
        var overdue = late.Sum(i => Tjs(i.AmountDue - i.AmountPaid, i.Currency));
        var expected = Math.Max(0m, contractsTotal - received - overdue);

        // По месяцам периода: приход (платежи + прочий приход кассы), расход, новые сделки и их сумма.
        var periodDeals = await deals.Where(d => d.CreatedAt >= fromUtc && d.CreatedAt < toUtc && d.Stage != DealStage.Cancelled)
            .Select(d => new { d.CreatedAt, Price = d.Price - d.Discount, d.Currency }).ToListAsync(ct);
        var months = new List<OwnerMonth>();
        for (var month = new DateOnly(from.Year, from.Month, 1); month <= to; month = month.AddMonths(1))
        {
            bool In(DateOnly d) => d.Year == month.Year && d.Month == month.Month;
            var monthDeals = periodDeals.Where(d => In(DateOnly.FromDateTime(DushanbeTime.ToLocal(d.CreatedAt)))).ToList();
            months.Add(new OwnerMonth(month.ToString("yyyy-MM", CultureInfo.InvariantCulture),
                Out(periodPayments.Where(p => In(p.PaidAt)).Sum(p => p.AmountTjs) + otherIncome.Where(t => In(t.OperationDate)).Sum(t => t.AmountTjs)),
                Out(-expenses.Where(t => In(t.OperationDate)).Sum(t => t.AmountTjs)),
                monthDeals.Count, Out(monthDeals.Sum(d => Tjs(d.Price, d.Currency)))));
        }

        var incomeByCategory = new List<OwnerCategory>();
        if (incomePayments != 0) incomeByCategory.Add(new OwnerCategory(nameof(CashCategory.ApartmentPayment), Out(incomePayments)));
        incomeByCategory.AddRange(otherIncome.GroupBy(t => t.Category).Select(g => new OwnerCategory(g.Key.ToString(), Out(g.Sum(t => t.AmountTjs)))));
        var expenseByCategory = expenses.GroupBy(t => t.Category)
            .Select(g => new OwnerCategory(g.Key.ToString(), Out(-g.Sum(t => t.AmountTjs)))).OrderByDescending(c => c.Amount).ToList();

        // Лента: последние платежи и расходы периода; ближайшие платежи по графикам (и просроченные).
        var recentPayments = await payments.Where(p => p.PaidAt >= from && p.PaidAt <= to)
            .OrderByDescending(p => p.PaidAt).ThenByDescending(p => p.CreatedAt).Take(8)
            .Select(p => new { p.PaidAt, p.AmountTjs, p.DealId, p.Deal.Customer.FullName, p.Deal.Apartment.Number, p.Deal.Apartment.Kind, p.Deal.Apartment.Floor.Building.BlockCode, Reversal = p.ReversalOfId != null })
            .ToListAsync(ct);
        var recent = recentPayments.Select(p => new OwnerFeedItem(p.PaidAt, p.Reversal ? "reversal" : "payment",
                p.FullName + ", " + UnitNames.Short(p.BlockCode, p.Kind, p.Number), Out(p.AmountTjs), p.DealId))
            .Concat(expenses.OrderByDescending(t => t.OperationDate).Take(8)
                .Select(t => new OwnerFeedItem(t.OperationDate, "expense", t.Description, Out(t.AmountTjs), t.DealId)))
            .OrderByDescending(f => f.Date).Take(8).ToList();
        var upcomingRows = await items.Where(i => i.AmountPaid < i.AmountDue && i.DueDate <= today.AddDays(30))
            .OrderBy(i => i.DueDate).Take(8)
            .Select(i => new { i.DueDate, i.AmountDue, i.AmountPaid, i.Plan.DealId, i.Plan.Deal.Currency, i.Plan.Deal.Customer.FullName, i.Plan.Deal.Apartment.Number, i.Plan.Deal.Apartment.Kind, i.Plan.Deal.Apartment.Floor.Building.BlockCode })
            .ToListAsync(ct);
        var upcoming = upcomingRows.Select(i => new OwnerFeedItem(i.DueDate, "due", i.FullName + ", " + UnitNames.Short(i.BlockCode, i.Kind, i.Number),
            Out(Tjs(i.AmountDue - i.AmountPaid, i.Currency)), i.DealId, i.DueDate < today)).ToList();

        // Касса за период целиком (с «Оплатой покупателя») — для бухгалтера; при фильтре менеджера или вида — нет.
        var cashIncome = periodCash.Where(t => t.Direction == CashDirection.Income).Sum(t => t.AmountTjs);
        var debtRows = late.GroupBy(i => i.DealId).Select(g => new { DealId = g.Key, Amount = g.Sum(i => Tjs(i.AmountDue - i.AmountPaid, i.Currency)), Oldest = g.Min(i => i.DueDate), Items = g.Count() })
            .OrderByDescending(x => x.Amount).Take(8).ToList();
        var debtIds = debtRows.Select(x => x.DealId).ToList();
        var debtNames = await db.Deals.AsNoTracking().Where(d => debtIds.Contains(d.Id))
            .Select(d => new { d.Id, d.Customer.FullName, d.Apartment.Number, d.Apartment.Kind, d.Apartment.Floor.Building.BlockCode }).ToListAsync(ct);
        var debts = debtRows.Select(x => { var n = debtNames.First(d => d.Id == x.DealId); return new OwnerDebt(x.DealId, n.FullName, UnitNames.Short(n.BlockCode, n.Kind, n.Number), Out(x.Amount), x.Oldest, x.Items); }).ToList();

        var money = new OwnerMoney(Out(incomePayments + incomeOther), Out(incomePayments), Out(incomeOther), Out(expense),
            Out(incomePayments + incomeOther - expense),
            dueToDate == 0 ? null : Math.Round(paidToDate * 100m / dueToDate, 1), Out(dueToDate), Out(paidToDate),
            Out(contractsTotal), Out(received), Out(expected), Out(overdue), late.Select(i => i.DealId).Distinct().Count(),
            months, incomeByCategory, expenseByCategory, recent, upcoming, Out(cashIncome), Out(expense), debts);

        // ---------- продажи ----------
        var leadsInPeriod = await leads.Where(l => l.CreatedAt >= fromUtc && l.CreatedAt < toUtc)
            .Select(l => new { l.Source }).ToListAsync(ct);
        var dealStages = await deals.Where(d => d.CreatedAt >= fromUtc && d.CreatedAt < toUtc)
            .Select(d => d.Stage).ToListAsync(ct);
        var alive = dealStages.Where(s => s != DealStage.Cancelled).ToList();
        // Сделка без брони считается и бронью, бронь без заявки — заявкой: шаг — сделки, дошедшие до этапа или дальше.
        var steps = new List<OwnerStep> { new("Lead", Math.Max(leadsInPeriod.Count, dealStages.Count)) };
        foreach (var stage in FunnelStages)
            steps.Add(new OwnerStep(stage.ToString(), Math.Min(steps[^1].Count, alive.Count(s => s >= stage))));
        var weekAgo = UtcStart(today.AddDays(-6));
        var sales = new OwnerSales(steps,
            leadsInPeriod.GroupBy(l => l.Source).Select(g => new OwnerCategory(g.Key.ToString(), g.Count())).OrderByDescending(c => c.Amount).ToList(),
            leadsInPeriod.Count,
            await leads.CountAsync(l => l.CreatedAt >= weekAgo, ct),
            await deals.CountAsync(d => d.Stage != DealStage.Completed && d.Stage != DealStage.Cancelled, ct),
            await leads.CountAsync(l => l.ManagerId == null && (l.Status == LeadStatus.New || l.Status == LeadStatus.InProgress), ct),
            periodDeals.Count, Out(periodDeals.Sum(d => Tjs(d.Price, d.Currency))),
            leadsInPeriod.Count == 0 ? null : Math.Round(periodDeals.Count * 100m / leadsInPeriod.Count, 1));

        // ---------- объекты ----------
        var apartments = db.Apartments.AsNoTracking().Where(a => scope.Contains(a.Floor.BuildingId));
        if (q.Kind is { } k3) apartments = apartments.Where(a => a.Kind == k3);
        var statuses = await apartments.GroupBy(a => new { a.Floor.BuildingId, a.Status })
            .Select(g => new { g.Key.BuildingId, g.Key.Status, Count = g.Count() }).ToListAsync(ct);
        var stageRows = await db.ConstructionStages.AsNoTracking().Where(s => scope.Contains(s.BuildingId))
            .Select(s => new { s.BuildingId, s.Name, s.Percent, s.SortOrder, Photos = s.Photos.Count }).ToListAsync(ct);
        var stages = stageRows.GroupBy(s => s.BuildingId).Select(g => new { BuildingId = g.Key, Count = g.Count(), Avg = g.Average(s => (double)s.Percent) }).ToList();
        var materials = await db.ConstructionMaterials.AsNoTracking().Where(m => scope.Contains(m.Apartment.Floor.BuildingId))
            .GroupBy(m => new { m.Apartment.Floor.BuildingId, m.Currency })
            .Select(g => new { g.Key.BuildingId, g.Key.Currency, Sum = g.Sum(m => m.Quantity * m.PricePerUnit) }).ToListAsync(ct);
        var soldByBuilding = await deals.Where(d => SoldStages.Contains(d.Stage))
            .GroupBy(d => new { d.Apartment.Floor.BuildingId, d.Currency })
            .Select(g => new { g.Key.BuildingId, g.Key.Currency, Sum = g.Sum(d => d.Price - d.Discount) }).ToListAsync(ct);
        OwnerBuilding Row(Guid? id, string name, string? block, Func<Guid, bool> match)
        {
            int Count(ApartmentStatus s) => statuses.Where(x => match(x.BuildingId) && x.Status == s).Sum(x => x.Count);
            var total = statuses.Where(x => match(x.BuildingId)).Sum(x => x.Count);
            var st = stages.Where(s => match(s.BuildingId)).ToList();
            var stageCount = st.Sum(s => s.Count);
            int? pct = stageCount == 0 ? null : (int)Math.Round(st.Sum(s => s.Avg * s.Count) / stageCount);
            return new OwnerBuilding(id, name, block, total, Count(ApartmentStatus.Free), Count(ApartmentStatus.Booked), Count(ApartmentStatus.Sold),
                Count(ApartmentStatus.OnRequest), total == 0 ? 0 : Math.Round(Count(ApartmentStatus.Sold) * 100m / total, 1), pct, stageCount,
                Out(materials.Where(x => match(x.BuildingId)).Sum(x => Tjs(x.Sum, x.Currency))),
                Out(soldByBuilding.Where(x => match(x.BuildingId)).Sum(x => Tjs(x.Sum, x.Currency))),
                id is null ? null : stageRows.Where(s => match(s.BuildingId) && s.Percent < 100).OrderBy(s => s.SortOrder).Select(s => s.Name).FirstOrDefault(),
                stageRows.Where(s => match(s.BuildingId)).Sum(s => s.Photos));
        }
        var rows = buildings.Where(b => scope.Contains(b.Id)).Select(b => Row(b.Id, b.Name, b.BlockCode, id => id == b.Id)).ToList();
        var objects = new OwnerObjects(rows, Row(null, "", null, id => scope.Contains(id)));

        // ---------- требует решения ----------
        var soon = now.AddHours(24);
        var expiring = await db.Bookings.AsNoTracking().CountAsync(b => scope.Contains(b.Apartment.Floor.BuildingId)
            && b.Status == BookingStatus.Active && b.ExpiresAt > now && b.ExpiresAt <= soon, ct);
        var attention = new OwnerAttention(money.OverdueDeals, money.Overdue, expiring, sales.UnassignedLeads);

        // Тот же период на свою длину в месяцах назад — сравнение с тем же числом дней.
        var span = (to.Year - from.Year) * 12 + to.Month - from.Month + 1;
        var prevFrom = from.AddMonths(-span); var prevTo = to.AddMonths(-span);
        var prevPayments = await payments.Where(p => p.PaidAt >= prevFrom && p.PaidAt <= prevTo).SumAsync(p => (decimal?)p.AmountTjs, ct) ?? 0m;
        var prevOther = cashFiltered
            ? await cash.Where(t => t.OperationDate >= prevFrom && t.OperationDate <= prevTo && t.Direction == CashDirection.Income && t.Category != CashCategory.ApartmentPayment)
                .SumAsync(t => (decimal?)t.AmountTjs, ct) ?? 0m
            : 0m;
        var prevFromUtc = UtcStart(prevFrom); var prevToUtc = UtcStart(prevTo.AddDays(1));
        var previous = new OwnerPrevious(prevFrom, prevTo, Out(prevPayments + prevOther),
            await deals.CountAsync(d => d.CreatedAt >= prevFromUtc && d.CreatedAt < prevToUtc && d.Stage != DealStage.Cancelled, ct),
            await leads.CountAsync(l => l.CreatedAt >= prevFromUtc && l.CreatedAt < prevToUtc, ct));

        // Стройплощадка: рабочие и кто отметился сегодня; брони, которые закончатся в ближайшие 48 часов.
        var workers = await db.Workers.AsNoTracking().Where(w => w.IsActive && scope.Contains(w.BuildingId)).Select(w => w.Id).ToListAsync(ct);
        var present = await db.WorkerAttendance.AsNoTracking().CountAsync(a => workers.Contains(a.WorkerId) && a.Date == today, ct);
        var soon48 = now.AddHours(48);
        var expiringRows = await db.Bookings.AsNoTracking()
            .Where(b => scope.Contains(b.Apartment.Floor.BuildingId) && b.Status == BookingStatus.Active && b.ExpiresAt > now && b.ExpiresAt <= soon48)
            .OrderBy(b => b.ExpiresAt).Take(8)
            .Select(b => new { b.Id, b.Apartment.Number, b.Apartment.Kind, b.Apartment.Floor.Building.BlockCode, b.ExpiresAt,
                Client = b.Customer != null ? b.Customer.FullName : b.Lead != null ? b.Lead.Name : null })
            .ToListAsync(ct);
        var expiringList = expiringRows.Select(b => new OwnerBookingItem(b.Id, UnitNames.Short(b.BlockCode, b.Kind, b.Number), b.Client, b.ExpiresAt)).ToList();

        var managers = await db.Deals.AsNoTracking().Where(d => scope.Contains(d.Apartment.Floor.BuildingId))
            .Select(d => new { d.ManagerId, d.Manager.FullName }).Distinct().OrderBy(x => x.FullName).ToListAsync(ct);

        return new OwnerDashboardResponse(now, from, to, currency, usd, rate?.Date,
            buildings.Select(b => new OwnerFilterOption(b.Id, b.Name, b.BlockCode)).ToList(),
            managers.Select(x => new OwnerFilterOption(x.ManagerId, x.FullName)).ToList(),
            money, sales, objects, attention, previous, new OwnerWorkforce(workers.Count, present), expiringList);
    }

    private static DateTime UtcStart(DateOnly localDate) => localDate.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc) - DushanbeTime.Offset;
}
