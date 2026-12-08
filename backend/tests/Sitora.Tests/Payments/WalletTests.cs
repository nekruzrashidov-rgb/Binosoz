using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.DTOs.Wallets;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Services;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Payments;

// Демонстрационный кошелёк: создаётся при первом открытии, полные данные карты — только по 4-значному коду (5 ошибок —
// 15 минут блокировки), сотрудникам — маска и баланс в своей организации или доме.
public class WalletTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private const string Url = "/api/v1/cabinet/wallet";
    private const string Pin = "4829";

    [Fact]
    public async Task FirstOpen_CreatesOneWallet_WithMaskOnly_AndAudit()
    {
        var (customer, deal) = await CreateCustomerAsync();

        // Два одновременных первых открытия — один кошелёк.
        var responses = await Task.WhenAll(customer.GetAsync(Url), customer.GetAsync(Url));
        Assert.All(responses, r => Assert.Equal(HttpStatusCode.OK, r.StatusCode));
        Assert.True(responses[0].Headers.CacheControl?.NoStore);
        var json = await responses[0].Content.ReadAsStringAsync();
        var wallet = await TestScenarios.ReadAsync<WalletResponse>(responses[1]);

        var row = await RowAsync(deal.CustomerId);
        Assert.Matches("^5440[0-9]{12}$", row.CardNumberFull);
        // Номер заведомо не настоящий: контрольная цифра неверна.
        Assert.False(WalletService.IsLuhnValid(row.CardNumberFull));
        Assert.Equal($"5440 •••• •••• {row.CardNumberFull[^4..]}", wallet.CardMask);
        Assert.DoesNotContain(row.CardNumberFull, json);
        Assert.DoesNotContain("cvv", json, StringComparison.OrdinalIgnoreCase);
        Assert.Equal((WalletService.DemoStartBalance, Currency.TJS, false, true), (wallet.Balance, wallet.Currency, wallet.HasPin, wallet.CanPay));
        Assert.Equal(TestScenarios.Today.Year + 3, wallet.ExpiryYear);
        // CVV не в открытом виде, код ещё не задан.
        Assert.StartsWith("v1:", row.CvvEncrypted);
        Assert.Null(row.PinHash);
        Assert.Equal(["Created"], await ActionsAsync(row.Id));
    }

    [Theory]
    [InlineData(null, false)]
    [InlineData("", false)]
    [InlineData("123", false)]
    [InlineData("48291", false)]
    [InlineData("48a1", false)]
    [InlineData("٤٨٢٩", false)]
    [InlineData("1111", false)]
    [InlineData("1234", false)]
    [InlineData("4321", false)]
    [InlineData("0123", false)]
    [InlineData("4829", true)]
    [InlineData("1122", true)]
    [InlineData("1357", true)]
    public void PinRules_FourDigits_NotSame_NotSequence(string? pin, bool valid) =>
        Assert.Equal(valid, WalletPinRules.Check(pin) is null);

    [Fact]
    public async Task SetPin_ChecksRules_IsStoredAsHash_AndOnlyOnce()
    {
        var (customer, deal) = await CreateCustomerAsync();
        // Без кода полные данные не открыть.
        Assert.Equal((HttpStatusCode.Conflict, "wallet_pin_not_set"), await StatusAndCodeAsync(await RevealAsync(customer, Pin)));
        Assert.Equal((HttpStatusCode.UnprocessableEntity, "wallet_pin_format"), await StatusAndCodeAsync(await SetPinAsync(customer, "123")));
        Assert.Equal((HttpStatusCode.UnprocessableEntity, "pin_weak"), await StatusAndCodeAsync(await SetPinAsync(customer, "7777")));
        Assert.Equal((HttpStatusCode.UnprocessableEntity, "wallet_pin_weak"), await StatusAndCodeAsync(await SetPinAsync(customer, "4321")));

        Assert.True((await TestScenarios.ReadAsync<WalletResponse>(await SetPinAsync(customer, Pin))).HasPin);
        Assert.Equal((HttpStatusCode.Conflict, "wallet_pin_already_set"), await StatusAndCodeAsync(await SetPinAsync(customer, "5938")));

        var row = await RowAsync(deal.CustomerId);
        Assert.NotNull(row.PinHash);
        Assert.DoesNotContain(Pin, row.PinHash);
    }

    [Fact]
    public async Task Reveal_ShowsFullCard_AndEveryViewIsAudited_WithoutSecrets()
    {
        var (customer, deal) = await CreateCustomerAsync();
        await SetPinAsync(customer, Pin);
        var row = await RowAsync(deal.CustomerId);

        var response = await RevealAsync(customer, Pin);
        Assert.True(response.Headers.CacheControl?.NoStore);
        var card = await TestScenarios.ReadAsync<WalletCardResponse>(response);
        Assert.Equal((row.CardNumberFull, row.ExpiryMonth, row.ExpiryYear), (card.CardNumber, card.ExpiryMonth, card.ExpiryYear));
        Assert.Matches("^[0-9]{3}$", card.Cvv);
        // CVV тот же при каждом просмотре.
        Assert.Equal(card.Cvv, (await TestScenarios.ReadAsync<WalletCardResponse>(await RevealAsync(customer, Pin))).Cvv);

        Assert.Equal(["Created", "WalletPinSet", "WalletCardViewed", "WalletCardViewed"], await ActionsAsync(row.Id));
        var audit = await factory.WithDbAsync(db => db.AuditLogs.Where(l => l.EntityId == row.Id).Select(l => l.After).ToListAsync());
        Assert.DoesNotContain(audit, a => a != null && (a.Contains(row.CardNumberFull) || a.Contains("Cvv") || a.Contains("Pin")));
    }

    [Fact]
    public async Task WrongPin_FiveTimes_LocksFor15Minutes_ThenOpens()
    {
        var (customer, deal) = await CreateCustomerAsync();
        await SetPinAsync(customer, Pin);

        for (var left = 4; left >= 1; left--)
        {
            var wrong = await RevealAsync(customer, "9071");
            Assert.Equal(HttpStatusCode.UnprocessableEntity, wrong.StatusCode);
            using var problem = JsonDocument.Parse(await wrong.Content.ReadAsStringAsync());
            Assert.Equal("wallet_pin_invalid", problem.RootElement.GetProperty("code").GetString());
            Assert.Equal(left, problem.RootElement.GetProperty("attemptsLeft").GetInt32());
        }
        Assert.Equal((HttpStatusCode.TooManyRequests, "wallet_pin_locked"), await StatusAndCodeAsync(await RevealAsync(customer, "9071")));
        // Заблокирован и для верного кода — и показ, и оплата.
        Assert.Equal((HttpStatusCode.TooManyRequests, "wallet_pin_locked"), await StatusAndCodeAsync(await RevealAsync(customer, Pin)));
        Assert.Equal((HttpStatusCode.TooManyRequests, "wallet_pin_locked"), await StatusAndCodeAsync(await PayAsync(customer, deal.DealId, Pin, 10m)));

        var row = await RowAsync(deal.CustomerId);
        Assert.InRange((row.LockedUntil!.Value - DateTime.UtcNow).TotalMinutes, 14, 15);
        Assert.NotNull((await customer.GetFromJsonAsync<WalletResponse>(Url, TestJson.Options))!.LockedUntil);

        // 15 минут прошли.
        await factory.WithDbAsync(db => db.Wallets.Where(w => w.Id == row.Id)
            .ExecuteUpdateAsync(s => s.SetProperty(w => w.LockedUntil, DateTime.UtcNow.AddSeconds(-1))));
        Assert.Equal(HttpStatusCode.OK, (await RevealAsync(customer, Pin)).StatusCode);
        row = await RowAsync(deal.CustomerId);
        Assert.Equal((0, (DateTime?)null), (row.FailedPinAttempts, row.LockedUntil));
        Assert.Contains("WalletPinLocked", await ActionsAsync(row.Id));
    }

    [Fact]
    public async Task CorrectPin_ResetsCounter()
    {
        var (customer, deal) = await CreateCustomerAsync();
        await SetPinAsync(customer, Pin);
        for (var i = 0; i < 4; i++)
            await RevealAsync(customer, "9071");
        Assert.Equal(HttpStatusCode.OK, (await RevealAsync(customer, Pin)).StatusCode);
        Assert.Equal(0, (await RowAsync(deal.CustomerId)).FailedPinAttempts);
    }

    [Fact]
    public async Task Pay_ByPin_RecordsPaymentThroughTestBank_AndDebitsBalance()
    {
        var (customer, deal) = await CreateCustomerAsync();
        await TestScenarios.CreatePlanAsync(factory, deal.DealId);
        await SetPinAsync(customer, Pin);

        // Неверный код — платежа нет.
        Assert.Equal((HttpStatusCode.UnprocessableEntity, "wallet_pin_invalid"), await StatusAndCodeAsync(await PayAsync(customer, deal.DealId, "9071", 1500.50m)));
        Assert.False(await factory.WithDbAsync(db => db.Payments.AnyAsync(p => p.DealId == deal.DealId)));

        var paid = await TestScenarios.ReadAsync<OnlinePaymentStatusResponse>(await PayAsync(customer, deal.DealId, Pin, 1500.50m));
        Assert.Equal((PaymentGatewayStatus.Paid, 1500.50m), (paid.Status, paid.Amount));
        var payment = await factory.WithDbAsync(db => db.Payments.SingleAsync(p => p.DealId == deal.DealId));
        Assert.Equal((paid.PaymentId, 1500.50m, PaymentMethod.Card), (payment.Id, payment.Amount, payment.Method));

        var wallet = (await customer.GetFromJsonAsync<WalletResponse>(Url, TestJson.Options))!;
        Assert.Equal(WalletService.DemoStartBalance - 1500.50m, wallet.Balance);
        Assert.NotNull(wallet.LastOperationAt);
        Assert.Contains("WalletDebited", await ActionsAsync((await RowAsync(deal.CustomerId)).Id));
        // Аудит 03.12, п. 24: история кошелька — списание с суммой и балансом после него.
        var ops = (await customer.GetFromJsonAsync<List<WalletOperation>>(Url + "/operations", TestJson.Options))!;
        var op = Assert.Single(ops);
        Assert.Equal(("Debit", -1500.50m, wallet.Balance, Currency.TJS), (op.Kind, op.Amount, op.BalanceAfter, op.Currency));

        // Больше, чем на кошельке: 422, баланс и платежи прежние.
        Assert.Equal((HttpStatusCode.UnprocessableEntity, "wallet_insufficient_funds"), await StatusAndCodeAsync(await PayAsync(customer, deal.DealId, Pin, 50_000m)));
        Assert.Equal(wallet.Balance, (await RowAsync(deal.CustomerId)).Balance);
        Assert.Equal(1, await factory.WithDbAsync(db => db.Payments.CountAsync(p => p.DealId == deal.DealId)));
    }

    [Fact]
    public async Task Pay_ForeignDealIs404_OtherCurrencyIs422()
    {
        var (customer, _) = await CreateCustomerAsync();
        await SetPinAsync(customer, Pin);
        var (_, foreign) = await CreateCustomerAsync();
        Assert.Equal(HttpStatusCode.NotFound, (await PayAsync(customer, foreign.DealId, Pin, 10m)).StatusCode);

        var (usdCustomer, usd) = await CreateCustomerAsync();
        await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == usd.DealId).ExecuteUpdateAsync(x => x.SetProperty(d => d.Currency, Currency.USD)));
        await SetPinAsync(usdCustomer, Pin);
        Assert.Equal((HttpStatusCode.UnprocessableEntity, "wallet_currency_mismatch"), await StatusAndCodeAsync(await PayAsync(usdCustomer, usd.DealId, Pin, 10m)));
    }

    [Fact]
    public async Task Customer_HasOwnWalletOnly_StaffHasNoCabinetWallet()
    {
        var (first, firstDeal) = await CreateCustomerAsync();
        var (second, secondDeal) = await CreateCustomerAsync();
        await SetPinAsync(first, Pin);
        await SetPinAsync(second, "5938");
        // Код одного не открывает кошелёк другого.
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await RevealAsync(second, Pin)).StatusCode);
        var card = await TestScenarios.ReadAsync<WalletCardResponse>(await RevealAsync(first, Pin));
        Assert.Equal((await RowAsync(firstDeal.CustomerId)).CardNumberFull, card.CardNumber);
        Assert.NotEqual((await RowAsync(secondDeal.CustomerId)).CardNumberFull, card.CardNumber);

        foreach (var staff in new[] { await factory.CreateAdminClientAsync(), await factory.CreateAccountantClientAsync(), await factory.CreateManagerClientAsync() })
        {
            Assert.Equal(HttpStatusCode.Forbidden, (await staff.GetAsync(Url)).StatusCode);
            Assert.Equal(HttpStatusCode.Forbidden, (await RevealAsync(staff, Pin)).StatusCode);
        }
        Assert.Equal(HttpStatusCode.Unauthorized, (await factory.CreateClient().GetAsync(Url)).StatusCode);
    }

    [Fact]
    public async Task CrmList_MaskAndBalanceOnly_ByRoleOrganizationAndBuilding()
    {
        var (customer, deal) = await CreateCustomerAsync();
        await SetPinAsync(customer, Pin);
        var card = await TestScenarios.ReadAsync<WalletCardResponse>(await RevealAsync(customer, Pin));
        var building = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == deal.DealId).Select(d => d.Apartment.Floor.BuildingId).SingleAsync());
        var owner = await factory.CreateAdminClientAsync();
        var own = await CreateObjectAdminAsync(owner, building);

        foreach (var staff in new[] { owner, await factory.CreateAccountantClientAsync(), own })
        {
            var response = await staff.GetAsync("/api/v1/wallets?pageSize=100");
            var json = await response.Content.ReadAsStringAsync();
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            Assert.DoesNotContain(card.CardNumber, json);
            using var document = JsonDocument.Parse(json);
            var item = document.RootElement.GetProperty("items").EnumerateArray().Single(x => x.GetProperty("customerId").GetGuid() == deal.CustomerId);
            // Ни номера, ни CVV, ни кода — таких полей в ответе нет.
            Assert.Equal(["balance", "cardMask", "createdAt", "currency", "customerId", "customerName", "deals", "id", "lastOperationAt"],
                item.EnumerateObject().Select(p => p.Name).Order(StringComparer.Ordinal));
            Assert.Equal($"5440 •••• •••• {card.CardNumber[^4..]}", item.GetProperty("cardMask").GetString());
            Assert.Equal(deal.DealId, item.GetProperty("deals").EnumerateArray().Single().GetProperty("dealId").GetGuid());
        }

        // Чужой дом и чужая организация: этого кошелька в списке нет. Руководитель соседнего дома видит только «ничьи»
        // кошельки (покупателей без дома), у организации B кошельков нет вовсе.
        var neighbour = (await TestScenarios.ReadAsync<BuildingResponse>(await owner.PostAsJsonAsync("/api/v1/buildings",
            new SaveBuildingRequest($"Дом кошельков {Guid.NewGuid():N}"[..24], "Хона", "ул. Строителей, 2", 9, null, null)))).Id;
        var neighbourWallets = (await (await CreateObjectAdminAsync(owner, neighbour))
            .GetFromJsonAsync<PagedResult<WalletListItem>>("/api/v1/wallets?pageSize=100", TestJson.Options))!.Items;
        Assert.DoesNotContain(deal.CustomerId, neighbourWallets.Select(w => w.CustomerId));
        var homes = await factory.WithDbAsync(db => db.Customers.IgnoreQueryFilters()
            .Where(c => neighbourWallets.Select(w => w.CustomerId).Contains(c.Id)).Select(c => c.HomeBuildingId).ToListAsync());
        Assert.All(homes, h => Assert.True(h is null || h == neighbour));
        Assert.Empty((await (await CreateOwnerOfOrganizationBAsync()).GetFromJsonAsync<PagedResult<WalletListItem>>("/api/v1/wallets", TestJson.Options))!.Items);

        foreach (var denied in new[] { await factory.CreateManagerClientAsync(), await factory.CreateContentClientAsync(), customer, await factory.CreateSuperAdminClientAsync() })
            Assert.Equal(HttpStatusCode.Forbidden, (await denied.GetAsync("/api/v1/wallets")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await factory.CreateClient().GetAsync("/api/v1/wallets")).StatusCode);
    }

    private async Task<(HttpClient Client, DealScenario Deal)> CreateCustomerAsync()
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        return (await factory.CreateCustomerClientAsync(deal.Phone), deal);
    }

    private static Task<HttpResponseMessage> SetPinAsync(HttpClient client, string pin) =>
        client.PostAsJsonAsync(Url + "/pin", new WalletPinRequest(pin));

    private static Task<HttpResponseMessage> RevealAsync(HttpClient client, string pin) =>
        client.PostAsJsonAsync(Url + "/reveal", new WalletPinRequest(pin));

    private static Task<HttpResponseMessage> PayAsync(HttpClient client, Guid dealId, string pin, decimal amount) =>
        client.PostAsJsonAsync(Url + "/pay", new WalletPayRequest(dealId, pin, amount));

    private Task<Wallet> RowAsync(Guid customerId) =>
        factory.WithDbAsync(db => db.Wallets.AsNoTracking().SingleAsync(w => w.CustomerId == customerId));

    private Task<List<string>> ActionsAsync(Guid walletId) => factory.WithDbAsync(db => db.AuditLogs
        .Where(l => l.Entity == "Wallet" && l.EntityId == walletId).OrderBy(l => l.CreatedAt).Select(l => l.Action).ToListAsync());

    private static async Task<(HttpStatusCode, string?)> StatusAndCodeAsync(HttpResponseMessage response)
    {
        using var problem = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        return (response.StatusCode, problem.RootElement.GetProperty("code").GetString());
    }

    private async Task<HttpClient> CreateObjectAdminAsync(HttpClient owner, Guid building)
    {
        var email = $"object-{Guid.NewGuid():N}@sitora.local";
        (await owner.PostAsJsonAsync("/api/v1/users", new CreateUserRequest(email, "Админ дома", "ObjectAdmin", null, null, [building]))).EnsureSuccessStatusCode();
        return await factory.CreateStaffClientAsync(email);
    }

    private async Task<HttpClient> CreateOwnerOfOrganizationBAsync()
    {
        var platform = await factory.CreateSuperAdminClientAsync();
        var slug = $"w-{Guid.NewGuid():N}"[..20];
        var ownerEmail = $"owner-{slug}@b.test";
        (await platform.PostAsJsonAsync("/api/v1/platform/organizations", new CreateOrganizationRequest("Застройщик B", slug, ownerEmail, "Владелец B"))).EnsureSuccessStatusCode();
        return await factory.CreateStaffClientAsync(ownerEmail);
    }
}
