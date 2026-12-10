using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Control;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Jobs;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Reports;

// Контроль владельца: критичное действие сотрудника → колокольчик и Telegram владельцу; режим одобрения не применяет
// изменение до «Да» (CRM или кнопка в Telegram), «Нет» — ничего не меняет; журнал нельзя изменить или удалить;
// фильтры журнала; сводка дня в Telegram. Тесты класса меняют настройки организации — у класса своя база.
public class ControlTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private const long OwnerChat = 777_000_111;

    private async Task<Guid> OwnerIdAsync() => await factory.WithDbAsync(async db =>
    {
        var owner = await db.Users.IgnoreQueryFilters().SingleAsync(u => u.Email == SitoraApiFactory.AdminEmail);
        owner.TelegramChatId = OwnerChat;
        await db.SaveChangesAsync();
        return owner.Id;
    });

    private static async Task SetApprovalAsync(HttpClient owner, params ControlKind[] kinds) =>
        (await owner.PutAsJsonAsync("/api/v1/owner/control-settings", new ControlSettingsDto(5m, 50_000m, [.. kinds], true, 20), TestJson.Options)).EnsureSuccessStatusCode();

    private async Task<PaymentResponse> PaidDealAsync(HttpClient accountant, decimal amount)
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.CreatePlanAsync(factory, deal.DealId);
        return await TestScenarios.ReadAsync<PaymentResponse>(await TestScenarios.PayAsync(accountant, deal.DealId, amount));
    }

    [Fact]
    public async Task CriticalAction_NotifiesOwner_BellAndTelegram()
    {
        var ownerId = await OwnerIdAsync();
        var owner = await factory.CreateAdminClientAsync();
        await SetApprovalAsync(owner);
        var accountant = await factory.CreateAccountantClientAsync();
        var payment = await PaidDealAsync(accountant, 4321m);

        var reversed = await accountant.PostAsJsonAsync($"/api/v1/payments/{payment.Id}/reverse", new ReversePaymentRequest("Ошибка в сумме"));
        Assert.Equal(HttpStatusCode.Created, reversed.StatusCode);
        var bell = await factory.WithDbAsync(db => db.Notifications.IgnoreQueryFilters()
            .Where(n => n.UserId == ownerId && n.Kind == "control").OrderByDescending(n => n.CreatedAt).Select(n => n.Title + " " + n.Text).FirstAsync());
        Assert.Contains("Сторно платежа", bell);
        Assert.Contains("4 321 TJS", bell);
        Assert.Contains(factory.Telegram.To(OwnerChat), m => m.Contains("Сторно платежа") && m.Contains("4 321 TJS"));

        // Не критичное (скидка в пределах порога) — без уведомления; выше порога — с уведомлением.
        var before = await factory.WithDbAsync(db => db.Notifications.IgnoreQueryFilters().CountAsync(n => n.UserId == ownerId && n.Kind == "control"));
        var manager = await factory.CreateManagerClientAsync();
        var customer = await TestScenarios.ReadAsync<CustomerResponse>(await manager.PostAsJsonAsync("/api/v1/customers",
            new CreateCustomerRequest("Покупатель Скидки", SitoraApiFactory.RandomPhone(), null, null, null)));
        var apt = await factory.FindFreeApartmentAsync();
        var price = await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == apt).Select(a => a.Price).SingleAsync());
        (await manager.PostAsJsonAsync("/api/v1/deals", new CreateDealRequest(apt, customer.Id, DealStage.Booking, null, Math.Round(price * 0.01m), "1%"), TestJson.Options)).EnsureSuccessStatusCode();
        Assert.Equal(before, await factory.WithDbAsync(db => db.Notifications.IgnoreQueryFilters().CountAsync(n => n.UserId == ownerId && n.Kind == "control")));
        var apt2 = await factory.FindFreeApartmentAsync();
        var price2 = await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == apt2).Select(a => a.Price).SingleAsync());
        (await manager.PostAsJsonAsync("/api/v1/deals", new CreateDealRequest(apt2, customer.Id, DealStage.Booking, null, Math.Round(price2 * 0.10m), "10%"), TestJson.Options)).EnsureSuccessStatusCode();
        Assert.Equal(before + 1, await factory.WithDbAsync(db => db.Notifications.IgnoreQueryFilters().CountAsync(n => n.UserId == ownerId && n.Kind == "control")));

        // Действие самого владельца — без уведомления самому себе.
        var payment2 = await PaidDealAsync(accountant, 100m);
        var count = factory.Telegram.To(OwnerChat).Count(m => m.Contains("Сторно платежа"));
        Assert.Equal(HttpStatusCode.Created, (await owner.PostAsJsonAsync($"/api/v1/payments/{payment2.Id}/reverse", new ReversePaymentRequest("Сам"))).StatusCode);
        Assert.Equal(count, factory.Telegram.To(OwnerChat).Count(m => m.Contains("Сторно платежа")));
    }

    [Fact]
    public async Task ApprovalMode_NotAppliedUntilYes_RejectChangesNothing_TelegramButton()
    {
        await OwnerIdAsync();
        var owner = await factory.CreateAdminClientAsync();
        await SetApprovalAsync(owner, ControlKind.PaymentReversal);
        try
        {
            var accountant = await factory.CreateAccountantClientAsync();
            var payment = await PaidDealAsync(accountant, 2500m);
            var accountantId = await factory.WithDbAsync(db => db.Users.IgnoreQueryFilters().Where(u => u.Email == SitoraApiFactory.AccountantEmail).Select(u => u.Id).SingleAsync());

            var r = await accountant.PostAsJsonAsync($"/api/v1/payments/{payment.Id}/reverse", new ReversePaymentRequest("Двойной платёж"));
            Assert.Equal(HttpStatusCode.Accepted, r.StatusCode);
            var pending = (await r.Content.ReadFromJsonAsync<ApprovalPendingResponse>(TestJson.Options))!;
            Assert.Equal("approval_required", pending.Code);
            Assert.False(await factory.WithDbAsync(db => db.Payments.IgnoreQueryFilters().AnyAsync(p => p.ReversalOfId == payment.Id)));
            Assert.Contains(factory.Telegram.To(OwnerChat), m => m.Contains("Ждёт одобрения") && m.Contains("2 500 TJS"));
            Assert.Contains((await owner.GetFromJsonAsync<List<ApprovalResponse>>("/api/v1/approvals?status=Pending", TestJson.Options))!, a => a.Id == pending.ApprovalId);
            // Сотрудник не решает; решает владелец.
            Assert.Equal(HttpStatusCode.Forbidden, (await accountant.PostAsJsonAsync($"/api/v1/approvals/{pending.ApprovalId}/approve", new DecideApprovalRequest(null))).StatusCode);

            var approved = await TestScenarios.ReadAsync<ApprovalResponse>(await owner.PostAsJsonAsync($"/api/v1/approvals/{pending.ApprovalId}/approve", new DecideApprovalRequest(null)));
            Assert.Equal(ApprovalStatus.Approved, approved.Status);
            // Применено от имени бухгалтера: сторно есть, в журнале автор — он.
            var reversal = await factory.WithDbAsync(db => db.Payments.IgnoreQueryFilters().SingleAsync(p => p.ReversalOfId == payment.Id));
            Assert.Equal(-2500m, reversal.Amount);
            Assert.Equal(accountantId, await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().Where(a => a.Entity == "Payment" && a.Action == "Reversed" && a.EntityId == payment.Id).Select(a => a.UserId).SingleAsync()));
            Assert.Equal(HttpStatusCode.Conflict, (await owner.PostAsJsonAsync($"/api/v1/approvals/{pending.ApprovalId}/approve", new DecideApprovalRequest(null))).StatusCode);

            // «Нет» — ничего не меняется, сотрудник видит решение.
            var payment2 = await PaidDealAsync(accountant, 900m);
            var p2 = (await (await accountant.PostAsJsonAsync($"/api/v1/payments/{payment2.Id}/reverse", new ReversePaymentRequest("Проверка"))).Content.ReadFromJsonAsync<ApprovalPendingResponse>(TestJson.Options))!;
            var rejected = await TestScenarios.ReadAsync<ApprovalResponse>(await owner.PostAsJsonAsync($"/api/v1/approvals/{p2.ApprovalId}/reject", new DecideApprovalRequest("Не согласен")));
            Assert.Equal(ApprovalStatus.Rejected, rejected.Status);
            Assert.False(await factory.WithDbAsync(db => db.Payments.IgnoreQueryFilters().AnyAsync(p => p.ReversalOfId == payment2.Id)));
            Assert.Contains((await accountant.GetFromJsonAsync<List<ApprovalResponse>>("/api/v1/approvals", TestJson.Options))!, a => a.Id == p2.ApprovalId && a.Status == ApprovalStatus.Rejected);

            // Кнопка «Одобрить» в Telegram владельца — то же «Да»; чужой чат — «недоступен».
            var payment3 = await PaidDealAsync(accountant, 700m);
            var p3 = (await (await accountant.PostAsJsonAsync($"/api/v1/payments/{payment3.Id}/reverse", new ReversePaymentRequest("Через бота"))).Content.ReadFromJsonAsync<ApprovalPendingResponse>(TestJson.Options))!;
            Assert.Equal(HttpStatusCode.OK, (await CallbackAsync(123456, $"ap:{p3.ApprovalId:N}:y")).StatusCode);
            Assert.False(await factory.WithDbAsync(db => db.Payments.IgnoreQueryFilters().AnyAsync(p => p.ReversalOfId == payment3.Id)));
            Assert.Equal(HttpStatusCode.OK, (await CallbackAsync(OwnerChat, $"ap:{p3.ApprovalId:N}:y")).StatusCode);
            Assert.True(await factory.WithDbAsync(db => db.Payments.IgnoreQueryFilters().AnyAsync(p => p.ReversalOfId == payment3.Id)));
            Assert.Contains(factory.Telegram.To(OwnerChat), m => m.StartsWith("✅ Одобрено"));
        }
        finally
        {
            await SetApprovalAsync(owner);
        }
    }

    private Task<HttpResponseMessage> CallbackAsync(long chat, string data)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/telegram/webhook/{SitoraApiFactory.TelegramWebhookSecret}")
        {
            Content = JsonContent.Create(new { update_id = 2, callback_query = new { id = "cb1", data, from = new { id = chat }, message = new { chat = new { id = chat, type = "private" } } } })
        };
        request.Headers.Add("X-Telegram-Bot-Api-Secret-Token", SitoraApiFactory.TelegramWebhookSecret);
        return factory.CreateClient().SendAsync(request);
    }

    [Fact]
    public async Task Journal_IsAppendOnly_FiltersByUserKindBuilding_WithIpAndDevice()
    {
        var accountant = await factory.CreateAccountantClientAsync();
        var payment = await PaidDealAsync(accountant, 1111m);
        var accountantId = await factory.WithDbAsync(db => db.Users.IgnoreQueryFilters().Where(u => u.Email == SitoraApiFactory.AccountantEmail).Select(u => u.Id).SingleAsync());
        var building = await factory.WithDbAsync(db => db.Payments.Where(p => p.Id == payment.Id).Select(p => p.Deal.Apartment.Floor.BuildingId).SingleAsync());
        var owner = await factory.CreateAdminClientAsync();

        var list = (await owner.GetFromJsonAsync<PagedResult<AuditLogResponse>>($"/api/v1/audit?userId={accountantId}&kind=money&buildingId={building}&pageSize=100", TestJson.Options))!;
        var row = Assert.Single(list.Items, a => a.Entity == "Payment" && a.EntityId == payment.Id);
        Assert.All(list.Items, a => Assert.Equal(accountantId, a.UserId));
        Assert.All(list.Items, a => Assert.Contains(a.Entity, new[] { "Payment", "PaymentPlan", "CashTransaction", "OnlinePayment", "Wallet", "ExchangeRate" }));
        // IP и устройство приходят в ответе (у тестового сервера их нет — null; на сервере — адрес и User-Agent).
        Assert.Null(row.UserAgent);
        Assert.Equal(HttpStatusCode.Forbidden, (await accountant.GetAsync("/api/v1/audit")).StatusCode);

        // Изменить или удалить запись нельзя даже напрямую в базе.
        var id = row.Id;
        var update = await Assert.ThrowsAsync<PostgresException>(() => factory.WithDbAsync(db => db.Database.ExecuteSqlInterpolatedAsync($"UPDATE \"AuditLog\" SET \"Action\" = 'x' WHERE \"Id\" = {id}")));
        Assert.Contains("нельзя изменить", update.MessageText);
        await Assert.ThrowsAsync<PostgresException>(() => factory.WithDbAsync(db => db.Database.ExecuteSqlInterpolatedAsync($"DELETE FROM \"AuditLog\" WHERE \"Id\" = {id}")));
        await Assert.ThrowsAsync<PostgresException>(() => factory.WithDbAsync(db => db.Database.ExecuteSqlRawAsync("TRUNCATE \"AuditLog\"")));
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().AnyAsync(a => a.Id == id && a.Action == "Created")));
    }

    [Fact]
    public async Task Settings_OwnerOnly_Validated_DailySummaryToTelegram()
    {
        await OwnerIdAsync();
        var owner = await factory.CreateAdminClientAsync();
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateManagerClientAsync()).GetAsync("/api/v1/owner/control-settings")).StatusCode);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.PutAsJsonAsync("/api/v1/owner/control-settings", new ControlSettingsDto(5m, 1m, [], true, 25), TestJson.Options)).StatusCode);
        var saved = await TestScenarios.ReadAsync<ControlSettingsDto>(await owner.PutAsJsonAsync("/api/v1/owner/control-settings", new ControlSettingsDto(7.5m, 30_000m, [ControlKind.DealCancel], true, 19), TestJson.Options));
        Assert.Equal((7.5m, 19), (saved.DiscountPercent, saved.DailySummaryHour));
        Assert.Equal([ControlKind.DealCancel], saved.RequireApproval);
        await SetApprovalAsync(owner);

        var accountant = await factory.CreateAccountantClientAsync();
        await PaidDealAsync(accountant, 3333m);
        await factory.WithServiceAsync<OwnerDailySummaryJob>(job => job.SendNowAsync(Organization.DefaultId, CancellationToken.None));
        var summary = factory.Telegram.To(OwnerChat).Last(m => m.Contains("Итоги дня"));
        Assert.Contains("Поступило:", summary);
        Assert.Contains("Долг на конец дня", summary);
    }

    [Fact]
    public async Task Search_CustomerPhoneApartmentDeal_OnlyVisible()
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        var number = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == deal.DealId).Select(d => d.Apartment.Number).SingleAsync());
        var manager = await factory.CreateManagerClientAsync();
        var byPhone = (await manager.GetFromJsonAsync<List<SearchHit>>("/api/v1/search?q=" + deal.Phone[^7..], TestJson.Options))!;
        Assert.Contains(byPhone, h => h.Kind == "customer" && h.Id == deal.CustomerId && h.DealId == deal.DealId);
        var byNumber = (await manager.GetFromJsonAsync<List<SearchHit>>("/api/v1/search?q=" + number, TestJson.Options))!;
        Assert.Contains(byNumber, h => h.Kind == "apartment");
        Assert.Contains(byNumber, h => h.Kind == "deal" && h.Id == deal.DealId);
        var content = (await (await factory.CreateContentClientAsync()).GetFromJsonAsync<List<SearchHit>>("/api/v1/search?q=" + number, TestJson.Options))!;
        Assert.All(content, h => Assert.Equal("apartment", h.Kind));
        Assert.Empty((await manager.GetFromJsonAsync<List<SearchHit>>("/api/v1/search?q=a", TestJson.Options))!);
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateCustomerClientAsync(deal.Phone)).GetAsync("/api/v1/search?q=test")).StatusCode);
    }

    [Fact]
    public async Task Security_ImportBlockedWhileApprovalOn_InactiveRequesterNotApplied()
    {
        await OwnerIdAsync();
        var owner = await factory.CreateAdminClientAsync();
        await SetApprovalAsync(owner, ControlKind.PriceChange, ControlKind.PaymentReversal);
        try
        {
            // Импорт Excel не обходит одобрение цен: сотруднику — 422, файл не сохраняется для повтора.
            var buildingId = await factory.WithDbAsync(db => db.Buildings.IgnoreQueryFilters().Select(b => b.Id).FirstAsync());
            using var form = new MultipartFormDataContent { { new ByteArrayContent([1, 2, 3]), "file", "k.xlsx" } };
            var import = await (await factory.CreateContentClientAsync()).PostAsync($"/api/v1/apartments/import?buildingId={buildingId}", form);
            Assert.Equal(HttpStatusCode.UnprocessableEntity, import.StatusCode);
            Assert.Contains("import_needs_owner", await import.Content.ReadAsStringAsync());

            // Автор запроса отключён до решения — «Да» ничего не применяет (статус «Не применено»).
            var email = $"acc-{Guid.NewGuid():N}@sitora.local";
            (await owner.PostAsJsonAsync("/api/v1/users", new Sitora.Domain.DTOs.Auth.CreateUserRequest(email, "Бухгалтер Временный", "Accountant", null, null, null))).EnsureSuccessStatusCode();
            var temp = await factory.CreateStaffClientAsync(email);
            var payment = await PaidDealAsync(await factory.CreateAccountantClientAsync(), 600m);
            var pending = (await (await temp.PostAsJsonAsync($"/api/v1/payments/{payment.Id}/reverse", new ReversePaymentRequest("Ошибка"))).Content.ReadFromJsonAsync<ApprovalPendingResponse>(TestJson.Options))!;
            await factory.WithDbAsync(async db => { await db.Users.IgnoreQueryFilters().Where(u => u.Email == email).ExecuteUpdateAsync(x => x.SetProperty(u => u.IsActive, false)); return 0; });
            var result = await TestScenarios.ReadAsync<ApprovalResponse>(await owner.PostAsJsonAsync($"/api/v1/approvals/{pending.ApprovalId}/approve", new DecideApprovalRequest(null)));
            Assert.Equal(ApprovalStatus.Failed, result.Status);
            Assert.False(await factory.WithDbAsync(db => db.Payments.IgnoreQueryFilters().AnyAsync(p => p.ReversalOfId == payment.Id)));
        }
        finally
        {
            await SetApprovalAsync(owner);
        }
    }
}
