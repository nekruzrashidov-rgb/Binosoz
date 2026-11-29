using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Common;
using Sitora.Infrastructure.Data.Seed;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Catalog;

// Аудит 29.11: каталог сайта брал квартиры по одному запросу на этаж (66 запросов на ЖК). GET /buildings/{id}/apartments
// отдаёт все квартиры дома одним запросом — те же квартиры и поля, что сумма по этажам; скрытый дом гостю — 404.
public class BuildingApartmentsTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private readonly HttpClient _guest = factory.CreateClient();

    [Fact]
    public async Task OneRequest_ReturnsTheSameApartments_AsAllFloorsTogether()
    {
        var building = await SeededBuildingAsync();
        var floors = await GetAsync<PagedResult<FloorResponse>>($"/api/v1/buildings/{building.Id}/floors?pageSize=100");
        var byFloors = new List<ApartmentResponse>();
        foreach (var floor in floors.Items)
            byFloors.AddRange((await GetAsync<PagedResult<ApartmentResponse>>($"/api/v1/floors/{floor.Id}/apartments?pageSize=100")).Items);

        var all = await GetAsync<PagedResult<ApartmentResponse>>($"/api/v1/buildings/{building.Id}/apartments");

        Assert.Equal(byFloors.Count, all.TotalCount);
        Assert.Equal(byFloors.Count, all.Items.Count);
        Assert.Equal(1000, all.PageSize);
        Assert.Equal(byFloors.OrderBy(a => a.Id).ToList(), all.Items.OrderBy(a => a.Id).ToList());
        Assert.Equal(all.Items.OrderBy(a => a.FloorNumber).ThenBy(a => a.Number).Select(a => a.Id), all.Items.Select(a => a.Id));
    }

    [Fact]
    public async Task Paging_UpTo1000_AndSmallPagesAddUp()
    {
        var building = await SeededBuildingAsync();
        var big = await GetAsync<PagedResult<ApartmentResponse>>($"/api/v1/buildings/{building.Id}/apartments?pageSize=5000");
        Assert.Equal(1000, big.PageSize);

        var first = await GetAsync<PagedResult<ApartmentResponse>>($"/api/v1/buildings/{building.Id}/apartments?page=1&pageSize=100");
        var second = await GetAsync<PagedResult<ApartmentResponse>>($"/api/v1/buildings/{building.Id}/apartments?page=2&pageSize=100");
        Assert.Equal(big.TotalCount, first.TotalCount);
        Assert.Equal(big.Items.Take(200).Select(a => a.Id), first.Items.Concat(second.Items).Select(a => a.Id));
    }

    [Fact]
    public async Task OnlyCatalogFields_NoBuyerOrDeal()
    {
        var building = await SeededBuildingAsync();
        using var doc = JsonDocument.Parse(await _guest.GetStringAsync($"/api/v1/buildings/{building.Id}/apartments"));
        var names = doc.RootElement.GetProperty("items").EnumerateArray()
            .SelectMany(a => a.EnumerateObject().Select(p => p.Name.ToLowerInvariant())).Distinct().ToList();

        Assert.NotEmpty(names);
        Assert.DoesNotContain(names, n => n.Contains("customer") || n.Contains("deal") || n.Contains("booking")
            || n.Contains("phone") || n.Contains("passport") || n.Contains("manager"));
        Assert.Contains("floornumber", names);
    }

    [Fact]
    public async Task HiddenBuilding_GuestGets404_StaffStillSeesIt()
    {
        var building = await SeededBuildingAsync();
        var admin = await factory.CreateAdminClientAsync();
        var url = $"/api/v1/buildings/{building.Id}/apartments";
        try
        {
            (await admin.PutAsJsonAsync($"/api/v1/buildings/{building.Id}/published", new SetPublishedRequest(false))).EnsureSuccessStatusCode();

            var guest = await _guest.GetAsync(url);
            Assert.Equal(HttpStatusCode.NotFound, guest.StatusCode);
            Assert.Contains("Дом не найден", await guest.Content.ReadAsStringAsync());

            var staff = await admin.GetFromJsonAsync<PagedResult<ApartmentResponse>>(url, TestJson.Options);
            Assert.True(staff!.TotalCount > 0);
        }
        finally
        {
            (await admin.PutAsJsonAsync($"/api/v1/buildings/{building.Id}/published", new SetPublishedRequest(true))).EnsureSuccessStatusCode();
        }
    }

    [Fact]
    public async Task UnknownBuilding_Returns404()
    {
        var response = await _guest.GetAsync($"/api/v1/buildings/{Guid.NewGuid()}/apartments");
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private async Task<BuildingResponse> SeededBuildingAsync() =>
        (await GetAsync<PagedResult<BuildingResponse>>("/api/v1/buildings?organization=nekruz&pageSize=100"))
            .Items.Single(b => b.NameRu == CatalogSeeder.BuildingName);

    private async Task<T> GetAsync<T>(string url) => (await _guest.GetFromJsonAsync<T>(url, TestJson.Options))!;
}
