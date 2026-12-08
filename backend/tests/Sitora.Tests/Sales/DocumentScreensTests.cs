using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Sitora.Domain.DTOs.Cash;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Construction;
using Sitora.Domain.DTOs.Materials;
using Sitora.Domain.DTOs.Workers;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.DTOs.Reports;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Enums;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Integrations;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Sales;

// Скриншоты первых страниц каждого документа системы и договора (ru и tg) для docs/screens/documents. Не проверка, а
// инструмент: запускается, только если задана папка SITORA_DOC_SCREENS. Документы создаются через API тем же путём,
// что и из CRM; PDF-генератор подменён записывающим, первая страница рисуется QuestPDF тем же макетом в PNG.
// Данные — тестовые (реквизиты «ООО «Тест Строй»», покупатель «Каримов Фаррух Рустамович»), не настоящие.
public class DocumentScreensTests(DocumentScreensTests.Factory factory) : IClassFixture<DocumentScreensTests.Factory>
{
    public class Capturing : IPdfGenerator
    {
        private readonly QuestPdfGenerator inner = new();
        public OfficialDocumentData? LastOfficial { get; private set; }
        public ContractDocumentData? LastContract { get; private set; }
        public byte[] RenderStatement(StatementData data) => inner.RenderStatement(data);
        public byte[] RenderSchedule(ScheduleDocumentData data) => inner.RenderSchedule(data);
        public CashReceiptData? LastReceipt { get; private set; }
        public byte[] RenderCashReceipt(CashReceiptData data) { LastReceipt = data; return inner.RenderCashReceipt(data); }
        public byte[] RenderWeeklyReport(WeeklyReportData data) => inner.RenderWeeklyReport(data);
        public byte[] RenderContract(ContractDocumentData data) { LastContract = data; return inner.RenderContract(data); }
        public byte[] RenderOfficial(OfficialDocumentData data) { LastOfficial = data; return inner.RenderOfficial(data); }
    }

