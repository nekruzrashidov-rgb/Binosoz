using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.Entities;
using Sitora.Tests.Infrastructure;
using Sitora.WebApi.Maintenance;

namespace Sitora.Tests.Catalog;

// Параметры дома для 3D-тура (PROMPT_3D_ZINDA, PR А): поля в базе, а не в коде; окна и их стороны — из геометрии планировки;
// разовая команда --fill-tour-defaults заполняет только пустое.
public class BuildingTourTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private async Task<BuildingResponse> BlockAsync(string code)
    {
        var list = await factory.CreateClient().GetFromJsonAsync<PagedResult<BuildingResponse>>(
            "/api/v1/buildings?organization=nekruz&pageSize=100", TestJson.Options);
        return list!.Items.Single(b => b.BlockCode == code);
    }

    private static object FullTour(int azimuth = 180) => new
    {
        facadeAzimuthDeg = azimuth, entrancesCount = 1, liftsPerEntrance = 2, freightLiftsPerEntrance = 1, stairType = "Enclosed",
        corridorHasWindow = true, ceilingHeightM = 3.0m, parkingUnderground = true, parkingSpaces = 56, parkingEntranceSide = "S",
        groundFloorCommercial = true
    };

    [Fact]
    public async Task Owner_SavesTour_GuestSeesIt_ChangeResetsVerified_AuditWritten()
    {
        var block = await BlockAsync("B");
        var owner = await factory.CreateAdminClientAsync();
        var guest = factory.CreateClient();

        // Сид: длина коридора — из контура (оценка), подъезды и лифты — по форме «Мавҷ» (решение владельца 25.12); остального нет.
        var before = await guest.GetFromJsonAsync<JsonElement>($"/api/v1/buildings/{block.Id}");
        var corridor = before.GetProperty("tour").GetProperty("corridorLengthM").GetDecimal();
        Assert.InRange(corridor, 10m, 400m);
        Assert.Equal(4, before.GetProperty("tour").GetProperty("liftsPerEntrance").GetInt32());
        Assert.False(before.GetProperty("tour").TryGetProperty("stairType", out _));

        Assert.Equal(HttpStatusCode.OK, (await owner.PutAsJsonAsync($"/api/v1/buildings/{block.Id}/tour", FullTour())).StatusCode);
        var tour = (await guest.GetFromJsonAsync<JsonElement>($"/api/v1/buildings/{block.Id}")).GetProperty("tour");
        Assert.Equal(2, tour.GetProperty("liftsPerEntrance").GetInt32());
        Assert.Equal(1, tour.GetProperty("freightLiftsPerEntrance").GetInt32());
        Assert.Equal("Enclosed", tour.GetProperty("stairType").GetString());
        Assert.Equal("S", tour.GetProperty("parkingEntranceSide").GetString());
        Assert.Equal(3.0m, tour.GetProperty("ceilingHeightM").GetDecimal());
        Assert.False(tour.TryGetProperty("verifiedAt", out _));
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.AnyAsync(a => a.EntityId == block.Id && a.Action == "TourDataUpdated")));

        // «Проверено» — отметка есть; новое изменение её снимает.
        Assert.Equal(HttpStatusCode.OK, (await owner.PostAsync($"/api/v1/buildings/{block.Id}/tour/verify", null)).StatusCode);
        Assert.True((await owner.GetFromJsonAsync<JsonElement>($"/api/v1/buildings/{block.Id}")).GetProperty("tour").TryGetProperty("verifiedAt", out _));
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.AnyAsync(a => a.EntityId == block.Id && a.Action == "TourDataVerified")));
        Assert.Equal(HttpStatusCode.OK, (await owner.PutAsJsonAsync($"/api/v1/buildings/{block.Id}/tour", FullTour(90))).StatusCode);
        Assert.False((await owner.GetFromJsonAsync<JsonElement>($"/api/v1/buildings/{block.Id}")).GetProperty("tour").TryGetProperty("verifiedAt", out _));

        // Пустое — «не задано»: полей нет.
        Assert.Equal(HttpStatusCode.OK, (await owner.PutAsJsonAsync($"/api/v1/buildings/{block.Id}/tour", new { })).StatusCode);
        var cleared = (await guest.GetFromJsonAsync<JsonElement>($"/api/v1/buildings/{block.Id}")).GetProperty("tour");
        Assert.False(cleared.TryGetProperty("facadeAzimuthDeg", out _));
        Assert.False(cleared.TryGetProperty("parkingSpaces", out _));
    }

    [Fact]
    public async Task Tour_OnlyLeaders_Validated_UnknownBuilding404()
    {
        var block = await BlockAsync("C");
        Assert.Equal(HttpStatusCode.Unauthorized, (await factory.CreateClient().PutAsJsonAsync($"/api/v1/buildings/{block.Id}/tour", FullTour())).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateManagerClientAsync()).PutAsJsonAsync($"/api/v1/buildings/{block.Id}/tour", FullTour())).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateContentClientAsync()).PostAsync($"/api/v1/buildings/{block.Id}/tour/verify", null)).StatusCode);
        var owner = await factory.CreateAdminClientAsync();
        Assert.Equal(HttpStatusCode.NotFound, (await owner.PutAsJsonAsync($"/api/v1/buildings/{Guid.NewGuid()}/tour", FullTour())).StatusCode);

        foreach (var (body, message) in new (object, string)[]
                 {
                     (new { facadeAzimuthDeg = 360 }, "Азимут фасада — от 0 до 359°"),
                     (new { liftsPerEntrance = 40 }, "Пассажирских лифтов в подъезде — от 0 до 12"),
                     (new { ceilingHeightM = 1.5m }, "Высота потолка — от 2,4 до 6 м"),
                     (new { parkingSpaces = -1 }, "Машино-мест — от 0 до 5000"),
                 })
        {
            var r = await owner.PutAsJsonAsync($"/api/v1/buildings/{block.Id}/tour", body);
            Assert.True(r.StatusCode is HttpStatusCode.BadRequest or HttpStatusCode.UnprocessableEntity, r.StatusCode.ToString());
            Assert.Contains(message, await r.Content.ReadAsStringAsync());
        }
    }

    [Fact]
    public async Task Apartments_HaveWindows_SidesOnlyWithFacadeAzimuth()
    {
        var block = await BlockAsync("A");
        var guest = factory.CreateClient();
        var owner = await factory.CreateAdminClientAsync();
        var url = $"/api/v1/buildings/{block.Id}/apartments?pageSize=1000";

        // Без азимута фасада — число окон есть, сторон нет.
        Assert.Equal(HttpStatusCode.OK, (await owner.PutAsJsonAsync($"/api/v1/buildings/{block.Id}/tour", new { })).StatusCode);
        var plain = (await guest.GetFromJsonAsync<JsonElement>(url)).GetProperty("items").EnumerateArray().ToList();
        var flats = plain.Where(a => a.GetProperty("kind").GetString() is "Residential" or "Penthouse").ToList();
        Assert.NotEmpty(flats);
        Assert.All(flats, a =>
        {
            // Каждая жилая комната — с окном (правило генератора), значит окон не меньше комнат (студия — 1).
            Assert.True(a.GetProperty("windows").GetInt32() >= Math.Max(1, a.GetProperty("rooms").GetInt32()), a.ToString());
            Assert.False(a.TryGetProperty("windowSides", out _));
        });
        Assert.All(plain.Where(a => a.GetProperty("kind").GetString() is "Commercial" or "Parking"),
            a => Assert.False(a.TryGetProperty("windows", out _)));

        // С азимутом — стороны из N/E/S/W; поворот азимута на 180° меняет каждую сторону на противоположную.
        await owner.PutAsJsonAsync($"/api/v1/buildings/{block.Id}/tour", new { facadeAzimuthDeg = (int)BuildingTourMath.MainFacadeAzimuth(await ShapeAsync(block.Id)) });
        var sides = await SidesAsync(guest, url);
        Assert.All(sides.Values, s => Assert.All(s, x => Assert.Contains(x, new[] { "N", "E", "S", "W" })));
        Assert.Contains(sides.Values, s => s.Count >= 2);
        await owner.PutAsJsonAsync($"/api/v1/buildings/{block.Id}/tour", new { facadeAzimuthDeg = ((int)BuildingTourMath.MainFacadeAzimuth(await ShapeAsync(block.Id)) + 180) % 360 });
        var turned = await SidesAsync(guest, url);
        var opposite = new Dictionary<string, string> { ["N"] = "S", ["S"] = "N", ["E"] = "W", ["W"] = "E" };
        foreach (var (id, s) in sides)
            Assert.Equal(s.Select(x => opposite[x]).OrderBy(x => x), turned[id].OrderBy(x => x));

        // Одна квартира — те же поля.
        var one = sides.Keys.First();
        Assert.True((await guest.GetFromJsonAsync<JsonElement>($"/api/v1/apartments/{one}")).TryGetProperty("windowSides", out _));
    }

    [Fact]
    public void Sides_FollowSitePlan_NorthIsMinusY()
    {
        // Квадрат 20 × 20 без поворота: ребро y = 0 смотрит на север (−y), x = 20 — на восток.
        var b = new Building { FloorsCount = 10, Footprint = [[0, 0], [20, 0], [20, 20], [0, 20]] };
        Assert.Equal("N", BuildingTourMath.SideOf(0));
        Assert.Equal("E", BuildingTourMath.SideOf(80));
        Assert.Equal("W", BuildingTourMath.SideOf(-95));
        Assert.Contains(BuildingTourMath.MainFacadeAzimuth(b), new[] { 0d, 90d, 180d, 270d });
        var units = Enumerable.Range(0, 8).Select(i => new BuildingTourMath.UnitInput(Guid.NewGuid(), i, 2, 52m)).ToList();
        b.FacadeAzimuthDeg = (int)BuildingTourMath.MainFacadeAzimuth(b);
        var w = BuildingTourMath.ForFloor(b, 5, units);
        Assert.All(w, x => Assert.NotNull(x));
        Assert.Equal(new[] { "E", "N", "S", "W" }, w.SelectMany(x => x!.Sides!).Distinct().OrderBy(x => x));
        // Полоса квартир 6 м: внутренний контур 8 × 8 — коридор 32 м.
        Assert.Equal(32m, BuildingTourMath.CorridorLength(new Building { FloorsCount = 2, Footprint = [[0, 0], [20, 0], [20, 20], [0, 20]] }));
    }

    [Fact]
    public async Task FillTourDefaults_FillsOnlyEmpty_Idempotent_KeepsUserValues()
    {
        var a = await BlockAsync("A");
        var owner = await factory.CreateAdminClientAsync();
        // Руководитель уже задал лифты блока A — команда их не трогает.
        await owner.PutAsJsonAsync($"/api/v1/buildings/{a.Id}/tour", new { liftsPerEntrance = 4 });

        var first = await FillTourDefaultsCommand.RunWithResultAsync(factory.Services, new StringWriter());
        Assert.NotNull(first);
        Assert.Equal(new[] { "A", "B", "C" }, first!.Select(l => l.Block));
        Assert.DoesNotContain(first.Single(l => l.Block == "A").Filled, f => f.StartsWith("LiftsPerEntrance", StringComparison.Ordinal));

        var tour = (await factory.CreateClient().GetFromJsonAsync<JsonElement>($"/api/v1/buildings/{a.Id}")).GetProperty("tour");
        Assert.Equal(4, tour.GetProperty("liftsPerEntrance").GetInt32());
        Assert.Equal(1, tour.GetProperty("freightLiftsPerEntrance").GetInt32());
        Assert.Equal("S", tour.GetProperty("parkingEntranceSide").GetString());
        Assert.False(tour.TryGetProperty("verifiedAt", out _));
        var spots = await factory.WithDbAsync(db => db.Apartments.CountAsync(x => x.Floor.BuildingId == a.Id && x.Kind == Sitora.Domain.Enums.ApartmentKind.Parking));
        Assert.Equal(spots > 0 ? spots : FillTourDefaultsCommand.DefaultParkingSpaces, tour.GetProperty("parkingSpaces").GetInt32());
        var amenities = (await factory.CreateClient().GetFromJsonAsync<JsonElement>($"/api/v1/buildings/{a.Id}")).GetProperty("amenities").EnumerateArray().Select(x => x.GetString()).ToList();
        Assert.Contains("football_field", amenities);
        Assert.Contains("commercial_floor", amenities);
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.AnyAsync(x => x.EntityId == a.Id && x.Action == "TourDefaultsFilled")));

        var second = await FillTourDefaultsCommand.RunWithResultAsync(factory.Services, new StringWriter());
        Assert.All(second!, l => Assert.Empty(l.Filled));
    }

    private Task<Building> ShapeAsync(Guid id) => factory.WithDbAsync(db => db.Buildings.IgnoreQueryFilters().AsNoTracking().SingleAsync(b => b.Id == id));

    private static async Task<Dictionary<string, List<string>>> SidesAsync(HttpClient client, string url) =>
        (await client.GetFromJsonAsync<JsonElement>(url)).GetProperty("items").EnumerateArray()
        .Where(a => a.TryGetProperty("windowSides", out _))
        .ToDictionary(a => a.GetProperty("id").GetString()!, a => a.GetProperty("windowSides").EnumerateArray().Select(x => x.GetString()!).ToList());
}
