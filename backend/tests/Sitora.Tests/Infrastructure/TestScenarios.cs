using System.Text.Json;
using System.Net.Http.Json;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Enums;

namespace Sitora.Tests.Infrastructure;

public record DealScenario(Guid DealId, Guid CustomerId, string Phone, decimal Price);

public static class TestScenarios
{
    public static DateOnly Today => DushanbeTime.Today(DateTime.UtcNow);

    // Новый клиент, свободная квартира и сделка на этапе «Договор».
    public static async Task<DealScenario> CreateDealAsync(SitoraApiFactory factory, Currency currency = Currency.TJS, Guid? apartmentId = null)
    {
        var manager = await factory.CreateManagerClientAsync();
        var phone = SitoraApiFactory.RandomPhone();
        var customer = await ReadAsync<CustomerResponse>(await manager.PostAsJsonAsync("/api/v1/customers",
            new CreateCustomerRequest("Покупатель Кабинета", phone, null, null, null)));
        var deal = await ReadAsync<DealResponse>(await manager.PostAsJsonAsync("/api/v1/deals",
            new CreateDealRequest(apartmentId ?? await factory.FindFreeApartmentAsync(), customer.Id, DealStage.Contract, currency, null, null),
            TestJson.Options));
        return new DealScenario(deal.Id, customer.Id, phone, deal.FinalPrice);
    }

    public static async Task<ScheduleResponse> CreatePlanAsync(SitoraApiFactory factory, Guid dealId,
        decimal downPct = 20, int months = 10, int day = 5, DateOnly? start = null)
    {
        var manager = await factory.CreateManagerClientAsync();
        return await ReadAsync<ScheduleResponse>(await manager.PostAsJsonAsync($"/api/v1/deals/{dealId}/plan",
            new CreatePlanRequest(downPct, months, day, start ?? Today.AddMonths(-2))));
    }

    public static async Task<HttpResponseMessage> PayAsync(HttpClient accountant, Guid dealId, decimal amount,
        Currency currency = Currency.TJS, DateOnly? paidAt = null) =>
        await accountant.PostAsJsonAsync($"/api/v1/deals/{dealId}/payments",
            new CreatePaymentRequest(amount, currency, paidAt ?? Today, PaymentMethod.BankTransfer, null), TestJson.Options);

    // Полные реквизиты организации владельца (все обязательные для документов) — тестовые значения.
    public static readonly RequisitesDto FullRequisites = new("ООО «Тест Строй»", "020012345", "Алиф Банк", "20202972000000000123",
        "350101626", "Рахимов Рустам Каримович", "г. Душанбе, ул. Рудаки, 1", "0110012345", "Директор");

    // Реквизиты и (для договора) разрешение на строительство у всех домов организации — тестовые значения.
    public static async Task SetRequisitesAsync(HttpClient owner)
    {
        (await owner.PutAsJsonAsync("/api/v1/owner/requisites", FullRequisites)).EnsureSuccessStatusCode();
        await SetPermitsAsync(owner);
    }

    public static async Task SetPermitsAsync(HttpClient owner)
    {
        var buildings = await owner.GetFromJsonAsync<JsonElement>("/api/v1/buildings?pageSize=100", TestJson.Options);
        foreach (var b in buildings.GetProperty("items").EnumerateArray())
            (await owner.PutAsJsonAsync($"/api/v1/buildings/{b.GetProperty("id").GetGuid()}/contract-info", Permit, TestJson.Options)).EnsureSuccessStatusCode();
        // Курс НБТ на сегодня — договор долевого участия пишет цену в долларах и сомони.
        (await owner.PutAsJsonAsync("/api/v1/rates", new SetRateRequest(Today, Currency.USD, 10.9700m), TestJson.Options)).EnsureSuccessStatusCode();
    }

    public static readonly BuildingContractInfoDto Permit = new("15/2024", new DateOnly(2024, 3, 12), "Главное управление архитектуры и градостроительства г. Душанбе",
        "Блок из 16 этажей, нижние два этажа — коммерческие помещения", "Блоки 16-ошёна, ду ошёнаи поён — биноҳои тиҷоратӣ", ["entranceDoor", "windows", "electricity", "water", "noPlaster", "noScreed"]);

    public static async Task SetDocumentSettingsAsync(HttpClient owner, string lang = "ru") =>
        (await owner.PutAsJsonAsync("/api/v1/owner/document-settings",
            new DocumentSettingsDto(10m, 0.1m, 10m, null, 2, 10, lang, 4))).EnsureSuccessStatusCode();

    // Данные покупателя для документов (тестовые; номер паспорта уникален на вызов — его ищут в журнале).
    public static BuyerIdentityDto Identity(string phone, string number = "1234567", string fullName = "Каримов Фаррух Рустамович") =>
        new(fullName, "A", number, "ОВД района Сино", new DateOnly(2018, 3, 1), new DateOnly(1990, 5, 12),
            "г. Душанбе, ул. Айни, 12, кв. 5", phone);

    public static async Task<BuyerIdentityResponse> SetIdentityAsync(HttpClient staff, DealScenario deal, string number = "1234567") =>
        await ReadAsync<BuyerIdentityResponse>(await staff.PutAsJsonAsync($"/api/v1/deals/{deal.DealId}/buyer-identity",
            Identity(deal.Phone, number), TestJson.Options));

    public static async Task<T> ReadAsync<T>(HttpResponseMessage response)
    {
        Assert.True(response.IsSuccessStatusCode, $"{(int)response.StatusCode}: {await response.Content.ReadAsStringAsync()}");
        return (await response.Content.ReadFromJsonAsync<T>(TestJson.Options))!;
    }
}
