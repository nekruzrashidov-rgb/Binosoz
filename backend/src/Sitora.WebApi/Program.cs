using System.Globalization;
using System.Text.Json.Serialization;
using FluentValidation;
using Hangfire;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Serilog;
using SharpGrip.FluentValidation.AutoValidation.Mvc.Extensions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Data.Seed;
using Sitora.Infrastructure.Health;
using Sitora.Infrastructure.Integrations;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Serilog.Events;
using Sitora.Infrastructure.Security;
using Sitora.WebApi.Errors;
using Sitora.WebApi.Extensions;
using Sitora.WebApi.Hubs;
using Sitora.WebApi.Maintenance;
using Sitora.WebApi.Middleware;
using Sitora.WebApi.Validators;

// Проверка контейнера: опросить уже запущенный API и выйти, не поднимая второй экземпляр.
if (args.Contains(HealthProbe.Command))
    return await HealthProbe.RunAsync();
// Проверка образа: шрифт PDF чертежей (Lato) рисует все буквы подписей, без базы и сервера.
if (args.Contains(PdfFontCheck.Command))
    return PdfFontCheck.Run(Console.Out);

var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    WebRootPath = FrontendSetup.FindWebRoot()
});
builder.WebHost.ConfigureKestrel(options => options.AddServerHeader = false);

builder.Services.AddSerilog((services, logger) =>
{
    logger
        .ReadFrom.Configuration(builder.Configuration)
        .ReadFrom.Services(services)
        .Enrich.FromLogContext();
    // Файлы логов — только где есть постоянный диск (VPS с томом logs): Logging__File__Enabled=true.
    // На Render диск временный, там лог — только stdout (JSON), его собирает сам хостинг.
    logger.WriteToSentryIfConfigured(builder.Configuration, builder.Environment);
    if (builder.Configuration.GetValue("Logging:File:Enabled", false))
        logger.WriteTo.File(
            new Serilog.Formatting.Compact.RenderedCompactJsonFormatter(),
            builder.Configuration["Logging:File:Path"] ?? "logs/sitora-.log",
            rollingInterval: RollingInterval.Day,
            retainedFileCountLimit: 14,
            fileSizeLimitBytes: 100 * 1024 * 1024,
            rollOnFileSizeLimit: true);
});

builder.Services.AddInfrastructure();
// Чертежи и рендеры для PDF квартиры и альбома лежат в статике сайта (img/plans, img/estate).
builder.Services.Configure<Sitora.Infrastructure.Services.PlanSheetOptions>(o => o.WebRoot = builder.Environment.WebRootPath ?? "");
builder.Services.AddHttpContextAccessor();
// Сжатие только статики сайта (CSS, JS, HTML, SVG): ответы API (JSON) не сжимаются — так нет риска BREACH для данных со
// входом. Уровень Fastest: сжатие на лету не должно тормозить ответ.
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<Microsoft.AspNetCore.ResponseCompression.BrotliCompressionProvider>();
    options.Providers.Add<Microsoft.AspNetCore.ResponseCompression.GzipCompressionProvider>();
    options.MimeTypes = ["text/css", "text/javascript", "application/javascript", "text/html", "image/svg+xml", "application/manifest+json"];
});
builder.Services.Configure<Microsoft.AspNetCore.ResponseCompression.BrotliCompressionProviderOptions>(o => o.Level = System.IO.Compression.CompressionLevel.Fastest);
builder.Services.Configure<Microsoft.AspNetCore.ResponseCompression.GzipCompressionProviderOptions>(o => o.Level = System.IO.Compression.CompressionLevel.Fastest);
builder.Services.AddScoped<HubCaller>();
builder.Services.AddScoped<ICurrentUser, HttpCurrentUser>();
builder.Services.AddSignalR();
builder.Services.AddScoped<IChatNotifier, SignalRChatNotifier>();
builder.Services.AddSingleton<IApartmentStatusBroadcaster, SignalRApartmentStatusBroadcaster>();

builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()))
    // Ошибки модели (обязательные поля, битый JSON) — русский ответ с code, без текстов парсера: ApiErrors.ValidationResult.
    .ConfigureApiBehaviorOptions(o => o.InvalidModelStateResponseFactory = ApiErrors.ValidationResult);

ValidationSetup.Configure();
builder.Services.AddValidatorsFromAssemblyContaining<Program>();
builder.Services.AddFluentValidationAutoValidation(o => o.OverrideDefaultResultFactoryWith<SitoraValidationResultFactory>());

