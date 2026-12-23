using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Tests.Infrastructure;
using static Sitora.Tests.Infrastructure.TestScenarios;

namespace Sitora.Tests.Sales;

// XONAI_MAN PR 3 «Продажа квартир с разной отделкой»: уровни дома ведёт застройщик, сайт видит активные, сделка = квартира +
// отделка (отдельной строкой), смена уровня пересчитывает график, после договора — ДС- «было / стало», отчёт по уровням.
public class FinishLevelTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private static SaveFinishLevelRequest Level(string code, string name, FinishPricing pricing, decimal price, bool active = true, int order = 0) =>
        new(code, name, name + " (tg)", name + " (en)", "Штукатурка\nСтяжка", null, null, pricing, price, Currency.TJS, 6, FinishVisual.Rough, order, active);

    private Task<Guid> BuildingOfAsync(Guid apartmentId) =>
        factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == apartmentId).Select(a => a.Floor.BuildingId).SingleAsync());

    private async Task<(Guid BuildingId, Guid ApartmentId, decimal Area, decimal Price)> FreeAsync()
    {
        var id = await factory.FindFreeApartmentAsync();
        var a = await factory.WithDbAsync(db => db.Apartments.Where(x => x.Id == id).Select(x => new { x.Floor.BuildingId, x.Area, x.Price }).SingleAsync());
        return (a.BuildingId, id, a.Area, a.Price);
    }

    [Fact]
    public async Task Levels_AreKeptByTheDeveloper_SiteSeesOnlyActive()
    {
        var (buildingId, _, _, _) = await FreeAsync();
        var content = await factory.CreateContentClientAsync();
        var manager = await factory.CreateManagerClientAsync();

        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/finish-levels",
            Level("rough", "Черновая", FinishPricing.PerM2, 300m), TestJson.Options)).StatusCode);
        Assert.Equal("invalid_finish_level_code", await CodeAsync(await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/finish-levels",
            Level("черн", "Черновая", FinishPricing.PerM2, 300m), TestJson.Options)));

        var rough = await ReadAsync<FinishLevelResponse>(await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/finish-levels",
            Level("list-rough", "Черновая", FinishPricing.PerM2, 300m), TestJson.Options));
        Assert.Equal(["Штукатурка", "Стяжка"], rough.Includes);
        Assert.Equal("finish_level_code_taken", await CodeAsync(await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/finish-levels",
            Level("list-rough", "Ещё", FinishPricing.Fixed, 1m), TestJson.Options)));
        var hidden = await ReadAsync<FinishLevelResponse>(await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/finish-levels",
            Level("list-old", "Снятый", FinishPricing.Fixed, 1000m, active: false), TestJson.Options));

        var guest = (await factory.CreateClient().GetFromJsonAsync<List<FinishLevelResponse>>($"/api/v1/buildings/{buildingId}/finish-levels", TestJson.Options))!;
        Assert.Contains(guest, l => l.Id == rough.Id);
        Assert.DoesNotContain(guest, l => l.Id == hidden.Id);
        var staff = (await content.GetFromJsonAsync<List<FinishLevelResponse>>($"/api/v1/buildings/{buildingId}/finish-levels", TestJson.Options))!;
        Assert.Contains(staff, l => l.Id == hidden.Id);
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().AnyAsync(a => a.EntityId == rough.Id && a.Action == "Created")));

        // Фото уровня: загружено — отдаётся сайту; снятого уровня гость не видит.
        using var form = new MultipartFormDataContent();
        var png = new ByteArrayContent(Convert.FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="));
        png.Headers.ContentType = new MediaTypeHeaderValue("image/png");
        form.Add(png, "file", "level.png");
        var withImage = await ReadAsync<FinishLevelResponse>(await content.PostAsync($"/api/v1/finish-levels/{rough.Id}/image", form));
        Assert.NotNull(withImage.ImageUrl);
        Assert.Equal(HttpStatusCode.OK, (await factory.CreateClient().GetAsync(withImage.ImageUrl)).StatusCode);
    }

    [Fact]
    public async Task Deal_PriceIsApartmentPlusFinish_ChangeRecalculatesSchedule_KeepsPaid()
    {
        var (buildingId, apartmentId, area, price) = await FreeAsync();
        var content = await factory.CreateContentClientAsync();
        var rough = await ReadAsync<FinishLevelResponse>(await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/finish-levels",
            Level("deal-rough", "Черновая", FinishPricing.PerM2, 250m), TestJson.Options));
        var turnkey = await ReadAsync<FinishLevelResponse>(await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/finish-levels",
            Level("deal-turnkey", "Под ключ", FinishPricing.Fixed, 90_000m), TestJson.Options));

        var manager = await factory.CreateManagerClientAsync();
        var customer = await BookingTests.CreateCustomerAsync(manager);
        var deal = await ReadAsync<DealResponse>(await manager.PostAsJsonAsync("/api/v1/deals",
            new CreateDealRequest(apartmentId, customer.Id, DealStage.Booking, null, null, null, rough.Id), TestJson.Options));
        var roughPrice = Math.Round(area * 250m, 0, MidpointRounding.AwayFromZero);
        Assert.Equal((rough.Id, "Черновая", roughPrice, price + roughPrice), (deal.FinishLevelId, deal.FinishName, deal.FinishPrice, deal.Price));

        await CreatePlanAsync(factory, deal.Id, start: Today);
        (await PayAsync(await factory.CreateAccountantClientAsync(), deal.Id, 7_000m)).EnsureSuccessStatusCode();

        var changed = await ReadAsync<DealResponse>(await manager.PutAsJsonAsync($"/api/v1/deals/{deal.Id}/finish",
            new SetDealFinishRequest(turnkey.Id, "Покупатель выбрал «под ключ»"), TestJson.Options));
        Assert.Equal((turnkey.Id, 90_000m, price + 90_000m), (changed.FinishLevelId, changed.FinishPrice, changed.Price));
        var schedule = await ReadAsync<ScheduleResponse>(await manager.GetAsync($"/api/v1/deals/{deal.Id}/schedule"));
        Assert.Equal(changed.FinalPrice, schedule.Total);
        Assert.Equal(7_000m, schedule.Paid);
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().AnyAsync(a => a.EntityId == deal.Id && a.Action == "FinishChanged")));

        // Без отделки — цена квартиры.
        var none = await ReadAsync<DealResponse>(await manager.PutAsJsonAsync($"/api/v1/deals/{deal.Id}/finish", new SetDealFinishRequest(null, null), TestJson.Options));
        Assert.Equal((null as Guid?, 0m, price), (none.FinishLevelId, none.FinishPrice, none.Price));
    }

    [Fact]
    public async Task Level_OfAnotherBuilding_OrWithdrawn_IsRefused()
    {
        var (buildingId, apartmentId, _, _) = await FreeAsync();
        var content = await factory.CreateContentClientAsync();
        var other = await factory.WithDbAsync(db => db.Buildings.Where(b => b.Id != buildingId).Select(b => b.Id).FirstAsync());
        var foreign = await ReadAsync<FinishLevelResponse>(await content.PostAsJsonAsync($"/api/v1/buildings/{other}/finish-levels",
            Level("foreign", "Чужая", FinishPricing.Fixed, 1000m), TestJson.Options));
        var withdrawn = await ReadAsync<FinishLevelResponse>(await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/finish-levels",
            Level("withdrawn", "Снята", FinishPricing.Fixed, 1000m, active: false), TestJson.Options));
        var manager = await factory.CreateManagerClientAsync();
        var customer = await BookingTests.CreateCustomerAsync(manager);
        foreach (var id in new[] { foreign.Id, withdrawn.Id })
            Assert.Equal("finish_level_not_available", await CodeAsync(await manager.PostAsJsonAsync("/api/v1/deals",
                new CreateDealRequest(apartmentId, customer.Id, null, null, null, null, id), TestJson.Options)));
    }

    [Fact]
    public async Task FinishChange_AfterContract_MakesAnnexWithWasAndNow_AndReportCountsByLevel()
    {
        var owner = await factory.CreateAdminClientAsync();
        await SetRequisitesAsync(owner);
        await SetDocumentSettingsAsync(owner);
        await SetPermitsAsync(owner);
        var manager = await factory.CreateManagerClientAsync();
        var scenario = await CreateDealAsync(factory);
        await SetIdentityAsync(manager, scenario);
        var dealBefore = (await manager.GetFromJsonAsync<DealResponse>($"/api/v1/deals/{scenario.DealId}", TestJson.Options))!;
        var buildingId = await BuildingOfAsync(dealBefore.ApartmentId);
        var content = await factory.CreateContentClientAsync();
        var whitebox = await ReadAsync<FinishLevelResponse>(await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/finish-levels",
            Level("annex-white", "Предчистовая", FinishPricing.Fixed, 40_000m), TestJson.Options));
        await CreatePlanAsync(factory, scenario.DealId, start: Today);

        var templates = await ReadAsync<List<ContractTemplateResponse>>(await owner.PostAsync("/api/v1/contract-templates/defaults", null));
        var equity = templates.First(t => t.Kind == ContractKind.Equity && t.Lang == "ru");
        var generated = await manager.PostAsJsonAsync($"/api/v1/deals/{scenario.DealId}/contracts", new GenerateContractRequest(equity.Id));
        Assert.True(generated.IsSuccessStatusCode, await generated.Content.ReadAsStringAsync());
        var annexesBefore = await factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters().CountAsync(d => d.DealId == scenario.DealId && d.Type == DocumentType.Annex));

        (await manager.PutAsJsonAsync($"/api/v1/deals/{scenario.DealId}/finish", new SetDealFinishRequest(whitebox.Id, "Выбор покупателя"), TestJson.Options)).EnsureSuccessStatusCode();
        var annexes = await factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters().Where(d => d.DealId == scenario.DealId && d.Type == DocumentType.Annex)
            .OrderByDescending(d => d.CreatedAt).Select(d => d.Snapshot).ToListAsync());
        Assert.Equal(annexesBefore + 1, annexes.Count);
        Assert.Equal("Предчистовая", JsonDocument.Parse(annexes[0]!).RootElement.GetProperty("Finish").GetString());

        var reportResponse = await owner.GetAsync($"/api/v1/deals/finish-sales?buildingId={buildingId}");
        Assert.True(reportResponse.IsSuccessStatusCode, await reportResponse.Content.ReadAsStringAsync());
        var report = (await reportResponse.Content.ReadFromJsonAsync<List<FinishSalesRow>>(TestJson.Options))!;
        Assert.Contains(report, r => r.FinishLevelId == whitebox.Id && r.Deals >= 1 && r.FinishSum >= 40_000m);
    }

    private static async Task<string?> CodeAsync(HttpResponseMessage response)
    {
        var body = await response.Content.ReadAsStringAsync();
        try { return JsonDocument.Parse(body).RootElement.TryGetProperty("code", out var c) ? c.GetString() : null; }
        catch (JsonException) { return null; }
    }
}
