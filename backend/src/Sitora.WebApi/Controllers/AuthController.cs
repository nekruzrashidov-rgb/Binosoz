using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Options;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Integrations;
using Sitora.Infrastructure.Security;
using Sitora.WebApi.Extensions;

namespace Sitora.WebApi.Controllers;

[ApiController]
[Route("api/v1/auth")]
[Produces("application/json")]
// Ответы входа и обновления ставят cookie с refresh-токеном (RefreshCookieFilter, режим Auth:RefreshCookie:Mode).
[TypeFilter(typeof(RefreshCookieFilter))]
public class AuthController(IAuthService auth, IOptions<AuthOptions> options, IHostEnvironment environment, LoginChannels channels) : ControllerBase
{
    /// <summary>Какие способы входа сейчас работают: pin — вход покупателя по своему коду (всегда), email — письма с кодами
    /// подтверждения уходят (настроен почтовый сервис), sms — вход по SMS включён и SMS-провайдер подключён,
    /// demo — кнопка «Войти как демо-покупатель». Сайт по нему выбирает, что предложить покупателю.</summary>
    [HttpGet("methods")]
    [AllowAnonymous]
    [ProducesResponseType<AuthMethodsResponse>(StatusCodes.Status200OK)]
    public AuthMethodsResponse Methods() => new(channels.EmailWorks, channels.SmsWorks, channels.DemoLogin, Telegram: channels.TelegramWorks);

