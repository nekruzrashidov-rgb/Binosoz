using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Integrations;
using Sitora.Infrastructure.Services;
using Sitora.Tests.Infrastructure;
using Sitora.Tests.Payments;
using UglyToad.PdfPig;

namespace Sitora.Tests.Sales;

// Документы системы (PROMPT_HUJJATHO, PR 1): без реквизитов и без данных покупателя — 422 и ничего не создаётся;
// PDF — A4, номер серии, QR, суммы прописью; повтор — версия + 1 и «заменён»; номера без дыр при параллельных запросах;
// триггеры (бронь, 7 дней просрочки, последний платёж, отмена) — ровно один документ; доступ по ролям; /verify без
// персональных данных и сумм.
public class OfficialDocumentTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private const float A4Width = 595.3f, A4Height = 841.9f;

    [Fact]
    public async Task PaymentCertificate_NeedsRequisitesAndBuyerData_ThenPdf_Versions_Verify()
    {
        var owner = await factory.CreateAdminClientAsync();
        var manager = await factory.CreateManagerClientAsync();
        var accountant = await factory.CreateAccountantClientAsync();
        // Реквизиты пусты (другой тест класса мог их задать — очищаем).
        (await owner.PutAsJsonAsync("/api/v1/owner/requisites", new RequisitesDto(null, null, null, null, null, null, null))).EnsureSuccessStatusCode();

        var deal = await TestScenarios.CreateDealAsync(factory);
        var plan = await TestScenarios.CreatePlanAsync(factory, deal.DealId, downPct: 50, months: 1, start: TestScenarios.Today.AddMonths(-1));
        (await TestScenarios.PayAsync(accountant, deal.DealId, plan.Total)).EnsureSuccessStatusCode();
        // Последний платёж без реквизитов: справка не создана (пропуск в лог), платёж принят.
        Assert.False(await factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters().AnyAsync(d => d.DealId == deal.DealId)));

        var generate = new GenerateDocumentRequest(DocumentType.PaymentCertificate, "ru");
        var noRequisites = await AssertCode(await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/documents/generate", generate, TestJson.Options),
            HttpStatusCode.UnprocessableEntity, "requisites_missing");
        Assert.Contains("rym", noRequisites.GetProperty("missing").EnumerateArray().Select(e => e.GetString()));

        await TestScenarios.SetRequisitesAsync(owner);
        var noBuyer = await AssertCode(await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/documents/generate", generate, TestJson.Options),
            HttpStatusCode.UnprocessableEntity, "buyer_data_missing");
        Assert.Contains("passportNumber", noBuyer.GetProperty("missing").EnumerateArray().Select(e => e.GetString()));
        Assert.False(await factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters().AnyAsync(d => d.DealId == deal.DealId)));

        // Окно «Данные покупателя»: всё обязательно; сохраняется в карточку, в журнал — только названия полей.
        await AssertCode(await manager.PutAsJsonAsync($"/api/v1/deals/{deal.DealId}/buyer-identity",
            TestScenarios.Identity(deal.Phone) with { PassportIssuedBy = " " }, TestJson.Options), HttpStatusCode.UnprocessableEntity, "buyer_data_missing");
        var passportNumber = Random.Shared.Next(1_000_000, 9_999_999).ToString();
        var saved = await TestScenarios.SetIdentityAsync(manager, deal, passportNumber);
        Assert.Empty(saved.Missing);
        var identityLog = await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters()
            .SingleAsync(a => a.EntityId == deal.CustomerId && a.Action == "IdentityUpdated"));
        Assert.DoesNotContain(passportNumber, identityLog.After ?? "");
        Assert.Contains("passportNumber", identityLog.After ?? "");
        // Контент паспорт не видит.
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateContentClientAsync()).GetAsync($"/api/v1/deals/{deal.DealId}/buyer-identity")).StatusCode);

        var first = (await TestScenarios.ReadAsync<GeneratedDocumentResponse>(
            await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/documents/generate", generate, TestJson.Options))).Document;
        var year = TestScenarios.Today.Year;
        Assert.Matches($"^СП-{year}-\\d{{4}}$", first.ContractNumber);
        Assert.Equal((1, DocumentStatus.Valid, "ru"), (first.Version!.Value, first.Status, first.Lang));

        // PDF: A4, номер, сумма прописью, QR (картинка), ФИО и паспорт покупателя, реквизиты застройщика, пустая линия подписи.
        var bytes = await DownloadAsync(manager, first.Id);
        using (var pdf = PdfDocument.Open(bytes))
        {
            var page = pdf.GetPage(1);
            Assert.Equal(A4Width, (float)page.Width, 0);
            Assert.Equal(A4Height, (float)page.Height, 0);
            Assert.NotEmpty(page.GetImages());
        }
        var text = SchedulePdfTests.ExtractText(bytes);
        Assert.Contains(first.ContractNumber!, text);
        Assert.Contains(SchedulePdfTests.Compact(MoneyInWords.Format(plan.Total, Currency.TJS, "ru")), text);
        Assert.Contains(SchedulePdfTests.Compact(QuestPdfGenerator.Money(plan.Total)), text);
        Assert.Contains(passportNumber, text);
        Assert.Contains("РЯМ0110012345", text);
        Assert.Contains("/РахимовР.К./", text);
        Assert.Contains("СПРАВКАОПОЛНОЙОПЛАТЕ", text);

        // Повтор — тот же номер, версия 2; прежняя — «заменён» на странице проверки.
        var second = (await TestScenarios.ReadAsync<GeneratedDocumentResponse>(
            await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/documents/generate", generate with { Lang = "tg" }, TestJson.Options))).Document;
        Assert.Equal((first.ContractNumber, 2, "tg"), (second.ContractNumber, second.Version!.Value, second.Lang));
        var tgText = SchedulePdfTests.ExtractText(await DownloadAsync(manager, second.Id));
        Assert.Contains("СПРАВКАИПАРДОХТИПУРРА", tgText);
        Assert.Contains("Сохтмончӣ", tgText);
        Assert.DoesNotContain("домсоз", tgText, StringComparison.OrdinalIgnoreCase);

        var anonymous = factory.CreateClient();
        var verifyOld = await anonymous.GetAsync($"/api/v1/public/documents/verify/{first.VerifyCode}");
        var oldJson = await verifyOld.Content.ReadAsStringAsync();
        Assert.True(verifyOld.IsSuccessStatusCode, oldJson);
        var old = JsonSerializer.Deserialize<DocumentVerifyResponse>(oldJson, TestJson.Options)!;
        Assert.Equal((DocumentType.PaymentCertificate, first.ContractNumber, DocumentStatus.Replaced), (old.Type, old.Number, old.Status));
        Assert.Equal("ООО «Тест Строй»", old.Organization);
        // Ни ФИО, ни телефона, ни паспорта, ни сумм.
        Assert.DoesNotContain("Каримов", oldJson);
        Assert.DoesNotContain(passportNumber, oldJson);
        Assert.DoesNotContain(deal.Phone.TrimStart('+'), oldJson);
        Assert.DoesNotContain(plan.Total.ToString(System.Globalization.CultureInfo.InvariantCulture), oldJson);
        var current = await TestScenarios.ReadAsync<DocumentVerifyResponse>(await anonymous.GetAsync($"/api/v1/public/documents/verify/{second.VerifyCode}"));
        Assert.Equal(DocumentStatus.Valid, current.Status);
        Assert.Equal(HttpStatusCode.NotFound, (await anonymous.GetAsync("/api/v1/public/documents/verify/ZZZZZZZZZZZZ")).StatusCode);

        // Покупатель: своя справка — готовая, без новой версии; уведомление о долге — нельзя; чужая сделка — 404.
        var buyer = await factory.CreateCustomerClientAsync(deal.Phone);
        var mine = (await TestScenarios.ReadAsync<GeneratedDocumentResponse>(
            await buyer.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/documents/generate", generate, TestJson.Options))).Document;
        Assert.Equal(second.Id, mine.Id);
        Assert.Equal(HttpStatusCode.Forbidden, (await buyer.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/documents/generate",
            new GenerateDocumentRequest(DocumentType.DebtNotice), TestJson.Options)).StatusCode);
        var other = await TestScenarios.CreateDealAsync(factory);
        Assert.Equal(HttpStatusCode.NotFound, (await buyer.PostAsJsonAsync($"/api/v1/deals/{other.DealId}/documents/generate", generate, TestJson.Options)).StatusCode);
        var cabinetDocs = (await buyer.GetFromJsonAsync<List<DocumentResponse>>($"/api/v1/deals/{deal.DealId}/documents", TestJson.Options))!;
        Assert.Equal(2, cabinetDocs.Count(d => d.Type == DocumentType.PaymentCertificate));
        // Покупатель сам видит и меняет свои паспортные данные (кабинет → Настройки).
        var myIdentity = await TestScenarios.ReadAsync<BuyerIdentityResponse>(await buyer.GetAsync("/api/v1/profile/identity"));
        Assert.Equal(passportNumber, myIdentity.Identity.PassportNumber);
    }

    [Fact]
    public async Task BookingConfirmation_AutomaticOnce_ParallelNumbersWithoutGaps_BookingDocuments()
    {
        var owner = await factory.CreateAdminClientAsync();
        await TestScenarios.SetRequisitesAsync(owner);
        var manager = await factory.CreateManagerClientAsync();

        // Брони параллельно: у каждой ровно одно подтверждение, номера подряд без дыр.
        var apartments = await factory.WithDbAsync(db => db.Apartments
            .Where(a => a.Status == ApartmentStatus.Free && a.Floor.Building.BlockCode == null && a.Kind == ApartmentKind.Residential
                        && !db.Deals.Any(d => d.ApartmentId == a.Id && d.Stage != DealStage.Cancelled))
            .OrderByDescending(a => a.Floor.Number).ThenByDescending(a => a.Number).Select(a => a.Id).Take(4).ToListAsync());
        Assert.Equal(4, apartments.Count);
        var clients = await Task.WhenAll(apartments.Select(_ => factory.CreateManagerClientAsync()));
        var responses = await Task.WhenAll(apartments.Select((a, i) => clients[i].PostAsJsonAsync($"/api/v1/apartments/{a}/bookings",
            new CreateBookingRequest("Гость " + i, SitoraApiFactory.RandomPhone(), null, null), TestJson.Options)));
        var bookings = new List<Guid>();
        foreach (var r in responses)
            bookings.Add((await TestScenarios.ReadAsync<BookingResponse>(r)).Id);

        var docs = await factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters().AsNoTracking()
            .Where(d => d.BookingId != null && bookings.Contains(d.BookingId.Value)).ToListAsync());
        Assert.Equal(4, docs.Count);
        Assert.All(docs, d => Assert.Equal((DocumentType.BookingConfirmation, 1, DocumentStatus.Valid), (d.Type, d.Version!.Value, d.Status)));
        var seq = docs.Select(d => int.Parse(d.ContractNumber![(d.ContractNumber!.LastIndexOf('-') + 1)..])).Order().ToList();
        Assert.Equal(seq.Count, seq.Distinct().Count());
        Assert.Equal(3, seq[^1] - seq[0]);

        // Повторный запуск триггера — тот же документ, не второй.
        using (var scope = factory.Services.CreateScope())
            await scope.ServiceProvider.GetRequiredService<OfficialDocumentService>().AutoBookingConfirmationAsync(bookings[0], CancellationToken.None);
        Assert.Equal(1, await factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters().CountAsync(d => d.BookingId == bookings[0])));

        // Кнопка в CRM — новая версия того же номера; документы брони видны по брони.
        var again = await TestScenarios.ReadAsync<DocumentResponse>(await manager.PostAsJsonAsync($"/api/v1/bookings/{bookings[0]}/confirmation",
            new GenerateBookingConfirmationRequest("tg"), TestJson.Options));
        Assert.Equal(2, again.Version);
        var list = (await manager.GetFromJsonAsync<List<DocumentResponse>>($"/api/v1/bookings/{bookings[0]}/documents", TestJson.Options))!;
        Assert.Equal([DocumentStatus.Valid, DocumentStatus.Replaced], list.Select(d => d.Status));
        var text = SchedulePdfTests.ExtractText(await DownloadAsync(manager, again.Id));
        Assert.Contains("ТАСДИҚИБРОНЬ", text);
        // Чужому — 404.
        var stranger = await factory.CreateCustomerClientAsync((await TestScenarios.CreateDealAsync(factory)).Phone);
        Assert.Equal(HttpStatusCode.NotFound, (await stranger.GetAsync($"/api/v1/bookings/{bookings[0]}/documents")).StatusCode);
    }

    [Fact]
    public async Task DebtNotice_AfterSevenDaysOnce_WithPenalty_AndAccountantButton()
    {
        var owner = await factory.CreateAdminClientAsync();
        await TestScenarios.SetRequisitesAsync(owner);
        var deal = await TestScenarios.CreateDealAsync(factory);
        // График начался 3 месяца назад, ничего не оплачено: взнос и платежи просрочены больше 7 дней.
        await TestScenarios.CreatePlanAsync(factory, deal.DealId, downPct: 20, months: 10, start: TestScenarios.Today.AddMonths(-3));

        // Считаем уведомления только по сделке этого теста: задача обходит все сделки общей тестовой базы, и с течением дат
        // просроченными становятся сделки других тестов — общий результат RunDebtNoticesAsync от них зависит.
        Task<int> Notices() => CountAsync(deal.DealId, DocumentType.DebtNotice);

        // Без условий неустойки уведомление не создаётся.
        (await owner.PutAsJsonAsync("/api/v1/owner/document-settings", new DocumentSettingsDto(null, null, null, null, null, null, null, null))).EnsureSuccessStatusCode();
        await RunDebtAsync();
        Assert.Equal(0, await Notices());
        await TestScenarios.SetDocumentSettingsAsync(owner);

        // Просрочка больше 7 дней — одно уведомление; повторный запуск в тот же день второго не создаёт.
        await RunDebtAsync();
        Assert.Equal(1, await Notices());
        await RunDebtAsync();
        Assert.Equal(1, await Notices());
        var notice = await factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters().SingleAsync(d => d.DealId == deal.DealId && d.Type == DocumentType.DebtNotice));
        Assert.StartsWith("debt:", notice.TriggerKey);
        var text = SchedulePdfTests.ExtractText(await DownloadAsync(await factory.CreateManagerClientAsync(), notice.Id));
        Assert.Contains("УВЕДОМЛЕНИЕОЗАДОЛЖЕННОСТИ", text);
        Assert.Contains("Неустойка", text);

        // Бухгалтер — кнопка: новая версия того же уведомления. Контент — нет доступа.
        var accountant = await factory.CreateAccountantClientAsync();
        var manual = (await TestScenarios.ReadAsync<GeneratedDocumentResponse>(await accountant.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/documents/generate",
            new GenerateDocumentRequest(DocumentType.DebtNotice), TestJson.Options))).Document;
        Assert.Equal((notice.ContractNumber, 2), (manual.ContractNumber, manual.Version!.Value));
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateContentClientAsync()).PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/documents/generate",
            new GenerateDocumentRequest(DocumentType.DebtNotice), TestJson.Options)).StatusCode);

        // Сделка без просрочки — «просроченной задолженности нет».
        var clean = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.CreatePlanAsync(factory, clean.DealId, start: TestScenarios.Today.AddDays(10));
        await AssertCode(await accountant.PostAsJsonAsync($"/api/v1/deals/{clean.DealId}/documents/generate",
            new GenerateDocumentRequest(DocumentType.DebtNotice), TestJson.Options), HttpStatusCode.UnprocessableEntity, "no_overdue_debt");
    }

    [Fact]
    public async Task LastPayment_And_Cancellation_CreateExactlyOneDocument_AcceptanceNeedsCommissioning()
    {
        var owner = await factory.CreateAdminClientAsync();
        await TestScenarios.SetRequisitesAsync(owner);
        await TestScenarios.SetDocumentSettingsAsync(owner);
        var manager = await factory.CreateManagerClientAsync();
        var accountant = await factory.CreateAccountantClientAsync();

        // Последний платёж — справка ровно одна; повтор триггера ничего не добавляет.
        var paid = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.SetIdentityAsync(manager, paid);
        var plan = await TestScenarios.CreatePlanAsync(factory, paid.DealId, downPct: 50, months: 1, start: TestScenarios.Today.AddMonths(-1));
        (await TestScenarios.PayAsync(accountant, paid.DealId, plan.Total / 2)).EnsureSuccessStatusCode();
        Assert.Equal(0, await CountAsync(paid.DealId, DocumentType.PaymentCertificate));
        (await TestScenarios.PayAsync(accountant, paid.DealId, plan.Total - plan.Total / 2)).EnsureSuccessStatusCode();
        Assert.Equal(1, await CountAsync(paid.DealId, DocumentType.PaymentCertificate));
        using (var scope = factory.Services.CreateScope())
            await scope.ServiceProvider.GetRequiredService<OfficialDocumentService>().AutoPaymentCertificateAsync(paid.DealId, CancellationToken.None);
        Assert.Equal(1, await CountAsync(paid.DealId, DocumentType.PaymentCertificate));

        // Акт приёма-передачи — только когда дом введён в эксплуатацию; другая площадь — подсказка о доп. соглашении.
        var acceptance = new GenerateDocumentRequest(DocumentType.AcceptanceAct, "ru",
            new AcceptanceActRequest(10_000m, "12345", "001", "002", null, 3, null));
        await AssertCode(await manager.PostAsJsonAsync($"/api/v1/deals/{paid.DealId}/documents/generate", acceptance, TestJson.Options),
            HttpStatusCode.UnprocessableEntity, "building_not_commissioned");
        var buildingId = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == paid.DealId).Select(d => d.Apartment.Floor.BuildingId).SingleAsync());
        await AssertCode(await owner.PutAsJsonAsync($"/api/v1/buildings/{buildingId}/commissioning",
            new CommissioningRequest(TestScenarios.Today.AddDays(5)), TestJson.Options), HttpStatusCode.UnprocessableEntity, "invalid_commissioning_date");
        (await owner.PutAsJsonAsync($"/api/v1/buildings/{buildingId}/commissioning", new CommissioningRequest(TestScenarios.Today), TestJson.Options)).EnsureSuccessStatusCode();
        var act = await TestScenarios.ReadAsync<GeneratedDocumentResponse>(await manager.PostAsJsonAsync($"/api/v1/deals/{paid.DealId}/documents/generate",
            acceptance, TestJson.Options));
        Assert.StartsWith("СҚ-", act.Document.ContractNumber);
        Assert.NotNull(act.Hint);
        var actText = SchedulePdfTests.ExtractText(await DownloadAsync(manager, act.Document.Id));
        Assert.Contains("АКТПРИЁМА-ПЕРЕДАЧИПОМЕЩЕНИЯ", actText);
        Assert.Contains("12345", actText);

        // Отмена сделки с договором — соглашение о расторжении ровно одно; квартира вернулась в продажу.
        var contractTemplate = await TestScenarios.ReadAsync<List<ContractTemplateResponse>>(await owner.PostAsync("/api/v1/contract-templates/defaults", null));
        var installment = contractTemplate.Single(t => t.Kind == ContractKind.Equity && t.Lang == "ru");
        var cancelled = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.SetIdentityAsync(manager, cancelled);
        var cplan = await TestScenarios.CreatePlanAsync(factory, cancelled.DealId, start: TestScenarios.Today.AddMonths(-1));
        (await TestScenarios.PayAsync(accountant, cancelled.DealId, 1000m)).EnsureSuccessStatusCode();
        var contract = await TestScenarios.ReadAsync<GeneratedContractResponse>(await manager.PostAsJsonAsync(
            $"/api/v1/deals/{cancelled.DealId}/contracts", new GenerateContractRequest(installment.Id)));
        var contractText = SchedulePdfTests.ExtractText(await DownloadAsync(manager, contract.Document.Id));
        // Договор долевого участия: 12 обязательных пунктов, разрешение, цена в $ и сомони прописью, площадь прописью, экземпляры.
        Assert.Contains("долевогоучастиявстроительствемногоэтажногожилогодома", contractText);
        Assert.Contains("№15/2024от12.03.2024", contractText);
        Assert.Contains("долл.США", contractText);
        Assert.Contains("10,9700", contractText);
        Assert.Contains("входнаядверьустановлена", contractText);
        Assert.Contains("БТИ", contractText);
        Assert.Contains("удерживает10%", contractText);
        Assert.Contains("больше4месяцев", contractText);
        Assert.Contains("Отпечатанов2экземплярах", contractText);
        Assert.Contains("неустойку0,1%", contractText);
        Assert.NotNull(contract.Document.VerifyCode);

        (await manager.PatchAsJsonAsync($"/api/v1/deals/{cancelled.DealId}/stage", new ChangeDealStageRequest(DealStage.Cancelled, "Покупатель передумал"),
            TestJson.Options)).EnsureSuccessStatusCode();
        Assert.Equal(1, await CountAsync(cancelled.DealId, DocumentType.Termination));
        using (var scope = factory.Services.CreateScope())
            await scope.ServiceProvider.GetRequiredService<OfficialDocumentService>().AutoTerminationAsync(cancelled.DealId, CancellationToken.None);
        Assert.Equal(1, await CountAsync(cancelled.DealId, DocumentType.Termination));
        var termination = await factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters().SingleAsync(d => d.DealId == cancelled.DealId && d.Type == DocumentType.Termination));
        var termText = SchedulePdfTests.ExtractText(await DownloadAsync(manager, termination.Id));
        // Оплачено 1000, удержание 10% = 100; неустойка — по просроченным платежам (если есть) — к возврату не больше 900.
        Assert.Contains("СОГЛАШЕНИЕОРАСТОРЖЕНИИДОГОВОРА", termText);
        Assert.Contains(SchedulePdfTests.Compact(QuestPdfGenerator.Money(100m)), termText);
        Assert.Contains(contract.ContractNumber, termText);
        var apartment = await factory.WithDbAsync(db => db.Deals.IgnoreQueryFilters().Where(d => d.Id == cancelled.DealId).Select(d => d.Apartment.Status).SingleAsync());
        Assert.Equal(ApartmentStatus.Free, apartment);
        _ = cplan;
    }

    [Fact]
    public void OfficialPdf_IsA4_WithNumberQrAndEmptySignatureLines()
    {
        var frame = new DocumentFrame("ООО «Рич Тауэр»", null, "ИНН 1 · РЯМ 2", "БР-2026-0007", "https://example.test/verify/ABCDEFGH2345", "tg");
        var data = new OfficialDocumentData(frame, "ТАСДИҚИ БРОНЬ", "№ БР-2026-0007", "Сана: 08.12.2026",
            [OfficialBlock.Paragraph("Матн"), OfficialBlock.Total("Ҳамагӣ: " + MoneyInWords.Format(1234.5m, Currency.TJS, "tg"))],
            [new DocSignature("Сохтмончӣ", "Директор", "Рахимов Рустам Каримович", true)], DateTime.UtcNow);
        var bytes = new QuestPdfGenerator().RenderOfficial(data);
        using var pdf = PdfDocument.Open(bytes);
        var page = pdf.GetPage(1);
        Assert.Equal(A4Width, (float)page.Width, 0);
        Assert.Equal(A4Height, (float)page.Height, 0);
        Assert.Single(page.GetImages());
        var text = SchedulePdfTests.ExtractText(bytes);
        Assert.Contains("№БР-2026-0007", text);
        Assert.Contains(SchedulePdfTests.Compact(MoneyInWords.Format(1234.5m, Currency.TJS, "tg")), text);
        Assert.Contains("__________________/РахимовР.К./", text);
        Assert.Contains("Ҷ.М.", text);
        Assert.Contains("Саҳ.1/1", text);
    }

    private async Task<int> RunDebtAsync()
    {
        using var scope = factory.Services.CreateScope();
        return await scope.ServiceProvider.GetRequiredService<OfficialDocumentService>().RunDebtNoticesAsync(CancellationToken.None);
    }

    private Task<int> CountAsync(Guid dealId, DocumentType type) =>
        factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters().CountAsync(d => d.DealId == dealId && d.Type == type));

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
