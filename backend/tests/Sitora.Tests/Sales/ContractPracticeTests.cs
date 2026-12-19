using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Integrations;
using Sitora.Infrastructure.Services;
using Sitora.Tests.Infrastructure;
using Sitora.Tests.Payments;

namespace Sitora.Tests.Sales;

// PROMPT_SHARTNOMA_VOQEI: договор долевого участия как в практике Душанбе — без разрешения на строительство договор не
// создаётся; расторжение по отказу дольщика (14% по умолчанию, возврат через 2 месяца после продажи) и по неоплате
// (застройщик — в одностороннем порядке при просрочке больше N месяцев); разница площади после обмера БТИ.
public class ContractPracticeTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    [Fact]
    public void AreaSettlement_ByContractPricePerSquareMetre()
    {
        var was = new OfficialDocumentService.DealTerms(650_000m, Currency.TJS, 65m, 2027, []);
        var (perM2, delta, sum) = OfficialDocumentService.AreaSettlement(was, was with { Area = 66.3m });
        Assert.Equal((10_000m, 1.3m, 13_000m), (perM2, delta, sum));
        var (_, less, refund) = OfficialDocumentService.AreaSettlement(was, was with { Area = 64.5m });
        Assert.Equal((-0.5m, 5_000m), (less, refund));
        Assert.Equal("шестьдесят шесть целых тридцать сотых", ContractService.AreaInWords(66.3m, "ru"));
        Assert.Equal("шестьдесят пять", ContractService.AreaInWords(65m, "ru"));
        Assert.StartsWith("шасту шаш бутуну", ContractService.AreaInWords(66.3m, "tg"));
    }

    [Fact]
    public async Task NoPermit_NoContract_Then_RefusalAndNonPaymentTermination()
    {
        var owner = await factory.CreateAdminClientAsync();
        var manager = await factory.CreateManagerClientAsync();
        var accountant = await factory.CreateAccountantClientAsync();
        await TestScenarios.SetRequisitesAsync(owner);
        // Условия: удержание и сроки не заданы — по умолчанию 14%, 2 месяца, 4 месяца; неустойка задана.
        (await owner.PutAsJsonAsync("/api/v1/owner/document-settings", new DocumentSettingsDto(null, 0.1m, 10m, null, null, 10, "ru", null))).EnsureSuccessStatusCode();
        await owner.PostAsync("/api/v1/contract-templates/defaults", null);
        var templates = (await owner.GetFromJsonAsync<List<ContractTemplateResponse>>("/api/v1/contract-templates", TestJson.Options))!;
        var ddu = templates.First(t => t.Kind == ContractKind.Equity && t.Lang == "ru" && t.IsActive);
        Assert.Equal(13, ddu.Body.Split('\n').Count(l => l.StartsWith("## ")));

        // Без разрешения у дома — договор не создаётся, missing называет разрешение.
        var deal = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.SetIdentityAsync(manager, deal);
        await TestScenarios.CreatePlanAsync(factory, deal.DealId, start: TestScenarios.Today.AddMonths(-1));
        var buildingId = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == deal.DealId).Select(d => d.Apartment.Floor.BuildingId).SingleAsync());
        (await owner.PutAsJsonAsync($"/api/v1/buildings/{buildingId}/contract-info", TestScenarios.Permit with { PermitNumber = null }, TestJson.Options)).EnsureSuccessStatusCode();
        var refused = await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/contracts", new GenerateContractRequest(ddu.Id));
        var problem = await AssertCode(refused, HttpStatusCode.UnprocessableEntity, "contract_fields_missing");
        Assert.Contains("building.permit", problem.GetProperty("missing").EnumerateArray().Select(m => m.GetProperty("key").GetString()));
        await AssertCode(await owner.PutAsJsonAsync($"/api/v1/buildings/{buildingId}/contract-info", TestScenarios.Permit with { Handover = ["nope"] }, TestJson.Options),
            HttpStatusCode.UnprocessableEntity, "invalid_handover_item");
        (await owner.PutAsJsonAsync($"/api/v1/buildings/{buildingId}/contract-info", TestScenarios.Permit, TestJson.Options)).EnsureSuccessStatusCode();
        (await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/contracts", new GenerateContractRequest(ddu.Id))).EnsureSuccessStatusCode();

        // Отказ дольщика: внесено 10 000 — удержание 14% = 1 400; срок — 2 месяца после продажи.
        (await TestScenarios.PayAsync(accountant, deal.DealId, 10_000m)).EnsureSuccessStatusCode();
        (await manager.PatchAsJsonAsync($"/api/v1/deals/{deal.DealId}/stage", new ChangeDealStageRequest(DealStage.Cancelled, "Отказ дольщика"), TestJson.Options)).EnsureSuccessStatusCode();
        var termination = await factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters().SingleAsync(d => d.DealId == deal.DealId && d.Type == DocumentType.Termination));
        var text = SchedulePdfTests.ExtractText(await DownloadAsync(manager, termination.Id));
        Assert.Contains("СОГЛАШЕНИЕОРАСТОРЖЕНИИДОГОВОРА", text);
        Assert.Contains("Удержание14%", text);
        Assert.Contains(SchedulePdfTests.Compact(QuestPdfGenerator.Money(1_400m)), text);
        Assert.Contains("втечение2мес.послепродажи", text);

        // Неоплата: график начался полгода назад, ничего не внесено — застройщик расторгает в одностороннем порядке.
        var debtor = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.SetIdentityAsync(manager, debtor);
        await TestScenarios.CreatePlanAsync(factory, debtor.DealId, start: TestScenarios.Today.AddMonths(-6));
        (await manager.PostAsJsonAsync($"/api/v1/deals/{debtor.DealId}/contracts", new GenerateContractRequest(ddu.Id))).EnsureSuccessStatusCode();
        (await manager.PatchAsJsonAsync($"/api/v1/deals/{debtor.DealId}/stage", new ChangeDealStageRequest(DealStage.Cancelled, "Неоплата"), TestJson.Options)).EnsureSuccessStatusCode();
        var unilateral = await factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters().SingleAsync(d => d.DealId == debtor.DealId && d.Type == DocumentType.Termination));
        var uText = SchedulePdfTests.ExtractText(await DownloadAsync(manager, unilateral.Id));
        Assert.Contains("УВЕДОМЛЕНИЕОБОДНОСТОРОННЕМРАСТОРЖЕНИИДОГОВОРА", uText);
        Assert.Contains("больше4мес.", uText);
        Assert.DoesNotContain("Дольщик__", uText);

        // Сделка с короткой просрочкой: «неоплата» — 422 (только при просрочке больше N месяцев).
        var shortDebt = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.SetIdentityAsync(manager, shortDebt);
        await TestScenarios.CreatePlanAsync(factory, shortDebt.DealId, start: TestScenarios.Today.AddMonths(-1));
        (await manager.PostAsJsonAsync($"/api/v1/deals/{shortDebt.DealId}/contracts", new GenerateContractRequest(ddu.Id))).EnsureSuccessStatusCode();
        (await manager.PatchAsJsonAsync($"/api/v1/deals/{shortDebt.DealId}/stage", new ChangeDealStageRequest(DealStage.Cancelled, "Отказ"), TestJson.Options)).EnsureSuccessStatusCode();
        await AssertCode(await manager.PostAsJsonAsync($"/api/v1/deals/{shortDebt.DealId}/documents/generate",
            new GenerateDocumentRequest(DocumentType.Termination, NonPayment: true), TestJson.Options), HttpStatusCode.UnprocessableEntity, "termination_overdue_too_short");

        // Таджикский договор: стороны — «Иҷрокунанда» и «Ҳиссагузор», «домсоз» нет, экземпляры — «Чоп карда шуд: 2 нусха».
        var tg = templates.First(t => t.Kind == ContractKind.Equity && t.Lang == "tg");
        var tgDeal = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.SetIdentityAsync(manager, tgDeal);
        await TestScenarios.CreatePlanAsync(factory, tgDeal.DealId, start: TestScenarios.Today.AddDays(3));
        var tgContract = await TestScenarios.ReadAsync<GeneratedContractResponse>(await manager.PostAsJsonAsync($"/api/v1/deals/{tgDeal.DealId}/contracts", new GenerateContractRequest(tg.Id)));
        var tgText = SchedulePdfTests.ExtractText(await DownloadAsync(manager, tgContract.Document.Id));
        Assert.Contains("ҳиссагузорӣдарсохтмониманзилиистиқоматиибаландошёна", tgText);
        Assert.Contains("«Иҷрокунанда»", tgText);
        Assert.Contains("«Ҳиссагузор»", tgText);
        Assert.Contains("Чопкардашуд:2нусха", tgText);
        Assert.DoesNotContain("домсоз", tgText, StringComparison.OrdinalIgnoreCase);
    }

    private async Task<byte[]> DownloadAsync(HttpClient client, Guid documentId)
    {
        var link = await TestScenarios.ReadAsync<FileLinkResponse>(await client.GetAsync($"/api/v1/documents/{documentId}/download"));
        return await factory.CreateClient().GetByteArrayAsync(link.Url);
    }

    private static async Task<JsonElement> AssertCode(HttpResponseMessage response, HttpStatusCode status, string code)
    {
        var text = await response.Content.ReadAsStringAsync();
        Assert.True(response.StatusCode == status, $"{(int)response.StatusCode}: {text}");
        var json = JsonDocument.Parse(text).RootElement;
        Assert.Equal(code, json.GetProperty("code").GetString());
        return json;
    }
}
