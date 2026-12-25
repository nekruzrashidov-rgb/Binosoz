using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Tests.Infrastructure;
using static Sitora.Tests.Infrastructure.TestScenarios;

namespace Sitora.Tests.Catalog;

// KLASS_REMONT_RAQAM, PR Б: класс дома по умолчанию, свой класс квартиры, массово по этажам; фильтр «Класс» на сервере;
// менеджер класс не меняет (403); каждое изменение — в AuditLog; описания классов — от застройщика; отчёт по классам.
public class ApartmentClassTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private Task<(Guid BuildingId, List<Guid> FloorIds)> HouseAsync() => factory.WithDbAsync(async db =>
    {
        var b = await db.Buildings.Where(x => x.BlockCode == null && x.IsPublished && x.OrganizationId == Organization.DefaultId)
            .Select(x => new { x.Id, Floors = x.Floors.Where(f => f.Number > 0).OrderBy(f => f.Number).Select(f => f.Id).ToList() }).FirstAsync();
        return (b.Id, b.Floors);
    });

    [Fact]
    public async Task Manager_CannotChangeClass_403()
    {
        var (buildingId, floors) = await HouseAsync();
        var manager = await factory.CreateManagerClientAsync();
        var apartmentId = await factory.FindFreeApartmentAsync();
        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PutAsJsonAsync($"/api/v1/buildings/{buildingId}/class", new SetBuildingClassRequest(ApartmentClass.Comfort), TestJson.Options)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PutAsJsonAsync($"/api/v1/apartments/{apartmentId}/class", new SetApartmentClassRequest(ApartmentClass.Vip), TestJson.Options)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/class/floors", new AssignFloorsClassRequest([floors[0]], ApartmentClass.Vip), TestJson.Options)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PutAsJsonAsync("/api/v1/owner/apartment-classes", new List<SaveApartmentClassInfoRequest>(), TestJson.Options)).StatusCode);
    }

    [Fact]
    public async Task BuildingDefault_ApartmentOverride_FloorsInBulk_AllAudited_AndFilteredOnTheServer()
    {
        var (buildingId, floors) = await HouseAsync();
        var content = await factory.CreateContentClientAsync();
        var building = await ReadAsync<BuildingResponse>(await content.PutAsJsonAsync($"/api/v1/buildings/{buildingId}/class", new SetBuildingClassRequest(ApartmentClass.Comfort), TestJson.Options));
        Assert.Equal(ApartmentClass.Comfort, building.DefaultClass);
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().AnyAsync(a => a.EntityId == buildingId && a.Action == "ClassChanged")));

        // Верхний этаж — VIP массово; одна квартира второго этажа — бизнес своим классом.
        var top = floors[^1];
        var bulk = await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/class/floors", new AssignFloorsClassRequest([top], ApartmentClass.Vip), TestJson.Options);
        bulk.EnsureSuccessStatusCode();
        var topIds = await factory.WithDbAsync(db => db.Apartments.Where(a => a.FloorId == top).Select(a => a.Id).ToListAsync());
        Assert.All(topIds, id => Assert.True(factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().AnyAsync(a => a.EntityId == id && a.Action == "ClassChanged")).Result));
        var single = await factory.WithDbAsync(db => db.Apartments.Where(a => a.FloorId == floors[1] && a.Status == ApartmentStatus.Free && !a.PaidHold).Select(a => a.Id).FirstAsync());
        var own = await ReadAsync<ApartmentResponse>(await content.PutAsJsonAsync($"/api/v1/apartments/{single}/class", new SetApartmentClassRequest(ApartmentClass.Business), TestJson.Options));
        Assert.Equal((ApartmentClass.Business, ApartmentClass.Business), (own.Class, own.OwnClass));

        // Фильтр «Класс» на сервере: VIP — только верхний этаж; Comfort — ни VIP, ни своего бизнеса.
        var guest = factory.CreateClient();
        var vip = (await guest.GetFromJsonAsync<PagedResult<ApartmentResponse>>($"/api/v1/buildings/{buildingId}/apartments?class=Vip", TestJson.Options))!;
        Assert.NotEmpty(vip.Items);
        Assert.All(vip.Items, a => Assert.Equal((ApartmentClass.Vip, top), (a.Class!.Value, a.FloorId)));
        var comfort = (await guest.GetFromJsonAsync<PagedResult<ApartmentResponse>>($"/api/v1/buildings/{buildingId}/apartments?class=Comfort", TestJson.Options))!;
        Assert.All(comfort.Items, a => Assert.Equal(ApartmentClass.Comfort, a.Class));
        Assert.DoesNotContain(comfort.Items, a => a.Id == single || a.FloorId == top);
        var floorVip = (await guest.GetFromJsonAsync<PagedResult<ApartmentResponse>>($"/api/v1/floors/{floors[1]}/apartments?class=Business", TestJson.Options))!;
        Assert.Equal(single, Assert.Single(floorVip.Items).Id);
    }

    [Fact]
    public async Task Descriptions_AreTheDevelopers_SiteGetsOnlyFilled_InItsLanguage()
    {
        var owner = await factory.CreateAdminClientAsync();
        var saved = await ReadAsync<List<ApartmentClassInfoResponse>>(await owner.PutAsJsonAsync("/api/v1/owner/apartment-classes",
            new List<SaveApartmentClassInfoRequest> { new(ApartmentClass.Comfort, "Потолки 3,0 м", "Шифт 3,0 м", null), new(ApartmentClass.Business, "Потолки 3,2 м, паркинг", null, "Ceilings 3.2 m") }, TestJson.Options));
        Assert.Equal(4, saved.Count);
        var ru = (await factory.CreateClient().GetFromJsonAsync<List<ApartmentClassInfoResponse>>($"/api/v1/public/{Organization.DefaultSlug}/apartment-classes", TestJson.Options))!;
        Assert.Equal([ApartmentClass.Comfort, ApartmentClass.Business], ru.Select(r => r.Class));
        var tgRequest = new HttpRequestMessage(HttpMethod.Get, $"/api/v1/public/{Organization.DefaultSlug}/apartment-classes");
        tgRequest.Headers.AcceptLanguage.ParseAdd("tg");
        var tg = (await (await factory.CreateClient().SendAsync(tgRequest)).Content.ReadFromJsonAsync<List<ApartmentClassInfoResponse>>(TestJson.Options))!;
        Assert.Equal("Шифт 3,0 м", tg.Single(r => r.Class == ApartmentClass.Comfort).Description);
        Assert.Equal("Потолки 3,2 м, паркинг", tg.Single(r => r.Class == ApartmentClass.Business).Description);
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().AnyAsync(a => a.Entity == nameof(ApartmentClassInfo) && a.Action == "Updated")));
    }

    [Fact]
    public async Task SalesByClass_CountsDealsWithContract()
    {
        var deal = await CreateDealAsync(factory);
        var manager = await factory.CreateManagerClientAsync();
        var apartmentId = (await manager.GetFromJsonAsync<Sitora.Domain.DTOs.Sales.DealResponse>($"/api/v1/deals/{deal.DealId}", TestJson.Options))!.ApartmentId;
        var content = await factory.CreateContentClientAsync();
        (await content.PutAsJsonAsync($"/api/v1/apartments/{apartmentId}/class", new SetApartmentClassRequest(ApartmentClass.Vip), TestJson.Options)).EnsureSuccessStatusCode();
        var report = (await manager.GetFromJsonAsync<List<ClassSalesRow>>("/api/v1/deals/class-sales", TestJson.Options))!;
        Assert.Contains(report, r => r.Class == ApartmentClass.Vip && r.Deals >= 1 && r.Sum > 0);
    }
}
