using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Ai;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.Entities;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Services;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Ai;

// Разбор ответа модели и перевод в формат генератора планировок — без базы и без модели.
public class Building3dMapperTests
{
    private const string Typical = """
        Вот данные:
        ```json
        {
          "floorsCount": {"value": 9, "sure": true, "note": "подпись на разрезе"},
          "firstResidentialFloor": {"value": 2, "sure": true},
          "apartmentsPerFloor": {"value": 8, "sure": true},
          "floorHeight": {"value": null, "sure": false, "note": "на плане нет разреза"},
          "apartments": [
            {"slot": 0, "rooms": {"value": 1, "sure": true}, "area": {"value": 45.2, "sure": true}},
            {"slot": 1, "rooms": {"value": 2, "sure": true}, "area": {"value": 64.5, "sure": true}},
            {"slot": 2, "rooms": {"value": 3, "sure": true}, "area": {"value": 88, "sure": true}},
            {"slot": 3, "rooms": {"value": 0, "sure": true}, "area": {"value": 30.4, "sure": true}},
            {"slot": 4, "rooms": {"value": 1, "sure": true}, "area": {"value": 44, "sure": true}},
            {"slot": 5, "rooms": {"value": 2, "sure": true}, "area": {"value": 66, "sure": true}},
            {"slot": 6, "rooms": {"value": 3, "sure": true}, "area": {"value": 90.6, "sure": true}},
            {"slot": 7, "rooms": {"value": 0, "sure": true}, "area": {"value": 32, "sure": true}}
          ],
          "warnings": []
        }
        ```
        """;

    [Fact]
    public void Parse_SureValues_KeptWithoutReview_MissingFlagged()
    {
        var p = Building3dMapper.Parse(Typical);

        Assert.Equal(new ProposedInt(9, false), p.FloorsCount);
        Assert.Equal(new ProposedInt(2, false), p.FirstResidentialFloor);
        Assert.Equal(new ProposedInt(8, false), p.ApartmentsPerFloor);
        // Нет высоты этажа — пусто и «проверьте вручную», а не 3,0 «по умолчанию».
        Assert.Null(p.FloorHeight.Value);
        Assert.True(p.FloorHeight.NeedsReview);
        Assert.Equal("на плане нет разреза", p.FloorHeight.Note);
        Assert.Equal(8, p.Apartments.Count);
        Assert.All(p.Apartments, a => Assert.False(a.Rooms.NeedsReview || a.Area.NeedsReview));
        Assert.Equal(Enumerable.Range(0, 8), p.Apartments.Select(a => a.Slot));
    }

    [Fact]
    public void Parse_Unsure_OutOfRange_Contradictory_AndMismatchedCount_AreFlagged()
    {
        const string raw = """
            {"floorsCount": {"value": 120, "sure": true},
             "apartmentsPerFloor": {"value": 4, "sure": true},
             "floorHeight": 3.1,
             "apartments": [
               {"slot": 1, "rooms": {"value": 3, "sure": true}, "area": {"value": 30, "sure": true}},
               {"slot": 0, "rooms": {"value": 2, "sure": false, "note": "подпись размыта"}, "area": {"value": "61,5", "sure": true}}
             ]}
            """;
        var p = Building3dMapper.Parse(raw);

        // Вне границ — без значения (не подставляем «примерно»).
        Assert.Null(p.FloorsCount.Value);
        Assert.True(p.FloorsCount.NeedsReview);
        // Голое число без «sure» — значение есть, но на проверку.
        Assert.Equal(new ProposedDecimal(3.1m, true, "Модель не уверена — проверьте"), p.FloorHeight);
        // Нет первого жилого этажа — на проверку.
        Assert.Null(p.FirstResidentialFloor.Value);
        Assert.True(p.FirstResidentialFloor.NeedsReview);
        // Порядок по slot; неуверенное — на проверку с пояснением модели.
        Assert.Equal(new ProposedInt(2, true, "подпись размыта"), p.Apartments[0].Rooms);
        Assert.Equal(61.5m, p.Apartments[0].Area.Value);
        // 3 комнаты на 30 м² — противоречие: оба поля на проверку, значения видны.
        Assert.True(p.Apartments[1].Rooms.NeedsReview && p.Apartments[1].Area.NeedsReview);
        Assert.Equal(3, p.Apartments[1].Rooms.Value);
        // На плане 2 квартиры, в описании 4.
        Assert.True(p.ApartmentsPerFloor.NeedsReview);
        Assert.Contains("На плане 2", p.ApartmentsPerFloor.Note);
    }