// Все ответы с ошибкой: русский title/detail (tg по Accept-Language), code и traceId — ApiErrors.Customize.
builder.Services.AddProblemDetails(o => o.CustomizeProblemDetails = ApiErrors.Customize);
builder.Services.AddExceptionHandler<DomainExceptionHandler>();

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer();
builder.Services.AddOptions<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme)
    .Configure<IOptions<JwtOptions>>((options, jwt) =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidIssuer = jwt.Value.Issuer,
            ValidAudience = jwt.Value.Audience,
            IssuerSigningKey = JwtTokenService.GetSigningKey(jwt.Value.Key),
            NameClaimType = JwtRegisteredClaimNames.Name,
            RoleClaimType = JwtTokenService.RoleClaimType,
            ClockSkew = TimeSpan.FromSeconds(30)
        };
        // Браузер не умеет ставить заголовок Authorization для WebSocket, поэтому для хабов
        // токен принимается и из строки запроса (access_token).
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var token = context.Request.Query["access_token"];
                if (!string.IsNullOrEmpty(token) && context.HttpContext.Request.Path.StartsWithSegments("/hubs"))
                    context.Token = token;
                return Task.CompletedTask;
            }
        };
    });
builder.Services.AddAuthorization();

// В тестах сервер фоновых задач выключают (Hangfire__ServerEnabled=false) и запускают задачи вручную.
var hangfireServerEnabled = builder.Configuration.GetValue("Hangfire:ServerEnabled", true);
if (hangfireServerEnabled)
    builder.Services.AddHangfireServer();

var healthChecks = builder.Services.AddHealthChecks()
    .AddDbContextCheck<AppDbContext>("database", tags: [HealthTags.Ready])
    .AddCheck<StorageHealthCheck>("storage", tags: [HealthTags.Ready])
    // Письма с кодами уходят: без провайдера вне Development — Degraded.
    .AddCheck<EmailHealthCheck>("email", HealthStatus.Degraded, [HealthTags.Ready]);
// Сервер фоновых задач проверяем там, где он запущен; его отказ не мешает отвечать на запросы — Degraded.
if (hangfireServerEnabled)
    healthChecks.AddCheck<BackgroundJobsHealthCheck>("background-jobs", HealthStatus.Degraded, [HealthTags.Ready]);
// Redis проверяем, только если он задан: кэш в памяти отказать не может.
if (!string.IsNullOrWhiteSpace(builder.Configuration[$"{RedisOptions.SectionName}:{nameof(RedisOptions.ConnectionString)}"]))
    healthChecks.AddCheck<CacheHealthCheck>("redis", HealthStatus.Degraded, [HealthTags.Ready]);

builder.Services.AddSitoraRateLimiting();
builder.Services.AddOptions<RefreshCookieOptions>().BindConfiguration(RefreshCookieOptions.SectionName);
builder.Services.AddSitoraOutputCache(builder.Configuration);
builder.Services.AddSitoraCors();
// Заголовкам прокси доверяем, когда API доступен только через свой прокси: Caddy (ForwardedHeaders__Enabled=true)
// или хостинг Render — он сам выставляет RENDER=true, и снаружи до приложения можно дойти только через него.
var forwardedHeadersEnabled = builder.Configuration.GetValue("ForwardedHeaders:Enabled", false)
    || SecuritySetup.IsRender(builder.Configuration);
if (forwardedHeadersEnabled)
    builder.Services.AddSitoraForwardedHeaders();
if (builder.Environment.IsProduction())
{
    builder.Services.AddHsts(options => options.MaxAge = TimeSpan.FromDays(365));
    builder.Services.AddHttpsRedirection(options => options.HttpsPort = 443);
}

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Sitora API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Description = "Access-токен (JWT, 15 минут). Получить: покупатель — POST /api/v1/auth/email/send → /auth/email/verify (код из почты); сотрудник — POST /api/v1/auth/login (почта и пароль, затем /auth/2fa/verify, если включена 2FA). Обновить — POST /api/v1/auth/refresh"
    });
    c.AddSecurityRequirement(document => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", document)] = []
    });
});

var app = builder.Build();

// Какой почтовый сервис выбран: без этого не понять, почему коды входа не приходят (Dev пишет их только в лог).
app.Logger.LogInformation("Почтовый сервис: {Provider}", app.Configuration["Email:Provider"] ?? "Dev");
// Вне Development с Dev письма никуда не уходят: покупатели не войдут, /auth/email/send отвечает 503.
if (!LoginChannels.EmailWorksFor(app.Configuration, app.Environment))
    app.Logger.LogCritical("{Warning}", LoginChannels.EmailNotConfiguredLog);