    /// <summary>
    /// Регистрация покупателя: имя, почта, телефон и свой 6-значный код входа (не одинаковые цифры и не подряд — иначе 422).
    /// Создаёт карточку клиента у застройщика (organization — его короткое имя) и учётную запись с неподтверждённой почтой,
    /// отправляет на почту код подтверждения → /auth/customer/confirm. Почта уже зарегистрирована — 409 email_taken;
    /// телефон из чужой карточки — 409.
    /// </summary>
    [HttpPost("customer/register")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Sms)]
    [ProducesResponseType<EmailSendResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<EmailSendResponse>> RegisterCustomer(CustomerRegisterRequest request, CancellationToken ct) =>
        Ok(await auth.RegisterCustomerAsync(request, HttpContext.Connection.RemoteIpAddress?.ToString(), ct));

    /// <summary>Новый код подтверждения регистрации. Ответ одинаковый для любой почты; не чаще раза в минуту.</summary>
    [HttpPost("customer/confirm/resend")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Sms)]
    [ProducesResponseType<EmailSendResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<EmailSendResponse>> ResendConfirmation(CustomerEmailRequest request, CancellationToken ct) =>
        Ok(await auth.ResendConfirmationAsync(request, HttpContext.Connection.RemoteIpAddress?.ToString(), ct));

    /// <summary>Код из письма подтверждает почту и сразу выдаёт токены. Неверный или устаревший код — 401 invalid_code.</summary>
    /// <remarks>Код живёт 10 минут, 5 попыток ввода.</remarks>
    [HttpPost("customer/confirm")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Login)]
    [ProducesResponseType<AuthResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    public Task<AuthResponse> ConfirmCustomer(CustomerConfirmRequest request, CancellationToken ct) =>
        auth.ConfirmCustomerAsync(request, ct);

    /// <summary>
    /// Вход покупателя: почта и свой 6-значный код. Неверный код и незнакомая почта — одинаково 401 invalid_pin
    /// (attemptsLeft); 5 ошибок — 429 pin_locked на 15 минут (lockedUntil, retryAfterSeconds). Почта не подтверждена —
    /// 403 email_not_confirmed; код ещё не задан (покупателя завёл менеджер) — 409 pin_not_set.
    /// </summary>
    [HttpPost("customer/login")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Login)]
    [ProducesResponseType<AuthResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public Task<AuthResponse> CustomerLogin(CustomerLoginRequest request, CancellationToken ct) =>
        auth.CustomerLoginAsync(request, ct);

    /// <summary>«Забыли код?»: код для сброса на почту. Ответ одинаковый для любой почты; не чаще раза в минуту.</summary>
    [HttpPost("customer/pin/reset-request")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Sms)]
    [ProducesResponseType<EmailSendResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<EmailSendResponse>> RequestPinReset(CustomerEmailRequest request, CancellationToken ct) =>
        Ok(await auth.RequestPinResetAsync(request, HttpContext.Connection.RemoteIpAddress?.ToString(), ct));

    /// <summary>
    /// Новый код входа по коду из письма: блокировка снимается, все refresh-токены покупателя отзываются, выдаются новые.
    /// Слабый код — 422, неверный или устаревший код из письма — 401 invalid_code.
    /// </summary>
    [HttpPost("customer/pin/reset")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Login)]
    [ProducesResponseType<AuthResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public Task<AuthResponse> ResetPin(CustomerPinResetRequest request, CancellationToken ct) =>
        auth.ResetPinAsync(request, ct);

    /// <summary>Сведения о приглашении по токену из письма: организация, роль, имя и почта. Недействительное — 404.</summary>
    [HttpGet("invitations/{token}")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Login)]
    [ProducesResponseType<InvitationInfoResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<InvitationInfoResponse> InvitationInfo(string token, CancellationToken ct) =>
        auth.GetInvitationInfoAsync(token, ct);

    /// <summary>
    /// Принять приглашение по токену из письма: создаётся учётная запись сотрудника и выдаются токены.
    /// Необязательный пароль (от 8 символов, цифра, строчная и заглавная буквы) открывает и вход через /auth/login.
    /// </summary>
    [HttpPost("invitations/accept")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Login)]
    [ProducesResponseType<AuthResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    public Task<AuthResponse> AcceptInvitation(AcceptInvitationRequest request, CancellationToken ct) =>
        auth.AcceptInvitationAsync(request, ct);

    /// <summary>
    /// Вход сотрудника (Owner, ObjectAdmin, Manager, Accountant, Content, SuperAdmin) по почте и паролю.
    /// Покупателю — 400 «Используйте вход по коду» (/auth/customer/login). 5 неудачных попыток — блокировка на 15 минут.
    /// С включённой 2FA ответ — { requiresTwoFactor: true, tempToken, expiresAt }, токены выдаёт /auth/2fa/verify.
    /// </summary>
    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Login)]
    [ProducesResponseType<AuthResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<TwoFactorRequiredResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login(LoginRequest request, CancellationToken ct)
    {
        var result = await auth.LoginAsync(request, ct);
        return result.TwoFactor is { } twoFactor ? Ok(twoFactor) : Ok(result.Auth);
    }

    /// <summary>Второй шаг входа с 2FA: временный токен из /auth/login и 6 цифр из приложения-аутентификатора.</summary>
    /// <remarks>Токен живёт 5 минут, 5 попыток ввода.</remarks>
    [HttpPost("2fa/verify")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Login)]
    [ProducesResponseType<AuthResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    public Task<AuthResponse> VerifyTwoFactor(TwoFactorVerifyRequest request, CancellationToken ct) =>
        auth.VerifyTwoFactorAsync(request, ct);

    /// <summary>«Забыли пароль?» сотрудника: письмо со ссылкой на смену пароля (24 часа, один раз). Ответ одинаковый для любой почты.</summary>
    [HttpPost("password/reset-request")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Sms)]
    [ProducesResponseType<MessageResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public Task<MessageResponse> RequestPasswordReset(PasswordResetRequest request, CancellationToken ct) =>
        auth.RequestPasswordResetAsync(request, ct);

    /// <summary>
    /// Новый пароль по токену из письма: от 8 символов, с цифрой, строчной и заглавной буквами. Все сессии сотрудника закрываются,
    /// блокировка входа снимается. Недействительная или использованная ссылка, слабый пароль — 422.
    /// </summary>
    [HttpPost("password/reset")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Login)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> ResetPassword(PasswordResetConfirmRequest request, CancellationToken ct)
    {
        await auth.ResetPasswordAsync(request, ct);
        return NoContent();
    }

    /// <summary>
    /// Ключ для приложения-аутентификатора (Google Authenticator и т. п.): qrCodeUri для QR-кода и manualKey для ручного ввода.
    /// Только сотрудникам; если 2FA уже включена — 409 (сначала отключить).
    /// </summary>
    [HttpGet("2fa/setup")]
    [Authorize(Roles = Roles.AllStaff)]
    [ProducesResponseType<TwoFactorSetupResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public Task<TwoFactorSetupResponse> TwoFactorSetup(CancellationToken ct) =>
        auth.GetTwoFactorSetupAsync(User.GetUserId(), ct);

    /// <summary>Включить 2FA кодом из приложения: дальше вход по паролю спрашивает и код. Неверный код — 422.</summary>
    [HttpPost("2fa/enable")]
    [Authorize(Roles = Roles.AllStaff)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> EnableTwoFactor(TwoFactorCodeRequest request, CancellationToken ct)
    {
        await auth.EnableTwoFactorAsync(User.GetUserId(), request, ct);
        return NoContent();
    }

    /// <summary>Отключить 2FA кодом из приложения; ключ сбрасывается. Неверный код или 2FA не включена — 422.</summary>
    [HttpPost("2fa/disable")]
    [Authorize(Roles = Roles.AllStaff)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> DisableTwoFactor(TwoFactorCodeRequest request, CancellationToken ct)
    {
        await auth.DisableTwoFactorAsync(User.GetUserId(), request, ct);
        return NoContent();
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Login)]
    [ProducesResponseType<AuthResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    // Токен — из тела (как раньше) или из HttpOnly-cookie sitora_rt; тело можно не присылать.
    public Task<AuthResponse> Refresh([FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] RefreshRequest? request, CancellationToken ct) =>
        auth.RefreshAsync(new RefreshRequest(RefreshCookieFilter.Token(Request, request?.RefreshToken)
            ?? throw new BadRequestException("Укажите refresh-токен")), ct);

    [HttpPost("logout")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Logout([FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] LogoutRequest? request, CancellationToken ct)
    {
        var token = RefreshCookieFilter.Token(Request, request?.RefreshToken);
        if (token is not null)
            await auth.LogoutAsync(new LogoutRequest(token), ct);
        Response.Cookies.Delete(RefreshCookieOptions.Name, RefreshCookieFilter.Cookie(HttpContext, environment, null));
        return NoContent();
    }

    /// <summary>
    /// «Устройства»: активные входы (браузер и система по User-Agent, когда вошли, последнее обновление, до какого числа вход
    /// живёт без визитов). current — это устройство. Срок скользит: каждое обновление токена продлевает его на Jwt:RefreshTokenDays.
    /// </summary>
    [HttpGet("sessions")]
    [Authorize]
    [ProducesResponseType<IReadOnlyList<SessionResponse>>(StatusCodes.Status200OK)]
    public Task<IReadOnlyList<SessionResponse>> Sessions(CancellationToken ct) =>
        auth.GetSessionsAsync(User.GetUserId(), ct);

    /// <summary>Закрыть один вход: его refresh-токен отзывается, через ≤ 15 минут (срок access-токена) устройство выйдет. Не найден — 404.</summary>
    [HttpDelete("sessions/{id:guid}")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> RevokeSession(Guid id, CancellationToken ct)
    {
        await auth.RevokeSessionAsync(User.GetUserId(), id, ct);
        return NoContent();
    }

    /// <summary>«Выйти на всех устройствах»: отзывает все refresh-токены пользователя, включая этот; cookie стирается.</summary>
    [HttpPost("sessions/revoke-all")]
    [Authorize]
    [ProducesResponseType<SessionsRevokedResponse>(StatusCodes.Status200OK)]
    public async Task<SessionsRevokedResponse> RevokeAllSessions(CancellationToken ct)
    {
        var revoked = await auth.RevokeAllSessionsAsync(User.GetUserId(), ct);
        Response.Cookies.Delete(RefreshCookieOptions.Name, RefreshCookieFilter.Cookie(HttpContext, environment, null));
        return new SessionsRevokedResponse(revoked);
    }

    /// <summary>
    /// Вход покупателя по телефону из договора: код в Telegram (Telegram Gateway, если задан Telegram__Gateway__Token) или SMS
    /// (Auth:SmsLoginEnabled). Ни того ни другого — 404. Коды в Telegram: 6 цифр, 10 минут, 5 попыток, не чаще раза в минуту
    /// и 5 в час на номер и на IP; номера без Telegram — 422 telegram_no_account; суточный лимит — 503 telegram_gateway_limit.
    /// </summary>
    [HttpPost("sms/send")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Sms)]
    [ProducesResponseType<SmsSendResponse>(StatusCodes.Status202Accepted)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public async Task<IActionResult> SendSms(SmsSendRequest request, CancellationToken ct) =>
        PhoneLogin ? Accepted(await auth.SendSmsCodeAsync(request, HttpContext.Connection.RemoteIpAddress?.ToString(), ct)) : NotFound();

    private bool PhoneLogin => options.Value.SmsLoginEnabled || channels.TelegramWorks;

    [HttpPost("sms/verify")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Sms)]
    [ProducesResponseType<AuthResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> VerifySms(SmsVerifyRequest request, CancellationToken ct) =>
        PhoneLogin ? Ok(await auth.VerifySmsCodeAsync(request, ct)) : NotFound();

    /// <summary>Текущий пользователь: роли, главная роль, организация, дома, режим «войти как владелец» и readOnly (демо-доступ: только просмотр и чат).</summary>
    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType<CurrentUserResponse>(StatusCodes.Status200OK)]
    public Task<CurrentUserResponse> Me(CancellationToken ct) =>
        auth.GetCurrentUserAsync(User.GetUserId(), ct);
}