    [Theory]
    [InlineData("")]
    [InlineData("Не могу прочитать план")]
    [InlineData("{ обрезанный")]
    public void Parse_Unreadable_EverythingToFillManually(string raw)
    {
        var p = Building3dMapper.Parse(raw);
        Assert.Null(p.FloorsCount.Value);
        Assert.True(p.FloorsCount.NeedsReview && p.ApartmentsPerFloor.NeedsReview && p.FloorHeight.NeedsReview);
        Assert.Empty(p.Apartments);
        Assert.Contains(Building3dMapper.Unreadable, p.Warnings);
        Assert.Null(Building3dMapper.ToPlanInput(p.Apartments, null));
    }

    [Fact]
    public void ToPlanInput_IsPlanGeneratorFormat_AndPlansHoldTheRules()
    {
        var p = Building3dMapper.Parse(Typical);
        var input = Building3dMapper.ToPlanInput(p.Apartments, null)!;

        // Тот же вид, что plans-golden.json: контур, глубина, площади и комнаты по слотам.
        Assert.True(input.FootprintEstimated);
        Assert.Equal(FloorPlanMath.Depth, input.Depth);
        Assert.Equal([45.2, 64.5, 88, 30.4, 44, 66, 90.6, 32], input.Areas);
        Assert.Equal([1, 2, 3, 0, 1, 2, 3, 0], input.Rooms);
        Assert.Equal(4, input.Footprint.Length);

        var units = PlanGenerator.Band(input.Footprint, input.Depth, input.Areas);
        Assert.Equal(input.Areas.Length, units.Count);
        for (var slot = 0; slot < units.Count; slot++)
        {
            var unit = units[slot];
            var plan = PlanGenerator.Generate(unit, input.Rooms[slot], slot);
            Assert.InRange(unit.Area, input.Areas[slot] * 0.99, input.Areas[slot] * 1.01);
            Assert.InRange(plan.Rooms.Sum(r => r.Area), input.Areas[slot] * 0.99, input.Areas[slot] * 1.01);
            Assert.Contains(plan.Rooms, r => r.Key == "hall");
        }

        // Квартира без площади — превью не строится, пока человек её не заполнит.
        var missing = p.Apartments.Select((a, i) => i == 2 ? a with { Area = new ProposedDecimal(null, true) } : a).ToList();
        Assert.Null(Building3dMapper.ToPlanInput(missing, null));
        // Контур дома, если он задан, берётся как есть.
        double[][] ring = [[0, 0], [40, 0], [40, 20], [0, 20]];
        var own = Building3dMapper.ToPlanInput(p.Apartments, ring)!;
        Assert.False(own.FootprintEstimated);
        Assert.Equal(ring, own.Footprint);
    }

    [Theory]
    [InlineData(60)]
    [InlineData(150)]
    [InlineData(420)]
    [InlineData(1200)]
    public void RectFootprint_BandAreaMatchesTotal(double total)
    {
        var (ring, depth) = Building3dMapper.RectFootprint(total, FloorPlanMath.Depth);
        var units = PlanGenerator.Band(ring, depth, [total / 2, total / 2]);
        Assert.InRange(units.Sum(u => u.Area), total * 0.98, total * 1.02);
    }
}

// Модель подменена: доступ, лимиты, «ничего без подтверждения человека».
public class Building3dFactory : SitoraApiFactory
{
    public FakeFloorPlanReader Reader { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        base.ConfigureWebHost(builder);
        builder.UseSetting("Claude:ApiKey", "test-key-not-real");
        builder.UseSetting("Claude:Building3dDailyLimit", "3");
        builder.ConfigureTestServices(services => services.AddSingleton<IFloorPlanReader>(Reader));
    }
}