// Файлы на временном диске (Production, Local, путь не задан — Render без S3 и без диска) пропадут при перезапуске.
// API всё равно стартует: отказ уронил бы весь сайт, а не только загрузку файлов. Предупреждают лог (Critical)
// и /health/ready (storage: Degraded).
var storageOptions = app.Services.GetRequiredService<IOptions<StorageOptions>>().Value;
app.Logger.LogInformation("Хранилище файлов: {Provider}", storageOptions.IsS3 ? StorageOptions.S3Provider : StorageOptions.LocalProvider);
if (StorageHealthCheck.IsEphemeral(storageOptions, app.Environment))
    app.Logger.LogCritical("{Warning}", StorageHealthCheck.EphemeralWarning);
// Без Health__Key подробный /health/ready снаружи недоступен (404) — это безопасно, но мониторингу нечем его спросить.
if (app.Environment.IsProduction() && string.IsNullOrWhiteSpace(app.Configuration["Health:Key"]))
    app.Logger.LogWarning("Health__Key не задан: /health/ready и /health отвечают только из внутренней сети, снаружи — 404. " +
                          "Для внешнего мониторинга задайте Health__Key и передавайте его в заголовке X-Health-Key");

var migrateOnly = args.Contains(DatabaseInitializer.MigrateCommand);
// Разовые команды на демо-данных: график и оплата для завершённых демо-сделок (FixDemoPaymentsCommand) и
// договоры для демо-сделок без документов (FixDemoContractsCommand). Настройки — как у --migrate.
var fixDemoPayments = args.Contains(FixDemoPaymentsCommand.Name);
var fixDemoContracts = args.Contains(FixDemoContractsCommand.Name);
var fillTourDefaults = args.Contains(FillTourDefaultsCommand.Name);
var missingSettings = RequiredSettings.Missing(app.Configuration, migrateOnly || fixDemoPayments || fixDemoContracts || fillTourDefaults, app.Environment.IsDevelopment());
if (missingSettings.Count > 0)
{
    app.Logger.LogCritical("{Reason}", RequiredSettings.Message(missingSettings));
    return 1;
}

// Режим команды при деплое: применить миграции, создать роли и первого админа и выйти, не поднимая сервер.
if (migrateOnly)
{
    await app.Services.InitializeDatabaseAsync();
    app.Logger.LogInformation("Миграции применены, база готова");
    return 0;
}

// Разовые команды на проде (не часть деплоя): docker compose -f docker-compose.prod.yml run --rm webapi --fix-demo-payments
// (а также --fix-demo-contracts, --fill-tour-defaults). Схема должна быть уже применена (--migrate); сервер не поднимается.
if (fixDemoPayments)
{
    await app.Services.EnsureDatabaseUpToDateAsync();
    return await FixDemoPaymentsCommand.RunAsync(app.Services, Console.Out);
}
if (fixDemoContracts)
{
    await app.Services.EnsureDatabaseUpToDateAsync();
    return await FixDemoContractsCommand.RunAsync(app.Services, Console.Out);
}
if (fillTourDefaults)
{
    await app.Services.EnsureDatabaseUpToDateAsync();
    return await FillTourDefaultsCommand.RunAsync(app.Services, Console.Out);
}

// У каждого запроса — W3C Activity: её TraceId попадает в запись лога (Serilog) и в traceId ответа-ошибки.
// ASP.NET Core создаёт её не всегда: например, если слушатель ActivitySource отказался от выборки запроса.
app.Use(async (http, next) =>
{
    if (System.Diagnostics.Activity.Current is not null)
    {
        await next(http);
        return;
    }
    using var activity = new System.Diagnostics.Activity("Sitora.Request").Start();
    await next(http);
});
if (forwardedHeadersEnabled)
    app.UseForwardedHeaders();
// Адрес клиента из заголовка доверенного прокси (CF-Connecting-IP у Cloudflare перед Render): только вместе с доверием
// прокси и только когда задан ForwardedHeaders__ClientIpHeader — по умолчанию выключено, решение — по логам прода (A-15).
var clientIpHeader = forwardedHeadersEnabled ? app.Configuration["ForwardedHeaders:ClientIpHeader"]?.Trim() : null;
if (!string.IsNullOrEmpty(clientIpHeader))
    app.UseSitoraClientIpHeader(clientIpHeader);
app.Logger.LogInformation("IP клиента: {Source}", !string.IsNullOrEmpty(clientIpHeader) ? "заголовок " + clientIpHeader
    : forwardedHeadersEnabled ? "последний адрес X-Forwarded-For" : "адрес соединения");
