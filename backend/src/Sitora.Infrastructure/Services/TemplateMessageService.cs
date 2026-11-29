using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// R-12: «Отправить в Telegram» в «Шаблонах». Сервер сам подставляет {name}, {apt}, {amount} из покупателя и сделки и ставит
// текст в очередь BuyerMessages (канал Telegram) — тем же путём, что и остальные сообщения покупателю.
// Покупатель и сделка ищутся с фильтрами организации и домов сотрудника: чужие — 404.
public class TemplateMessageService(AppDbContext db, ICurrentUser currentUser, BuyerNotifier buyers, IAuditService audit, TimeProvider timeProvider)
{
    public const int ManagerDailyLimit = 50;

    public const string NotLinked = "Покупатель не подключил Telegram";
    public const string NeedsDeal = "Выберите сделку: в шаблоне есть {apt} или {amount}";
    public const string NoAmount = "У сделки нет неоплаченного платежа для {amount}";
    public const string TooSoon = "Этот шаблон уже отправлен покупателю сегодня";
    public const string DailyLimit = "Не больше 50 сообщений в Telegram в сутки";

    private DateTime Now => timeProvider.GetUtcNow().UtcDateTime;

    public async Task<TemplateMessageResponse> SendAsync(Guid customerId, TemplateMessageRequest request, CancellationToken ct = default)
    {
        var staffId = currentUser.UserId ?? throw new UnauthorizedException("Войдите заново");
        var customer = await db.Customers.AsNoTracking().Where(c => c.Id == customerId)
            .Select(c => new { c.Id, c.FullName, c.OrganizationId, c.UserId, Chat = c.User == null ? null : c.User.TelegramChatId, ByTelegram = c.User != null && c.User.NotifyByTelegram, Active = c.User != null && c.User.IsActive })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Клиент не найден");
        var template = await db.MessageTemplates.AsNoTracking().FirstOrDefaultAsync(t => t.Id == request.TemplateId, ct)
                       ?? throw new NotFoundException("Шаблон не найден");

        var text = await RenderAsync(template.Text, customer.FullName, customerId, request.DealId, ct);
        if (customer.UserId is not { } userId || customer.Chat is null || !customer.ByTelegram || !customer.Active)
            throw new ConflictException(NotLinked);
        if (request.DryRun)
            return new TemplateMessageResponse(text, false, null);

        // Один шаблон одному покупателю — раз в сутки (по Душанбе); ключ держит уникальный индекс и от гонки двух нажатий.
        var key = $"{BuyerEvents.TemplateSent}:{template.Id:N}:{userId:N}:{DushanbeTime.Today(Now):yyyyMMdd}";
        if (await db.BuyerMessages.IgnoreQueryFilters().AnyAsync(m => m.DedupeKey == key, ct))
            throw new TooManyRequestsException(TooSoon);
        var since = Now.AddDays(-1);
        if (await db.BuyerMessages.IgnoreQueryFilters().CountAsync(m => m.Event == BuyerEvents.TemplateSent && m.CreatedById == staffId && m.CreatedAt > since, ct) >= ManagerDailyLimit)
            throw new TooManyRequestsException(DailyLimit);

        // Журнал — без текста сообщения: кто (из токена), кому, какой шаблон и по какой сделке. Сохраняется вместе с очередью.
        audit.Record(nameof(Customer), customerId, "TemplateSent", null,
            new { templateId = template.Id, template = template.Name, dealId = request.DealId, channel = BuyerChannels.Telegram }, customer.OrganizationId);
        var messageId = await buyers.TemplateMessageAsync(userId, customer.OrganizationId, request.DealId, text, staffId, key, ct)
                        ?? throw new TooManyRequestsException(TooSoon);
        return new TemplateMessageResponse(text, true, messageId);
    }

    // {name} — имя покупателя; {apt} — помещение сделки («кв. 45 в блоке A»); {amount} — остаток ближайшего неоплаченного
    // пункта графика. Нет нужного поля — 400, ничего не отправляется.
    private async Task<string> RenderAsync(string template, string name, Guid customerId, Guid? dealId, CancellationToken ct)
    {
        var needsApt = template.Contains("{apt}", StringComparison.Ordinal);
        var needsAmount = template.Contains("{amount}", StringComparison.Ordinal);
        var text = template.Replace("{name}", name.Trim(), StringComparison.Ordinal);
        if (dealId is null)
        {
            if (needsApt || needsAmount)
                throw new BadRequestException(NeedsDeal);
            return text;
        }

        var deal = await db.Deals.AsNoTracking().Where(d => d.Id == dealId && d.CustomerId == customerId)
            .Select(d => new { d.Currency, d.Apartment.Number, d.Apartment.Floor.Building.BlockCode, d.Apartment.Kind })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Сделка не найдена");
        text = text.Replace("{apt}", new UnitRef(deal.Number, deal.BlockCode, deal.Kind).InText(), StringComparison.Ordinal);
        if (!needsAmount)
            return text;

        var left = await db.PaymentScheduleItems.AsNoTracking()
            .Where(i => i.Plan.DealId == dealId && i.AmountPaid < i.AmountDue)
            .OrderBy(i => i.DueDate).Select(i => (decimal?)(i.AmountDue - i.AmountPaid)).FirstOrDefaultAsync(ct)
            ?? throw new BadRequestException(NoAmount);
        return text.Replace("{amount}", BuyerTexts.Money(left, deal.Currency), StringComparison.Ordinal);
    }
}