public class Building3dAssistantTests(Building3dFactory factory) : IClassFixture<Building3dFactory>
{
    private static readonly byte[] PngBytes = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 1, 2, 3, 4];

    public const string Reply = """
        {"floorsCount": {"value": 5, "sure": true}, "firstResidentialFloor": {"value": 1, "sure": true},
         "apartmentsPerFloor": {"value": 2, "sure": true}, "floorHeight": {"value": 3.0, "sure": false, "note": "по фото"},
         "apartments": [{"slot": 0, "rooms": {"value": 2, "sure": true}, "area": {"value": 64, "sure": true}},
                        {"slot": 1, "rooms": {"value": 1, "sure": true}, "area": {"value": 44, "sure": true}}]}
        """;

    public static MultipartFormDataContent Form(string? description = "Дом на 5 этажей", int files = 1)
    {
        var form = new MultipartFormDataContent();
        for (var i = 0; i < files; i++)
        {
            var file = new ByteArrayContent(PngBytes);
            file.Headers.ContentType = new MediaTypeHeaderValue("image/png");
            form.Add(file, "files", $"plan{i}.png");
        }
        if (description is not null)
            form.Add(new StringContent(description), "description");
        return form;
    }

    private async Task<Guid> NewBuildingAsync()
    {
        var owner = await factory.CreateAdminClientAsync();
        var b = await TestScenarios.ReadAsync<BuildingResponse>(await owner.PostAsJsonAsync("/api/v1/buildings",
            new SaveBuildingRequest($"Новый дом {Guid.NewGuid():N}"[..20], "Хонаи нав", "ул. Новая, 1", 10, null, null)));
        return b.Id;
    }

    private Task<(int Floors, int Apartments)> CountAsync(Guid buildingId) => factory.WithDbAsync(async db =>
        (await db.Floors.IgnoreQueryFilters().CountAsync(f => f.BuildingId == buildingId),
         await db.Apartments.IgnoreQueryFilters().CountAsync(a => a.Floor.BuildingId == buildingId)));

    private static ApplyBuilding3dRequest Request(bool confirmed) =>
        new(5, 1, 3.0m, 9000m, null, [new ApplyApartment(0, 2, 64m), new ApplyApartment(1, 1, 44m)], confirmed);

    [Fact]
    public async Task Analyze_ReturnsProposal_WritesNothing_ApplyNeedsConfirmation()
    {
        var buildingId = await NewBuildingAsync();
        // Как после формы «Новый дом» в CRM: пустые этажи 1–10 уже есть.
        await factory.WithDbAsync(async db =>
        {
            db.Floors.AddRange(Enumerable.Range(1, 10).Select(n => new Floor { BuildingId = buildingId, Number = n }));
            await db.SaveChangesAsync();
        });
        factory.Reader.Reply = Reply;
        var content = await factory.CreateContentClientAsync();

        var proposal = await TestScenarios.ReadAsync<Building3dProposal>(
            await content.PostAsync($"/api/v1/buildings/{buildingId}/assistant-3d/analyze", Form()));

        Assert.Equal(5, proposal.FloorsCount.Value);
        Assert.True(proposal.FloorHeight.NeedsReview);
        Assert.Equal([64.0, 44.0], proposal.Plan!.Areas);
        Assert.Equal([2, 1], proposal.Plan.Rooms);
        Assert.Equal("Дом на 5 этажей", factory.Reader.LastDescription);
        Assert.Equal(1, factory.Reader.LastFileCount);
        // Разбор ничего не сохраняет в дом.
        Assert.Equal((10, 0), await CountAsync(buildingId));

        // Без подтверждения человека — ничего.
        var unconfirmed = await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/assistant-3d/apply", Request(false));
        Assert.Equal(HttpStatusCode.UnprocessableEntity, unconfirmed.StatusCode);
        Assert.Equal((10, 0), await CountAsync(buildingId));

        // С подтверждением: 5 этажей × 2 квартиры, дом скрыт с сайта до явной публикации.
        var applied = await TestScenarios.ReadAsync<ApplyBuilding3dResult>(
            await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/assistant-3d/apply", Request(true)));
        Assert.Equal((5, 10, false), (applied.FloorsCreated, applied.ApartmentsCreated, applied.IsPublished));
        Assert.Equal((5, 10), await CountAsync(buildingId));
        await factory.WithDbAsync(async db =>
        {
            var b = await db.Buildings.IgnoreQueryFilters().SingleAsync(x => x.Id == buildingId);
            Assert.False(b.IsPublished);
            Assert.Equal((5, 3.0m), (b.FloorsCount, b.FloorHeight));
            var apts = await db.Apartments.IgnoreQueryFilters().Where(a => a.Floor.BuildingId == buildingId).ToListAsync();
            Assert.All(apts, a => Assert.Equal(a.PlanSlot == 0 ? 64m : 44m, a.Area));
            Assert.Equal(Enumerable.Range(1, 10), apts.Select(a => a.Number).Order());
            Assert.True(await db.AuditLogs.IgnoreQueryFilters().AnyAsync(l => l.EntityId == buildingId && l.Action == Building3dAssistant.AppliedAction));
            Assert.True(await db.AuditLogs.IgnoreQueryFilters().AnyAsync(l => l.EntityId == buildingId && l.Action == Building3dAssistant.AnalyzedAction));
        });

        // Повторно — только новый дом.
        Assert.Equal(HttpStatusCode.Conflict,
            (await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/assistant-3d/apply", Request(true))).StatusCode);
    }

}

// Отдельная фабрика (своя база): суточный лимит не зависит от порядка тестов.
public class Building3dLimitFactory : Building3dFactory;

public class Building3dAccessTests(Building3dLimitFactory factory) : IClassFixture<Building3dLimitFactory>
{
    private static MultipartFormDataContent Form(string? description = "Дом на 5 этажей", int files = 1) => Building3dAssistantTests.Form(description, files);

    private async Task<Guid> NewBuildingAsync()
    {
        var owner = await factory.CreateAdminClientAsync();
        var b = await TestScenarios.ReadAsync<BuildingResponse>(await owner.PostAsJsonAsync("/api/v1/buildings",
            new SaveBuildingRequest($"Новый дом {Guid.NewGuid():N}"[..20], "Хонаи нав", "ул. Новая, 1", 10, null, null)));
        return b.Id;
    }

    [Fact]
    public async Task Access_RolesAndLimits()
    {
        var buildingId = await NewBuildingAsync();
        factory.Reader.Reply = Building3dAssistantTests.Reply;
        var url = $"/api/v1/buildings/{buildingId}/assistant-3d/analyze";

        // Менеджер и бухгалтер — нет; чужой или несуществующий дом — 404.
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateManagerClientAsync()).PostAsync(url, Form())).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateAccountantClientAsync()).PostAsync(url, Form())).StatusCode);
        var owner = await factory.CreateAdminClientAsync();
        Assert.Equal(HttpStatusCode.NotFound,
            (await owner.PostAsync($"/api/v1/buildings/{Guid.NewGuid()}/assistant-3d/analyze", Form())).StatusCode);

        // Пустой запрос и больше 5 файлов — 422, к модели не обращаемся.
        var calls = factory.Reader.Calls;
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.PostAsync(url, Form("  ", 0))).StatusCode);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.PostAsync(url, Form(null, 6))).StatusCode);
        Assert.Equal(calls, factory.Reader.Calls);

        // Суточный лимит организации (в тесте 3): дальше — 429, модель не вызывается.
        var used = await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().CountAsync(l => l.Action == Building3dAssistant.AnalyzedAction));
        for (var i = used; i < 3; i++)
            Assert.Equal(HttpStatusCode.OK, (await owner.PostAsync(url, Form())).StatusCode);
        calls = factory.Reader.Calls;
        Assert.Equal(HttpStatusCode.TooManyRequests, (await owner.PostAsync(url, Form())).StatusCode);
        Assert.Equal(calls, factory.Reader.Calls);
    }
}

public class FakeFloorPlanReader : IFloorPlanReader
{
    private int _calls;
    public string Reply { get; set; } = "{}";
    public string? LastDescription { get; private set; }
    public int LastFileCount { get; private set; }
    public int Calls => _calls;

    public Task<string> ReadAsync(IReadOnlyList<AiFile> files, string? description, CancellationToken ct = default)
    {
        Interlocked.Increment(ref _calls);
        LastDescription = description;
        LastFileCount = files.Count;
        return Task.FromResult(Reply);
    }
}
