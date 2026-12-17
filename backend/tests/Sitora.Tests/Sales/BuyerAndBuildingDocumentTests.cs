using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Construction;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.DTOs.Materials;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.DTOs.Workers;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Integrations;
using Sitora.Infrastructure.Services;
using Sitora.Tests.Infrastructure;
using Sitora.Tests.Payments;

namespace Sitora.Tests.Sales;

// PR 2 документов (PROMPT_HUJJATHO): счёт на оплату (первый — сам после графика), доп. соглашение «было / стало»,
// переуступка (только Owner, без просрочки, история остаётся), уведомление о готовности и время приёмки, табель (PDF и
// Excel), акт приёма материалов, отчёт о ходе стройки (кнопка и раз в квартал — ровно один; видят покупатели дома).
public class BuyerAndBuildingDocumentTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private async Task<(HttpClient Owner, HttpClient Manager, HttpClient Accountant)> ReadyAsync()
    {
        var owner = await factory.CreateAdminClientAsync();
        await TestScenarios.SetRequisitesAsync(owner);
        await TestScenarios.SetDocumentSettingsAsync(owner);
        return (owner, await factory.CreateManagerClientAsync(), await factory.CreateAccountantClientAsync());
    }

    [Fact]
    public async Task Invoice_FirstAutomaticOnce_ThenByButton_CustomerGetsTheSame()
    {
        var (_, manager, _) = await ReadyAsync();
        var deal = await TestScenarios.CreateDealAsync(factory);
        var plan = await TestScenarios.CreatePlanAsync(factory, deal.DealId, downPct: 30, months: 6, start: TestScenarios.Today.AddDays(3));
        var invoices = await Docs(deal.DealId, DocumentType.Invoice);
        var first = Assert.Single(invoices);
        Assert.StartsWith("ҲФ-", first.ContractNumber);
        Assert.Equal($"invoice-first:{deal.DealId:N}", first.TriggerKey);
        using (var scope = factory.Services.CreateScope())
            await scope.ServiceProvider.GetRequiredService<OfficialDocumentService>().AutoFirstInvoiceAsync(deal.DealId, CancellationToken.None);
        Assert.Single(await Docs(deal.DealId, DocumentType.Invoice));

        var second = plan.Items[1];
        var doc = (await TestScenarios.ReadAsync<GeneratedDocumentResponse>(await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/documents/generate",
            new GenerateDocumentRequest(DocumentType.Invoice, "ru", ScheduleItemId: second.Id), TestJson.Options))).Document;
        Assert.NotEqual(first.ContractNumber, doc.ContractNumber);
        var text = SchedulePdfTests.ExtractText(await DownloadAsync(manager, doc.Id));
        Assert.Contains("СЧЁТНАОПЛАТУ", text);
        Assert.Contains(SchedulePdfTests.Compact(MoneyInWords.Format(second.AmountDue, Currency.TJS, "ru")), text);
        Assert.Contains(TestScenarios.FullRequisites.BankAccount!, text);

        // Покупатель: счёт на тот же платёж — готовый, без новой версии.
        var buyer = await factory.CreateCustomerClientAsync(deal.Phone);
        var mine = (await TestScenarios.ReadAsync<GeneratedDocumentResponse>(await buyer.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/documents/generate",
            new GenerateDocumentRequest(DocumentType.Invoice, null, ScheduleItemId: second.Id), TestJson.Options))).Document;
        Assert.Equal(doc.Id, mine.Id);
    }

    [Fact]
    public async Task Annex_ShowsWasAndNow_AutoOnNewSchedule_NothingChanged_422()
    {
        var (owner, manager, _) = await ReadyAsync();
        var templates = await TestScenarios.ReadAsync<List<ContractTemplateResponse>>(await owner.PostAsync("/api/v1/contract-templates/defaults", null));
        var template = (await owner.GetFromJsonAsync<List<ContractTemplateResponse>>("/api/v1/contract-templates", TestJson.Options))!
            .First(t => t.Kind == ContractKind.Installment && t.Lang == "ru" && t.IsActive);
        _ = templates;
        var deal = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.SetIdentityAsync(manager, deal);
        await TestScenarios.CreatePlanAsync(factory, deal.DealId, downPct: 20, months: 10, start: TestScenarios.Today.AddDays(5));
        (await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/contracts", new GenerateContractRequest(template.Id))).EnsureSuccessStatusCode();

        await AssertCode(await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/documents/generate",
            new GenerateDocumentRequest(DocumentType.Annex), TestJson.Options), HttpStatusCode.UnprocessableEntity, "annex_no_changes");

        // Новый график (платежей ещё нет) — доп. соглашение само, ровно одно.
        await TestScenarios.CreatePlanAsync(factory, deal.DealId, downPct: 20, months: 12, start: TestScenarios.Today.AddDays(5));
        var annex = Assert.Single(await Docs(deal.DealId, DocumentType.Annex));
        Assert.StartsWith("ДС-", annex.ContractNumber);
        using (var scope = factory.Services.CreateScope())
            await scope.ServiceProvider.GetRequiredService<OfficialDocumentService>().AutoAnnexAsync(deal.DealId, CancellationToken.None);
        Assert.Single(await Docs(deal.DealId, DocumentType.Annex));
        var text = SchedulePdfTests.ExtractText(await DownloadAsync(manager, annex.Id));
        Assert.Contains("ДОПОЛНИТЕЛЬНОЕСОГЛАШЕНИЕ", text);
        Assert.Contains("БылоСтало", text);
        Assert.Contains("платежей:11", text);
        Assert.Contains("платежей:13", text);
        // После доп. соглашения условия снова совпадают — второе не нужно.
        await AssertCode(await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/documents/generate",
            new GenerateDocumentRequest(DocumentType.Annex), TestJson.Options), HttpStatusCode.UnprocessableEntity, "annex_no_changes");
    }

    [Fact]
    public async Task Assignment_OwnerOnly_NoOverdue_NewBuyerTakesTheDeal_HistoryKept()
    {
        var (owner, manager, accountant) = await ReadyAsync();
        await owner.PostAsync("/api/v1/contract-templates/defaults", null);
        var template = (await owner.GetFromJsonAsync<List<ContractTemplateResponse>>("/api/v1/contract-templates", TestJson.Options))!
            .First(t => t.Kind == ContractKind.Installment && t.Lang == "ru" && t.IsActive);
        var deal = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.SetIdentityAsync(manager, deal);
        var plan = await TestScenarios.CreatePlanAsync(factory, deal.DealId, downPct: 20, months: 10, start: TestScenarios.Today);
        (await TestScenarios.PayAsync(accountant, deal.DealId, plan.Items[0].AmountDue)).EnsureSuccessStatusCode();
        (await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/contracts", new GenerateContractRequest(template.Id))).EnsureSuccessStatusCode();

        var phone = SitoraApiFactory.RandomPhone();
        var newCustomer = await TestScenarios.ReadAsync<CustomerResponse>(await manager.PostAsJsonAsync("/api/v1/customers",
            new CreateCustomerRequest("Новый Покупатель", phone, null, null, null)));
        var request = new AssignmentRequest(newCustomer.Id, "ru");
        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/assignment", request, TestJson.Options)).StatusCode);
        await AssertCode(await owner.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/assignment", request, TestJson.Options),
            HttpStatusCode.UnprocessableEntity, "buyer_data_missing");
        (await manager.PutAsJsonAsync($"/api/v1/customers/{newCustomer.Id}/identity",
            TestScenarios.Identity(phone, "7777777", "Новиков Алишер Рустамович"), TestJson.Options)).EnsureSuccessStatusCode();

        var doc = await TestScenarios.ReadAsync<DocumentResponse>(await owner.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/assignment", request, TestJson.Options));
        Assert.StartsWith("ГҲ-", doc.ContractNumber);
        var moved = await factory.WithDbAsync(db => db.Deals.IgnoreQueryFilters().Where(d => d.Id == deal.DealId).Select(d => d.CustomerId).SingleAsync());
        Assert.Equal(newCustomer.Id, moved);
        Assert.True(await factory.WithDbAsync(db => db.Payments.IgnoreQueryFilters().AnyAsync(p => p.DealId == deal.DealId)));
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().AnyAsync(a => a.EntityId == deal.DealId && a.Action == "Assigned")));
        var text = SchedulePdfTests.ExtractText(await DownloadAsync(owner, doc.Id));
        Assert.Contains("ДОГОВОРУСТУПКИПРАВТРЕБОВАНИЯ", text);
        Assert.Contains("НовиковАлишерРустамович", text);
        Assert.Contains("/НовиковА.Р./", text);

        // Сделка с просрочкой — нельзя.
        var late = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.SetIdentityAsync(manager, late);
        await TestScenarios.CreatePlanAsync(factory, late.DealId, start: TestScenarios.Today.AddMonths(-2));
        (await manager.PostAsJsonAsync($"/api/v1/deals/{late.DealId}/contracts", new GenerateContractRequest(template.Id))).EnsureSuccessStatusCode();
        await AssertCode(await owner.PostAsJsonAsync($"/api/v1/deals/{late.DealId}/assignment", request, TestJson.Options),
            HttpStatusCode.UnprocessableEntity, "assignment_overdue");
    }

    [Fact]
    public async Task Readiness_OncePerBuyerWithContract_BuyerChoosesAcceptanceTime()
    {
        var (owner, manager, _) = await ReadyAsync();
        var deal = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.CreatePlanAsync(factory, deal.DealId, start: TestScenarios.Today.AddDays(5));
        var buildingId = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == deal.DealId).Select(d => d.Apartment.Floor.BuildingId).SingleAsync());
        (await owner.PutAsJsonAsync($"/api/v1/buildings/{buildingId}/commissioning", new CommissioningRequest(TestScenarios.Today), TestJson.Options)).EnsureSuccessStatusCode();
        (await owner.PutAsJsonAsync($"/api/v1/buildings/{buildingId}/commissioning", new CommissioningRequest(TestScenarios.Today), TestJson.Options)).EnsureSuccessStatusCode();
        var notice = Assert.Single(await Docs(deal.DealId, DocumentType.ReadinessNotice));
        Assert.StartsWith("ТЙ-", notice.ContractNumber);
        var text = SchedulePdfTests.ExtractText(await DownloadAsync(manager, notice.Id));
        Assert.Contains("УВЕДОМЛЕНИЕОГОТОВНОСТИПОМЕЩЕНИЯ", text);
        Assert.Contains("втечение10дней", text);

        var buyer = await factory.CreateCustomerClientAsync(deal.Phone);
        var day = TestScenarios.Today.AddDays(3);
        while (day.DayOfWeek == DayOfWeek.Sunday) day = day.AddDays(1);
        await AssertCode(await buyer.PutAsJsonAsync($"/api/v1/deals/{deal.DealId}/acceptance-time",
            new AcceptanceTimeRequest(day.ToDateTime(new TimeOnly(20, 0))), TestJson.Options), HttpStatusCode.UnprocessableEntity, "invalid_acceptance_time");
        (await buyer.PutAsJsonAsync($"/api/v1/deals/{deal.DealId}/acceptance-time",
            new AcceptanceTimeRequest(day.ToDateTime(new TimeOnly(11, 30))), TestJson.Options)).EnsureSuccessStatusCode();
        var chosen = await factory.WithDbAsync(db => db.Deals.IgnoreQueryFilters().Where(d => d.Id == deal.DealId).Select(d => d.AcceptanceAt).SingleAsync());
        Assert.Equal(day.ToDateTime(new TimeOnly(6, 30), DateTimeKind.Utc), chosen);
        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PutAsJsonAsync($"/api/v1/deals/{deal.DealId}/acceptance-time",
            new AcceptanceTimeRequest(day.ToDateTime(new TimeOnly(11, 30))), TestJson.Options)).StatusCode);
    }

    [Fact]
    public async Task Timesheet_PdfAndExcel_MaterialsAct_ProgressReport_OncePerQuarter_BuyersSeeIt()
    {
        var (owner, _, accountant) = await ReadyAsync();
        var deal = await TestScenarios.CreateDealAsync(factory);
        var buildingId = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == deal.DealId).Select(d => d.Apartment.Floor.BuildingId).SingleAsync());
        var apartmentId = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == deal.DealId).Select(d => d.ApartmentId).SingleAsync());

        // Табель: рабочий со ставкой 150 TJS, 3 дня в прошлом месяце (один без ухода).
        var month = TestScenarios.Today.AddMonths(-1);
        var worker = await TestScenarios.ReadAsync<WorkerResponse>(await owner.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/workers",
            new SaveWorkerRequest("Сафаров Бахром", null, "каменщик", null, 150m), TestJson.Options));
        for (var d = 1; d <= 3; d++)
            (await owner.PostAsJsonAsync($"/api/v1/workers/{worker.Id}/attendance", new MarkAttendanceRequest(new DateOnly(month.Year, month.Month, d), null,
                new TimeOnly(8, 0), d == 3 ? null : new TimeOnly(17, 0)), TestJson.Options)).EnsureSuccessStatusCode();
        var monthText = $"{month:yyyy-MM}";
        var sheet = await TestScenarios.ReadAsync<DocumentResponse>(await accountant.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/timesheet",
            new TimesheetRequest(monthText, "ru"), TestJson.Options));
        Assert.StartsWith("Т-", sheet.ContractNumber);
        var text = SchedulePdfTests.ExtractText(await DownloadAsync(owner, sheet.Id));
        Assert.Contains("СафаровБахром", text);
        Assert.Contains(SchedulePdfTests.Compact(QuestPdfGenerator.Money(450m)), text);
        Assert.Contains("18", text);
        var xlsx = await accountant.GetByteArrayAsync($"/api/v1/buildings/{buildingId}/timesheet.xlsx?month={monthText}");
        using (var wb = new XLWorkbook(new MemoryStream(xlsx)))
            Assert.Contains(wb.Worksheet(1).CellsUsed(), c => c.GetString() == "Сафаров Бахром");
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateManagerClientAsync()).PostAsJsonAsync($"/api/v1/buildings/{buildingId}/timesheet",
            new TimesheetRequest(monthText), TestJson.Options)).StatusCode);

        // Акт приёма материалов по записи.
        var content = await factory.CreateContentClientAsync();
        var material = await TestScenarios.ReadAsync<MaterialResponse>(await content.PostAsJsonAsync($"/api/v1/apartments/{apartmentId}/materials",
            new SaveMaterialRequest("Цемент М400", MaterialUnit.Kilogram, 500m, 2.5m, Currency.TJS, "ООО «Цемент Таджикистан»"), TestJson.Options));
        Assert.Equal("ООО «Цемент Таджикистан»", material.Supplier);
        var act = await TestScenarios.ReadAsync<DocumentResponse>(await content.PostAsync($"/api/v1/materials/{material.Id}/act", null));
        Assert.StartsWith("М-", act.ContractNumber);
        var actText = SchedulePdfTests.ExtractText(await DownloadAsync(content, act.Id));
        Assert.Contains("АКТПРИЁМАМАТЕРИАЛОВ", actText);
        Assert.Contains("ЦементМ400", actText);
        Assert.Contains(SchedulePdfTests.Compact(QuestPdfGenerator.Money(1250m)), actText);

        // Отчёт о стройке: кнопка руководителя; задача раз в квартал — один документ; покупатель дома видит отчёт.
        (await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/stages", new SaveStageRequest("Каркас", 60, 1), TestJson.Options)).EnsureSuccessStatusCode();
        var report = await TestScenarios.ReadAsync<DocumentResponse>(await owner.PostAsync($"/api/v1/buildings/{buildingId}/progress-report", null));
        Assert.StartsWith("ҲС-", report.ContractNumber);
        var reportText = SchedulePdfTests.ExtractText(await DownloadAsync(owner, report.Id));
        Assert.Contains("ОТЧЁТОХОДЕСТРОИТЕЛЬСТВА", reportText);
        Assert.Contains("Каркас60%", reportText);
        using (var scope = factory.Services.CreateScope())
        {
            var service = scope.ServiceProvider.GetRequiredService<OfficialDocumentService>();
            await service.RunConstructionReportsAsync(CancellationToken.None);
            await service.RunConstructionReportsAsync(CancellationToken.None);
        }
        Assert.Equal(1, await factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters()
            .CountAsync(d => d.BuildingId == buildingId && d.Type == DocumentType.ConstructionReport && d.TriggerKey != null)));
        var buyer = await factory.CreateCustomerClientAsync(deal.Phone);
        var visible = (await buyer.GetFromJsonAsync<List<DocumentResponse>>($"/api/v1/deals/{deal.DealId}/documents", TestJson.Options))!;
        Assert.Contains(visible, d => d.Type == DocumentType.ConstructionReport);
        Assert.DoesNotContain(visible, d => d.Type is DocumentType.Timesheet or DocumentType.MaterialsAct);
        // Документы дома в CRM — табель, акт, отчёты.
        var buildingDocs = (await owner.GetFromJsonAsync<List<DocumentResponse>>($"/api/v1/buildings/{buildingId}/documents", TestJson.Options))!;
        Assert.Contains(buildingDocs, d => d.Type == DocumentType.Timesheet);
        Assert.Contains(buildingDocs, d => d.Type == DocumentType.MaterialsAct);
    }

    private Task<List<Sitora.Domain.Entities.Document>> Docs(Guid dealId, DocumentType type) =>
        factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters().AsNoTracking().Where(d => d.DealId == dealId && d.Type == type).ToListAsync());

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
