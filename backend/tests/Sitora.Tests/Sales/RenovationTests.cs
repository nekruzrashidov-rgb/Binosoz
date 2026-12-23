using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Tests.Infrastructure;
using static Sitora.Tests.Infrastructure.TestScenarios;

namespace Sitora.Tests.Sales;

// XONAI_MAN PR 4 «Ремонт на выбор»: площади комнат считает сервер по плану; смета = площадь × цена каталога (нет цены —
// «по запросу»); вариант покупателя сохраняется, открывается по ссылке без ПДн, скачивается PDF, уходит застройщику;
// согласование менеджером добавляет сумму в цену сделки и строку «Ремонт» в график; чужой вариант — 404.
public class RenovationTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private static SaveRenovationMaterialRequest Material(RenovationCategory c, string name, decimal? price, RenovationUnit unit = RenovationUnit.M2, Currency currency = Currency.TJS) =>
        new(c, name, null, null, "#c8b89a", unit, price, currency, true, RenovationStyle.Modern, 0.6m, 0);

    private Task<(Guid Id, Guid BuildingId, decimal Area)> BlockApartmentAsync(params Guid[] except) => factory.WithDbAsync(async db =>
    {
        var a = await db.Apartments.Where(x => x.Floor.Building.BlockCode != null && x.LayoutCode == null && x.Kind == ApartmentKind.Residential
                                               && x.Status == ApartmentStatus.Free && !except.Contains(x.Id) && x.Floor.Number > 3
                                               && !db.Deals.Any(d => d.ApartmentId == x.Id && d.Stage != DealStage.Cancelled))
            .OrderBy(x => x.Floor.Number).ThenBy(x => x.Number).Select(x => new { x.Id, x.Floor.BuildingId, x.Area }).FirstAsync();
        return (a.Id, a.BuildingId, a.Area);
    });

    [Fact]
    public async Task Rooms_AreCountedByTheServer_FromThePlan()
    {
        var (id, _, area) = await BlockApartmentAsync();
        var rooms = await ReadAsync<RoomAreasResponse>(await factory.CreateClient().GetAsync($"/api/v1/apartments/{id}/rooms"));
        Assert.NotEmpty(rooms.Rooms);
        // Сумма площадей комнат — площадь квартиры из базы (в пределах 3 %, как проверяет генератор).
        Assert.InRange(rooms.Rooms.Sum(r => r.Floor), area * 0.97m, area * 1.03m);
        Assert.All(rooms.Rooms, r => { Assert.True(r.Walls > 0); Assert.Equal(r.Floor, r.Ceiling); });
        Assert.Contains(rooms.Rooms, r => r.Windows > 0);
        Assert.True(rooms.CeilingHeight > 2);
    }

    [Fact]
    public async Task Materials_AreTheDevelopers_Estimate_IsAreaTimesPrice_NoPriceIsOnRequest()
    {
        var (id, buildingId, _) = await BlockApartmentAsync();
        var manager = await factory.CreateManagerClientAsync();
        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PostAsJsonAsync("/api/v1/renovation-materials", Material(RenovationCategory.WallPaint, "Краска", 50m), TestJson.Options)).StatusCode);
        var content = await factory.CreateContentClientAsync();
        var paint = await ReadAsync<RenovationMaterialResponse>(await content.PostAsJsonAsync("/api/v1/renovation-materials", Material(RenovationCategory.WallPaint, "Краска белая", 50m), TestJson.Options));
        var parquet = await ReadAsync<RenovationMaterialResponse>(await content.PostAsJsonAsync("/api/v1/renovation-materials", Material(RenovationCategory.Floor, "Паркет", null), TestJson.Options));
        var hidden = await ReadAsync<RenovationMaterialResponse>(await content.PostAsJsonAsync("/api/v1/renovation-materials",
            Material(RenovationCategory.Floor, "Снятый", 10m) with { IsActive = false }, TestJson.Options));
        var guestList = (await factory.CreateClient().GetFromJsonAsync<List<RenovationMaterialResponse>>($"/api/v1/buildings/{buildingId}/renovation-materials", TestJson.Options))!;
        Assert.Contains(guestList, m => m.Id == paint.Id);
        Assert.DoesNotContain(guestList, m => m.Id == hidden.Id);

        var rooms = await ReadAsync<RoomAreasResponse>(await factory.CreateClient().GetAsync($"/api/v1/apartments/{id}/rooms"));
        var room = rooms.Rooms.First(r => r.Windows > 0);
        var estimate = await ReadAsync<RenovationEstimateResponse>(await factory.CreateClient().PostAsJsonAsync($"/api/v1/apartments/{id}/renovation/estimate",
            new RenovationEstimateRequest([new(room.Key, RenovationCategory.WallPaint, paint.Id), new(room.Key, RenovationCategory.Floor, parquet.Id)]), TestJson.Options));
        var walls = estimate.Lines.Single(l => l.Category == RenovationCategory.WallPaint);
        Assert.Equal(room.Walls, walls.Quantity);
        Assert.Equal(Math.Round(room.Walls * 50m, 2, MidpointRounding.AwayFromZero), walls.Sum);
        Assert.Null(estimate.Lines.Single(l => l.Category == RenovationCategory.Floor).Sum);
        Assert.True(estimate.HasOnRequest);
        Assert.Equal(walls.Sum, Assert.Single(estimate.Totals).Sum);
    }

    [Fact]
    public async Task Buyer_SavesSharesSends_ManagerApproves_PriceAndScheduleLine_StrangerGets404()
    {
        var (id, _, _) = await BlockApartmentAsync();
        var content = await factory.CreateContentClientAsync();
        var paint = await ReadAsync<RenovationMaterialResponse>(await content.PostAsJsonAsync("/api/v1/renovation-materials", Material(RenovationCategory.WallPaint, "Краска к сделке", 40m, currency: Currency.USD), TestJson.Options));
        var socket = await ReadAsync<RenovationMaterialResponse>(await content.PostAsJsonAsync("/api/v1/renovation-materials", Material(RenovationCategory.Sockets, "Розетка", 30m, RenovationUnit.Piece, Currency.USD), TestJson.Options));

        var manager = await factory.CreateManagerClientAsync();
        var phone = SitoraApiFactory.RandomPhone();
        var customer = await ReadAsync<CustomerResponse>(await manager.PostAsJsonAsync("/api/v1/customers", new CreateCustomerRequest("Покупатель Ремонта", phone, null, null, null)));
        var deal = await ReadAsync<DealResponse>(await manager.PostAsJsonAsync("/api/v1/deals", new CreateDealRequest(id, customer.Id, DealStage.Contract, null, null, null), TestJson.Options));
        await CreatePlanAsync(factory, deal.Id, start: Today.AddMonths(-1));
        var buyer = await factory.CreateCustomerClientAsync(phone);

        var room = (await ReadAsync<RoomAreasResponse>(await buyer.GetAsync($"/api/v1/apartments/{id}/rooms"))).Rooms.First();
        var saved = await ReadAsync<RenovationVariantResponse>(await buyer.PostAsJsonAsync("/api/v1/cabinet/renovation-variants",
            new SaveRenovationVariantRequest(id, "Светлый", [new(room.Key, RenovationCategory.WallPaint, paint.Id), new(room.Key, RenovationCategory.Sockets, socket.Id, 4)]), TestJson.Options));
        var expected = Math.Round(room.Walls * 40m, 2, MidpointRounding.AwayFromZero) + 120m;
        Assert.Equal(expected, Assert.Single(saved.Estimate.Totals).Sum);
        Assert.Contains(await buyer.GetFromJsonAsync<List<RenovationVariantResponse>>("/api/v1/cabinet/renovation-variants", TestJson.Options) ?? [], v => v.Id == saved.Id);

        // Ссылка «только чтение»: без имени, телефона и сделки.
        var shared = await factory.CreateClient().GetStringAsync($"/api/v1/public/renovation/{saved.ShareToken}");
        Assert.DoesNotContain("Покупатель Ремонта", shared);
        Assert.DoesNotContain(phone, shared);
        Assert.DoesNotContain(deal.Id.ToString(), shared);
        var pdf = await buyer.GetByteArrayAsync($"/api/v1/cabinet/renovation-variants/{saved.Id}/pdf");
        Assert.Equal("%PDF", System.Text.Encoding.ASCII.GetString(pdf, 0, 4));

        // Чужой покупатель — 404.
        var otherPhone = SitoraApiFactory.RandomPhone();
        await manager.PostAsJsonAsync("/api/v1/customers", new CreateCustomerRequest("Чужой", otherPhone, null, null, null));
        var stranger = await factory.CreateCustomerClientAsync(otherPhone);
        Assert.Equal(HttpStatusCode.NotFound, (await stranger.GetAsync($"/api/v1/cabinet/renovation-variants/{saved.Id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await stranger.PostAsJsonAsync("/api/v1/cabinet/renovation-variants",
            new SaveRenovationVariantRequest(id, "Чужой", []), TestJson.Options)).StatusCode);

        (await buyer.PostAsync($"/api/v1/cabinet/renovation-variants/{saved.Id}/send", null)).EnsureSuccessStatusCode();
        var requests = (await manager.GetFromJsonAsync<List<RenovationRequestResponse>>("/api/v1/renovation-requests", TestJson.Options))!;
        Assert.Contains(requests, r => r.Id == saved.Id && r.DealId == deal.Id);

        var approved = await manager.PostAsJsonAsync($"/api/v1/renovation-requests/{saved.Id}/approve", new DecideRenovationRequest("Согласовано"), TestJson.Options);
        Assert.True(approved.IsSuccessStatusCode, await approved.Content.ReadAsStringAsync());
        var after = (await manager.GetFromJsonAsync<DealResponse>($"/api/v1/deals/{deal.Id}", TestJson.Options))!;
        Assert.Equal(deal.Price + expected, after.Price);
        var schedule = await ReadAsync<ScheduleResponse>(await manager.GetAsync($"/api/v1/deals/{deal.Id}/schedule"));
        Assert.Equal(after.FinalPrice, schedule.Total);
        Assert.Contains(schedule.Items, i => i.Kind == ScheduleItemKind.Renovation && i.AmountDue == expected);
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().AnyAsync(a => a.EntityId == deal.Id && a.Action == "RenovationApproved")));
        // Согласованный вариант не меняется.
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await buyer.PutAsJsonAsync($"/api/v1/cabinet/renovation-variants/{saved.Id}",
            new SaveRenovationVariantRequest(id, "Другой", []), TestJson.Options)).StatusCode);
    }

    [Fact]
    public async Task Approve_WithPriceOnRequest_IsRefused()
    {
        var (id, _, _) = await BlockApartmentAsync();
        var content = await factory.CreateContentClientAsync();
        var tile = await ReadAsync<RenovationMaterialResponse>(await content.PostAsJsonAsync("/api/v1/renovation-materials", Material(RenovationCategory.BathTile, "Плитка по запросу", null), TestJson.Options));
        var manager = await factory.CreateManagerClientAsync();
        var phone = SitoraApiFactory.RandomPhone();
        var customer = await ReadAsync<CustomerResponse>(await manager.PostAsJsonAsync("/api/v1/customers", new CreateCustomerRequest("Покупатель Плитки", phone, null, null, null)));
        await ReadAsync<DealResponse>(await manager.PostAsJsonAsync("/api/v1/deals", new CreateDealRequest(id, customer.Id, DealStage.Booking, null, null, null), TestJson.Options));
        var buyer = await factory.CreateCustomerClientAsync(phone);
        var room = (await ReadAsync<RoomAreasResponse>(await buyer.GetAsync($"/api/v1/apartments/{id}/rooms"))).Rooms.First();
        var v = await ReadAsync<RenovationVariantResponse>(await buyer.PostAsJsonAsync("/api/v1/cabinet/renovation-variants",
            new SaveRenovationVariantRequest(id, "Плитка", [new(room.Key, RenovationCategory.BathTile, tile.Id)]), TestJson.Options));
        (await buyer.PostAsync($"/api/v1/cabinet/renovation-variants/{v.Id}/send", null)).EnsureSuccessStatusCode();
        var refused = await manager.PostAsJsonAsync($"/api/v1/renovation-requests/{v.Id}/approve", new DecideRenovationRequest(null), TestJson.Options);
        Assert.Equal("renovation_price_on_request", JsonDocument.Parse(await refused.Content.ReadAsStringAsync()).RootElement.GetProperty("code").GetString());
    }
}
