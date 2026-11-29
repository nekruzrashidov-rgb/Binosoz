using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Entities;
using Sitora.Infrastructure.Services;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Sales;

// R-12: «Отправить в Telegram» из «Шаблонов». Подстановка {name}/{apt}/{amount} на сервере, очередь BuyerMessages
// (в тестах синхронная — сообщение сразу у фейкового бота), лимиты, AuditLog без текста и чужие данные — 404.
public class TemplateTelegramTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private static long _chat = 7_300_000_000;
    private static long NewChat() => Interlocked.Increment(ref _chat);

    private record Buyer(DealScenario Deal, Guid UserId, long Chat);

    private async Task<Buyer> LinkedBuyerAsync(bool linked = true)
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.CreatePlanAsync(factory, deal.DealId, start: TestScenarios.Today.AddMonths(1));
        await factory.CreateCustomerClientAsync(deal.Phone);
        var chat = NewChat();
        var userId = await factory.WithDbAsync(async db =>
        {
            var id = await db.Customers.Where(c => c.Id == deal.CustomerId).Select(c => c.UserId!.Value).SingleAsync();
            await db.Users.Where(u => u.Id == id).ExecuteUpdateAsync(s => s.SetProperty(u => u.TelegramChatId, linked ? chat : null));
            return id;
        });
        return new Buyer(deal, userId, chat);
    }

    private static async Task<Guid> TemplateAsync(HttpClient manager, string text)
    {
        var r = await manager.PostAsJsonAsync("/api/v1/crm/templates", new MessageTemplateRequest("Тест " + Guid.NewGuid().ToString("N")[..8], text, "payment"));
        Assert.Equal(HttpStatusCode.Created, r.StatusCode);
        return (await r.Content.ReadFromJsonAsync<MessageTemplateResponse>(TestJson.Options))!.Id;
    }

    private static Task<HttpResponseMessage> SendAsync(HttpClient client, Guid customerId, Guid templateId, Guid? dealId, bool dryRun = false) =>
        client.PostAsJsonAsync($"/api/v1/customers/{customerId}/telegram-message", new TemplateMessageRequest(templateId, dealId, dryRun));

    private static async Task<string> CodeAsync(HttpResponseMessage r) =>
        (await r.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("code").GetString()!;

    [Fact]
    public async Task Send_SubstitutesFields_QueuesTelegram_AuditWithoutText_JournalRow()
    {
        var manager = await factory.CreateManagerClientAsync();
        var b = await LinkedBuyerAsync();
        var tpl = await TemplateAsync(manager, "Здравствуйте, {name}! Платёж {amount} по {apt}_скоро");

        // Предпросмотр: готовый текст, в очереди ничего.
        var preview = await SendAsync(manager, b.Deal.CustomerId, tpl, b.Deal.DealId, dryRun: true);
        Assert.Equal(HttpStatusCode.OK, preview.StatusCode);
        var p = (await preview.Content.ReadFromJsonAsync<TemplateMessageResponse>(TestJson.Options))!;
        Assert.False(p.Queued);
        Assert.StartsWith("Здравствуйте, Покупатель Кабинета! Платёж ", p.Text);
        Assert.Contains(" TJS по кв. №", p.Text);
        Assert.DoesNotContain("{", p.Text);
        Assert.Empty(factory.Telegram.To(b.Chat));

        var sent = await SendAsync(manager, b.Deal.CustomerId, tpl, b.Deal.DealId);
        Assert.Equal(HttpStatusCode.OK, sent.StatusCode);
        var s = (await sent.Content.ReadFromJsonAsync<TemplateMessageResponse>(TestJson.Options))!;
        Assert.True(s.Queued);
        Assert.Equal(p.Text, s.Text);

        // Очередь BuyerMessages: канал Telegram, отправлено, с ключом от дублей; Markdown экранирован.
        var m = await factory.WithDbAsync(db => db.BuyerMessages.IgnoreQueryFilters().SingleAsync(x => x.Id == s.MessageId));
        Assert.Equal((BuyerEvents.TemplateSent, BuyerChannels.Telegram, BuyerMessageStatus.Sent, b.Deal.DealId), (m.Event, m.Channel, m.Status, m.DealId));
        Assert.NotNull(m.DedupeKey);
        var telegram = Assert.Single(factory.Telegram.To(b.Chat));
        Assert.Equal(TelegramMessages.Escape(p.Text), telegram);
        Assert.Contains("\\_скоро", telegram);

        // AuditLog: кто, кому, какой шаблон — без текста сообщения.
        var audit = await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().SingleAsync(a => a.EntityId == b.Deal.CustomerId && a.Action == "TemplateSent"));
        Assert.NotNull(audit.UserId);
        Assert.Contains(tpl.ToString(), audit.After);
        Assert.DoesNotContain("Здравствуйте", audit.After);

        // Строка в журнале сделки (тот же журнал, что у напоминаний).
        var journal = (await manager.GetFromJsonAsync<List<ReminderLogItem>>($"/api/v1/deals/{b.Deal.DealId}/reminders", TestJson.Options))!;
        Assert.Contains(journal, j => j.Event == BuyerEvents.TemplateSent && j.Channel == BuyerChannels.Telegram && !string.IsNullOrEmpty(j.CreatedBy));

        // Тот же шаблон тому же покупателю в тот же день — 429, второе сообщение не уходит.
        var again = await SendAsync(manager, b.Deal.CustomerId, tpl, b.Deal.DealId);
        Assert.Equal(HttpStatusCode.TooManyRequests, again.StatusCode);
        Assert.Equal("template_too_soon", await CodeAsync(again));
        Assert.Single(factory.Telegram.To(b.Chat));
    }

    [Fact]
    public async Task MissingField_Is400_NothingSent()
    {
        var manager = await factory.CreateManagerClientAsync();
        var b = await LinkedBuyerAsync();
        var withApt = await TemplateAsync(manager, "Квартира {apt} ждёт вас");

        var noDeal = await SendAsync(manager, b.Deal.CustomerId, withApt, null);
        Assert.Equal(HttpStatusCode.BadRequest, noDeal.StatusCode);
        Assert.Equal("template_needs_deal", await CodeAsync(noDeal));

        // Всё оплачено — {amount} подставить нечем.
        await factory.WithDbAsync(db => db.PaymentScheduleItems.Where(i => i.Plan.DealId == b.Deal.DealId)
            .ExecuteUpdateAsync(x => x.SetProperty(i => i.AmountPaid, i => i.AmountDue)));
        var noAmount = await SendAsync(manager, b.Deal.CustomerId, await TemplateAsync(manager, "Остаток {amount}"), b.Deal.DealId);
        Assert.Equal(HttpStatusCode.BadRequest, noAmount.StatusCode);
        Assert.Equal("template_no_amount", await CodeAsync(noAmount));

        // Без подстановок сделки шаблон уходит и без dealId.
        var plain = await SendAsync(manager, b.Deal.CustomerId, await TemplateAsync(manager, "Добрый день, {name}!"), null);
        Assert.Equal(HttpStatusCode.OK, plain.StatusCode);
        Assert.Equal("Добрый день, Покупатель Кабинета!", Assert.Single(factory.Telegram.To(b.Chat)));
    }

    [Fact]
    public async Task NotLinkedOrTurnedOff_Is409_InTheListFilterNeither()
    {
        var manager = await factory.CreateManagerClientAsync();
        var tpl = await TemplateAsync(manager, "Привет, {name}");
        var notLinked = await LinkedBuyerAsync(linked: false);
        var r = await SendAsync(manager, notLinked.Deal.CustomerId, tpl, null);
        Assert.Equal(HttpStatusCode.Conflict, r.StatusCode);
        Assert.Equal("telegram_not_linked", await CodeAsync(r));
        Assert.Contains("Покупатель не подключил Telegram", await r.Content.ReadAsStringAsync());

        // Telegram привязан, но покупатель выключил его в «Настройках» кабинета.
        var off = await LinkedBuyerAsync();
        await factory.WithDbAsync(db => db.Users.Where(u => u.Id == off.UserId).ExecuteUpdateAsync(s => s.SetProperty(u => u.NotifyByTelegram, false)));
        Assert.Equal(HttpStatusCode.Conflict, (await SendAsync(manager, off.Deal.CustomerId, tpl, null)).StatusCode);
        Assert.Empty(factory.Telegram.To(off.Chat));

        // Список для диалога (telegram=true) — только с привязанным и включённым Telegram.
        var on = await LinkedBuyerAsync();
        var list = (await manager.GetFromJsonAsync<PagedResult<CustomerListItem>>("/api/v1/customers?telegram=true&pageSize=100", TestJson.Options))!;
        Assert.Contains(list.Items, c => c.Id == on.Deal.CustomerId);
        Assert.DoesNotContain(list.Items, c => c.Id == notLinked.Deal.CustomerId || c.Id == off.Deal.CustomerId);
    }

    [Fact]
    public async Task ForeignCustomerTemplateOrDeal_Is404_AccountantAndBuyer403()
    {
        var manager = await factory.CreateManagerClientAsync();
        var tpl = await TemplateAsync(manager, "Привет, {name}");
        var b = await LinkedBuyerAsync();

        var foreignId = await factory.WithDbAsync(async db =>
        {
            var org = new Organization { Name = "Чужая организация", Slug = "tpl-" + Guid.NewGuid().ToString("N")[..10] };
            var customer = new Customer { OrganizationId = org.Id, FullName = "Чужой", Phone = SitoraApiFactory.RandomPhone() };
            db.AddRange(org, customer);
            await db.SaveChangesAsync();
            return customer.Id;
        });
        Assert.Equal(HttpStatusCode.NotFound, (await SendAsync(manager, foreignId, tpl, null)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await SendAsync(manager, b.Deal.CustomerId, Guid.NewGuid(), null)).StatusCode);
        // Сделка другого покупателя.
        var other = await TestScenarios.CreateDealAsync(factory);
        Assert.Equal(HttpStatusCode.NotFound, (await SendAsync(manager, b.Deal.CustomerId, tpl, other.DealId)).StatusCode);

        Assert.Equal(HttpStatusCode.Forbidden, (await SendAsync(await factory.CreateAccountantClientAsync(), b.Deal.CustomerId, tpl, null)).StatusCode);
        Assert.Empty(factory.Telegram.To(b.Chat));
    }

    [Fact]
    public async Task ManagerDailyLimit_Is429()
    {
        var manager = await factory.CreateManagerClientAsync();
        var tpl = await TemplateAsync(manager, "Привет, {name}");
        var b = await LinkedBuyerAsync();
        var managerId = await factory.WithDbAsync(db => db.Users.Where(u => u.Email == SitoraApiFactory.ManagerEmail).Select(u => u.Id).SingleAsync());
        var marker = "limit-" + Guid.NewGuid().ToString("N");
        await factory.WithDbAsync(async db =>
        {
            for (var i = 0; i < TemplateMessageService.ManagerDailyLimit; i++)
                db.BuyerMessages.Add(new BuyerMessage
                {
                    UserId = b.UserId, Event = BuyerEvents.TemplateSent, Channel = BuyerChannels.Telegram, Status = BuyerMessageStatus.Sent,
                    Text = "-", CreatedById = managerId, DedupeKey = $"{marker}:{i}"
                });
            await db.SaveChangesAsync();
        });
        try
        {
            var r = await SendAsync(manager, b.Deal.CustomerId, tpl, null);
            Assert.Equal(HttpStatusCode.TooManyRequests, r.StatusCode);
            Assert.Equal("template_daily_limit", await CodeAsync(r));
            Assert.Empty(factory.Telegram.To(b.Chat));
        }
        finally
        {
            await factory.WithDbAsync(db => db.BuyerMessages.IgnoreQueryFilters().Where(m => m.DedupeKey!.StartsWith(marker)).ExecuteDeleteAsync());
        }
    }
}
