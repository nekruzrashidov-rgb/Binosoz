using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Brand;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Enums;
using Sitora.Tests.Infrastructure;
using static Sitora.Tests.Infrastructure.TestScenarios;

namespace Sitora.Tests.Sales;

// KLASS_REMONT_RAQAM, PR А: постоянный код квартиры (не меняется, не выдаётся повторно) и оплаченная квартира закрыта —
// её нет в публичных списках ни с каким запросом, бронь и заявка на неё — 409 apartment_closed, в «карте дома» она серая «Продана».
public class UnitCodeTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    [Fact]
    public async Task EveryApartment_HasUniqueCode_InTheFormat()
    {
        var codes = await factory.WithDbAsync(db => db.Apartments.IgnoreQueryFilters()
            .Select(a => new { a.Code, a.Floor.Building.OrganizationId, a.Floor.Building.BlockCode, Floor = a.Floor.Number, a.PlanSlot }).ToListAsync());
        Assert.NotEmpty(codes);
        Assert.All(codes, c => Assert.True(UnitCodes.LooksLikeCode(c.Code), c.Code));
        Assert.DoesNotContain(codes.GroupBy(c => (c.OrganizationId, c.Code)), g => g.Count() > 1);
        // Блок, этаж и место — в коде: RT-A-12-05.
        var one = codes.First(c => c.BlockCode != null && c.Floor > 0);
        Assert.Contains($"-{one.BlockCode}-{one.Floor:00}-{one.PlanSlot + 1:00}", one.Code);
    }

    [Fact]
    public async Task Code_DoesNotChange_WithNumberOrPrice_AndIsNeverIssuedAgain()
    {
        var content = await factory.CreateContentClientAsync();
        var floor = await factory.WithDbAsync(db => db.Floors.Where(f => f.Building.BlockCode == null && f.Number == 7)
            .Select(f => new { f.Id, Taken = f.Apartments.Select(a => a.PlanSlot).ToList(), Numbers = f.Apartments.Select(a => a.Number).ToList() }).FirstAsync());
        var slot = Enumerable.Range(0, 99).First(s => !floor.Taken.Contains(s));
        var number = Enumerable.Range(90_000, 1000).First(n => !floor.Numbers.Contains(n));

        var created = await ReadAsync<ApartmentResponse>(await content.PostAsJsonAsync("/api/v1/apartments",
            new CreateApartmentRequest(floor.Id, number, 2, 55m, 8000m, slot)));
        Assert.False(string.IsNullOrEmpty(created.Code));

        var updated = await ReadAsync<ApartmentResponse>(await content.PutAsJsonAsync($"/api/v1/apartments/{created.Id}",
            new UpdateApartmentRequest(number + 1, 3, 60m, 9000m, slot)));
        Assert.Equal(created.Code, updated.Code);
        var audit = await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().CountAsync(a => a.EntityId == created.Id && a.Action == "Updated"));
        Assert.Equal(1, audit);

        // Квартиру удалили — на том же месте новая получает другой код: выданный однажды код не повторяется.
        await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == created.Id).ExecuteDeleteAsync());
        var again = await ReadAsync<ApartmentResponse>(await content.PostAsJsonAsync("/api/v1/apartments",
            new CreateApartmentRequest(floor.Id, number + 2, 2, 55m, 8000m, slot)));
        Assert.NotEqual(created.Code, again.Code);
        Assert.StartsWith(created.Code + "-", again.Code);
    }

    [Fact]
    public async Task UnitCodePrefix_IsTheOwnersSetting_ValidatedAndUsedForNewApartments()
    {
        var owner = await factory.CreateAdminClientAsync();
        var brand = (await owner.GetFromJsonAsync<BrandResponse>("/api/v1/owner/brand", TestJson.Options))!;
        Assert.True(UnitCodes.IsPrefix(brand.UnitCodePrefix));

        var bad = await owner.PutAsJsonAsync("/api/v1/owner/brand", new UpdateBrandRequest(brand.Name, brand.Slug, brand.PrimaryColor, brand.Phone, brand.Telegram,
            brand.Address, brand.Email, brand.AddressTg, brand.AddressEn, "R1"));
        Assert.Equal("invalid_unit_code_prefix", await CodeAsync(bad));

        (await owner.PutAsJsonAsync("/api/v1/owner/brand", new UpdateBrandRequest(brand.Name, brand.Slug, brand.PrimaryColor, brand.Phone, brand.Telegram,
            brand.Address, brand.Email, brand.AddressTg, brand.AddressEn, "zx"))).EnsureSuccessStatusCode();
        var content = await factory.CreateContentClientAsync();
        var floor = await factory.WithDbAsync(db => db.Floors.Where(f => f.Building.BlockCode == null && f.Building.OrganizationId == Sitora.Domain.Entities.Organization.DefaultId && f.Number == 8)
            .Select(f => new { f.Id, Taken = f.Apartments.Select(a => a.PlanSlot).ToList() }).FirstAsync());
        var slot = Enumerable.Range(0, 99).First(s => !floor.Taken.Contains(s));
        var created = await ReadAsync<ApartmentResponse>(await content.PostAsJsonAsync("/api/v1/apartments",
            new CreateApartmentRequest(floor.Id, 95_000 + slot, 1, 40m, 8000m, slot)));
        Assert.StartsWith("ZX-", created.Code);
        // Выданные раньше коды не переписываются.
        Assert.Equal(0, await factory.WithDbAsync(db => db.Apartments.IgnoreQueryFilters().CountAsync(a => a.Id != created.Id && a.Code.StartsWith("ZX-"))));
    }

    [Fact]
    public async Task PaidApartment_IsClosed_GoneFromPublicLists_GreyInTheMap_BookingAndLead409()
    {
        var manager = await factory.CreateManagerClientAsync();
        var accountant = await factory.CreateAccountantClientAsync();
        var customer = await BookingTests.CreateCustomerAsync(manager);
        var apartmentId = await factory.FindFreeApartmentAsync();
        // Сделка на этапе «Бронь» (договора ещё нет): квартира Booked, после первого платежа — закрыта.
        var deal = await ReadAsync<DealResponse>(await manager.PostAsJsonAsync("/api/v1/deals",
            new CreateDealRequest(apartmentId, customer.Id, DealStage.Booking, null, null, null), TestJson.Options));
        await CreatePlanAsync(factory, deal.Id, start: Today);
        var guest = factory.CreateClient();
        var place = await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == apartmentId).Select(a => new { a.Floor.BuildingId, a.FloorId }).SingleAsync());
        Assert.Contains((await PublicListAsync(guest, place.BuildingId)), a => a.Id == apartmentId);

        (await PayAsync(accountant, deal.Id, 5_000m)).EnsureSuccessStatusCode();
        var state = await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == apartmentId).Select(a => new { a.Status, a.PaidHold }).SingleAsync());
        Assert.Equal((ApartmentStatus.Booked, true), (state.Status, state.PaidHold));
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().AnyAsync(a => a.EntityId == apartmentId && a.Action == "Closed")));

        // Публичные списки: ни дома, ни этажа, ни на какой странице.
        Assert.DoesNotContain(await PublicListAsync(guest, place.BuildingId), a => a.Id == apartmentId);
        for (var page = 1; page <= 10; page++)
        {
            var floorPage = (await guest.GetFromJsonAsync<PagedResult<ApartmentResponse>>($"/api/v1/floors/{place.FloorId}/apartments?page={page}&pageSize=100", TestJson.Options))!;
            Assert.DoesNotContain(floorPage.Items, a => a.Id == apartmentId);
            if (floorPage.Items.Count < 100) break;
        }
        // «Карта дома» (тур, план этажа): на месте, «Продана», без цены.
        var map = (await guest.GetFromJsonAsync<PagedResult<ApartmentResponse>>($"/api/v1/buildings/{place.BuildingId}/units", TestJson.Options))!;
        var grey = Assert.Single(map.Items, a => a.Id == apartmentId);
        Assert.Equal((ApartmentStatus.Sold, 0m, true), (grey.Status, grey.Price, grey.IsClosed));
        // Сотрудник видит её как есть.
        var staff = (await manager.GetFromJsonAsync<PagedResult<ApartmentResponse>>($"/api/v1/buildings/{place.BuildingId}/apartments", TestJson.Options))!;
        Assert.Contains(staff.Items, a => a.Id == apartmentId && a.Status == ApartmentStatus.Booked && a.IsClosed);

        // Бронь и заявка «на эту квартиру» — 409 apartment_closed.
        Assert.Equal("apartment_closed", await CodeAsync(await guest.PostAsJsonAsync($"/api/v1/apartments/{apartmentId}/bookings",
            new CreateBookingRequest("Гость", SitoraApiFactory.RandomPhone(), null, null)), HttpStatusCode.Conflict));
        Assert.Equal("apartment_closed", await CodeAsync(await manager.PostAsJsonAsync($"/api/v1/apartments/{apartmentId}/bookings",
            new CreateBookingRequest(null, null, customer.Id, null)), HttpStatusCode.Conflict));
        Assert.Equal("apartment_closed", await CodeAsync(await guest.PostAsJsonAsync("/api/v1/leads",
            new { name = "Гость", phone = SitoraApiFactory.RandomPhone(), apartmentId }), HttpStatusCode.Conflict));

        // Менеджер снять не может; руководитель отменяет сделку — квартира снова открыта и в списке.
        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PatchAsJsonAsync($"/api/v1/deals/{deal.Id}/stage",
            new ChangeDealStageRequest(DealStage.Cancelled, "Передумал"), TestJson.Options)).StatusCode);
        var owner = await factory.CreateAdminClientAsync();
        (await owner.PatchAsJsonAsync($"/api/v1/deals/{deal.Id}/stage", new ChangeDealStageRequest(DealStage.Cancelled, "Покупатель передумал"), TestJson.Options)).EnsureSuccessStatusCode();
        Assert.Contains(await PublicListAsync(guest, place.BuildingId), a => a.Id == apartmentId && a.Status == ApartmentStatus.Free);
    }

    [Fact]
    public async Task SoldApartment_NotInPublicList_AndFreeCountersCountOnlyFree()
    {
        var deal = await CreateDealAsync(factory);
        var manager = await factory.CreateManagerClientAsync();
        var apartmentId = (await manager.GetFromJsonAsync<DealResponse>($"/api/v1/deals/{deal.DealId}", TestJson.Options))!.ApartmentId;
        var buildingId = await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == apartmentId).Select(a => a.Floor.BuildingId).SingleAsync());
        var guest = factory.CreateClient();
        var list = await PublicListAsync(guest, buildingId);
        Assert.DoesNotContain(list, a => a.Id == apartmentId);
        Assert.DoesNotContain(list, a => a.Status == ApartmentStatus.Sold || a.IsClosed);
        var building = (await guest.GetFromJsonAsync<BuildingResponse>($"/api/v1/buildings/{buildingId}", TestJson.Options))!;
        var free = await factory.WithDbAsync(db => db.Apartments.IgnoreQueryFilters().CountAsync(a => a.Floor.BuildingId == buildingId && a.Status == ApartmentStatus.Free));
        Assert.Equal(free, building.FreeApartments);
    }

    [Fact]
    public async Task Verify_ByCode_ShowsStatusAndCode_WithoutPersonalData()
    {
        var info = await factory.WithDbAsync(db => db.Apartments.IgnoreQueryFilters()
            .Where(a => a.Floor.Building.IsPublished && a.Kind == ApartmentKind.Residential)
            .Select(a => new { a.Code, Slug = a.Floor.Building.Organization.Slug }).FirstAsync());
        var response = await factory.CreateClient().GetAsync($"/api/v1/public/{info.Slug}/apartments/verify?unit={info.Code.ToLowerInvariant()}");
        response.EnsureSuccessStatusCode();
        var json = await response.Content.ReadAsStringAsync();
        var props = JsonDocument.Parse(json).RootElement.EnumerateObject().Select(p => p.Name).ToHashSet();
        Assert.Subset(new HashSet<string> { "unit", "status", "contractValid", "contractDate", "organization", "code" }, props);
        Assert.Equal(info.Code, JsonSerializer.Deserialize<ApartmentVerifyResponse>(json, TestJson.Options)!.Code);
    }

    private static async Task<List<ApartmentResponse>> PublicListAsync(HttpClient guest, Guid buildingId) =>
        [.. (await guest.GetFromJsonAsync<PagedResult<ApartmentResponse>>($"/api/v1/buildings/{buildingId}/apartments", TestJson.Options))!.Items];

    private static async Task<string?> CodeAsync(HttpResponseMessage response, HttpStatusCode? status = null)
    {
        if (status is { } s)
            Assert.Equal(s, response.StatusCode);
        var body = await response.Content.ReadAsStringAsync();
        return JsonDocument.Parse(body).RootElement.TryGetProperty("code", out var c) ? c.GetString() : null;
    }
}
