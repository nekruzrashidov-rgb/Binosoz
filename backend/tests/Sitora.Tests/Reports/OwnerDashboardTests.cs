using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Reports;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Reports;

// GET /dashboard/owner — кабинет владельца: цифры из базы (платежи, касса, графики, сделки, заявки, квартиры), фильтры
// периода и дома меняют их, скрытые дома не показываются, USD — только с курсом, доступ — владелец и руководитель дома.
public class OwnerDashboardTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private const string Url = "/api/v1/dashboard/owner";

    private static async Task<OwnerDashboardResponse> GetAsync(HttpClient c, string query = "")
    {
        var r = await c.GetAsync(Url + query);
        Assert.True(r.IsSuccessStatusCode, await r.Content.ReadAsStringAsync());
        return (await r.Content.ReadFromJsonAsync<OwnerDashboardResponse>(TestJson.Options))!;
    }

    [Fact]
    public async Task Owner_SeesRealNumbers_FiltersByPeriodAndBuilding()
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.CreatePlanAsync(factory, deal.DealId);
        var accountant = await factory.CreateAccountantClientAsync();
        (await TestScenarios.PayAsync(accountant, deal.DealId, 1234m)).EnsureSuccessStatusCode();
        var buildingId = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == deal.DealId).Select(d => d.Apartment.Floor.BuildingId).SingleAsync());
        var owner = await factory.CreateAdminClientAsync();
        var today = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(5));

        var all = await GetAsync(owner, $"?from={today.Year}-01-01&to={today:yyyy-MM-dd}");
        // Поступления за период = все платежи периода по опубликованным домам (с прочим приходом кассы).
        var expectedPayments = await factory.WithDbAsync(db => db.Payments.IgnoreQueryFilters()
            .Where(p => p.Deal.Apartment.Floor.Building.OrganizationId == Organization.DefaultId && p.Deal.Apartment.Floor.Building.IsPublished
                        && p.PaidAt >= new DateOnly(today.Year, 1, 1) && p.PaidAt <= today)
            .SumAsync(p => p.AmountTjs));
        Assert.Equal(expectedPayments, all.Money.IncomePayments);
        Assert.Equal(all.Money.Income - all.Money.Expense, all.Money.Balance);
        Assert.Equal(all.Money.IncomePayments, all.Money.ByMonth.Sum(m => m.Income) - all.Money.IncomeOther);
        Assert.Equal(today.Month, all.Money.ByMonth.Count);
        Assert.Equal(Currency.TJS, all.Currency);
        Assert.Contains(all.Buildings, b => b.Id == buildingId);
        // «Путь клиента»: каждый шаг не больше предыдущего.
        for (var i = 1; i < all.Sales.Funnel.Count; i++)
            Assert.True(all.Sales.Funnel[i].Count <= all.Sales.Funnel[i - 1].Count);
        Assert.Equal(all.Objects.Buildings.Sum(b => b.Total), all.Objects.Total.Total);

        // Фильтр дома: только его цифры, платёж теста — в нём.
        var one = await GetAsync(owner, $"?buildingId={buildingId}");
        Assert.True(one.Money.IncomePayments >= 1234m);
        Assert.Single(one.Objects.Buildings);
        Assert.Equal(buildingId, one.Objects.Buildings[0].Id);

        // Период без платежей — нули, а не выдуманные числа.
        var empty = await GetAsync(owner, "?from=2020-01-01&to=2020-03-31");
        Assert.Equal(0m, empty.Money.Income);
        Assert.Equal(3, empty.Money.ByMonth.Count);
        Assert.All(empty.Money.ByMonth, m => Assert.Equal(0m, m.Income));

        // Скрытый дом не показывается и не выбирается (404).
        await factory.WithDbAsync(async db => { await db.Buildings.Where(b => b.Id == buildingId).ExecuteUpdateAsync(s => s.SetProperty(b => b.IsPublished, false)); return 0; });
        var hidden = await GetAsync(owner);
        Assert.DoesNotContain(hidden.Buildings, b => b.Id == buildingId);
        Assert.Equal(HttpStatusCode.NotFound, (await owner.GetAsync(Url + "?buildingId=" + buildingId)).StatusCode);
        await factory.WithDbAsync(async db => { await db.Buildings.Where(b => b.Id == buildingId).ExecuteUpdateAsync(s => s.SetProperty(b => b.IsPublished, true)); return 0; });
    }

    [Fact]
    public async Task Accountant_Sees_Debts_Cash_Previous_Conversion()
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        // График со сроками в прошлом и без оплаты — просрочка.
        await TestScenarios.CreatePlanAsync(factory, deal.DealId, start: DateOnly.FromDateTime(DateTime.UtcNow).AddMonths(-3));
        var accountant = await factory.CreateAccountantClientAsync();
        var d = await GetAsync(accountant, "?from=2026-12-01&to=2026-12-08");

        // Тот же период на месяц назад — с тем же числом дней.
        Assert.Equal((new DateOnly(2026, 11, 1), new DateOnly(2026, 11, 8)), (d.Previous!.From, d.Previous.To));
        var q = await GetAsync(accountant, "?from=2026-10-01&to=2026-12-08");
        Assert.Equal((new DateOnly(2026, 7, 1), new DateOnly(2026, 9, 8)), (q.Previous!.From, q.Previous.To));

        // Просрочка: сумма в списке долгов равна общей сумме просрочки (одна база для всех ролей).
        var all = await GetAsync(accountant);
        Assert.Contains(all.Money.Debts!, x => x.DealId == deal.DealId && x.Amount > 0);
        if (all.Money.Debts!.Count < 8)
            Assert.InRange(all.Money.Overdue - all.Money.Debts.Sum(x => x.Amount), -0.05m, 0.05m);
        Assert.True(all.Attention.OverdueDeals >= 1);

        // Конверсия = сделки периода / заявки периода.
        Assert.Equal(all.Sales.Leads == 0 ? null : Math.Round(all.Sales.DealsInPeriod * 100m / all.Sales.Leads, 1), all.Sales.ConversionPercent);
        Assert.NotNull(all.Workforce);
    }

    [Fact]
    public async Task Usd_NeedsRate_Period_Validated_AccessForLeadersOnly()
    {
        var owner = await factory.CreateAdminClientAsync();
        await factory.WithDbAsync(async db => { db.ExchangeRates.RemoveRange(db.ExchangeRates.IgnoreQueryFilters()); await db.SaveChangesAsync(); return 0; });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.GetAsync(Url + "?currency=USD")).StatusCode);

        await factory.WithDbAsync(async db =>
        {
            db.ExchangeRates.Add(new ExchangeRate { Date = DateOnly.FromDateTime(DateTime.UtcNow), Currency = Currency.USD, RateToTjs = 10m, Source = RateSource.Nbt });
            await db.SaveChangesAsync(); return 0;
        });
        var tjs = await GetAsync(owner);
        var usd = await GetAsync(owner, "?currency=USD");
        Assert.Equal(Currency.USD, usd.Currency);
        Assert.Equal(10m, usd.UsdRate);
        Assert.Equal(Math.Round(tjs.Money.ContractsTotal / 10m, 2), usd.Money.ContractsTotal);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.GetAsync(Url + "?from=2026-05-01&to=2026-04-01")).StatusCode);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.GetAsync(Url + "?from=2020-01-01&to=2026-04-01")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateManagerClientAsync()).GetAsync(Url)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await factory.CreateClient().GetAsync(Url)).StatusCode);
    }
}
