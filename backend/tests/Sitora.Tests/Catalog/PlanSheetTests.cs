using System.Net;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using System.Net.Http.Json;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Data.Seed;
using Sitora.Infrastructure.Integrations;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Catalog;

// Чертежи квартир и альбом проекта (PROMPT_3D_BLENDER_FULL, этап 1): PDF квартиры собирается из её чертежа (img/plans),
// только когда чертёж совпадает с квартирой (блок, этаж, позиция, площадь, комнаты); альбом — руководителям.
public class PlanSheetTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private static string Frontend()
    {
        for (var dir = new DirectoryInfo(Directory.GetCurrentDirectory()); dir is not null; dir = dir.Parent)
            if (File.Exists(Path.Combine(dir.FullName, "frontend", "index.html")))
                return Path.Combine(dir.FullName, "frontend");
        throw new InvalidOperationException("frontend/ not found");
    }

    private Task<(Guid Id, int Number)> HomeAsync(string block, int floor, int slot) =>
        factory.WithDbAsync(db => db.Apartments.Where(a => a.Floor.Building.BlockCode == block && a.Floor.Number == floor && a.PlanSlot == slot
                && (a.Kind == ApartmentKind.Residential || a.Kind == ApartmentKind.Penthouse))
            .Select(a => new ValueTuple<Guid, int>(a.Id, a.Number)).FirstAsync());

    [Fact]
    public async Task EverySeededHome_HasItsDrawing_InTheManifest()
    {
        // Сид Rich Tower и выгрузка чертежей (frontend/tools/blender/export_data.mjs) — одни и те же квартиры: у каждой
        // квартиры и пентхауса есть чертёж, и его площадь и комнаты — её.
        using var doc = JsonDocument.Parse(await File.ReadAllTextAsync(Path.Combine(Frontend(), "img", "plans", "manifest.json")));
        var plans = doc.RootElement.GetProperty("plans");
        var blocks = doc.RootElement.GetProperty("blocks");
        var homes = await factory.WithDbAsync(db => db.Apartments.AsNoTracking()
            .Where(a => a.Floor.Building.BlockCode != null && (a.Kind == ApartmentKind.Residential || a.Kind == ApartmentKind.Penthouse))
            .Select(a => new { a.Floor.Building.BlockCode, Floor = a.Floor.Number, a.PlanSlot, a.Rooms, a.Area }).ToListAsync());
        Assert.NotEmpty(homes);
        foreach (var h in homes)
        {
            var group = blocks.GetProperty(h.BlockCode!).EnumerateArray().Single(g => g.GetProperty("floors").EnumerateArray().Any(f => f.GetInt32() == h.Floor));
            var key = group.GetProperty("slots")[h.PlanSlot].GetString()!;
            var plan = plans.GetProperty(key);
            Assert.Equal(h.Rooms, plan.GetProperty("rooms").GetInt32());
            Assert.InRange((double)h.Area - plan.GetProperty("area").GetDouble(), -0.05, 0.05);
            foreach (var lang in new[] { "ru", "tg", "en" })
                Assert.True(File.Exists(Path.Combine(Frontend(), "img", "plans", $"{key}.{lang}.svg")), $"{key}.{lang}.svg");
        }
    }

    [Fact]
    public async Task Guest_DownloadsTheApartmentPlan_AsPdf()
    {
        var (id, number) = await HomeAsync("A", 5, 1);
        var guest = factory.CreateClient();
        foreach (var lang in new[] { "ru", "tg", "en" })
        {
            var res = await guest.GetAsync($"/api/v1/apartments/{id}/plan.pdf?lang={lang}");
            Assert.Equal(HttpStatusCode.OK, res.StatusCode);
            Assert.Equal("application/pdf", res.Content.Headers.ContentType!.MediaType);
            Assert.Contains($"plan-A-{number}.pdf", res.Content.Headers.ContentDisposition!.ToString(), StringComparison.Ordinal);
            var pdf = await res.Content.ReadAsByteArrayAsync();
            Assert.Equal(1, PdfPages.Count(pdf));
            // Вектор, а не картинка: лист весит десятки килобайт.
            Assert.InRange(pdf.Length, 5_000, 600_000);
        }
    }

    [Fact]
    public async Task NoDrawing_ForParking_UnknownApartment_OrAChangedLayout()
    {
        var guest = factory.CreateClient();
        var parking = await factory.WithDbAsync(db => db.Apartments.Where(a => a.Kind == ApartmentKind.Parking).Select(a => a.Id).FirstAsync());
        var res = await guest.GetAsync($"/api/v1/apartments/{parking}/plan.pdf");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
        Assert.Contains("plan_sheet_not_found", await res.Content.ReadAsStringAsync(), StringComparison.Ordinal);
        Assert.Equal(HttpStatusCode.NotFound, (await guest.GetAsync($"/api/v1/apartments/{Guid.NewGuid()}/plan.pdf")).StatusCode);

        // Комнаты изменили в CRM — старый чертёж за эту квартиру не выдаётся.
        var (id, _) = await HomeAsync("C", 18, 0);
        var rooms = await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == id).Select(a => a.Rooms).FirstAsync());
        await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == id).ExecuteUpdateAsync(s => s.SetProperty(a => a.Rooms, rooms + 1)));
        try
        {
            var changed = await guest.GetAsync($"/api/v1/apartments/{id}/plan.pdf?lang=ru&v=changed");
            Assert.Equal(HttpStatusCode.NotFound, changed.StatusCode);
        }
        finally
        {
            await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == id).ExecuteUpdateAsync(s => s.SetProperty(a => a.Rooms, rooms)));
        }
    }

    [Fact]
    public async Task Album_ForLeadersOnly()
    {
        Assert.Equal(HttpStatusCode.Unauthorized, (await factory.CreateClient().GetAsync("/api/v1/owner/album.pdf")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateManagerClientAsync()).GetAsync("/api/v1/owner/album.pdf")).StatusCode);

        var res = await (await factory.CreateAdminClientAsync()).GetAsync("/api/v1/owner/album.pdf?lang=tg");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.Equal("application/pdf", res.Content.Headers.ContentType!.MediaType);
        var pages = PdfPages.Count(await res.Content.ReadAsByteArrayAsync());
        // Обложка, генплан, 6 этажей, 6 подъездов 1:50, 6 листов фасадов, 3 разреза, 6 типов квартир — 29 листов.
        Assert.True(pages >= 29, $"pages: {pages}");
    }

    [Fact]
    public async Task AnotherDeveloper_WithTheSameBlocks_GetsNoDrawings()
    {
        // Другая организация (свой slug) с блоком A, точно как у Rich Tower: те же этажи, позиции и площади. Чертежи — Rich
        // Tower (manifest.org), чужой квартире и чужому владельцу их не отдают.
        var platform = await factory.CreateSuperAdminClientAsync();
        var slug = $"pl-{Guid.NewGuid():N}"[..20];
        var ownerEmail = $"owner-{slug}@b.test";
        (await platform.PostAsJsonAsync("/api/v1/platform/organizations", new CreateOrganizationRequest("Застройщик чертежей", slug, ownerEmail, "Владелец"))).EnsureSuccessStatusCode();
        var aptId = await factory.WithDbAsync(async db =>
        {
            var orgId = await db.Organizations.IgnoreQueryFilters().Where(o => o.Slug == slug).Select(o => o.Id).SingleAsync();
            var block = RichTowerBlocksSeeder.NewBlock(RichTowerBlocksSeeder.Blocks[0], orgId, null);
            db.Buildings.Add(block);
            await db.SaveChangesAsync();
            return block.Floors.Single(f => f.Number == 5).Apartments.Single(a => a.PlanSlot == 1).Id;
        });

        var res = await factory.CreateClient().GetAsync($"/api/v1/apartments/{aptId}/plan.pdf?lang=ru");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
        Assert.Contains("plan_sheet_not_found", await res.Content.ReadAsStringAsync(), StringComparison.Ordinal);

        var owner = await factory.CreateStaffClientAsync(ownerEmail);
        var album = await owner.GetAsync("/api/v1/owner/album.pdf?lang=ru");
        Assert.Equal(HttpStatusCode.NotFound, album.StatusCode);
        Assert.Contains("album_not_found", await album.Content.ReadAsStringAsync(), StringComparison.Ordinal);
    }
}
