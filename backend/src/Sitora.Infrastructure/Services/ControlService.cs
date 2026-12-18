using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.DTOs.Cash;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Control;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// Итог проверки действия: критично ли оно, текст для владельца, дом (для прав и фильтров).
public sealed record ControlCheck(bool Critical, string Summary, Guid? BuildingId);

// Контроль владельца (PROMPT_NAZORATI_OWNER, п. 5): критичные действия сотрудников — сразу владельцу в Telegram и колокольчик;
// отмеченные в настройках — только после одобрения. Проверка «критично ли» — по аргументам запроса и данным базы до изменения.
// Действия самого владельца не требуют одобрения и не шлют ему уведомлений (он и так знает).
public class ControlService(AppDbContext db, ICurrentUser currentUser, ITelegramNotifier telegram, TimeProvider timeProvider,
    IAuditService audit, ILogger<ControlService> logger)
{
    public const string NotificationKind = "control";
    public const string ApprovalKind = "approval";
    public const string NotFound = "Запрос на одобрение не найден";
    public const string AlreadyDecided = "Запрос уже рассмотрен";
    public const string BadHour = "Час сводки — от 0 до 23";
    public const string BadThreshold = "Порог должен быть не меньше нуля";
    private static readonly CultureInfo Ru = CultureInfo.GetCultureInfo("ru-RU");

    private static string M(decimal v, Currency c) => v.ToString("#,0", Ru).Replace(' ', ' ') + " " + c;

    public bool ActorIsOwner => currentUser.IsInRole(RoleNames.Owner);

    // ---------- настройки ----------
    public async Task<ControlSettings> SettingsAsync(Guid organizationId, CancellationToken ct = default) =>
        await db.ControlSettings.IgnoreQueryFilters().AsNoTracking().FirstOrDefaultAsync(s => s.OrganizationId == organizationId, ct)
        ?? new ControlSettings { OrganizationId = organizationId };

    public async Task<ControlSettingsDto> GetSettingsAsync(CancellationToken ct = default)
    {
        var s = await SettingsAsync(Org, ct);
        return new ControlSettingsDto(s.DiscountPercent, s.CashAmountTjs, s.RequireApproval, s.DailySummary, s.DailySummaryHour);
    }

    public async Task<ControlSettingsDto> SaveSettingsAsync(ControlSettingsDto request, CancellationToken ct = default)
    {
        if (request.DailySummaryHour is < 0 or > 23)
            throw new BusinessRuleException(BadHour);
        if (request.DiscountPercent < 0 || request.CashAmountTjs < 0 || request.DiscountPercent > 100)
            throw new BusinessRuleException(BadThreshold);
        var s = await db.ControlSettings.FirstOrDefaultAsync(x => x.OrganizationId == Org, ct);
        var before = s is null ? null : new { s.DiscountPercent, s.CashAmountTjs, s.RequireApproval, s.DailySummary, s.DailySummaryHour };
        if (s is null)
        {
            s = new ControlSettings { OrganizationId = Org };
            db.ControlSettings.Add(s);
        }
        s.DiscountPercent = request.DiscountPercent;
        s.CashAmountTjs = request.CashAmountTjs;
        s.RequireApproval = (request.RequireApproval ?? []).Distinct().ToList();
        s.DailySummary = request.DailySummary;
        s.DailySummaryHour = request.DailySummaryHour;
        s.UpdatedAt = timeProvider.GetUtcNow().UtcDateTime;
        audit.Record(nameof(ControlSettings), Org, "ControlSettingsChanged", before,
            new { s.DiscountPercent, s.CashAmountTjs, s.RequireApproval, s.DailySummary, s.DailySummaryHour });
        await db.SaveChangesAsync(ct);
        return await GetSettingsAsync(ct);
    }

    private Guid Org => currentUser.OrganizationId ?? throw new ForbiddenException("Нет организации");

    // ---------- критично ли ----------
    // args — аргументы метода API по имени параметра (как их связал ASP.NET Core).
    public async Task<ControlCheck> EvaluateAsync(ControlKind kind, IReadOnlyDictionary<string, object?> args, CancellationToken ct = default)
    {
        Guid Id(string name) => args.TryGetValue(name, out var v) && v is Guid g ? g : Guid.Empty;
        T? Arg<T>() where T : class => args.Values.OfType<T>().FirstOrDefault();
        var none = new ControlCheck(false, "", null);
        // Значения — заранее: в запросе EF (дерево выражений) локальную функцию вызвать нельзя.
        var argId = Id("id"); var argPaymentId = Id("paymentId"); var argTxId = Id("txId");
        switch (kind)
        {
            case ControlKind.PriceChange:
            {
                if (Arg<UpdateApartmentRequest>() is { } r)
                {
                    var a = await db.Apartments.AsNoTracking().Where(x => x.Id == argId)
                        .Select(x => new { x.Number, x.Kind, x.Price, x.Currency, x.Floor.BuildingId, x.Floor.Building.BlockCode }).FirstOrDefaultAsync(ct);
                    if (a is null || r.Area <= 0 || r.PricePerM2 <= 0) return none;
                    var price = Apartment.CalculatePrice(r.Area, r.PricePerM2);
                    return price == a.Price ? none
                        : new ControlCheck(true, $"{Unit(a.BlockCode, a.Kind, a.Number)}: цена {M(a.Price, a.Currency)} → {M(price, a.Currency)}", a.BuildingId);
                }
                // Импорт квартир из Excel (файл в аргументах) — цены могут измениться у любых квартир блока.
                if (args.Values.Any(v => v is Microsoft.AspNetCore.Http.IFormFile))
                {
                    var ib = Id("buildingId");
                    var bi = await db.Buildings.AsNoTracking().Where(x => x.Id == ib).Select(x => new { x.Id, x.NameRu, x.BlockCode }).FirstOrDefaultAsync(ct);
                    return bi is null ? none : new ControlCheck(true, $"{(bi.BlockCode is { } bc ? "Блок " + bc : bi.NameRu)}: импорт квартир из Excel (цены могут измениться)", bi.Id);
                }
                // «Пересчитать цены» блока — массовое изменение цен.
                var b = await db.Buildings.AsNoTracking().Where(x => x.Id == argId).Select(x => new { x.Id, x.NameRu, x.BlockCode }).FirstOrDefaultAsync(ct);
                return b is null ? none : new ControlCheck(true, $"{(b.BlockCode is { } c ? "Блок " + c : b.NameRu)}: пересчёт цен свободных квартир по правилу", b.Id);
            }
            case ControlKind.Discount:
            {
                if (Arg<CreateDealRequest>() is not { Discount: > 0 } r) return none;
                var s = await SettingsAsync(Org, ct);
                var a = await db.Apartments.AsNoTracking().Where(x => x.Id == r.ApartmentId)
                    .Select(x => new { x.Number, x.Kind, x.Price, x.Currency, x.Floor.BuildingId, x.Floor.Building.BlockCode }).FirstOrDefaultAsync(ct);
                if (a is null || a.Price <= 0) return none;
                // Скидка — в валюте сделки, цена — в валюте каталога: сравниваем в одной валюте (USD — по курсу НБТ).
                var discount = r.Discount.Value;
                var dealCurrency = r.Currency ?? a.Currency;
                if (dealCurrency != a.Currency)
                {
                    var usd = await db.ExchangeRates.AsNoTracking().Where(x => x.Currency == Currency.USD).OrderByDescending(x => x.Date).Select(x => (decimal?)x.RateToTjs).FirstOrDefaultAsync(ct);
                    if (usd is not { } rate || rate <= 0)
                        return new ControlCheck(true, $"{Unit(a.BlockCode, a.Kind, a.Number)}: скидка {M(discount, dealCurrency)} (нет курса USD — процент не посчитать)", a.BuildingId);
                    discount = dealCurrency == Currency.USD ? discount * rate : discount / rate;
                }
                var pct = Math.Round(discount * 100m / a.Price, 1);
                return pct <= s.DiscountPercent ? none
                    : new ControlCheck(true, $"{Unit(a.BlockCode, a.Kind, a.Number)}: скидка {M(r.Discount.Value, dealCurrency)} ({pct.ToString(Ru)} %, порог {s.DiscountPercent.ToString(Ru)} %)", a.BuildingId);
            }
            case ControlKind.DealCancel:
            {
                if (Arg<ChangeDealStageRequest>() is not { Stage: DealStage.Cancelled } r) return none;
                var d = await db.Deals.AsNoTracking().Where(x => x.Id == argId)
                    .Select(x => new { x.Customer.FullName, x.Apartment.Number, x.Apartment.Kind, x.Apartment.Floor.BuildingId, x.Apartment.Floor.Building.BlockCode, Total = x.Price - x.Discount, x.Currency, x.Stage })
                    .FirstOrDefaultAsync(ct);
                return d is null || d.Stage == DealStage.Cancelled ? none
                    : new ControlCheck(true, $"{Unit(d.BlockCode, d.Kind, d.Number)}: отмена сделки ({d.FullName}, {M(d.Total, d.Currency)}). Причина: {r.Reason}", d.BuildingId);
            }
            case ControlKind.BookingCancel:
            {
                var b = await db.Bookings.AsNoTracking().Where(x => x.Id == argId && x.Status == BookingStatus.Active)
                    .Select(x => new { x.Apartment.Number, x.Apartment.Kind, x.Apartment.Floor.BuildingId, x.Apartment.Floor.Building.BlockCode,
                        Name = x.Customer != null ? x.Customer.FullName : x.Lead != null ? x.Lead.Name : null })
                    .FirstOrDefaultAsync(ct);
                var reason = Arg<CancelBookingRequest>()?.Reason;
                return b is null ? none : new ControlCheck(true, $"{Unit(b.BlockCode, b.Kind, b.Number)}: снятие брони ({b.Name}). Причина: {reason}", b.BuildingId);
            }
            case ControlKind.PaymentReversal:
            {
                var p = await db.Payments.AsNoTracking().Where(x => x.Id == argPaymentId && x.ReversalOfId == null)
                    .Select(x => new { x.Amount, x.Currency, x.PaidAt, x.Deal.Customer.FullName, x.Deal.Apartment.Number, x.Deal.Apartment.Kind, x.Deal.Apartment.Floor.BuildingId, x.Deal.Apartment.Floor.Building.BlockCode })
                    .FirstOrDefaultAsync(ct);
                return p is null ? none
                    : new ControlCheck(true, $"{Unit(p.BlockCode, p.Kind, p.Number)}: сторно платежа {M(p.Amount, p.Currency)} от {p.PaidAt:dd.MM.yyyy} ({p.FullName})", p.BuildingId);
            }
            case ControlKind.CashOperation:
            {
                var buildingId = Id("buildingId");
                if (Arg<CreateCashTransactionRequest>() is { } r)
                {
                    var s = await SettingsAsync(Org, ct);
                    var today = DushanbeTime.Today(timeProvider.GetUtcNow().UtcDateTime);
                    var rate = r.Currency == Currency.TJS ? 1m
                        : await db.ExchangeRates.AsNoTracking().Where(x => x.Currency == r.Currency).OrderByDescending(x => x.Date).Select(x => (decimal?)x.RateToTjs).FirstOrDefaultAsync(ct) ?? 0m;
                    var backdated = r.OperationDate < today;
                    var big = r.Amount * rate > s.CashAmountTjs;
                    if (!backdated && !big) return none;
                    var why = string.Join(", ", new[] { backdated ? $"задним числом ({r.OperationDate:dd.MM.yyyy})" : null, big ? $"больше {M(s.CashAmountTjs, Currency.TJS)}" : null }.OfType<string>());
                    return new ControlCheck(true, $"Касса: {(r.Direction == CashDirection.Income ? "приход" : "расход")} {M(r.Amount, r.Currency)} — {why}. {r.Description}", buildingId);
                }
                var t = await db.CashTransactions.AsNoTracking().Where(x => x.Id == argTxId && x.ReversalOfId == null)
                    .Select(x => new { x.Amount, x.Currency, x.Description, x.OperationDate }).FirstOrDefaultAsync(ct);
                return t is null ? none : new ControlCheck(true, $"Касса: сторно операции {M(Math.Abs(t.Amount), t.Currency)} от {t.OperationDate:dd.MM.yyyy} ({t.Description})", buildingId);
            }
            case ControlKind.Requisites:
                return new ControlCheck(true, "Изменение реквизитов застройщика (банк, счёт, ИНН)", null);
            case ControlKind.RoleChange:
            {
                if (Arg<SetUserRoleRequest>() is not { } r) return none;
                var userId = Id("id");
                var u = await db.Users.AsNoTracking().Where(x => x.Id == userId).Select(x => new { x.FullName, x.Email }).FirstOrDefaultAsync(ct);
                var role = await db.UserRoles.Where(ur => ur.UserId == userId).Join(db.Roles, ur => ur.RoleId, x => x.Id, (ur, x) => x.Name).FirstOrDefaultAsync(ct);
                return u is null || role == r.Role ? none : new ControlCheck(true, $"Сотрудник {(u.FullName != "" ? u.FullName : u.Email)}: роль {role} → {r.Role}", null);
            }
            default:
                return none;
        }
    }

    private static string Unit(string? block, ApartmentKind kind, int number) => UnitNames.Full(block, kind, number);

    public async Task<bool> RequiresApprovalAsync(ControlKind kind, CancellationToken ct = default) =>
        !ActorIsOwner && currentUser.OrganizationId is { } org && (await SettingsAsync(org, ct)).RequireApproval.Contains(kind);

    // ---------- запросы на одобрение ----------
    public async Task<ApprovalRequest> CreateApprovalAsync(ControlKind kind, ControlCheck check, string action, string arguments, string claims, CancellationToken ct = default)
    {
        var request = new ApprovalRequest
        {
            OrganizationId = Org, BuildingId = check.BuildingId, Kind = kind, Summary = Cut(check.Summary, ApprovalRequest.SummaryMaxLength),
            RequestedById = currentUser.UserId ?? Guid.Empty, RequestedIp = currentUser.IpAddress, Action = action, Arguments = arguments, Claims = claims
        };
        db.ApprovalRequests.Add(request);
        audit.Record(nameof(ApprovalRequest), request.Id, "Requested", null, new { Kind = kind.ToString(), request.Summary });
        await db.SaveChangesAsync(ct);
        await NotifyOwnersAsync(request.OrganizationId, kind, $"Ждёт одобрения: {request.Summary}", await ActorNameAsync(ct), request.Id, ct);
        return request;
    }

    public async Task<List<ApprovalResponse>> ListApprovalsAsync(ApprovalStatus? status, CancellationToken ct = default)
    {
        var q = db.ApprovalRequests.AsNoTracking();
        if (status is { } st) q = q.Where(a => a.Status == st);
        if (!currentUser.IsInRole(RoleNames.Owner) && currentUser.UserId is { } me) q = q.Where(a => a.RequestedById == me);
        var rows = await q.OrderByDescending(a => a.CreatedAt).Take(200).ToListAsync(ct);
        var ids = rows.Select(a => a.RequestedById).Concat(rows.Select(a => a.DecidedById).OfType<Guid>()).Distinct().ToList();
        var names = await db.Users.IgnoreQueryFilters().AsNoTracking().Where(u => ids.Contains(u.Id)).ToDictionaryAsync(u => u.Id, u => (u.FullName != "" ? u.FullName : u.Email), ct);
        return rows.Select(a => new ApprovalResponse(a.Id, a.Kind, a.Status, a.Summary, a.BuildingId, a.RequestedById, names.GetValueOrDefault(a.RequestedById),
            a.CreatedAt, a.DecidedById, a.DecidedById is { } d ? names.GetValueOrDefault(d) : null, a.DecidedAt, a.DecisionNote)).ToList();
    }

    // Владелец берёт запрос в работу: только «ждёт», иначе 409. Сам запрос не меняется до решения.
    public async Task<ApprovalRequest> PendingAsync(Guid id, CancellationToken ct = default)
    {
        var a = await db.ApprovalRequests.FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException(NotFound);
        if (a.Status != ApprovalStatus.Pending) throw new ConflictException(AlreadyDecided);
        return a;
    }

    public async Task DecideAsync(ApprovalRequest a, ApprovalStatus status, string? note, Guid deciderId, CancellationToken ct = default)
    {
        a.Status = status;
        a.DecidedById = deciderId;
        a.DecidedAt = timeProvider.GetUtcNow().UtcDateTime;
        a.DecisionNote = note is null ? null : Cut(note, 500);
        audit.Record(nameof(ApprovalRequest), a.Id, status.ToString(), new { Status = nameof(ApprovalStatus.Pending) }, new { Status = status.ToString(), a.DecisionNote, a.Summary }, a.OrganizationId);
        var text = status switch
        {
            ApprovalStatus.Approved => $"Одобрено и применено: {a.Summary}",
            ApprovalStatus.Rejected => $"Отклонено владельцем: {a.Summary}" + (note is { Length: > 0 } ? $". {note}" : ""),
            _ => $"Одобрено, но не применено: {a.Summary}. {note}"
        };
        db.Notifications.Add(new Notification { UserId = a.RequestedById, Channel = Notification.InAppChannel, Title = "Решение владельца", Text = Cut(text, 1000), Kind = ApprovalKind, SentAt = a.DecidedAt });
        await db.SaveChangesAsync(ct);
    }

    // ---------- уведомления владельцу ----------
    // Критичное действие выполнено (или ждёт одобрения): колокольчик и Telegram каждому владельцу организации.
    public async Task NotifyCriticalAsync(ControlKind kind, ControlCheck check, CancellationToken ct = default)
    {
        if (ActorIsOwner || currentUser.OrganizationId is not { } org) return;
        await NotifyOwnersAsync(org, kind, check.Summary, await ActorNameAsync(ct), null, ct);
    }

    private async Task<string?> ActorNameAsync(CancellationToken ct) => currentUser.UserId is { } id
        ? await db.Users.IgnoreQueryFilters().AsNoTracking().Where(u => u.Id == id).Select(u => (u.FullName != "" ? u.FullName : u.Email)).FirstOrDefaultAsync(ct)
        : null;

    private async Task NotifyOwnersAsync(Guid org, ControlKind kind, string summary, string? actor, Guid? approvalId, CancellationToken ct)
    {
        try
        {
            var owners = await db.Users.IgnoreQueryFilters().AsNoTracking()
                .Where(u => u.IsActive && u.OrganizationId == org && db.UserRoles.Any(ur => ur.UserId == u.Id && db.Roles.Any(r => r.Id == ur.RoleId && r.Name == RoleNames.Owner)))
                .Select(u => new { u.Id, u.TelegramChatId }).ToListAsync(ct);
            var title = KindTitle(kind);
            var text = Cut(summary + (actor is null ? "" : $" — {actor}"), 1000);
            var now = timeProvider.GetUtcNow().UtcDateTime;
            foreach (var o in owners)
                db.Notifications.Add(new Notification { UserId = o.Id, Channel = Notification.InAppChannel, Title = title, Text = text, Kind = approvalId is null ? NotificationKind : ApprovalKind, SentAt = now });
            await db.SaveChangesAsync(ct);
            var md = $"⚠️ *{title}*\n{TelegramMessages.Escape(text)}";
            foreach (var chat in owners.Select(o => o.TelegramChatId).OfType<long>())
            {
                if (approvalId is { } id)
                    await telegram.SendWithButtonsAsync(chat, md + "\n\nПрименить?", [("✅ Одобрить", $"ap:{id:N}:y"), ("✖ Отклонить", $"ap:{id:N}:n")], ct);
                else
                    await telegram.SendAsync(chat, md, ct);
            }
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            // Уведомление — дополнение: сбой не отменяет само действие.
            logger.LogError(e, "Не удалось уведомить владельца о критичном действии");
        }
    }

    public static string KindTitle(ControlKind kind) => kind switch
    {
        ControlKind.PriceChange => "Изменение цены",
        ControlKind.Discount => "Скидка выше порога",
        ControlKind.DealCancel => "Отмена сделки",
        ControlKind.BookingCancel => "Снятие брони",
        ControlKind.PaymentReversal => "Сторно платежа",
        ControlKind.CashOperation => "Кассовая операция",
        ControlKind.Requisites => "Изменение реквизитов",
        ControlKind.RoleChange => "Смена роли сотрудника",
        _ => kind.ToString()
    };

    private static string Cut(string s, int max) => s.Length > max ? s[..(max - 1)] + "…" : s;
}
