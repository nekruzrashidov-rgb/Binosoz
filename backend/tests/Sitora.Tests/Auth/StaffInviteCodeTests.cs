using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.Entities;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Auth;

// Код входа сотрудника задаёт руководитель в форме приглашения и сообщает сотруднику лично: почта не нужна.
public class StaffInviteCodeTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private static string NewEmail() => $"code-{Guid.NewGuid():N}@sitora.local";

    [Fact]
    public async Task ManualNumericCode_SignsIn_AndIsNotInAudit()
    {
        var owner = await factory.CreateAdminClientAsync();
        var email = NewEmail();
        const string code = "40718263"; // только цифры: общие правила Identity (строчная и заглавная) здесь не нужны

        var invitation = await TestScenarios.ReadAsync<InvitationResponse>(await owner.PostAsJsonAsync("/api/v1/invitations",
            new CreateInvitationRequest(email, "Ручной", "Код", "Manager", Password: code)));
        Assert.True(invitation.EmailSent);
        Assert.Equal(code, factory.Email.LastPassword(email));

        // Сотрудник входит ровно этим кодом.
        var staff = await factory.CreateClientForAsync(email, code);
        var me = await staff.GetFromJsonAsync<CurrentUserResponse>("/api/v1/auth/me", TestJson.Options);
        Assert.Equal("Manager", me!.Role);

        // Приглашение — в журнале, сам код — нет.
        var logs = await factory.WithDbAsync(db => db.AuditLogs.AsNoTracking()
            .Where(l => l.Entity == nameof(Invitation) && l.EntityId == invitation.Id).ToListAsync());
        var created = Assert.Single(logs);
        Assert.Equal("Created", created.Action);
        Assert.DoesNotContain(code, created.After ?? "");
    }

    [Fact]
    public async Task MailFailure_DoesNotBlockCreation()
    {
        var owner = await factory.CreateAdminClientAsync();
        var email = NewEmail();
        factory.Email.Failing[email] = true;

        var invitation = await TestScenarios.ReadAsync<InvitationResponse>(await owner.PostAsJsonAsync("/api/v1/invitations",
            new CreateInvitationRequest(email, "Без", "Почты", "Accountant", Password: "Ab3kq9Zt")));
        Assert.False(invitation.EmailSent);
        Assert.Equal(0, factory.Email.SentCount(email));

        // Письма нет, а войти кодом, который руководитель передал лично, можно.
        var staff = await factory.CreateClientForAsync(email, "Ab3kq9Zt");
        var me = await staff.GetFromJsonAsync<CurrentUserResponse>("/api/v1/auth/me", TestJson.Options);
        Assert.Equal("Accountant", me!.Role);
    }

    [Theory]
    [InlineData(null, "Укажите код входа сотрудника")]
    [InlineData("", "Укажите код входа сотрудника")]
    [InlineData("4071826", "Код входа сотрудника — ровно 8 цифр или латинских букв")]
    [InlineData("407182639", "Код входа сотрудника — ровно 8 цифр или латинских букв")]
    [InlineData("4071 826", "Код входа сотрудника — ровно 8 цифр или латинских букв")]
    [InlineData("кодкодко", "Код входа сотрудника — ровно 8 цифр или латинских букв")]
    [InlineData("77777777", "Код слишком простой: не используйте одинаковые символы")]
    [InlineData("12345678", "Код слишком простой: не используйте цифры подряд, как 12345678 или 87654321")]
    [InlineData("87654321", "Код слишком простой: не используйте цифры подряд, как 12345678 или 87654321")]
    public async Task BadCode_IsRejectedInRussian_AndCreatesNothing(string? code, string detail)
    {
        var owner = await factory.CreateAdminClientAsync();
        var email = NewEmail();

        var response = await owner.PostAsJsonAsync("/api/v1/invitations",
            new CreateInvitationRequest(email, "Плохой", "Код", "Manager", Password: code));
        var body = await response.Content.ReadAsStringAsync();
        Assert.True(response.StatusCode == HttpStatusCode.BadRequest, $"{(int)response.StatusCode}: {body}");
        using var json = JsonDocument.Parse(body);
        Assert.Equal([detail], json.RootElement.GetProperty("errors").GetProperty("password").EnumerateArray().Select(e => e.GetString()));
        Assert.False(await factory.WithDbAsync(db => db.Users.AnyAsync(u => u.Email == email)));
    }

    // Простое правило — только для кода в приглашении: через «Забыли пароль?» одни цифры не подходят.
    [Fact]
    public async Task PasswordReset_KeepsUsualStaffRules()
    {
        var owner = await factory.CreateAdminClientAsync();
        var email = NewEmail();
        (await owner.PostAsJsonAsync("/api/v1/invitations",
            new CreateInvitationRequest(email, "Смена", "Пароля", "Content", Password: "40718263"))).EnsureSuccessStatusCode();

        var guest = factory.CreateClient();
        (await guest.PostAsJsonAsync("/api/v1/auth/password/reset-request", new { email })).EnsureSuccessStatusCode();
        var token = factory.Email.LastResetToken(email);
        Assert.NotNull(token);
        var weak = await guest.PostAsJsonAsync("/api/v1/auth/password/reset", new { token, newPassword = "50829374" });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, weak.StatusCode);
    }
}
