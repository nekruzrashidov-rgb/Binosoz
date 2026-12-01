using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Security;

namespace Sitora.Infrastructure.Services;

// «Войти как» для владельца: тот же механизм, что у создателя платформы (claim imp, токен без refresh,
// ImpersonationAuditMiddleware), но только внутри своей организации и только под бухгалтером или админом объекта.
// Выход — общий PlatformService.StopImpersonationAsync: он возвращает токен того, кто вошёл.
public class OwnerImpersonationService(
    AppDbContext db,
    UserManager<AppUser> userManager,
    AuthService auth,
    JwtTokenService tokens,
    ICurrentUser currentUser,
    IAuditService audit,
    ILogger<OwnerImpersonationService> logger) : IOwnerImpersonationService
{
    public static readonly string[] AllowedRoles = [RoleNames.Accountant, RoleNames.ObjectAdmin];

    public async Task<AccessTokenResponse> ImpersonateAsync(Guid userId, CancellationToken ct = default)
    {
        // Роль проверяет и контроллер; здесь — на случай вызова из другого места и для «войти как» внутри «войти как».
        if (!currentUser.IsInRole(RoleNames.Owner) || currentUser.UserId is not { } ownerId
            || currentUser.OrganizationId is not { } organizationId)
            throw new ForbiddenException("«Войти как» доступно только владельцу организации");
        if (currentUser.ImpersonatorId is not null)
            throw new ForbiddenException("Сначала вернитесь к своей учётной записи");

        // Чужая организация — как несуществующий пользователь (404, правило «чужое — не найдено»).
        var target = await db.Users.FirstOrDefaultAsync(u => u.Id == userId && u.OrganizationId == organizationId, ct)
            ?? throw new NotFoundException("Пользователь не найден");
        var roles = await userManager.GetRolesAsync(target);
        if (target.Id == ownerId || roles.Contains(RoleNames.Owner) || roles.Contains(RoleNames.SuperAdmin)
            || !roles.Any(AllowedRoles.Contains))
            throw new ForbiddenException("Войти можно только как бухгалтер или админ объекта");
        if (!target.IsActive)
            throw new BusinessRuleException("Пользователь заблокирован");

        var scope = await auth.ScopeOfAsync(target, ct) with { ImpersonatedBy = ownerId };
        var (token, expiresAt) = tokens.CreateAccessToken(target, roles, scope);
        audit.Record(nameof(AppUser), target.Id, "ImpersonationStarted", null,
            new { ImpersonatedBy = ownerId, Roles = roles }, organizationId);
        await db.SaveChangesAsync(ct);

        logger.LogWarning("Владелец {OwnerId} вошёл как сотрудник {TargetId}", ownerId, target.Id);
        return new AccessTokenResponse(token, expiresAt, await auth.BuildUserResponseAsync(target, roles, scope, ct));
    }
}
