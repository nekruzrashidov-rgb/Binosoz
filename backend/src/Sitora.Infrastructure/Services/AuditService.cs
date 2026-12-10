using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.Entities;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

public class AuditService(AppDbContext db, ICurrentUser currentUser, TimeProvider timeProvider) : IAuditService
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        Converters = { new JsonStringEnumConverter() }
    };

    public void Record(string entity, Guid entityId, string action, object? before, object? after, Guid? organizationId = null)
    {
        db.AuditLogs.Add(new AuditLog
        {
            // В режиме «войти как владелец» автор — сам создатель платформы, а пометка ImpersonatedById
            // показывает, что он действовал от имени организации.
            UserId = currentUser.UserId,
            OrganizationId = organizationId ?? currentUser.OrganizationId,
            ImpersonatedById = currentUser.ImpersonatorId,
            Entity = entity,
            EntityId = entityId,
            Action = action,
            Before = Serialize(before),
            After = Serialize(after),
            At = timeProvider.GetUtcNow().UtcDateTime,
            Ip = currentUser.IpAddress,
            UserAgent = currentUser.UserAgent is { } ua ? (ua.Length > AuditLog.UserAgentMaxLength ? ua[..AuditLog.UserAgentMaxLength] : ua) : null
        });
    }

    public async Task<PagedResult<AuditLogResponse>> GetAsync(AuditQuery query, CancellationToken ct = default)
    {
        var p = PageRequest.Normalize(query.Page, query.PageSize);
        var logs = db.AuditLogs.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(query.Entity))
            logs = logs.Where(a => a.Entity == query.Entity);
        if (query.EntityId is not null)
            logs = logs.Where(a => a.EntityId == query.EntityId);
        if (query.From is not null)
            logs = logs.Where(a => a.At >= query.From);
        if (query.To is not null)
            logs = logs.Where(a => a.At < query.To);
        if (query.UserId is { } author)
            logs = logs.Where(a => a.UserId == author);
        if (!string.IsNullOrWhiteSpace(query.Kind) && KindEntities.TryGetValue(query.Kind, out var entities))
            logs = logs.Where(a => entities.Contains(a.Entity));
        if (query.BuildingId is { } b)
            logs = logs.Where(a => a.EntityId == b
                || db.Apartments.Any(x => x.Id == a.EntityId && x.Floor.BuildingId == b)
                || db.Deals.Any(x => x.Id == a.EntityId && x.Apartment.Floor.BuildingId == b)
                || db.Bookings.Any(x => x.Id == a.EntityId && x.Apartment.Floor.BuildingId == b)
                || db.Payments.Any(x => x.Id == a.EntityId && x.Deal.Apartment.Floor.BuildingId == b)
                || db.CashTransactions.Any(x => x.Id == a.EntityId && x.BuildingId == b)
                || db.ApprovalRequests.Any(x => x.Id == a.EntityId && x.BuildingId == b));

        var total = await logs.CountAsync(ct);
        var page = await logs.OrderByDescending(a => a.At).ThenByDescending(a => a.Id)
            .Skip(p.Skip).Take(p.PageSize)
            .ToListAsync(ct);
        var subjects = await AuditPresenter.DescribeAsync(db,
            page.Select(a => new AuditPresenter.Row(a.Id, a.UserId, a.Entity, a.EntityId, a.Action)).ToList(), ct);
        var items = page.Select(a =>
        {
            var s = subjects[a.Id];
            return new AuditLogResponse(a.Id, s.ActorId, s.ActorEmail, a.Entity, a.EntityId, a.Action, a.Before, a.After, a.At,
                a.OrganizationId, a.ImpersonatedById, s.ActorName, s.BySystem, s.EntityName, s.ApartmentNumber, s.ApartmentCode, a.Ip, a.UserAgent);
        }).ToList();
        return new PagedResult<AuditLogResponse>(items, p.Page, p.PageSize, total);
    }

    // Группы «Журнала действий»: какие объекты аудита к ним относятся.
    public static readonly IReadOnlyDictionary<string, string[]> KindEntities = new Dictionary<string, string[]>(StringComparer.OrdinalIgnoreCase)
    {
        ["sales"] = ["Deal", "Booking", "Lead", "Customer", "Review"],
        ["money"] = ["Payment", "PaymentPlan", "CashTransaction", "OnlinePayment", "Wallet", "ExchangeRate"],
        ["catalog"] = ["Apartment", "Building", "Floor", "FloorPlan", "Layout", "ConstructionStage", "ConstructionPhoto", "ConstructionMaterial"],
        ["staff"] = ["AppUser", "User", "Invitation", "Worker", "WorkerAttendance"],
        ["control"] = ["ApprovalRequest", "ControlSettings"],
        ["docs"] = ["Document", "ContractTemplate", "OrganizationRequisites"],
        ["settings"] = ["Organization", "MessageTemplate", "WeeklyReport"],
    };

    private static string? Serialize(object? value) =>
        value is null ? null : JsonSerializer.Serialize(value, JsonOptions);
}
