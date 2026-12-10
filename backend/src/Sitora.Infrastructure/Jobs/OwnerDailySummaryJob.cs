using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Sitora.Domain.Common;
using Sitora.Domain.Enums;
using Sitora.Domain.Entities;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Security;
using Sitora.Infrastructure.Services;

namespace Sitora.Infrastructure.Jobs;

// Сводка дня владельцу в Telegram — каждый час проверяем, у какой организации сейчас час сводки (по Душанбе, по умолчанию
// 20:00): продажи, деньги, отмены и критичные действия дня. Считается от имени владельца (его дома и права), теми же
// запросами, что страница «День».
public class OwnerDailySummaryJob(AppDbContext db, IServiceScopeFactory scopes, ITelegramNotifier telegram, TimeProvider time, ILogger<OwnerDailySummaryJob> logger)
{
    public const string Id = "owner-daily-summary";
    public const string Schedule = "0 * * * *";
    private static readonly CultureInfo Ru = CultureInfo.GetCultureInfo("ru-RU");

    public async Task RunAsync(CancellationToken ct)
    {
        var hour = DushanbeTime.ToLocal(time.GetUtcNow().UtcDateTime).Hour;
        var settings = await db.ControlSettings.IgnoreQueryFilters().AsNoTracking().ToDictionaryAsync(s => s.OrganizationId, ct);
        var orgs = await OwnersAsync(null, ct);
        foreach (var g in orgs.GroupBy(o => o.Org))
        {
            var s = settings.GetValueOrDefault(g.Key) ?? new ControlSettings();
            if (!s.DailySummary || s.DailySummaryHour != hour) continue;
            foreach (var owner in g)
                await SendAsync(owner.Id, g.Key, owner.Chat, ct);
        }
    }

    // Сразу, без проверки часа (тесты и ручной запуск): всем владельцам организации с привязанным Telegram.
    public async Task SendNowAsync(Guid organizationId, CancellationToken ct)
    {
        foreach (var owner in await OwnersAsync(organizationId, ct))
            await SendAsync(owner.Id, organizationId, owner.Chat, ct);
    }

    private async Task<List<(Guid Id, Guid Org, long Chat)>> OwnersAsync(Guid? org, CancellationToken ct)
    {
        var rows = await db.Users.IgnoreQueryFilters().AsNoTracking()
            .Where(u => u.IsActive && u.TelegramChatId != null && u.OrganizationId != null && (org == null || u.OrganizationId == org)
                        && db.UserRoles.Any(ur => ur.UserId == u.Id && db.Roles.Any(r => r.Id == ur.RoleId && r.Name == RoleNames.Owner)))
            .Select(u => new { u.Id, Org = u.OrganizationId!.Value, Chat = u.TelegramChatId!.Value }).ToListAsync(ct);
        return rows.Select(r => (r.Id, r.Org, r.Chat)).ToList();
    }

    private async Task SendAsync(Guid ownerId, Guid org, long chat, CancellationToken ct)
    {
        try
        {
            await using var scope = scopes.CreateAsyncScope();
            scope.ServiceProvider.GetRequiredService<IPrincipalOverride>().Principal = OwnerPrincipal.For(ownerId, org);
            var day = await scope.ServiceProvider.GetRequiredService<OwnerDayService>().GetAsync(null, ct);
            var sdb = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var from = day.Date.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc) - DushanbeTime.Offset;
            var critical = await sdb.Notifications.AsNoTracking()
                .Where(n => n.UserId == ownerId && n.CreatedAt >= from && (n.Kind == ControlService.NotificationKind || n.Kind == ControlService.ApprovalKind))
                .OrderBy(n => n.CreatedAt).Select(n => n.Title + ": " + n.Text).Take(10).ToListAsync(ct);
            var pending = await sdb.ApprovalRequests.CountAsync(a => a.Status == Sitora.Domain.Enums.ApprovalStatus.Pending, ct);
            var s = day.Summary;
            string Money(decimal v, string c) => v.ToString("#,0", Ru).Replace('\u00a0', ' ') + " " + c;
            var lines = new List<string>
            {
                $"📋 *Итоги дня {day.Date:dd.MM.yyyy}*",
                $"Продано: {s.SoldCount} ({s.SoldArea.ToString("0.#", Ru)} м²)",
                $"Поступило: {Money(s.ReceivedTjs, "TJS")}" + (s.ReceivedUsd != 0 ? $" + {Money(s.ReceivedUsd, "USD")}" : ""),
                $"Новые брони: {s.NewBookings}, отмены: {s.Cancellations}",
                $"Долг на конец дня: {Money(s.DebtEndOfDay, "TJS")}",
                critical.Count == 0 ? "Критичных действий не было" : $"Критичные действия ({critical.Count}):"
            };
            lines.AddRange(critical.Select(c => "• " + TelegramMessages.Escape(c)));
            if (pending > 0) lines.Add($"Ждут вашего одобрения: {pending}");
            await telegram.SendAsync(chat, string.Join("\n", lines), ct);
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            logger.LogError(e, "Не удалось отправить сводку дня владельцу {Owner}", ownerId);
        }
    }
}
