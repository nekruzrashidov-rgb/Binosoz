using System.Security.Claims;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Sitora.Domain.Common;
using Sitora.Domain.Enums;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Services;

namespace Sitora.WebApi.Control;

// Кнопки «Одобрить / Отклонить» под сообщением бота: callback_data «ap:<id>:y|n». Решает только активный владелец, чей
// чат привязан, и только запрос своей организации; решение — как в CRM (от имени этого владельца).
public sealed class TelegramApprovals(AppDbContext db, IPrincipalOverride who, IServiceProvider services, ITelegramNotifier telegram,
    ILogger<TelegramApprovals> logger)
{
    // true — это было нажатие кнопки одобрения (обработано или отклонено как чужое).
    public async Task<bool> TryHandleAsync(JsonElement update, CancellationToken ct)
    {
        if (!update.TryGetProperty("callback_query", out var cb) || cb.ValueKind != JsonValueKind.Object)
            return false;
        var data = cb.TryGetProperty("data", out var d) ? d.GetString() ?? "" : "";
        var parts = data.Split(':');
        if (parts.Length != 3 || parts[0] != "ap" || !Guid.TryParseExact(parts[1], "N", out var id) || parts[2] is not ("y" or "n"))
            return false;
        if (!cb.TryGetProperty("from", out var from) || !from.TryGetProperty("id", out var fid) || !fid.TryGetInt64(out var chatId))
            return true;
        var owner = await db.Users.IgnoreQueryFilters().AsNoTracking()
            .Where(u => u.IsActive && u.TelegramChatId == chatId && u.OrganizationId != null
                        && db.UserRoles.Any(ur => ur.UserId == u.Id && db.Roles.Any(r => r.Id == ur.RoleId && r.Name == RoleNames.Owner)))
            .Select(u => new { u.Id, Org = u.OrganizationId!.Value }).FirstOrDefaultAsync(ct);
        var approval = owner is null ? null : await db.ApprovalRequests.IgnoreQueryFilters().AsNoTracking()
            .Where(a => a.Id == id && a.OrganizationId == owner.Org).Select(a => new { a.Id }).FirstOrDefaultAsync(ct);
        if (owner is null || approval is null)
        {
            await telegram.SendAsync(chatId, "Этот запрос недоступен.", ct);
            return true;
        }
        who.Principal = Sitora.Infrastructure.Security.OwnerPrincipal.For(owner.Id, owner.Org);
        try
        {
            var result = await services.GetRequiredService<ApprovalExecutor>().DecideAsync(id, parts[2] == "y", null, ct);
            var text = result.Status switch
            {
                ApprovalStatus.Approved => "✅ Одобрено и применено: ",
                ApprovalStatus.Rejected => "✖ Отклонено: ",
                _ => "⚠️ Не применено (" + result.DecisionNote + "): "
            };
            await telegram.SendAsync(chatId, text + TelegramMessages.Escape(result.Summary), ct);
        }
        catch (Sitora.Domain.Exceptions.ConflictException)
        {
            await telegram.SendAsync(chatId, "Запрос уже рассмотрен.", ct);
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            logger.LogError(e, "Не удалось обработать решение владельца из Telegram");
        }
        return true;
    }
}
