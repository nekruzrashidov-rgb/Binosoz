using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Reports;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.Enums;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Reports;

// Шахматка, стороны квартир и «День» владельца: суммы шахматки совпадают с «Деньгами», права по домам (чужой дом — 404),
// контент-менеджер — без денег покупателей, события дня — с автором.
public class ChessboardTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private const string Url = "/api/v1/dashboard/chessboard";

    private async Task<Guid> BuildingOfAsync(Guid dealId) =>
        await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == dealId).Select(d => d.Apartment.Floor.BuildingId).SingleAsync());

    private async Task<HttpClient> ObjectAdminAsync(HttpClient owner, Guid building)
    {
        var email = $"chess-{Guid.NewGuid():N}@sitora.local";
        (await owner.PostAsJsonAsync("/api/v1/users", new CreateUserRequest(email, "Админ дома", "ObjectAdmin", null, null, [building]))).EnsureSuccessStatusCode();
        return await factory.CreateStaffClientAsync(email);
    }

    [Fact]
    public async Task Totals_MatchOwnerMoney_UnitShowsDealAndOverdue()
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        // График с первым взносом два месяца назад: без оплаты он просрочен.
        await TestScenarios.CreatePlanAsync(factory, deal.DealId);
        var accountant = await factory.CreateAccountantClientAsync();
        (await TestScenarios.PayAsync(accountant, deal.DealId, 1000m)).EnsureSuccessStatusCode();
        var building = await BuildingOfAsync(deal.DealId);
        var owner = await factory.CreateAdminClientAsync();

        var chess = await TestScenarios.ReadAsync<ChessboardResponse>(await owner.GetAsync($"{Url}?buildingId={building}"));
        var money = (await TestScenarios.ReadAsync<OwnerDashboardResponse>(await owner.GetAsync($"/api/v1/dashboard/owner?buildingId={building}"))).Money;
        var block = Assert.Single(chess.Blocks);
        Assert.True(chess.Money);
        Assert.Equal(money.ContractsTotal, block.Totals.ContractsSum);
        Assert.Equal(money.Received, block.Totals.Received);
        Assert.Equal(money.Overdue, block.Totals.Overdue);
        Assert.Equal(block.Totals.ContractsSum - block.Totals.Received, block.Totals.Remaining);

        // Этажи — сверху вниз; итоги блока = сумма этажей; квартиры этажа — по позиции.
        Assert.Equal(block.Floors.Select(f => f.Number).OrderByDescending(n => n), block.Floors.Select(f => f.Number));
        Assert.Equal(block.Totals.Total, block.Floors.Sum(f => f.Total));
        Assert.Equal(block.Totals.Sold, block.Floors.Sum(f => f.Sold));
        Assert.All(block.Floors, f => Assert.Equal(f.Units.Select(u => u.PlanSlot).Order(), f.Units.Select(u => u.PlanSlot)));
        Assert.Equal(block.Totals.Total, block.Totals.Free + block.Totals.Booked + block.Totals.Sold + block.Totals.OnRequest);

        var unit = block.Floors.SelectMany(f => f.Units).Single(u => u.Deal?.Id == deal.DealId);
        Assert.Equal(ApartmentStatus.Sold, unit.Status);
        Assert.Equal(1000m, unit.Deal!.Paid);
        Assert.Equal(deal.Price - 1000m, unit.Deal.Debt);
        Assert.Equal("Покупатель Кабинета", unit.Deal.Customer);
        Assert.True(unit.Overdue);
        Assert.True(unit.Deal.OverdueDays > 0);

        // «Все» — тот же блок внутри, общий итог не меньше блока.
        var all = await TestScenarios.ReadAsync<ChessboardResponse>(await owner.GetAsync(Url));
        Assert.Contains(all.Blocks, b => b.Id == building);
        Assert.Equal(all.Blocks.Sum(b => b.Totals.Total), all.Total.Total);

        // Платёж сбрасывает кэш: новые деньги видны сразу.
        (await TestScenarios.PayAsync(accountant, deal.DealId, 500m)).EnsureSuccessStatusCode();
        var after = await TestScenarios.ReadAsync<ChessboardResponse>(await owner.GetAsync($"{Url}?buildingId={building}"));
        Assert.Equal(1500m, after.Blocks[0].Floors.SelectMany(f => f.Units).Single(u => u.Deal?.Id == deal.DealId).Deal!.Paid);

        // Выгрузки — настоящие файлы.
        var xlsx = await owner.GetAsync($"{Url}/export?buildingId={building}");
        Assert.Equal("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", xlsx.Content.Headers.ContentType!.MediaType);
        Assert.True((await xlsx.Content.ReadAsByteArrayAsync()).Length > 1000);
        var pdf = await owner.GetAsync($"{Url}/export?buildingId={building}&format=pdf");
        Assert.Equal("application/pdf", pdf.Content.Headers.ContentType!.MediaType);
        Assert.StartsWith("%PDF", System.Text.Encoding.ASCII.GetString((await pdf.Content.ReadAsByteArrayAsync())[..4]));
    }

    [Fact]
    public async Task Rights_ByBuilding_ContentWithoutMoney_CustomerForbidden()
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        var building = await BuildingOfAsync(deal.DealId);
        var owner = await factory.CreateAdminClientAsync();
        var neighbour = (await TestScenarios.ReadAsync<BuildingResponse>(await owner.PostAsJsonAsync("/api/v1/buildings",
            new SaveBuildingRequest($"Дом шахматки {Guid.NewGuid():N}"[..24], "Хона", "ул. Шахматная, 1", 9, null, null)))).Id;

        // Руководитель соседнего дома: чужой дом — 404, в «Все» его нет.
        var other = await ObjectAdminAsync(owner, neighbour);
        Assert.Equal(HttpStatusCode.NotFound, (await other.GetAsync($"{Url}?buildingId={building}")).StatusCode);
        var mine = await TestScenarios.ReadAsync<ChessboardResponse>(await other.GetAsync(Url));
        Assert.DoesNotContain(mine.Blocks, b => b.Id == building);
        Assert.Equal(HttpStatusCode.NotFound, (await other.GetAsync($"{Url}/export?buildingId={building}")).StatusCode);

        // Свой дом — видит сделку.
        var own = await ObjectAdminAsync(owner, building);
        var ownChess = await TestScenarios.ReadAsync<ChessboardResponse>(await own.GetAsync($"{Url}?buildingId={building}"));
        Assert.Contains(ownChess.Blocks[0].Floors.SelectMany(f => f.Units), u => u.Deal?.Id == deal.DealId);

        // Контент-менеджер — сетка без покупателей и денег.
        var content = await TestScenarios.ReadAsync<ChessboardResponse>(await (await factory.CreateContentClientAsync()).GetAsync($"{Url}?buildingId={building}"));
        Assert.False(content.Money);
        Assert.Null(content.Blocks[0].Totals.ContractsSum);
        Assert.All(content.Blocks[0].Floors.SelectMany(f => f.Units), u => { Assert.Null(u.Deal); Assert.Null(u.Booking); });

        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateCustomerClientAsync(deal.Phone)).GetAsync(Url)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await factory.CreateClient().GetAsync(Url)).StatusCode);
    }

    [Fact]
    public async Task Sides_SetByPlanSlot_ShownInChessboard_OnlyCatalogEditors()
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        var building = await BuildingOfAsync(deal.DealId);
        var owner = await factory.CreateAdminClientAsync();
        var slot = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == deal.DealId).Select(d => d.Apartment.PlanSlot).SingleAsync());
        var body = new SidesRequest([new SideItem(slot, ApartmentSide.South, ApartmentOutlook.Courtyard)], null, null);

        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateManagerClientAsync()).PutAsJsonAsync($"/api/v1/buildings/{building}/sides", body, TestJson.Options)).StatusCode);
        var r = await TestScenarios.ReadAsync<SidesResult>(await owner.PutAsJsonAsync($"/api/v1/buildings/{building}/sides", body, TestJson.Options));
        Assert.True(r.Updated >= 1);
        var chess = await TestScenarios.ReadAsync<ChessboardResponse>(await owner.GetAsync($"{Url}?buildingId={building}"));
        var units = chess.Blocks[0].Floors.SelectMany(f => f.Units).ToList();
        Assert.All(units.Where(u => u.PlanSlot == slot), u => { Assert.Equal(ApartmentSide.South, u.Side); Assert.Equal(ApartmentOutlook.Courtyard, u.Outlook); });
        Assert.Contains(await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().Where(l => l.EntityId == building).Select(l => l.Action).ToListAsync()), a => a == "SidesChanged");

        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.PutAsJsonAsync($"/api/v1/buildings/{building}/sides", new SidesRequest([], null, null), TestJson.Options)).StatusCode);
    }

    [Fact]
    public async Task Day_EventsWithActor_SummaryAndSeries_OwnBuildingsOnly()
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        var building = await BuildingOfAsync(deal.DealId);
        await TestScenarios.CreatePlanAsync(factory, deal.DealId);
        var accountant = await factory.CreateAccountantClientAsync();
        (await TestScenarios.PayAsync(accountant, deal.DealId, 777m)).EnsureSuccessStatusCode();
        var owner = await factory.CreateAdminClientAsync();

        var day = await TestScenarios.ReadAsync<DayFeedResponse>(await owner.GetAsync("/api/v1/dashboard/day"));
        Assert.Equal(TestScenarios.Today, day.Date);
        var pay = Assert.Single(day.Events, e => e.Kind == "payment" && e.DealId == deal.DealId && e.Amount == 777m);
        Assert.False(string.IsNullOrEmpty(pay.Actor));
        Assert.Contains(day.Events, e => e.Kind == "deal" && e.DealId == deal.DealId);
        Assert.True(day.Summary.ReceivedTjs >= 777m);
        Assert.True(day.Summary.SoldCount >= 1);

        var series = await TestScenarios.ReadAsync<DaySeriesResponse>(await owner.GetAsync("/api/v1/dashboard/day/series?days=30"));
        Assert.Equal(30, series.Days.Count);
        Assert.Equal(TestScenarios.Today, series.Days[^1].Date);
        Assert.True(series.Days[^1].Received >= 777m);
        Assert.True(series.Days[^1].Sold >= 1);

        // Руководитель соседнего дома не видит событий этого дома.
        var neighbour = (await TestScenarios.ReadAsync<BuildingResponse>(await owner.PostAsJsonAsync("/api/v1/buildings",
            new SaveBuildingRequest($"Дом дня {Guid.NewGuid():N}"[..20], "Хона", "ул. Дневная, 1", 9, null, null)))).Id;
        var other = await ObjectAdminAsync(owner, neighbour);
        var otherDay = await TestScenarios.ReadAsync<DayFeedResponse>(await other.GetAsync("/api/v1/dashboard/day"));
        Assert.DoesNotContain(otherDay.Events, e => e.DealId == deal.DealId);
        _ = building;

        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.GetAsync($"/api/v1/dashboard/day?date={TestScenarios.Today.AddDays(2):yyyy-MM-dd}")).StatusCode);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.GetAsync("/api/v1/dashboard/day/series?days=2")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateManagerClientAsync()).GetAsync("/api/v1/dashboard/day")).StatusCode);
    }
}
