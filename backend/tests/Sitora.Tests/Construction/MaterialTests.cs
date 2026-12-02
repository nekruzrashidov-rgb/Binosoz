using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Materials;
using Sitora.Domain.Enums;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Construction;

// Стройматериалы квартир: контент пишет, владелец/админ объекта/бухгалтер видят итоги по этажу и дому, покупатель —
// только свою квартиру и без цены; чужая квартира, дом и организация — 404; изменения пишутся в AuditLog.
public class MaterialTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private static readonly byte[] PngBytes = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 1, 2, 3, 4];

    [Fact]
    public async Task Content_CreatesUpdatesAndDeletes_PhotoIsServed_AndWritesAudit()
    {
        var apartment = await factory.FindFreeApartmentAsync();
        var content = await factory.CreateContentClientAsync();

        var created = await CreateAsync(content, apartment, "  Кирпич  ", MaterialUnit.Piece, 120.5m, 3.35m);
        Assert.Equal(("Кирпич", 120.5m, 3.35m, 403.68m), (created.Name, created.Quantity, created.PricePerUnit, created.Amount));
        Assert.Null(created.PhotoUrl);

        var url = $"/api/v1/apartments/{apartment}/materials/{created.Id}";
        var updated = await TestScenarios.ReadAsync<MaterialResponse>(await content.PutAsJsonAsync(url,
            new SaveMaterialRequest("Кирпич", MaterialUnit.Piece, 100m, 4m, Currency.USD), TestJson.Options));
        Assert.Equal((400m, Currency.USD), (updated.Amount, updated.Currency));

        var first = await TestScenarios.ReadAsync<MaterialResponse>(await content.PostAsync(url + "/photo", PhotoForm(PngBytes, "кирпич.png")));
        var image = await factory.CreateClient().GetAsync(first.PhotoUrl);
        Assert.Equal((HttpStatusCode.OK, "image/png"), (image.StatusCode, image.Content.Headers.ContentType?.MediaType));
        Assert.Equal(PngBytes, await image.Content.ReadAsByteArrayAsync());
        // Замена фото: по ссылке — уже новое.
        byte[] second = [.. PngBytes, 9];
        var replaced = await TestScenarios.ReadAsync<MaterialResponse>(await content.PostAsync(url + "/photo", PhotoForm(second, "кирпич.png")));
        Assert.Equal(second, await factory.CreateClient().GetByteArrayAsync(replaced.PhotoUrl));
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await content.PostAsync(url + "/photo", PhotoForm("<script>"u8.ToArray(), "x.png"))).StatusCode);

        Assert.Equal(HttpStatusCode.NoContent, (await content.DeleteAsync(url)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await content.DeleteAsync(url)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await factory.CreateClient().GetAsync(replaced.PhotoUrl)).StatusCode);

        var actions = await factory.WithDbAsync(db => db.AuditLogs
            .Where(l => l.Entity == "ConstructionMaterial" && l.EntityId == created.Id).OrderBy(l => l.CreatedAt).Select(l => l.Action).ToListAsync());
        Assert.Equal(["Created", "Updated", "Uploaded", "Uploaded", "Deleted"], actions);
    }

    [Fact]
    public async Task Customer_SeesOwnApartmentWithoutPrice_ForeignIs404()
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        var mine = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == deal.DealId).Select(d => d.ApartmentId).SingleAsync());
        var foreign = await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id != mine && !db.Deals.Any(d => d.ApartmentId == a.Id)).Select(a => a.Id).FirstAsync());
        var content = await factory.CreateContentClientAsync();
        var material = await CreateAsync(content, mine, "Ламинат", MaterialUnit.SquareMeter, 54.5m, 180m);
        await CreateAsync(content, foreign, "Чужой материал", MaterialUnit.Kilogram, 1m, 1m);
        (await content.PostAsync($"/api/v1/apartments/{mine}/materials/{material.Id}/photo", PhotoForm(PngBytes, "a.png"))).EnsureSuccessStatusCode();

        var customer = await factory.CreateCustomerClientAsync(deal.Phone);
        var response = await customer.GetAsync($"/api/v1/apartments/{mine}/materials");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        // В той же квартире могут лежать материалы других тестов класса: своя строка — по id.
        var row = json.RootElement.EnumerateArray().Single(x => x.GetProperty("id").GetGuid() == material.Id);
        Assert.Equal(["id", "name", "photoUrl", "quantity", "unit"], row.EnumerateObject().Select(p => p.Name).Order(StringComparer.Ordinal));
        Assert.Equal(("Ламинат", 54.5m), (row.GetProperty("name").GetString(), row.GetProperty("quantity").GetDecimal()));
        Assert.Equal(HttpStatusCode.OK, (await factory.CreateClient().GetAsync(row.GetProperty("photoUrl").GetString())).StatusCode);

        // Чужая и несуществующая квартира — одинаково 404; итоги и запись покупателю закрыты.
        Assert.Equal(HttpStatusCode.NotFound, (await customer.GetAsync($"/api/v1/apartments/{foreign}/materials")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await customer.GetAsync($"/api/v1/apartments/{Guid.NewGuid()}/materials")).StatusCode);
        var building = await BuildingOfAsync(mine);
        Assert.Equal(HttpStatusCode.Forbidden, (await customer.GetAsync($"/api/v1/buildings/{building}/materials")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await customer.DeleteAsync($"/api/v1/apartments/{mine}/materials/{material.Id}")).StatusCode);

        // Отменённая сделка доступа не даёт.
        await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == deal.DealId).ExecuteUpdateAsync(s => s.SetProperty(d => d.Stage, DealStage.Cancelled)));
        Assert.Equal(HttpStatusCode.NotFound, (await customer.GetAsync($"/api/v1/apartments/{mine}/materials")).StatusCode);
    }

    [Fact]
    public async Task Reports_SumByFloorAndBuilding_AndFilterByApartment()
    {
        var owner = await factory.CreateAdminClientAsync();
        var building = await CreateBuildingAsync(owner);
        var floor1 = await CreateFloorAsync(owner, building, 1);
        var floor2 = await CreateFloorAsync(owner, building, 2);
        var a1 = await CreateApartmentAsync(owner, floor1, 1);
        var a2 = await CreateApartmentAsync(owner, floor1, 2);
        var a3 = await CreateApartmentAsync(owner, floor2, 3);
        var accountant = await factory.CreateAccountantClientAsync();

        // Пусто — пустые списки, а не ошибка.
        var empty = await GetBuildingAsync(accountant, building);
        Assert.Empty(empty.Floors);
        Assert.Empty(empty.Cost);

        await CreateAsync(owner, a1, "Цемент", MaterialUnit.Kilogram, 100m, 1.5m);
        await CreateAsync(owner, a2, "цемент", MaterialUnit.Kilogram, 50.25m, 2m);
        await CreateAsync(owner, a3, "Цемент", MaterialUnit.Kilogram, 10m, 1m);
        await CreateAsync(owner, a3, "Окно", MaterialUnit.Piece, 2m, 250m, Currency.USD);

        var total = await GetBuildingAsync(accountant, building);
        Assert.Equal([1, 2], total.Floors.Select(f => f.Number));
        var cement = total.Totals.Single(t => t.Unit == MaterialUnit.Kilogram);
        Assert.Equal((160.25m, 260.5m), (cement.Quantity, cement.Amount));
        // Валюты не складываются.
        Assert.Equal([new MaterialCost(Currency.TJS, 260.5m), new MaterialCost(Currency.USD, 500m)], total.Cost);

        var first = total.Floors[0];
        Assert.Equal([a1, a2], first.Apartments.Select(a => a.ApartmentId));
        Assert.Equal([new MaterialCost(Currency.TJS, 250.5m)], first.Cost);
        Assert.Equal((150.25m, 250.5m), (first.Totals.Single().Quantity, first.Totals.Single().Amount));
        Assert.Equal([new MaterialCost(Currency.TJS, 150m)], first.Apartments[0].Cost);

        var onlySecond = await GetBuildingAsync(owner, building, a2);
        Assert.Equal([a2], onlySecond.Floors.Single().Apartments.Select(a => a.ApartmentId));
        Assert.Equal([new MaterialCost(Currency.TJS, 100.5m)], onlySecond.Cost);

        var byFloor = await accountant.GetFromJsonAsync<FloorMaterials>($"/api/v1/floors/{floor2}/materials", TestJson.Options);
        Assert.Equal((2, 2), (byFloor!.Number, byFloor.Apartments.Single().Materials.Count));
        var floorFiltered = await accountant.GetFromJsonAsync<FloorMaterials>($"/api/v1/floors/{floor1}/materials?apartmentId={a1}", TestJson.Options);
        Assert.Equal([a1], floorFiltered!.Apartments.Select(a => a.ApartmentId));

        // Квартира другого этажа или дома — 404.
        Assert.Equal(HttpStatusCode.NotFound, (await accountant.GetAsync($"/api/v1/floors/{floor1}/materials?apartmentId={a3}")).StatusCode);
        var elsewhere = await factory.WithDbAsync(db => db.Apartments.Where(a => a.BuildingId != building).Select(a => a.Id).FirstAsync());
        Assert.Equal(HttpStatusCode.NotFound, (await accountant.GetAsync($"/api/v1/buildings/{building}/materials?apartmentId={elsewhere}")).StatusCode);
    }

    [Fact]
    public async Task Access_ByRole_ForeignBuildingAndOrganization404()
    {
        var owner = await factory.CreateAdminClientAsync();
        var building = await CreateBuildingAsync(owner);
        var floor = await CreateFloorAsync(owner, building, 1);
        var apartment = await CreateApartmentAsync(owner, floor, 1);
        var neighbour = await CreateBuildingAsync(owner);
        var material = await CreateAsync(owner, apartment, "Плитка", MaterialUnit.SquareMeter, 10m, 90m);
        var list = $"/api/v1/apartments/{apartment}/materials";
        var one = $"{list}/{material.Id}";
        var save = new SaveMaterialRequest("Захват", MaterialUnit.Piece, 1m, 1m);

        // Контент пишет и читает по квартире, итоги по дому — не его раздел.
        var content = await factory.CreateContentClientAsync();
        Assert.Equal(HttpStatusCode.OK, (await content.GetAsync(list)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await content.GetAsync($"/api/v1/buildings/{building}/materials")).StatusCode);
        // Бухгалтер только смотрит.
        var accountant = await factory.CreateAccountantClientAsync();
        Assert.Equal(HttpStatusCode.OK, (await accountant.GetAsync(list)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await accountant.PostAsJsonAsync(list, save, TestJson.Options)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await accountant.DeleteAsync(one)).StatusCode);
        // Менеджеру раздел закрыт, гостю нужен вход.
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateManagerClientAsync()).GetAsync(list)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await factory.CreateClient().GetAsync(list)).StatusCode);

        // Админ соседнего дома и владелец другой организации — 404 на всех адресах.
        var email = $"object-{Guid.NewGuid():N}@sitora.local";
        (await owner.PostAsJsonAsync("/api/v1/users", new CreateUserRequest(email, "Админ соседнего дома", "ObjectAdmin", null, null, [neighbour]))).EnsureSuccessStatusCode();
        foreach (var other in new[] { await factory.CreateStaffClientAsync(email), await CreateOwnerOfOrganizationBAsync() })
        {
            Assert.Equal(HttpStatusCode.NotFound, (await other.GetAsync(list)).StatusCode);
            Assert.Equal(HttpStatusCode.NotFound, (await other.GetAsync($"/api/v1/buildings/{building}/materials")).StatusCode);
            Assert.Equal(HttpStatusCode.NotFound, (await other.GetAsync($"/api/v1/floors/{floor}/materials")).StatusCode);
            Assert.Equal(HttpStatusCode.NotFound, (await other.PostAsJsonAsync(list, save, TestJson.Options)).StatusCode);
            Assert.Equal(HttpStatusCode.NotFound, (await other.PutAsJsonAsync(one, save, TestJson.Options)).StatusCode);
            Assert.Equal(HttpStatusCode.NotFound, (await other.PostAsync(one + "/photo", PhotoForm(PngBytes, "a.png"))).StatusCode);
            Assert.Equal(HttpStatusCode.NotFound, (await other.DeleteAsync(one)).StatusCode);
        }
        // Материал по адресу другой квартиры — 404.
        var second = await CreateApartmentAsync(owner, floor, 2);
        Assert.Equal(HttpStatusCode.NotFound, (await owner.DeleteAsync($"/api/v1/apartments/{second}/materials/{material.Id}")).StatusCode);
        Assert.Equal("Плитка", await factory.WithDbAsync(db => db.ConstructionMaterials.Where(m => m.Id == material.Id).Select(m => m.Name).SingleAsync()));
    }

    [Theory]
    [InlineData(" ", 1, 1)]
    [InlineData("Песок", 0, 1)]
    [InlineData("Песок", 0.0001, 1)]
    [InlineData("Песок", 2000000, 1)]
    [InlineData("Песок", 1, -1)]
    public async Task Create_ChecksNameQuantityAndPrice(string name, double quantity, double price)
    {
        var content = await factory.CreateContentClientAsync();
        var response = await content.PostAsJsonAsync($"/api/v1/apartments/{await factory.FindFreeApartmentAsync()}/materials",
            new SaveMaterialRequest(name, MaterialUnit.CubicMeter, (decimal)quantity, (decimal)price), TestJson.Options);
        Assert.True(response.StatusCode is HttpStatusCode.UnprocessableEntity or HttpStatusCode.BadRequest, response.StatusCode.ToString());
    }

    private static async Task<MaterialResponse> CreateAsync(HttpClient client, Guid apartment, string name, MaterialUnit unit, decimal quantity,
        decimal price, Currency currency = Currency.TJS) =>
        await TestScenarios.ReadAsync<MaterialResponse>(await client.PostAsJsonAsync($"/api/v1/apartments/{apartment}/materials",
            new SaveMaterialRequest(name, unit, quantity, price, currency), TestJson.Options));

    private static async Task<BuildingMaterialsResponse> GetBuildingAsync(HttpClient client, Guid building, Guid? apartment = null) =>
        (await client.GetFromJsonAsync<BuildingMaterialsResponse>(
            $"/api/v1/buildings/{building}/materials{(apartment is null ? "" : $"?apartmentId={apartment}")}", TestJson.Options))!;

    private static async Task<Guid> CreateBuildingAsync(HttpClient owner) =>
        (await TestScenarios.ReadAsync<BuildingResponse>(await owner.PostAsJsonAsync("/api/v1/buildings",
            new SaveBuildingRequest($"Дом материалов {Guid.NewGuid():N}"[..24], "Хона", "ул. Строителей, 2", 9, null, null)))).Id;

    private static async Task<Guid> CreateFloorAsync(HttpClient owner, Guid building, int number) =>
        (await TestScenarios.ReadAsync<FloorResponse>(await owner.PostAsJsonAsync("/api/v1/floors", new CreateFloorRequest(building, number, null)))).Id;

    private static async Task<Guid> CreateApartmentAsync(HttpClient owner, Guid floor, int number) =>
        (await TestScenarios.ReadAsync<ApartmentResponse>(await owner.PostAsJsonAsync("/api/v1/apartments",
            new CreateApartmentRequest(floor, number, 2, 60m, 8000m, number)))).Id;

    private Task<Guid> BuildingOfAsync(Guid apartment) =>
        factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == apartment).Select(a => a.Floor.BuildingId).SingleAsync());

    private static MultipartFormDataContent PhotoForm(byte[] bytes, string fileName)
    {
        var file = new ByteArrayContent(bytes);
        file.Headers.ContentType = new MediaTypeHeaderValue("application/octet-stream");
        return new MultipartFormDataContent { { file, "file", fileName } };
    }

    private async Task<HttpClient> CreateOwnerOfOrganizationBAsync()
    {
        var platform = await factory.CreateSuperAdminClientAsync();
        var slug = $"m-{Guid.NewGuid():N}"[..20];
        var ownerEmail = $"owner-{slug}@b.test";
        (await platform.PostAsJsonAsync("/api/v1/platform/organizations", new CreateOrganizationRequest("Застройщик B", slug, ownerEmail, "Владелец B"))).EnsureSuccessStatusCode();
        return await factory.CreateStaffClientAsync(ownerEmail);
    }
}