    public class Factory : SitoraApiFactory
    {
        public Capturing Pdf { get; } = new();

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            builder.UseSetting("Email:InviteUrl", "https://richtower.example/accept-invite#token=");
            builder.ConfigureTestServices(services => services.AddSingleton<IPdfGenerator>(Pdf));
        }
    }

    [SkippableFact]
    public async Task FirstPages_OfEveryDocument_RuAndTg()
    {
        var dir = Environment.GetEnvironmentVariable("SITORA_DOC_SCREENS");
        Skip.If(string.IsNullOrWhiteSpace(dir), "SITORA_DOC_SCREENS не задана — скриншоты не нужны");
        Directory.CreateDirectory(dir!);

        var owner = await factory.CreateAdminClientAsync();
        var manager = await factory.CreateManagerClientAsync();
        var accountant = await factory.CreateAccountantClientAsync();
        await TestScenarios.SetRequisitesAsync(owner);
        await TestScenarios.SetDocumentSettingsAsync(owner);
        var templates = await TestScenarios.ReadAsync<List<ContractTemplateResponse>>(await owner.PostAsync("/api/v1/contract-templates/defaults", null));

        void SaveOfficial(string name) => File.WriteAllBytes(Path.Combine(dir!, name + ".png"), QuestPdfGenerator.OfficialFirstPagePng(factory.Pdf.LastOfficial!));

        foreach (var lang in new[] { "ru", "tg" })
        {
            // Подтверждение брони.
            var apartment = await factory.FindFreeApartmentAsync();
            var booking = await TestScenarios.ReadAsync<BookingResponse>(await manager.PostAsJsonAsync($"/api/v1/apartments/{apartment}/bookings",
                new CreateBookingRequest("Каримов Фаррух", SitoraApiFactory.RandomPhone(), null, null), TestJson.Options));
            await TestScenarios.ReadAsync<DocumentResponse>(await manager.PostAsJsonAsync($"/api/v1/bookings/{booking.Id}/confirmation",
                new GenerateBookingConfirmationRequest(lang), TestJson.Options));
            SaveOfficial($"booking-confirmation-{lang}");
            (await manager.PostAsJsonAsync($"/api/v1/bookings/{booking.Id}/cancel", new { reason = "скриншот" })).EnsureSuccessStatusCode();

            // Договор с рассрочкой (готовый шаблон) и уведомление о задолженности: график с просрочкой.
            var debtor = await TestScenarios.CreateDealAsync(factory);
            await TestScenarios.SetIdentityAsync(manager, debtor);
            await TestScenarios.CreatePlanAsync(factory, debtor.DealId, downPct: 20, months: 12, start: TestScenarios.Today.AddMonths(-3));
            var template = templates.Single(t => t.Kind == ContractKind.Equity && t.Lang == lang);
            await TestScenarios.ReadAsync<GeneratedContractResponse>(await manager.PostAsJsonAsync($"/api/v1/deals/{debtor.DealId}/contracts",
                new GenerateContractRequest(template.Id)));
            File.WriteAllBytes(Path.Combine(dir!, $"contract-equity-{lang}.png"), QuestPdfGenerator.ContractFirstPagePng(factory.Pdf.LastContract!));

            // Квитанция к приходному ордеру (язык — язык документов организации).
            await TestScenarios.SetDocumentSettingsAsync(owner, lang);
            var cashBuilding = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == debtor.DealId).Select(d => d.Apartment.Floor.BuildingId).SingleAsync());
            var tx = await TestScenarios.ReadAsync<CashTransactionResponse>(await accountant.PostAsJsonAsync($"/api/v1/buildings/{cashBuilding}/cash",
                new CreateCashTransactionRequest(12_500.50m, Currency.TJS, CashDirection.Income, CashCategory.ApartmentPayment, "Первоначальный взнос", TestScenarios.Today, debtor.DealId), TestJson.Options));
            (await accountant.GetAsync($"/api/v1/buildings/{cashBuilding}/cash/{tx.Id}/receipt.pdf")).EnsureSuccessStatusCode();
            File.WriteAllBytes(Path.Combine(dir!, $"cash-receipt-{lang}.png"), QuestPdfGenerator.CashReceiptFirstPagePng(factory.Pdf.LastReceipt!));
            await TestScenarios.SetDocumentSettingsAsync(owner);
            await TestScenarios.ReadAsync<GeneratedDocumentResponse>(await accountant.PostAsJsonAsync($"/api/v1/deals/{debtor.DealId}/documents/generate",
                new GenerateDocumentRequest(DocumentType.DebtNotice, lang), TestJson.Options));
            SaveOfficial($"debt-notice-{lang}");

            // Справка о полной оплате и акт приёма-передачи (дом введён в эксплуатацию).
            var paid = await TestScenarios.CreateDealAsync(factory);
            await TestScenarios.SetIdentityAsync(manager, paid);
            var plan = await TestScenarios.CreatePlanAsync(factory, paid.DealId, downPct: 50, months: 1, start: TestScenarios.Today.AddMonths(-1));
            (await TestScenarios.PayAsync(accountant, paid.DealId, plan.Total)).EnsureSuccessStatusCode();
            await TestScenarios.ReadAsync<GeneratedDocumentResponse>(await manager.PostAsJsonAsync($"/api/v1/deals/{paid.DealId}/documents/generate",
                new GenerateDocumentRequest(DocumentType.PaymentCertificate, lang), TestJson.Options));
            SaveOfficial($"payment-certificate-{lang}");
            var buildingId = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == paid.DealId).Select(d => d.Apartment.Floor.BuildingId).SingleAsync());
            (await owner.PutAsJsonAsync($"/api/v1/buildings/{buildingId}/commissioning", new CommissioningRequest(TestScenarios.Today), TestJson.Options)).EnsureSuccessStatusCode();
            var area = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == paid.DealId).Select(d => d.Apartment.Area).SingleAsync());
            await TestScenarios.ReadAsync<GeneratedDocumentResponse>(await manager.PostAsJsonAsync($"/api/v1/deals/{paid.DealId}/documents/generate",
                new GenerateDocumentRequest(DocumentType.AcceptanceAct, lang, new AcceptanceActRequest(area + 0.4m, "004512", "000318", "000207", null, 3, null)),
                TestJson.Options));
            SaveOfficial($"acceptance-act-{lang}");

            // Соглашение о расторжении: договор, платёж, отмена.
            (await TestScenarios.PayAsync(accountant, debtor.DealId, 5000m)).EnsureSuccessStatusCode();
            (await manager.PatchAsJsonAsync($"/api/v1/deals/{debtor.DealId}/stage", new ChangeDealStageRequest(DealStage.Cancelled, "Решение покупателя"),
                TestJson.Options)).EnsureSuccessStatusCode();
            await TestScenarios.ReadAsync<GeneratedDocumentResponse>(await manager.PostAsJsonAsync($"/api/v1/deals/{debtor.DealId}/documents/generate",
                new GenerateDocumentRequest(DocumentType.Termination, lang), TestJson.Options));
            SaveOfficial($"termination-{lang}");
        }
        Assert.True(Directory.GetFiles(dir!, "*.png").Length >= 12);
    }

    // PR 2: счёт, доп. соглашение, переуступка, уведомление о готовности, табель, акт материалов, отчёт о стройке.
    [SkippableFact]
    public async Task FirstPages_OfPr2Documents_RuAndTg()
    {
        var dir = Environment.GetEnvironmentVariable("SITORA_DOC_SCREENS");
        Skip.If(string.IsNullOrWhiteSpace(dir), "SITORA_DOC_SCREENS не задана — скриншоты не нужны");
        Directory.CreateDirectory(dir!);
        var owner = await factory.CreateAdminClientAsync();
        var manager = await factory.CreateManagerClientAsync();
        var accountant = await factory.CreateAccountantClientAsync();
        var content = await factory.CreateContentClientAsync();
        await TestScenarios.SetRequisitesAsync(owner);
        await TestScenarios.SetDocumentSettingsAsync(owner);
        await owner.PostAsync("/api/v1/contract-templates/defaults", null);
        var templates = (await owner.GetFromJsonAsync<List<ContractTemplateResponse>>("/api/v1/contract-templates", TestJson.Options))!;
        void Save(string name) => File.WriteAllBytes(Path.Combine(dir!, name + ".png"), QuestPdfGenerator.OfficialFirstPagePng(factory.Pdf.LastOfficial!));

        foreach (var lang in new[] { "ru", "tg" })
        {
            var template = templates.First(t => t.Kind == ContractKind.Equity && t.Lang == lang);
            var deal = await TestScenarios.CreateDealAsync(factory);
            await TestScenarios.SetIdentityAsync(manager, deal);
            var plan = await TestScenarios.CreatePlanAsync(factory, deal.DealId, downPct: 20, months: 10, start: TestScenarios.Today.AddDays(3));
            await TestScenarios.ReadAsync<GeneratedDocumentResponse>(await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/documents/generate",
                new GenerateDocumentRequest(DocumentType.Invoice, lang, ScheduleItemId: plan.Items[0].Id), TestJson.Options));
            Save($"invoice-{lang}");
            (await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/contracts", new GenerateContractRequest(template.Id))).EnsureSuccessStatusCode();
            // Новый график после договора — доп. соглашение само, на языке организации (на время снимка — язык документа).
            await TestScenarios.SetDocumentSettingsAsync(owner, lang);
            await TestScenarios.CreatePlanAsync(factory, deal.DealId, downPct: 25, months: 12, start: TestScenarios.Today.AddDays(3));
            Save($"annex-{lang}");

            var phone = SitoraApiFactory.RandomPhone();
            var newCustomer = await TestScenarios.ReadAsync<CustomerResponse>(await manager.PostAsJsonAsync("/api/v1/customers",
                new CreateCustomerRequest("Новиков Алишер", phone, null, null, null)));
            (await manager.PutAsJsonAsync($"/api/v1/customers/{newCustomer.Id}/identity",
                TestScenarios.Identity(phone, "7654321", "Новиков Алишер Рустамович"), TestJson.Options)).EnsureSuccessStatusCode();
            await TestScenarios.ReadAsync<DocumentResponse>(await owner.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/assignment",
                new AssignmentRequest(newCustomer.Id, lang), TestJson.Options));
            Save($"assignment-{lang}");

            var buildingId = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == deal.DealId).Select(d => d.Apartment.Floor.BuildingId).SingleAsync());
            var apartmentId = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == deal.DealId).Select(d => d.ApartmentId).SingleAsync());
            (await owner.PutAsJsonAsync($"/api/v1/buildings/{buildingId}/commissioning", new CommissioningRequest(null), TestJson.Options)).EnsureSuccessStatusCode();
            (await owner.PutAsJsonAsync($"/api/v1/buildings/{buildingId}/commissioning", new CommissioningRequest(TestScenarios.Today.AddDays(lang == "ru" ? 0 : -1)), TestJson.Options)).EnsureSuccessStatusCode();
            Save($"readiness-{lang}");

            var month = TestScenarios.Today.AddMonths(-1);
            foreach (var (name, spec, rate) in new[] { ("Сафаров Бахром", "каменщик", 150m), ("Каримов Олим", "электрик", 180m) })
            {
                var w = await TestScenarios.ReadAsync<WorkerResponse>(await owner.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/workers",
                    new SaveWorkerRequest(name + " " + lang, null, spec, null, rate), TestJson.Options));
                for (var d = 1; d <= 5; d++)
                    (await owner.PostAsJsonAsync($"/api/v1/workers/{w.Id}/attendance", new MarkAttendanceRequest(new DateOnly(month.Year, month.Month, d), null,
                        new TimeOnly(8, 0), new TimeOnly(17, 0)), TestJson.Options)).EnsureSuccessStatusCode();
            }
            await TestScenarios.ReadAsync<DocumentResponse>(await accountant.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/timesheet",
                new TimesheetRequest($"{month:yyyy-MM}", lang), TestJson.Options));
            Save($"timesheet-{lang}");

            var material = await TestScenarios.ReadAsync<MaterialResponse>(await content.PostAsJsonAsync($"/api/v1/apartments/{apartmentId}/materials",
                new SaveMaterialRequest("Цемент М400", MaterialUnit.Kilogram, 500m, 2.5m, Currency.TJS, "ООО «Цемент»"), TestJson.Options));
            await TestScenarios.ReadAsync<DocumentResponse>(await content.PostAsJsonAsync($"/api/v1/materials/{material.Id}/act", new GenerateBookingConfirmationRequest(lang), TestJson.Options));
            Save($"materials-act-{lang}");

            (await content.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/stages", new SaveStageRequest("Каркас " + lang, 70, 1), TestJson.Options)).EnsureSuccessStatusCode();
            await TestScenarios.ReadAsync<DocumentResponse>(await owner.PostAsJsonAsync($"/api/v1/buildings/{buildingId}/progress-report", new GenerateBookingConfirmationRequest(lang), TestJson.Options));
            Save($"construction-report-{lang}");
        }
        await TestScenarios.SetDocumentSettingsAsync(owner);
    }
}
