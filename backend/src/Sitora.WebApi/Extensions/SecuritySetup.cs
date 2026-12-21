using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Cors.Infrastructure;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Options;

namespace Sitora.WebApi.Extensions;

public class RateLimitSettings
{
    public const string SectionName = "RateLimiting";

    // Лимиты на один IP-адрес.
    public int LoginPerMinute { get; set; } = 10;
    public int SmsPerHour { get; set; } = 20;
    public int PublicFormsPerHour { get; set; } = 30;
    // Заявки застройщиков с /register: каждую рассматривает человек, поэтому лимит строже.
    public int ApplicationsPerHour { get; set; } = 3;
    // Страница проверки документа по QR (/verify): перебор кодов не даёт ничего, но и не бесплатен.
    public int VerifyPerMinute { get; set; } = 30;
    // PDF чертежа квартиры (собирается на сервере): гостю — по IP.
    public int PlanPdfPerMinute { get; set; } = 20;

    // AI-помощник: каждое сообщение — платный запрос к Claude, поэтому лимит на пользователя.
    public int AiPerHour { get; set; } = 60;

    // AI-помощник гостя на публичном сайте: на IP — не чаще 6 вопросов в минуту и 40 в сутки
    // (плюс общий суточный лимит организации Claude:PublicDailyLimit).
    public int AiPublicPerMinute { get; set; } = 6;
    public int AiPublicPerDay { get; set; } = 40;

    // Общий лимит на все запросы: гости — на IP (до входа и до кэша), вошедшие — на пользователя
    // (сотрудники за одним офисным IP не мешают друг другу). 300 в минуту на IP, а не 120: каталог дома на сайте
    // загружает этажи и квартиры десятками запросов, и семья или офис за одним NAT упирались бы в лимит.
    public int AnonymousPerMinute { get; set; } = 300;
    public int UserPerMinute { get; set; } = 600;
}

public static class RateLimitPolicies
{
    public const string Login = "login";
    public const string Sms = "sms";
    // Заявки и брони без входа; сотрудников не ограничиваем.
    public const string PublicForms = "public-forms";
    public const string Applications = "applications";
    public const string Ai = "ai";
    // Помощник на публичном сайте: по IP, минутный и суточный счётчики сразу.
    public const string AiPublic = "ai-public";
    public const string Verify = "verify";
    public const string PlanPdf = "plan-pdf";
}

public static class SecuritySetup
{
    public const string CorsPolicy = "frontend";

