using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.WebApi.Extensions;

namespace Sitora.WebApi.Hubs;

// Живые статусы квартир: тур, каталог и шахматка вызывают Watch(buildingId) и получают событие "apartmentStatusChanged"
// (ApartmentStatusEvent — без персональных данных, без цены проданной) на каждую бронь, снятие брони, продажу и смену квартиры.
// Гость может следить только за домом, который есть на сайте; сотрудник — и за скрытым домом своей организации.
[AllowAnonymous]
public class CatalogHub(AppDbContext db, ICurrentUser currentUser, HubCaller caller) : Hub
{
    public const string ApartmentStatusChanged = "apartmentStatusChanged";
    // Один клиент следит за одним ЖК: блоков в нём немного, больше — признак перебора.
    public const int MaxBuildingsPerCall = 20;

    public static string GroupName(Guid buildingId) => $"building:{buildingId:N}";

    // Хаб анонимный, а на хабы лимиты запросов ASP.NET не действуют: вызовов Watch на соединение — не больше 5 (каталог
    // зовёт его один раз, после переподключения — ещё раз), иначе каждый вызов был бы бесплатным запросом к базе.
    public const int MaxWatchCallsPerConnection = 5;

    public async Task Watch(Guid[] buildingIds)
    {
        var calls = Context.Items.TryGetValue("watch", out var n) && n is int k ? k + 1 : 1;
        Context.Items["watch"] = calls;
        if (calls > MaxWatchCallsPerConnection)
            throw new HubException("Слишком много запросов");
        caller.Principal = Context.User;
        if (buildingIds is null || buildingIds.Length is 0 or > MaxBuildingsPerCall)
            throw new HubException("Укажите дома (не больше 20)");
        var ids = buildingIds.Distinct().ToList();
        var org = currentUser.OrganizationId;
        var allowed = await db.Buildings.IgnoreQueryFilters().AsNoTracking()
            .Where(b => ids.Contains(b.Id) && b.Organization.IsActive && (b.IsPublished || (org != null && b.OrganizationId == org)))
            .Select(b => b.Id)
            .ToListAsync(Context.ConnectionAborted);
        foreach (var id in allowed.Where(currentUser.CanAccessBuilding))
            await Groups.AddToGroupAsync(Context.ConnectionId, GroupName(id), Context.ConnectionAborted);
    }
}

public class SignalRApartmentStatusBroadcaster(IHubContext<CatalogHub> hub) : IApartmentStatusBroadcaster
{
    public async Task PublishAsync(IReadOnlyList<ApartmentStatusEvent> events, CancellationToken ct = default)
    {
        foreach (var e in events)
            await hub.Clients.Group(CatalogHub.GroupName(e.BuildingId)).SendAsync(CatalogHub.ApartmentStatusChanged, e, ct);
    }
}
