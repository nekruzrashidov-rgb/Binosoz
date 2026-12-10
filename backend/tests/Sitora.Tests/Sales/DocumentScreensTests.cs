using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Sitora.Domain.DTOs.Cash;
using Sitora.Domain.DTOs.Catalog;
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
        public byte[] RenderCashReceipt(CashReceiptData data) => inner.RenderCashReceipt(data);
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
            var template = templates.Single(t => t.Kind == ContractKind.Installment && t.Lang == lang);
            await TestScenarios.ReadAsync<GeneratedContractResponse>(await manager.PostAsJsonAsync($"/api/v1/deals/{debtor.DealId}/contracts",
                new GenerateContractRequest(template.Id)));
            File.WriteAllBytes(Path.Combine(dir!, $"contract-installment-{lang}.png"), QuestPdfGenerator.ContractFirstPagePng(factory.Pdf.LastContract!));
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
        Assert.Equal(12, Directory.GetFiles(dir!, "*.png").Length);
    }
}
