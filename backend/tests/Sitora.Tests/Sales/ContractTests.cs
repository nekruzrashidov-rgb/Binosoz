using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Enums;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Sales;

// Договор из шаблона: владелец настраивает шаблон и реквизиты, менеджер формирует PDF по сделке; номер по маске,
// повтор — тот же номер и версия + 1; не хватает данных — 422 со списком; паспорт не попадает в журнал; чужое — 404.
public class ContractTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private const string Body = """
        # Договор купли-продажи № {{contract.number}}
        г. Душанбе, {{contract.date}}

        ## 1. Стороны
        Продавец: {{org.legalName}}. Покупатель: **{{buyer.fullName}}**, паспорт {{buyer.passport}}.

        ## 2. Предмет
        {{apartment.full}} ({{apartment.number}}), этаж {{apartment.floor}}, площадь {{apartment.area}} м², {{building.name}}.
        Цена: {{deal.price}} ({{deal.priceInWords}}).

        ## 3. График платежей
        {{schedule.table}}

        ## 4. Реквизиты
        {{org.requisites}}
        """;

    [Fact]
    public async Task Owner_SetsUpTemplate_Manager_Generates_NumberAndVersion_MissingData_Audit()
    {
        var owner = await factory.CreateAdminClientAsync();
        var manager = await factory.CreateManagerClientAsync();
        var mask = "Т" + Guid.NewGuid().ToString("N")[..4].ToUpperInvariant() + "-{yyyy}-{0001}";

        // Шаблон с неизвестным полем и с плохой маской — 422; менеджер шаблоны не правит.
        await AssertCode(await owner.PostAsJsonAsync("/api/v1/contract-templates", Request("Ошибка", "{{buyer.nickname}}", mask), TestJson.Options),
            HttpStatusCode.UnprocessableEntity, "contract_unknown_field");
        await AssertCode(await owner.PostAsJsonAsync("/api/v1/contract-templates", Request("Ошибка", Body, "ДКП-{yyyy}"), TestJson.Options),
            HttpStatusCode.UnprocessableEntity, "invalid_number_mask");
        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PostAsJsonAsync("/api/v1/contract-templates", Request("М", Body, mask), TestJson.Options)).StatusCode);

        var template = await TestScenarios.ReadAsync<ContractTemplateResponse>(await owner.PostAsJsonAsync("/api/v1/contract-templates",
            Request("ДКП " + Guid.NewGuid().ToString("N")[..6], Body, mask), TestJson.Options));
        Assert.Equal((1, true), (template.Version, template.IsActive));
        Assert.Contains((await manager.GetFromJsonAsync<List<ContractTemplateResponse>>("/api/v1/contract-templates", TestJson.Options))!,
            t => t.Id == template.Id);
        var fields = (await manager.GetFromJsonAsync<List<ContractFieldResponse>>("/api/v1/contract-templates/fields?lang=tg", TestJson.Options))!;
        Assert.Contains(fields, f => f.Key == "deal.priceInWords" && f.Label == "Нарх бо ҳарф");

        // Сделка без паспорта и без графика, реквизиты не заполнены (другой тест класса мог их задать — очищаем):
        // проверка называет все недостающие поля.
        (await owner.PutAsJsonAsync("/api/v1/owner/requisites", new RequisitesDto(null, null, null, null, null, null, null))).EnsureSuccessStatusCode();
        await TestScenarios.SetPermitsAsync(owner);
        var bare = await TestScenarios.CreateDealAsync(factory);
        var preview = await TestScenarios.ReadAsync<ContractPreviewResponse>(await manager.PostAsJsonAsync(
            $"/api/v1/deals/{bare.DealId}/contracts/preview", new GenerateContractRequest(template.Id)));
        Assert.True(preview.NumberIsNew);
        // Поля текста, все обязательные реквизиты (они в шапке документа, даже если их нет в тексте) и данные покупателя.
        string[] expected = ["org.legalName", "schedule.table", "org.requisites", "org.inn", "org.rym", "org.legalAddress", "org.bankName",
            "org.bankAccount", "org.director", "org.directorPosition", "buyer.identity"];
        Assert.Equal(expected, preview.Missing.Select(m => m.Key));
        var failed = await manager.PostAsJsonAsync($"/api/v1/deals/{bare.DealId}/contracts", new GenerateContractRequest(template.Id));
        var problem = await AssertCode(failed, HttpStatusCode.UnprocessableEntity, "contract_fields_missing");
        Assert.Equal(expected.Length, problem.GetProperty("missing").GetArrayLength());
        Assert.False(await factory.WithDbAsync(db => db.Documents.AnyAsync(d => d.DealId == bare.DealId)));

        // Реквизиты, покупатель с паспортом, сделка с графиком.
        await TestScenarios.SetRequisitesAsync(owner);
        const string passport = "A1234567, выдан ОВД Сино 01.02.2020";
        var deal = await DealWithPassportAsync(manager, passport);
        await TestScenarios.CreatePlanAsync(factory, deal.DealId);

        var first = await TestScenarios.ReadAsync<GeneratedContractResponse>(await manager.PostAsJsonAsync(
            $"/api/v1/deals/{deal.DealId}/contracts", new GenerateContractRequest(template.Id)));
        var year = TestScenarios.Today.Year;
        Assert.Matches($"^{mask[..5]}-{year}-\\d{{4}}$", first.ContractNumber);
        Assert.Equal(1, first.Version);
        Assert.Equal(DocumentType.Contract, first.Document.Type);

        var again = await TestScenarios.ReadAsync<GeneratedContractResponse>(await manager.PostAsJsonAsync(
            $"/api/v1/deals/{deal.DealId}/contracts", new GenerateContractRequest(template.Id)));
        Assert.Equal((first.ContractNumber, 2), (again.ContractNumber, again.Version));

        // Документы сделки: оба файла с номером и версией; файл — настоящий PDF.
        var documents = (await manager.GetFromJsonAsync<List<DocumentResponse>>($"/api/v1/deals/{deal.DealId}/documents", TestJson.Options))!;
        Assert.Equal([2, 1], documents.Where(d => d.ContractNumber == first.ContractNumber).Select(d => d.Version!.Value));
        var link = await TestScenarios.ReadAsync<FileLinkResponse>(await manager.GetAsync($"/api/v1/documents/{first.Document.Id}/download"));
        var bytes = await factory.CreateClient().GetByteArrayAsync(link.Url);
        Assert.Equal("%PDF", System.Text.Encoding.ASCII.GetString(bytes, 0, 4));
        var stored = await factory.WithDbAsync(db => db.Documents.SingleAsync(d => d.Id == first.Document.Id));
        Assert.Equal((template.Id, 1, ContractKind.Sale), (stored.TemplateId!.Value, stored.TemplateVersion!.Value, stored.ContractKind!.Value));
        Assert.True(stored.PageCount >= 1);

        // Журнал: договор сформирован; паспорта в журнале нет.
        var logs = await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters()
            .Where(a => a.Entity == "Document" && a.Action == "ContractGenerated" && (a.EntityId == first.Document.Id || a.EntityId == again.Document.Id))
            .ToListAsync());
        Assert.Equal(2, logs.Count);
        Assert.DoesNotContain(logs, l => (l.After ?? "").Contains("A1234567"));
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().AnyAsync(a => a.Entity == "Organization" && a.Action == "RequisitesUpdated")));

        // Следующая сделка — следующий номер; предпросмотр показывает, каким он будет, и не резервирует его.
        var next = await DealWithPassportAsync(manager, passport);
        await TestScenarios.CreatePlanAsync(factory, next.DealId);
        var nextPreview = await TestScenarios.ReadAsync<ContractPreviewResponse>(await manager.PostAsJsonAsync(
            $"/api/v1/deals/{next.DealId}/contracts/preview", new GenerateContractRequest(template.Id)));
        Assert.Empty(nextPreview.Missing);
        var nextContract = await TestScenarios.ReadAsync<GeneratedContractResponse>(await manager.PostAsJsonAsync(
            $"/api/v1/deals/{next.DealId}/contracts", new GenerateContractRequest(template.Id)));
        Assert.Equal(nextPreview.NumberPreview, nextContract.ContractNumber);
        Assert.Equal(Seq(first.ContractNumber) + 1, Seq(nextContract.ContractNumber));

        // Бухгалтер и покупатель договор не формируют; чужая сделка и неизвестный шаблон — 404.
        var accountant = await factory.CreateAccountantClientAsync();
        Assert.Equal(HttpStatusCode.Forbidden, (await accountant.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/contracts", new GenerateContractRequest(template.Id))).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await manager.PostAsJsonAsync($"/api/v1/deals/{Guid.NewGuid()}/contracts", new GenerateContractRequest(template.Id))).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/contracts", new GenerateContractRequest(Guid.NewGuid()))).StatusCode);
    }

    [Fact]
    public async Task ParallelGenerations_GetDifferentNumbers()
    {
        var owner = await factory.CreateAdminClientAsync();
        var mask = "П" + Guid.NewGuid().ToString("N")[..4].ToUpperInvariant() + "-{0001}";
        var template = await TestScenarios.ReadAsync<ContractTemplateResponse>(await owner.PostAsJsonAsync("/api/v1/contract-templates",
            new ContractTemplateRequest(ContractKind.Booking, "ru", "Бронь " + Guid.NewGuid().ToString("N")[..6],
                "# Договор бронирования № {{contract.number}}\nПокупатель {{buyer.fullName}}, {{apartment.full}}.", mask, false),
            TestJson.Options));
        await TestScenarios.SetRequisitesAsync(owner);
        var deals = new List<DealScenario>();
        var staff = await factory.CreateManagerClientAsync();
        for (var i = 0; i < 4; i++)
        {
            deals.Add(await TestScenarios.CreateDealAsync(factory));
            await TestScenarios.SetIdentityAsync(staff, deals[^1]);
        }

        var managers = await Task.WhenAll(deals.Select(_ => factory.CreateManagerClientAsync()));
        var results = await Task.WhenAll(deals.Select((d, i) => managers[i].PostAsJsonAsync($"/api/v1/deals/{d.DealId}/contracts", new GenerateContractRequest(template.Id))));
        var numbers = new List<string>();
        foreach (var r in results)
            numbers.Add((await TestScenarios.ReadAsync<GeneratedContractResponse>(r)).ContractNumber);
        Assert.Equal(4, numbers.Distinct().Count());
        var seq = numbers.Select(Seq).Order().ToList();
        Assert.Equal(3, seq[^1] - seq[0]);
    }

    [Fact]
    public async Task EditingTemplate_BumpsVersion_OnlyOneActivePerKindAndLanguage()
    {
        var owner = await factory.CreateAdminClientAsync();
        var a = await TestScenarios.ReadAsync<ContractTemplateResponse>(await owner.PostAsJsonAsync("/api/v1/contract-templates",
            new ContractTemplateRequest(ContractKind.Acceptance, "tg", "Санад A " + Guid.NewGuid().ToString("N")[..6], "# Санад {{contract.number}}", null, true), TestJson.Options));
        Assert.Equal("АПП-{yyyy}-{0001}", a.NumberMask);

        var renamed = await TestScenarios.ReadAsync<ContractTemplateResponse>(await owner.PutAsJsonAsync($"/api/v1/contract-templates/{a.Id}",
            new ContractTemplateRequest(ContractKind.Acceptance, "tg", a.Name + " (нав)", a.Body, null, true), TestJson.Options));
        Assert.Equal(1, renamed.Version);
        var edited = await TestScenarios.ReadAsync<ContractTemplateResponse>(await owner.PutAsJsonAsync($"/api/v1/contract-templates/{a.Id}",
            new ContractTemplateRequest(ContractKind.Acceptance, "tg", renamed.Name, a.Body + "\n{{today}}", null, true), TestJson.Options));
        Assert.Equal(2, edited.Version);

        var b = await TestScenarios.ReadAsync<ContractTemplateResponse>(await owner.PostAsJsonAsync("/api/v1/contract-templates",
            new ContractTemplateRequest(ContractKind.Acceptance, "tg", "Санад B " + Guid.NewGuid().ToString("N")[..6], "# Санад {{contract.number}}", null, true), TestJson.Options));
        var all = (await owner.GetFromJsonAsync<List<ContractTemplateResponse>>("/api/v1/contract-templates", TestJson.Options))!;
        Assert.Equal([b.Id], all.Where(t => t.Kind == ContractKind.Acceptance && t.Lang == "tg" && t.IsActive).Select(t => t.Id));
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().AnyAsync(l => l.EntityId == a.Id && l.Action == "Deactivated")));
        Assert.Equal(HttpStatusCode.NotFound, (await owner.PutAsJsonAsync($"/api/v1/contract-templates/{Guid.NewGuid()}",
            new ContractTemplateRequest(ContractKind.Acceptance, "tg", "x", "x", null, false), TestJson.Options)).StatusCode);
    }

    [Fact]
    public async Task OtherOrganization_SeesNoTemplates_AndCannotUseThemOrTheDeal()
    {
        var ownerA = await factory.CreateAdminClientAsync();
        var templateA = await TestScenarios.ReadAsync<ContractTemplateResponse>(await ownerA.PostAsJsonAsync("/api/v1/contract-templates",
            new ContractTemplateRequest(ContractKind.Annex, "ru", "Допсоглашение " + Guid.NewGuid().ToString("N")[..6], "# ДС {{contract.number}}", null, false), TestJson.Options));
        var dealA = await TestScenarios.CreateDealAsync(factory);

        var platform = await factory.CreateSuperAdminClientAsync();
        var slug = $"c-{Guid.NewGuid():N}"[..20];
        var ownerEmail = $"owner-{slug}@c.test";
        await TestScenarios.ReadAsync<OrganizationResponse>(await platform.PostAsJsonAsync("/api/v1/platform/organizations",
            new CreateOrganizationRequest("Застройщик C", slug, ownerEmail, "Владелец C")));
        var ownerB = await factory.CreateStaffClientAsync(ownerEmail);

        var listB = (await ownerB.GetFromJsonAsync<List<ContractTemplateResponse>>("/api/v1/contract-templates", TestJson.Options))!;
        Assert.DoesNotContain(listB, t => t.Id == templateA.Id);
        Assert.Equal(HttpStatusCode.NotFound, (await ownerB.PutAsJsonAsync($"/api/v1/contract-templates/{templateA.Id}",
            new ContractTemplateRequest(ContractKind.Annex, "ru", "Чужой", "# x", null, false), TestJson.Options)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await ownerB.PostAsJsonAsync($"/api/v1/deals/{dealA.DealId}/contracts", new GenerateContractRequest(templateA.Id))).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await ownerB.PostAsJsonAsync($"/api/v1/deals/{dealA.DealId}/contracts/preview", new GenerateContractRequest(templateA.Id))).StatusCode);
        var requisitesB = await TestScenarios.ReadAsync<RequisitesDto>(await ownerB.GetAsync("/api/v1/owner/requisites"));
        Assert.Null(requisitesB.LegalName);
    }

    private static ContractTemplateRequest Request(string name, string body, string mask) =>
        new(ContractKind.Sale, "ru", name, body, mask, true);

    private static int Seq(string number) => int.Parse(number[(number.LastIndexOf('-') + 1)..]);

    private async Task<DealScenario> DealWithPassportAsync(HttpClient manager, string passport)
    {
        var phone = SitoraApiFactory.RandomPhone();
        var customer = await TestScenarios.ReadAsync<CustomerResponse>(await manager.PostAsJsonAsync("/api/v1/customers",
            new CreateCustomerRequest("Покупатель Договора", phone, null, passport, null)));
        var deal = await TestScenarios.ReadAsync<DealResponse>(await manager.PostAsJsonAsync("/api/v1/deals",
            new CreateDealRequest(await factory.FindFreeApartmentAsync(), customer.Id, DealStage.Contract, Currency.TJS, null, null), TestJson.Options));
        var scenario = new DealScenario(deal.Id, customer.Id, phone, deal.FinalPrice);
        await TestScenarios.SetIdentityAsync(manager, scenario);
        return scenario;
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
