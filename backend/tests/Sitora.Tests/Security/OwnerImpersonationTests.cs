using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.Entities;
using Sitora.Tests.Infrastructure;
using Sitora.WebApi.Middleware;

namespace Sitora.Tests.Security;

// «Войти как» владельца: только своя организация, только бухгалтер или админ объекта, всё — в аудит с настоящим автором.
public class OwnerImpersonationTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private Task<Guid> IdOfAsync(string email) =>
        factory.WithDbAsync(db => db.Users.Where(u => u.Email == email).Select(u => u.Id).SingleAsync());

    private static string Url(Guid id) => $"/api/v1/crm/users/{id}/impersonate";

    [Fact]
    public async Task Owner_CanImpersonateOnlyAccountantOrObjectAdminOfOwnOrganization()
    {
        var owner = await factory.CreateAdminClientAsync();
        var ownerId = await IdOfAsync(SitoraApiFactory.AdminEmail);
        var accountantId = await IdOfAsync(SitoraApiFactory.AccountantEmail);
        var managerId = await IdOfAsync(SitoraApiFactory.ManagerEmail);

        // Не владелец — эндпоинт закрыт.
        var accountant = await factory.CreateAccountantClientAsync();
        Assert.Equal(HttpStatusCode.Forbidden, (await accountant.PostAsync(Url(accountantId), null)).StatusCode);
        var manager = await factory.CreateManagerClientAsync();
        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PostAsync(Url(accountantId), null)).StatusCode);

        // Себя, менеджера и другого владельца своей организации — 403.
        Assert.Equal(HttpStatusCode.Forbidden, (await owner.PostAsync(Url(ownerId), null)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await owner.PostAsync(Url(managerId), null)).StatusCode);
        var platform = await factory.CreateSuperAdminClientAsync();
        var secondOwner = await TestScenarios.ReadAsync<UserResponse>(await platform.PostAsJsonAsync(
            $"/api/v1/platform/organizations/{Organization.DefaultId}/owners",
            new AddOwnerRequest($"owner2-{Guid.NewGuid():N}@sitora.local", "Второй владелец", null)));
        Assert.Equal(HttpStatusCode.Forbidden, (await owner.PostAsync(Url(secondOwner.Id), null)).StatusCode);

        // Нет такого или чужая организация — 404, как и остальное чужое.
        Assert.Equal(HttpStatusCode.NotFound, (await owner.PostAsync(Url(Guid.NewGuid()), null)).StatusCode);
        var slug = $"i-{Guid.NewGuid():N}"[..20];
        var otherOwnerEmail = $"owner-{slug}@b.test";
        await TestScenarios.ReadAsync<OrganizationResponse>(await platform.PostAsJsonAsync("/api/v1/platform/organizations",
            new CreateOrganizationRequest("Застройщик I", slug, otherOwnerEmail, "Владелец I")));
        var otherOrgUser = await IdOfAsync(otherOwnerEmail);
        Assert.Equal(HttpStatusCode.NotFound, (await owner.PostAsync(Url(otherOrgUser), null)).StatusCode);
    }

    [Fact]
    public async Task Owner_ImpersonatesAccountant_ActionsAreAuditedWithRealInitiator_AndStopReturnsOwner()
    {
        var owner = await factory.CreateAdminClientAsync();
        var ownerId = await IdOfAsync(SitoraApiFactory.AdminEmail);
        var accountantId = await IdOfAsync(SitoraApiFactory.AccountantEmail);

        var started = await TestScenarios.ReadAsync<AccessTokenResponse>(await owner.PostAsync(Url(accountantId), null));
        Assert.Equal(("Accountant", accountantId), (started.User.Role, started.User.Id));
        Assert.Equal(ownerId, started.User.Impersonation!.ImpersonatedBy);
        Assert.Equal(ownerId.ToString(), new JsonWebToken(started.AccessToken).GetClaim("imp").Value);

        var asAccountant = factory.CreateClient();
        asAccountant.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", started.AccessToken);

        // Видит то, что видит бухгалтер, и в каждом ответе — пометка.
        var deals = await asAccountant.GetAsync("/api/v1/deals");
        Assert.Equal(HttpStatusCode.OK, deals.StatusCode);
        Assert.Equal(ownerId.ToString(), deals.Headers.GetValues(ImpersonationAuditMiddleware.Header).Single());
        // Права бухгалтера, не владельца: аудит организации ему закрыт.
        Assert.Equal(HttpStatusCode.Forbidden, (await asAccountant.GetAsync("/api/v1/audit")).StatusCode);
        // «Войти как» внутри «войти как» — нельзя: у токена роль бухгалтера.
        Assert.Equal(HttpStatusCode.Forbidden, (await asAccountant.PostAsync(Url(accountantId), null)).StatusCode);

        var stopped = await TestScenarios.ReadAsync<AccessTokenResponse>(await asAccountant.PostAsync("/api/v1/crm/impersonate/stop", null));
        Assert.Equal(("Owner", ownerId), (stopped.User.Role, stopped.User.Id));
        Assert.Null(stopped.User.Impersonation);

        await factory.WithDbAsync(async db =>
        {
            var rows = await db.AuditLogs.IgnoreQueryFilters()
                .Where(a => a.UserId == ownerId || a.ImpersonatedById == ownerId).ToListAsync();
            Assert.Contains(rows, a => a.Action == "ImpersonationStarted" && a.EntityId == accountantId && a.UserId == ownerId);
            Assert.Contains(rows, a => a.Action == "ImpersonationStopped" && a.EntityId == accountantId && a.ImpersonatedById == ownerId);
            // Изменяющий запрос в режиме записан middleware: автор — бухгалтер, настоящий инициатор — владелец.
            Assert.Contains(rows, a => a.Entity == "Impersonation" && a.Action == "POST /api/v1/crm/impersonate/stop"
                                       && a.UserId == accountantId && a.ImpersonatedById == ownerId && a.After!.Contains("200"));
        });

        // Без режима выходить не из чего.
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.PostAsync("/api/v1/crm/impersonate/stop", null)).StatusCode);
    }
}