    public static IServiceCollection AddSitoraRateLimiting(this IServiceCollection services)
    {
        services.AddOptions<RateLimitSettings>().BindConfiguration(RateLimitSettings.SectionName);

        services.AddRateLimiter(options =>
        {
            options.OnRejected = RejectAsync;

            options.AddPolicy(RateLimitPolicies.Login, context =>
                PerIp(context, s => s.LoginPerMinute, TimeSpan.FromMinutes(1)));
            options.AddPolicy(RateLimitPolicies.Sms, context =>
                PerIp(context, s => s.SmsPerHour, TimeSpan.FromHours(1)));
            // Без лимита — только сотрудники; вошедший покупатель ограничен по IP, как гость
            // (иначе любой зарегистрировавшийся мог бы бронировать без ограничений).
            options.AddPolicy(RateLimitPolicies.PublicForms, context =>
                IsStaff(context.User)
                    ? RateLimitPartition.GetNoLimiter("staff")
                    : PerIp(context, s => s.PublicFormsPerHour, TimeSpan.FromHours(1)));
            // Свой счётчик, отдельный от заявок на квартиры и броней.
            options.AddPolicy(RateLimitPolicies.Verify, context =>
                PerIp(context, s => s.VerifyPerMinute, TimeSpan.FromMinutes(1), "verify:"));

            options.AddPolicy(RateLimitPolicies.PlanPdf, context =>
                PerIp(context, s => s.PlanPdfPerMinute, TimeSpan.FromMinutes(1), "plan-pdf:"));

            options.AddPolicy(RateLimitPolicies.Applications, context =>
                PerIp(context, s => s.ApplicationsPerHour, TimeSpan.FromHours(1), "applications:"));

            options.AddPolicy(RateLimitPolicies.Ai, context =>
            {
                var settings = context.RequestServices.GetRequiredService<IOptions<RateLimitSettings>>().Value;
                var userId = context.User.FindFirst(Microsoft.IdentityModel.JsonWebTokens.JwtRegisteredClaimNames.Sub)?.Value;
                return FixedWindow("ai:" + (userId ?? ClientIp(context)), settings.AiPerHour, TimeSpan.FromHours(1));
            });
            // Гость без входа: всегда по IP (вошедший покупатель на сайте — тоже), два окна — минута и сутки.
            options.AddPolicy(RateLimitPolicies.AiPublic, context =>
            {
                var settings = context.RequestServices.GetRequiredService<IOptions<RateLimitSettings>>().Value;
                return RateLimitPartition.Get("ai-public:" + ClientIp(context), _ => RateLimiter.CreateChained(
                    new FixedWindowRateLimiter(new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = settings.AiPublicPerMinute, Window = TimeSpan.FromMinutes(1), QueueLimit = 0
                    }),
                    new FixedWindowRateLimiter(new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = settings.AiPublicPerDay, Window = TimeSpan.FromDays(1), QueueLimit = 0
                    })));
            });

            // Общий лимит после входа — на пользователя (сотрудники за одним офисным IP не мешают друг другу).
            // Запрос с непрошедшим токеном считается по IP. Гостей без токена уже ограничил ранний лимит по IP.
            options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
            {
                if (context.Request.Path.StartsWithSegments("/health"))
                    return RateLimitPartition.GetNoLimiter("health");

                var settings = context.RequestServices.GetRequiredService<IOptions<RateLimitSettings>>().Value;
                var userId = context.User.FindFirst(Microsoft.IdentityModel.JsonWebTokens.JwtRegisteredClaimNames.Sub)?.Value;
                if (userId is not null)
                    return FixedWindow("user:" + userId, settings.UserPerMinute, TimeSpan.FromMinutes(1));
                return context.Request.Headers.Authorization.Count > 0
                    ? FixedWindow("ip:" + ClientIp(context), settings.AnonymousPerMinute, TimeSpan.FromMinutes(1))
                    : RateLimitPartition.GetNoLimiter("guest-limited-earlier");
            });
        });

        return services;
    }

    // Ранний лимит по IP для запросов без токена: стоит до кэша ответов и до аутентификации, поэтому поток запросов
    // от одного адреса отсекается раньше всякой работы (и кэшированный каталог не обходит лимит).
    // Запросы с Authorization проходят дальше: их считает лимит на пользователя после входа.
    // IP берётся после UseForwardedHeaders (за Caddy или Render — адрес клиента, а не прокси).
    // Своим middleware, а не вторым UseRateLimiter: встроенный читает политики эндпоинта ([EnableRateLimiting("login")]),
    // которые живут в основном лимитере после входа.
    public static IApplicationBuilder UseSitoraIpRateLimiter(this IApplicationBuilder app)
    {
        var settings = app.ApplicationServices.GetRequiredService<IOptions<RateLimitSettings>>().Value;
        var limiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
            context.Request.Path.StartsWithSegments("/health") || context.Request.Headers.Authorization.Count > 0
                ? RateLimitPartition.GetNoLimiter("not-a-guest")
                : FixedWindow("ip:" + ClientIp(context), settings.AnonymousPerMinute, TimeSpan.FromMinutes(1)));

        return app.Use(async (context, next) =>
        {
            using var lease = await limiter.AcquireAsync(context, 1, context.RequestAborted);
            if (lease.IsAcquired)
            {
                await next(context);
                return;
            }
            await RejectAsync(new OnRejectedContext { HttpContext = context, Lease = lease }, context.RequestAborted);
        });
    }

    // 429 с русским текстом и Retry-After — общий ответ всех лимитов.
    private static async ValueTask RejectAsync(OnRejectedContext context, CancellationToken _)
    {
        var response = context.HttpContext.Response;
        if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
            response.Headers.RetryAfter = ((int)Math.Ceiling(retryAfter.TotalSeconds)).ToString(System.Globalization.CultureInfo.InvariantCulture);

        response.StatusCode = StatusCodes.Status429TooManyRequests;
        var problem = new ProblemDetailsContext
        {
            HttpContext = context.HttpContext,
            ProblemDetails =
            {
                Status = StatusCodes.Status429TooManyRequests,
                Title = "Слишком много запросов",
                Detail = "Слишком много запросов. Попробуйте позже"
            }
        };

        // Помощник на публичном сайте: тот же ответ, что и при суточном лимите организации — текст и контакты менеджера.
        var policy = context.HttpContext.GetEndpoint()?.Metadata.GetMetadata<EnableRateLimitingAttribute>()?.PolicyName;
        if (policy == RateLimitPolicies.AiPublic)
        {
            problem.ProblemDetails.Detail = Sitora.Infrastructure.Services.PublicAiAssistant.Busy;
            problem.ProblemDetails.Extensions["code"] = "ai_public_busy";
            var slug = context.HttpContext.GetRouteValue("orgSlug") as string;
            if (slug is not null && await context.HttpContext.RequestServices.GetRequiredService<Sitora.Domain.Interfaces.IPublicAiAssistant>()
                    .ContactsAsync(slug, context.HttpContext.RequestAborted) is { } contacts)
                problem.ProblemDetails.Extensions["contacts"] = contacts;
        }

        await context.HttpContext.RequestServices.GetRequiredService<IProblemDetailsService>().WriteAsync(problem);
    }

    // Список доменов фронтенда задаётся в Cors:AllowedOrigins; пустой список — CORS выключен.
    public static IServiceCollection AddSitoraCors(this IServiceCollection services)
    {
        services.AddCors();
        services.AddOptions<CorsOptions>().Configure<IConfiguration>((options, configuration) =>
        {
            var origins = (configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [])
                .Where(o => !string.IsNullOrWhiteSpace(o))
                .ToArray();
            options.AddPolicy(CorsPolicy, policy =>
            {
                if (origins.Length > 0)
                    // Клиент SignalR в браузере отправляет negotiate с credentials.
                    policy.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod().AllowCredentials();
            });
        });
        return services;
    }

    // Render выставляет RENDER=true каждому сервису; приложение там доступно только через прокси Render.
    public static bool IsRender(IConfiguration configuration) =>
        string.Equals(configuration["RENDER"], "true", StringComparison.OrdinalIgnoreCase);

    // Запрос пришёл к прокси по HTTPS: уже обработан как HTTPS или в X-Forwarded-Proto есть «https» в любом звене цепочки.
    public static bool ProxySaysHttps(HttpRequest request) =>
        request.IsHttps || request.Headers["X-Forwarded-Proto"].Any(value => value is not null
            && value.Split(',').Any(part => part.Trim().Equals("https", StringComparison.OrdinalIgnoreCase)));

    // Включать только когда API доступен лишь через свой обратный прокси (Caddy в docker-compose.prod.yml):
    // иначе любой клиент сможет подставить себе IP и обойти лимиты.
    // Заголовок с адресом клиента от доверенного прокси (например, CF-Connecting-IP — его ставит Cloudflare и перезаписывает
    // присланный клиентом). Включается вместе с UseForwardedHeaders; неверный адрес в заголовке игнорируется.
    public static IApplicationBuilder UseSitoraClientIpHeader(this IApplicationBuilder app, string header) =>
        app.Use((http, next) =>
        {
            var value = http.Request.Headers[header].ToString().Split(',')[0].Trim();
            if (System.Net.IPAddress.TryParse(value, out var ip))
                http.Connection.RemoteIpAddress = ip;
            return next(http);
        });

    public static IServiceCollection AddSitoraForwardedHeaders(this IServiceCollection services) =>
        services.Configure<ForwardedHeadersOptions>(options =>
        {
            options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
            // Берётся только последнее значение каждого заголовка — от ближайшего прокси.
            options.ForwardLimit = 1;
            // Хостинги вроде Render ставят перед приложением цепочку прокси: в X-Forwarded-For несколько адресов,
            // а в X-Forwarded-Proto одно значение. С проверкой симметрии (по умолчанию) оба заголовка тогда
            // игнорируются, приложение считает запрос HTTP и бесконечно перенаправляет его на тот же https-адрес.
            options.RequireHeaderSymmetry = false;
            options.KnownIPNetworks.Clear();
            options.KnownProxies.Clear();
        });

    private static RateLimitPartition<string> PerIp(HttpContext context, Func<RateLimitSettings, int> limit, TimeSpan window, string prefix = "")
    {
        var settings = context.RequestServices.GetRequiredService<IOptions<RateLimitSettings>>().Value;
        return FixedWindow(prefix + ClientIp(context), limit(settings), window);
    }

    private static RateLimitPartition<string> FixedWindow(string key, int permitLimit, TimeSpan window) =>
        RateLimitPartition.GetFixedWindowLimiter(key, _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = permitLimit,
            Window = window,
            QueueLimit = 0
        });

    private static readonly string[] StaffRoles = Sitora.WebApi.Controllers.Roles.AllStaff.Split(',');

    private static bool IsStaff(System.Security.Claims.ClaimsPrincipal user) =>
        user.Identity?.IsAuthenticated == true && StaffRoles.Any(user.IsInRole);

    private static string ClientIp(HttpContext context) => context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
}
