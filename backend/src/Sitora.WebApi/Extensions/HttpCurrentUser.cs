using System.Security.Claims;
using Microsoft.IdentityModel.JsonWebTokens;
using Sitora.Domain.Common;
using Sitora.Domain.Interfaces;

namespace Sitora.WebApi.Extensions;

// Пользователь вызова хаба SignalR. Хаб кладёт сюда Context.User,
// потому что HttpContext соединения в вызовах хаба надёжно не доступен.
// Он же — «от чьего имени» для одобренного владельцем действия сотрудника и для фоновой сводки владельцу (IPrincipalOverride).
public class HubCaller : IPrincipalOverride
{
    public ClaimsPrincipal? Principal { get; set; }

    // Адрес, с которого сотрудник отправил действие на одобрение (для журнала); null — без адреса.
    public string? IpAddress { get; set; }
}

public class HttpCurrentUser(IHttpContextAccessor accessor, HubCaller hubCaller) : ICurrentUser
{
    private ClaimsPrincipal? Principal => hubCaller.Principal ?? accessor.HttpContext?.User;

    public Guid? UserId => ReadGuid(JwtRegisteredClaimNames.Sub);

    public bool IsInRole(string role) => Principal?.IsInRole(role) ?? false;

    public Guid? OrganizationId => ReadGuid(AccessClaims.Organization);

    public IReadOnlyList<Guid>? BuildingIds
    {
        get
        {
            var ids = Principal?.FindAll(AccessClaims.Building)
                .Select(c => Guid.TryParse(c.Value, out var id) ? id : Guid.Empty)
                .Where(id => id != Guid.Empty)
                .ToList();
            return ids is { Count: > 0 } ? ids : null;
        }
    }

    public Guid? ImpersonatorId => ReadGuid(AccessClaims.ImpersonatedBy);

    // После UseForwardedHeaders здесь адрес клиента, а не прокси Caddy. Вызовы хаба SignalR — без адреса.
    public string? IpAddress => hubCaller.Principal is null ? accessor.HttpContext?.Connection.RemoteIpAddress?.ToString() : hubCaller.IpAddress;

    public string? UserAgent => hubCaller.Principal is null && accessor.HttpContext?.Request.Headers.UserAgent.ToString() is { Length: > 0 } ua ? ua : null;

    public Guid? SessionId => ReadGuid(AccessClaims.Session);

    private Guid? ReadGuid(string claim) =>
        Guid.TryParse(Principal?.FindFirst(claim)?.Value, out var id) ? id : null;
}