// Журнал запросов — снаружи обработчика исключений: так он видит итоговый код ответа.
// Внутри он принимал каждую ошибку домена (404, 409, 422) за 500 и писал её со стеком.
// Настоящие 500 отдельно пишет DomainExceptionHandler.
app.UseSerilogRequestLogging(options =>
{
    // IP клиента (после X-Forwarded-For) и пользователь — в каждой записи о запросе.
    options.EnrichDiagnosticContext = (diagnostics, http) =>
    {
        diagnostics.Set("ClientIp", http.Connection.RemoteIpAddress?.ToString());
        diagnostics.Set("UserId", http.User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value);
    };
    // Проверки здоровья идут каждые 30 секунд — в обычный лог их не пишем, ошибки пишем всегда.
    options.GetLevel = (http, _, exception) =>
        exception is not null || http.Response.StatusCode >= 500 ? LogEventLevel.Error
        : http.Request.Path.StartsWithSegments("/health") ? LogEventLevel.Verbose
        : LogEventLevel.Information;
});
app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseMiddleware<SecurityHeadersMiddleware>();

// В продакшене TLS завершает обратный прокси; приложение только требует HTTPS и шлёт HSTS.
// /health не перенаправляется: его опрашивают изнутри сети docker по HTTP.
if (app.Environment.IsProduction())
{
    app.UseWhen(http => !http.Request.Path.StartsWithSegments("/health"), branch =>
    {
        branch.UseHsts();
        // Прокси уже принял запрос по HTTPS (X-Forwarded-Proto: https в любом месте цепочки) — перенаправлять некуда:
        // иначе при необычной цепочке прокси приложение бесконечно шлёт 307 на тот же https-адрес.
        branch.UseWhen(http => !(forwardedHeadersEnabled && SecuritySetup.ProxySaysHttps(http.Request)),
            redirect => redirect.UseHttpsRedirection());
    });
}

// Скрипты, стили и иконка сайта — до локализации, CORS и авторизации: им они не нужны.
var hasFrontend = app.HasFrontend();
if (hasFrontend)
{
    app.UseResponseCompression();
    // 3D-модели тура (.glb): без типа ASP.NET Core отвечает на них 404.
    var contentTypes = new Microsoft.AspNetCore.StaticFiles.FileExtensionContentTypeProvider();
    contentTypes.Mappings[".glb"] = "model/gltf-binary";
    app.UseStaticFiles(new StaticFileOptions { ContentTypeProvider = contentTypes });
}

app.UseRequestLocalization(options => options
    .SetDefaultCulture("ru")
    .AddSupportedCultures("ru", "tg")
    // en — только язык текстов (ошибки, тарифы); числа и даты в документах остаются по-русски (культура ru или tg).
    .AddSupportedUICultures("ru", "tg", "en"));

if (!app.Environment.IsProduction())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors(SecuritySetup.CorsPolicy);
// Гости ограничиваются по IP до кэша ответов и до аутентификации; вошедшие — по учётной записи (UseRateLimiter ниже).
app.UseSitoraIpRateLimiter();
app.UseSitoraCacheHeaders();
app.UseOutputCache();
app.UseAuthentication();
app.UseAuthorization();
app.UseMiddleware<ImpersonationAuditMiddleware>();
// Демо-менеджер для жюри: только просмотр и чат.
app.UseMiddleware<DemoReadOnlyMiddleware>();
app.UseMiddleware<PresenceMiddleware>();
app.UseRateLimiter();

app.MapControllers();
app.MapHub<ChatHub>("/hubs/chat");
app.MapHub<CatalogHub>("/hubs/catalog");
app.MapSitoraHealthChecks();

// Корень — сайт; если папки сайта нет, вне Production корень ведёт на Swagger, чтобы после dotnet run не видеть пустой 404.
if (hasFrontend)
    app.MapSitoraFrontend();
else if (!app.Environment.IsProduction())
    app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();

// В Production миграции применяются только отдельной командой --migrate (сервис migrate в docker-compose.prod.yml).
if (app.Configuration.GetValue("Database:MigrateOnStartup", !app.Environment.IsProduction()))
{
    await app.Services.InitializeDatabaseAsync();
}
else
{
    try
    {
        await app.Services.EnsureDatabaseUpToDateAsync();
    }
    catch (InvalidOperationException e)
    {
        // Одна понятная запись в лог контейнера вместо стека необработанного исключения.
        app.Logger.LogCritical("{Reason}", e.Message);
        return 1;
    }
}
app.Services.ScheduleRecurringJobs();
// C-09: Render спал в 09:00 и 11:00 по Душанбе — курс НБТ старше суток догружается разовой задачей сразу после старта.
if (hangfireServerEnabled)
    await app.Services.EnqueueRateCatchUpAsync(app.Logger);

app.Run();
return 0;

public partial class Program;
