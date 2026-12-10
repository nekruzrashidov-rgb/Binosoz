using System.Security.Claims;
using Microsoft.IdentityModel.JsonWebTokens;
using Sitora.Domain.Common;
using Sitora.Domain.Enums;

namespace Sitora.Infrastructure.Security;

// Права владельца организации вне HTTP-запроса (сводка дня, решение из Telegram): те же claims, что в его токене.
public static class OwnerPrincipal
{
    public static ClaimsPrincipal For(Guid userId, Guid organizationId) =>
        new(new ClaimsIdentity([new Claim(JwtRegisteredClaimNames.Sub, userId.ToString()), new Claim(AccessClaims.Organization, organizationId.ToString()),
            new Claim(AccessClaims.Role, RoleNames.Owner)], "Owner", JwtRegisteredClaimNames.Name, AccessClaims.Role));
}
