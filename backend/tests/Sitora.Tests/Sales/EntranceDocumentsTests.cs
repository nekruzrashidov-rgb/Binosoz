using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Services;
using Sitora.Tests.Infrastructure;
using Sitora.Tests.Payments;

namespace Sitora.Tests.Sales;

// Подъезд и экспликация в документах (PROMPT_RICH_TOWER_MAKSIMUM, этап 3): «Блок A, подъезд 1, кв. N» и комнаты того же плана,
// что в plan.pdf; уже созданный договор не меняется — остаётся его файл.
public class EntranceDocumentsTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    [Theory]
    [InlineData("A", ApartmentKind.Residential, 45, "ru", 1, "Блок A, подъезд 1, кв. 45")]
    [InlineData("A", ApartmentKind.Residential, 45, "tg", 2, "Блоки A, даромадгоҳи 2, хонаи 45")]
    [InlineData("A", ApartmentKind.Penthouse, 45, "en", 2, "Block A, entrance 2, apt. 45")]
    [InlineData("A", ApartmentKind.Residential, 45, "ru", null, "Блок A, кв. 45")]
    [InlineData("A", ApartmentKind.Parking, 12, "ru", 1, "Блок A, м/м М-12")]
    public void UnitName_WithTheEntrance_OnlyForHomes(string block, ApartmentKind kind, int number, string lang, int? entrance, string expected) =>
        Assert.Equal(expected, UnitNames.Full(block, kind, number, lang, entrance));

    [Fact]
    public void RoomAreas_SumUpToTheApartment()
    {
        var areas = ApartmentPlans.Areas([10.004, 20.004, 33.337], 63.35m);
        Assert.Equal(63.35m, areas.Sum());
        Assert.Empty(ApartmentPlans.Areas([], 50m));
    }

    [Fact]
    public async Task Contract_NamesTheEntrance_AndTheRooms_OldFileStays()
    {
        var owner = await factory.CreateAdminClientAsync();
        var manager = await factory.CreateManagerClientAsync();
        await TestScenarios.SetRequisitesAsync(owner);
        await TestScenarios.SetDocumentSettingsAsync(owner);
        await owner.PostAsync("/api/v1/contract-templates/defaults", null);
        var templates = (await owner.GetFromJsonAsync<List<ContractTemplateResponse>>("/api/v1/contract-templates", TestJson.Options))!;
        var apt = await factory.WithDbAsync(db => db.Apartments.AsNoTracking()
            .Where(a => a.Floor.Building.BlockCode == "A" && a.Floor.Number == 7 && a.Kind == ApartmentKind.Residential && a.Status == ApartmentStatus.Free && a.Entrance == 2)
            .OrderBy(a => a.PlanSlot).Select(a => new { a.Id, a.Number, a.Area }).FirstAsync());
        var deal = await TestScenarios.CreateDealAsync(factory, apartmentId: apt.Id);
        await TestScenarios.SetIdentityAsync(manager, deal);
        await TestScenarios.CreatePlanAsync(factory, deal.DealId);

        foreach (var (lang, unit, head) in new[] { ("ru", $"Блок A, подъезд 2, кв. {apt.Number}", "Экспликация помещений (по концепции планировки"),
                                                    ("tg", $"Блоки A, даромадгоҳи 2, хонаи {apt.Number}", "Экспликатсияи ҳуҷраҳо (аз рӯи консепсияи тарҳ") })
        {
            var template = templates.First(t => t.Kind == ContractKind.Equity && t.Lang == lang && t.IsActive);
            Assert.Contains("{{apartment.explication}}", template.Body, StringComparison.Ordinal);
            var made = await TestScenarios.ReadAsync<GeneratedContractResponse>(await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/contracts", new GenerateContractRequest(template.Id)));
            var first = await FileAsync(manager, made.Document.Id);
            var text = SchedulePdfTests.ExtractText(first);
            Assert.Contains(SchedulePdfTests.Compact(unit), text);
            Assert.Contains(SchedulePdfTests.Compact(head), text);
            Assert.Contains(SchedulePdfTests.Compact(lang == "ru" ? "санузел —" : "ҳаммом —"), text);

            // Подъезд в базе изменился — созданный договор прежний, новый документ — с новым.
            await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == apt.Id).ExecuteUpdateAsync(s => s.SetProperty(a => a.Entrance, (int?)null)));
            Assert.Equal(first, await FileAsync(manager, made.Document.Id));
            await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == apt.Id).ExecuteUpdateAsync(s => s.SetProperty(a => a.Entrance, (int?)2)));
        }

        var schedule = SchedulePdfTests.ExtractText(await manager.GetByteArrayAsync($"/api/v1/deals/{deal.DealId}/schedule.pdf"));
        Assert.Contains(SchedulePdfTests.Compact($"Блок A, подъезд 2, кв. {apt.Number}"), schedule);
    }

    private async Task<byte[]> FileAsync(HttpClient client, Guid documentId)
    {
        var link = await TestScenarios.ReadAsync<FileLinkResponse>(await client.GetAsync($"/api/v1/documents/{documentId}/download"));
        return await factory.CreateClient().GetByteArrayAsync(link.Url);
    }
}
