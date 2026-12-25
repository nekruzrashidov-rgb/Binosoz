using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data.Seed;
using Sitora.Infrastructure.Integrations;
using Sitora.Infrastructure.Services;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Catalog;

// «Проверка норм» в CRM: права, чужой дом, отчёт по дому, подъездам и квартирам, PDF на трёх языках.
public class NormsApiTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private Task<Guid> BlockAsync(string code) => factory.WithDbAsync(db => db.Buildings.Where(b => b.BlockCode == code).Select(b => b.Id).FirstAsync());

    [Fact]
    public async Task OnlyLeaders_SeeTheReport()
    {
        var id = await BlockAsync("A");
        foreach (var path in new[] { $"/api/v1/buildings/{id}/norms", $"/api/v1/buildings/{id}/norms/{Guid.NewGuid()}", $"/api/v1/buildings/{id}/norms.pdf" })
        {
            Assert.Equal(HttpStatusCode.Unauthorized, (await factory.CreateClient().GetAsync(path)).StatusCode);
            Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateManagerClientAsync()).GetAsync(path)).StatusCode);
        }
        var owner = await factory.CreateAdminClientAsync();
        Assert.Equal(HttpStatusCode.NotFound, (await owner.GetAsync($"/api/v1/buildings/{Guid.NewGuid()}/norms")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await owner.GetAsync($"/api/v1/buildings/{id}/norms/{Guid.NewGuid()}")).StatusCode);
    }

    [Fact]
    public async Task Report_CoversTheHouse_BothEntrances_AndEveryFlat()
    {
        var owner = await factory.CreateAdminClientAsync();
        foreach (var code in new[] { "A", "B", "C" })
        {
            var id = await BlockAsync(code);
            var r = (await owner.GetFromJsonAsync<NormReportResponse>($"/api/v1/buildings/{id}/norms"))!;
            var homes = await factory.WithDbAsync(db => db.Apartments.CountAsync(a => a.Floor.BuildingId == id && (a.Kind == ApartmentKind.Residential || a.Kind == ApartmentKind.Penthouse)));
            Assert.Equal(homes, r.Flats.Count);
            Assert.Equal([1, 2], r.Entrances.Select(e => e.Number));
            Assert.Equal(Norms.Current.Rules.Count, r.Rules.Count);
            // не проходит только солнце, и это видно в сводке и у самих квартир
            Assert.All(r.House.Concat(r.Entrances.SelectMany(e => e.Rows)), x => Assert.NotEqual(false, x.Ok));
            Assert.Equal(["sun"], r.FlatRules.Where(x => x.Failed > 0).Select(x => x.Key));
            Assert.Equal(r.FlatRules.Single(x => x.Key == "sun").Failed, r.Flats.Count(f => f.Failed.Contains("sun")));
            var one = r.Flats[0];
            var detail = (await owner.GetFromJsonAsync<NormFlatDetailResponse>($"/api/v1/buildings/{id}/norms/{one.Id}"))!;
            Assert.Equal(one.Number, detail.Flat.Number);
            Assert.True(detail.Rows.Count > 15);
            // ответ блока A — данные для e2e экрана (frontend/tools/e2e/tests/norms.json)
            if (code == "A" && Environment.GetEnvironmentVariable("SITORA_SAVE_NORMS") is { Length: > 0 } path)
                await File.WriteAllTextAsync(path, "{\"house\":" + await owner.GetStringAsync($"/api/v1/buildings/{id}/norms") + ",\n\"flat\":" + await owner.GetStringAsync($"/api/v1/buildings/{id}/norms/{one.Id}") + "}\n");
        }
    }

    [Theory]
    [InlineData("ru")]
    [InlineData("tg")]
    [InlineData("en")]
    public async Task Pdf_InEveryLanguage(string lang)
    {
        var res = await (await factory.CreateAdminClientAsync()).GetAsync($"/api/v1/buildings/{await BlockAsync("C")}/norms.pdf?lang={lang}");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.Equal("application/pdf", res.Content.Headers.ContentType!.MediaType);
        var pdf = await res.Content.ReadAsByteArrayAsync();
        Assert.True(PdfPages.Count(pdf) >= 4);
        if (Environment.GetEnvironmentVariable("SITORA_SAVE_PDF") is { Length: > 0 } dir) await File.WriteAllBytesAsync(Path.Combine(dir, $"norms-{lang}.pdf"), pdf);
    }

    [Fact]
    public async Task AnotherOwner_AndAnotherHousesLeader_Get404_AndNoShape_422()
    {
        var a = await BlockAsync("A");
        var platform = await factory.CreateSuperAdminClientAsync();
        var slug = $"nr-{Guid.NewGuid():N}"[..20];
        (await platform.PostAsJsonAsync("/api/v1/platform/organizations", new CreateOrganizationRequest("Застройщик норм", slug, $"owner-{slug}@b.test", "Владелец"))).EnsureSuccessStatusCode();
        var plain = await factory.WithDbAsync(async db =>
        {
            var org = await db.Organizations.IgnoreQueryFilters().Where(o => o.Slug == slug).Select(o => o.Id).SingleAsync();
            var b = new Building { OrganizationId = org, NameRu = "Дом без формы", NameTg = "Бино", FloorsCount = 5 };
            db.Buildings.Add(b);
            await db.SaveChangesAsync();
            return b.Id;
        });
        var stranger = await factory.CreateStaffClientAsync($"owner-{slug}@b.test");
        Assert.Equal(HttpStatusCode.NotFound, (await stranger.GetAsync($"/api/v1/buildings/{a}/norms")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await stranger.GetAsync($"/api/v1/buildings/{a}/norms.pdf")).StatusCode);
        var none = await stranger.GetAsync($"/api/v1/buildings/{plain}/norms");
        Assert.Equal(HttpStatusCode.UnprocessableEntity, none.StatusCode);
        Assert.Contains("norms_no_shape", await none.Content.ReadAsStringAsync(), StringComparison.Ordinal);

        // руководитель блока B: свой отчёт есть (тень соседей учтена), чужой блок — 404
        var owner = await factory.CreateAdminClientAsync();
        var mine = await BlockAsync("B");
        var email = $"oa-{Guid.NewGuid():N}@b.test";
        (await owner.PostAsJsonAsync("/api/v1/users", new CreateUserRequest(email, "Руководитель блока", "ObjectAdmin", null, null, [mine]))).EnsureSuccessStatusCode();
        var leader = await factory.CreateStaffClientAsync(email);
        Assert.Equal(HttpStatusCode.NotFound, (await leader.GetAsync($"/api/v1/buildings/{a}/norms")).StatusCode);
        var own = (await leader.GetFromJsonAsync<NormReportResponse>($"/api/v1/buildings/{mine}/norms"))!;
        var full = (await owner.GetFromJsonAsync<NormReportResponse>($"/api/v1/buildings/{mine}/norms"))!;
        Assert.Equal(full.Flats.Select(f => f.SunHours), own.Flats.Select(f => f.SunHours));
    }
}
