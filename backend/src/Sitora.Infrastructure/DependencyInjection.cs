using Hangfire;
using Hangfire.PostgreSql;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Sitora.Domain.Entities;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Integrations;
using Sitora.Infrastructure.Jobs;
using Sitora.Infrastructure.Security;
using Sitora.Infrastructure.Services;

namespace Sitora.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services)
    {
        services.AddSingleton(TimeProvider.System);

        // Строку подключения читаем при создании контекста, а не при регистрации,
        // чтобы её можно было подменить в тестах и окружениях.
        services.AddDbContext<AppDbContext>((sp, options) => options.UseNpgsql(GetConnectionString(sp)));

        services.AddIdentityCore<AppUser>(options =>
            {
                // У покупателей нет почты; уникальность почты сотрудников держит индекс EmailIndex.
                options.User.RequireUniqueEmail = false;
                options.Password.RequiredLength = 8;
                options.Password.RequireNonAlphanumeric = false;
                options.Lockout.MaxFailedAccessAttempts = 5;
                options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
            })
            .AddRoles<IdentityRole<Guid>>()
            .AddErrorDescriber<RussianIdentityErrorDescriber>()
            .AddEntityFrameworkStores<AppDbContext>()
            // TOTP-коды приложения-аутентификатора — второй фактор создателя платформы.
            .AddTokenProvider<AuthenticatorTokenProvider<AppUser>>(TokenOptions.DefaultAuthenticatorProvider);
        // Вместо стандартного PasswordValidator: у покупателя — 6-значный код (PinRules), у сотрудников — прежние правила.
        services.RemoveAll<IPasswordValidator<AppUser>>();
        services.AddScoped<IPasswordValidator<AppUser>, PinAwarePasswordValidator>();

        services.AddOptions<JwtOptions>()
            .BindConfiguration(JwtOptions.SectionName)
            .ValidateDataAnnotations()
            .ValidateOnStart();
        services.AddOptions<EncryptionOptions>()
            .BindConfiguration(EncryptionOptions.SectionName)
            .ValidateDataAnnotations()
            .ValidateOnStart();
        services.AddOptions<AuthOptions>()
            .BindConfiguration(AuthOptions.SectionName)
            .ValidateDataAnnotations();
        services.AddOptions<ClaudeOptions>()
            .BindConfiguration(ClaudeOptions.SectionName);
        services.AddOptions<BrandOptions>()
            .BindConfiguration(BrandOptions.SectionName);
        services.AddOptions<MapsOptions>()
            .BindConfiguration(MapsOptions.SectionName);
        services.AddOptions<BookingOptions>()
            .BindConfiguration(BookingOptions.SectionName);
        services.AddOptions<EmailOptions>()
            .BindConfiguration(EmailOptions.SectionName)
            .PostConfigure<IConfiguration>(EmailOptions.ApplySmtpSection)
            .ValidateDataAnnotations();

        // Redis, если задан Redis__ConnectionString, иначе кэш в памяти. Как и строку подключения к базе,
        // настройку читаем при создании, а не при регистрации, чтобы её можно было подменить в тестах.
        services.AddOptions<RedisOptions>().BindConfiguration(RedisOptions.SectionName);
        services.AddSingleton(sp => RedisOptions.CreateCache(sp.GetRequiredService<IOptions<RedisOptions>>().Value));
        services.AddSingleton<CatalogCache>();
        // Живое обновление статусов квартир: веб-приложение подменяет рассыльщик на SignalR (хаб /hubs/catalog).
        services.TryAddSingleton<IApartmentStatusBroadcaster, NullApartmentStatusBroadcaster>();
        services.AddScoped<ApartmentStatusFeed>();
        services.AddScoped<FinishLevelService>();
        services.AddScoped<ApartmentClassService>();
        services.AddScoped<RenovationService>();
        services.AddScoped<RenovationOrderService>();
        services.AddScoped<CompanyService>();
        services.AddSingleton<StatsCache>();
        services.AddScoped<IStatsService, StatsService>();
        services.AddScoped<OwnerDashboardService>();
        services.AddSingleton<EncryptionService>();

        services.AddScoped<JwtTokenService>();
        services.AddScoped<AuthService>();
        services.AddScoped<IAuthService>(sp => sp.GetRequiredService<AuthService>());
        services.AddScoped<StaffPolicy>();
        services.AddScoped<StaffAccounts>();
        services.AddScoped<ITariffService, TariffService>();
        services.AddScoped<IPlatformUserService, PlatformUserService>();
        services.AddScoped<IPlatformDashboardService, PlatformDashboardService>();
        services.AddScoped<IReviewService, ReviewService>();
        services.AddScoped<ICabinetService, CabinetService>();
        // Платёжный шлюз: сейчас имитация банка; позже — AlifPaymentGateway или DcPaymentGateway вместо этой строки.
        services.AddSingleton<IPaymentGateway, MockPaymentGateway>();
        services.AddScoped<IOnlinePaymentService, OnlinePaymentService>();
        services.AddScoped<IInvitationService, InvitationService>();
        services.AddScoped<IPlatformService, PlatformService>();
        services.AddScoped<IOwnerImpersonationService, OwnerImpersonationService>();
        services.AddScoped<IPlatformToolsService, PlatformToolsService>();
        services.AddScoped<ICrmToolsService, CrmToolsService>();
        services.AddScoped<IOrgApplicationService, OrgApplicationService>();
        services.AddScoped<IBrandService, BrandService>();
        services.AddSingleton<IChatModel, ClaudeChatModel>();
        services.AddScoped<IAiAssistant, AiAssistant>();
        // Публичный помощник на сайте застройщика: общий с кабинетом контекст ЖК (кэш 60 с) и суточный лимит организации.
        services.AddMemoryCache();
        services.AddScoped<EstateContext>();
        services.AddSingleton<PublicAiQuota>();
        services.AddScoped<IPublicAiAssistant, PublicAiAssistant>();
        services.AddScoped<IAuditService, AuditService>();
        services.AddScoped<ApartmentImporter>();
        services.AddScoped<ICatalogService, CatalogService>();
        services.AddScoped<IPlanSheetService, PlanSheetService>();
        services.AddScoped<LayoutService>();
        services.AddScoped<IGreenService, GreenService>();
        services.AddScoped<IInstallmentService, InstallmentService>();
        services.AddScoped<PdfIssueRecorder>();
        services.AddScoped<ILeadService, LeadService>();
        services.AddScoped<IBookingService, BookingService>();
        services.AddScoped<ICustomerService, CustomerService>();
        services.AddScoped<IDealService, DealService>();
        services.AddScoped<ICrmService, CrmService>();
        services.AddScoped<IUserService, UserService>();
        services.AddScoped<DealAccess>();
        services.AddScoped<IExchangeRateService, ExchangeRateService>();
        services.AddScoped<StatementService>();
        services.AddScoped<IPaymentService, PaymentService>();
        services.AddScoped<ICashService, CashService>();
        services.AddScoped<IWeeklyReportService, WeeklyReportService>();
        services.AddScoped<IFloorPlanService, FloorPlanService>();
        services.AddScoped<WeeklyOwnerReportJob>();
        services.AddScoped<IDocumentService, DocumentService>();
        services.AddScoped<IContractService, ContractService>();
        services.AddScoped<DocumentFrames>();
        services.AddScoped<BuyerIdentityService>();
        services.AddScoped<OfficialDocumentService>();
        services.AddScoped<IConstructionService, ConstructionService>();
        services.AddScoped<IWorkerService, WorkerService>();
        services.AddScoped<IMaterialService, MaterialService>();
        services.AddScoped<IWalletService, WalletService>();
        services.AddSingleton<FileLinkSigner>();
        services.AddScoped<IFileLinkService, FileLinkService>();
        services.AddScoped<IReportService, ReportService>();
        services.AddScoped<IDocumentVerifier, ClaudeDocumentVerifier>();
        services.AddScoped<IFloorPlanReader, ClaudeFloorPlanReader>();
        services.AddScoped<IBuilding3dAssistant, Building3dAssistant>();
        services.AddScoped<IAiDocumentService, AiDocumentService>();
        services.AddScoped<IChatService, ChatService>();
        services.AddSingleton<IPresenceTracker, PresenceTracker>();

        services.AddScoped<INotificationSender, TelegramNotificationSender>();
        services.AddOptions<TelegramOptions>().BindConfiguration(TelegramOptions.SectionName);
        // Токен бота — часть адреса запроса: без журнала HttpClient он не попадает в логи.
        services.AddHttpClient(TelegramBotTransport.HttpClientName, c => c.Timeout = TimeSpan.FromSeconds(15)).RemoveAllLoggers();
        services.AddSingleton<ITelegramTransport, TelegramBotTransport>();
        services.AddSingleton<ITelegramNotifier, TelegramNotifier>();
        // Токен Gateway в заголовке Authorization: без журнала HttpClient он не попадает в логи.
        services.AddHttpClient<ITelegramGateway, TelegramGatewayClient>(c => c.Timeout = TimeSpan.FromSeconds(15)).RemoveAllLoggers();
        services.AddScoped<TelegramAlertService>();
        services.AddSingleton<ISmsSender, SmsSender>();
        services.AddScoped<LoginChannels>();
        AddEmailSender(services);
        services.AddHttpClient(NbtRateProvider.HttpClientName, c => c.Timeout = TimeSpan.FromSeconds(20));
        services.AddSingleton<IRateProvider, NbtRateProvider>();
        // Хранилище файлов выбирается настройкой Storage__Provider: Local (по умолчанию) или S3.
        services.AddOptions<StorageOptions>().BindConfiguration(StorageOptions.SectionName);
        services.AddSingleton<IFileStorage>(sp => sp.GetRequiredService<IOptions<StorageOptions>>().Value.IsS3
            ? ActivatorUtilities.CreateInstance<S3FileStorage>(sp)
            : ActivatorUtilities.CreateInstance<LocalFileStorage>(sp));
        services.AddSingleton<IPdfGenerator, QuestPdfGenerator>();

        services.AddHangfire((sp, config) => config
            .SetDataCompatibilityLevel(CompatibilityLevel.Version_180)
            .UseSimpleAssemblyNameTypeSerializer()
            .UseRecommendedSerializerSettings()
            .UsePostgreSqlStorage(options => options.UseNpgsqlConnection(GetConnectionString(sp))));
        services.AddScoped<ExpireBookingsJob>();
        services.AddScoped<UpdateRatesJob>();
        services.AddScoped<HealthAlertJob>();
        services.AddScoped<PaymentAlertService>();
        services.AddScoped<TemplateMessageService>();
        services.AddScoped<OverduePaymentJob>();
        services.AddScoped<DebtNoticeJob>();
        services.AddScoped<ConstructionReportJob>();
        services.AddScoped<PaymentReminderJob>();
        services.AddScoped<BookingExpiryNoticeJob>();
        services.AddScoped<BuyerNotifier>();
        services.AddScoped<BuyerMessageJob>();
        services.AddScoped<IBuyerMessageQueue, HangfireBuyerMessageQueue>();
        services.AddSingleton<UnsubscribeTokens>();
        services.AddScoped<TelegramLinkService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddSingleton<HealthAlertState>();

        return services;
    }

    public static void ScheduleRecurringJobs(this IServiceProvider services)
    {
        var jobs = services.GetRequiredService<IRecurringJobManager>();
        jobs.AddOrUpdate<ExpireBookingsJob>(ExpireBookingsJob.Id, job => job.RunAsync(CancellationToken.None), ExpireBookingsJob.Schedule);
        jobs.AddOrUpdate<UpdateRatesJob>(UpdateRatesJob.Id, job => job.RunAsync(CancellationToken.None), UpdateRatesJob.Schedule);
        jobs.AddOrUpdate<HealthAlertJob>(HealthAlertJob.Id, job => job.RunAsync(CancellationToken.None), HealthAlertJob.Schedule);
        jobs.AddOrUpdate<OverduePaymentJob>(OverduePaymentJob.Id, job => job.RunAsync(CancellationToken.None), OverduePaymentJob.Schedule);
        jobs.AddOrUpdate<DebtNoticeJob>(DebtNoticeJob.Id, job => job.RunAsync(CancellationToken.None), DebtNoticeJob.Schedule);
        jobs.AddOrUpdate<ConstructionReportJob>(ConstructionReportJob.Id, job => job.RunAsync(CancellationToken.None), ConstructionReportJob.Schedule);
        jobs.AddOrUpdate<PaymentReminderJob>(PaymentReminderJob.Id, job => job.RunAsync(CancellationToken.None), PaymentReminderJob.Schedule);
        jobs.AddOrUpdate<BookingExpiryNoticeJob>(BookingExpiryNoticeJob.Id, job => job.RunAsync(CancellationToken.None), BookingExpiryNoticeJob.Schedule);
        jobs.AddOrUpdate<WeeklyOwnerReportJob>(WeeklyOwnerReportJob.Id, job => job.RunAsync(CancellationToken.None), WeeklyOwnerReportJob.Schedule);
    }

    // Курс НБТ старше суток (сервер спал в часы расписания UpdateRatesJob) — разовая загрузка в очередь Hangfire.
    // Ошибка проверки не мешает старту: в худшем случае курс загрузит расписание.
    public static async Task EnqueueRateCatchUpAsync(this IServiceProvider services, ILogger logger)
    {
        try
        {
            await using var scope = services.CreateAsyncScope();
            if (!await scope.ServiceProvider.GetRequiredService<IExchangeRateService>().NeedsCatchUpAsync())
                return;
            scope.ServiceProvider.GetRequiredService<IBackgroundJobClient>().Enqueue<UpdateRatesJob>(job => job.RunAsync(CancellationToken.None));
            logger.LogInformation("Курс НБТ старше суток — поставлена разовая загрузка курса");
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            logger.LogWarning(e, "Не удалось проверить, нужен ли догон курса НБТ");
        }
    }

    // Почтовый сервис выбирается настройкой Email__Provider: Smtp, Resend или Dev (письма в лог, только для разработки).
    // Заданный Smtp__Host (короткие переменные) включает SMTP сам.
    private static void AddEmailSender(IServiceCollection services)
    {
        services.AddHttpClient<ResendEmailSender>();
        // Gmail API: токен доступа кэшируется в синглтоне; HttpClient без журнала запросов (в адресах токенов нет, но тела форм — секреты).
        services.AddSingleton<GmailTokenCache>();
        services.AddHttpClient<GmailEmailSender>(c => c.Timeout = TimeSpan.FromSeconds(20)).RemoveAllLoggers();
        services.AddSingleton<DevEmailSender>();
        services.AddSingleton<SmtpEmailSender>();
        services.AddScoped<IEmailSender>(sp =>
        {
            var configuration = sp.GetRequiredService<IConfiguration>();
            var provider = EmailOptions.HasSmtpSection(configuration) ? "smtp" : configuration[$"{EmailOptions.SectionName}:Provider"];
            return provider?.Trim().ToLowerInvariant() switch
            {
                "smtp" => sp.GetRequiredService<SmtpEmailSender>(),
                "resend" => sp.GetRequiredService<ResendEmailSender>(),
                "gmail" => sp.GetRequiredService<GmailEmailSender>(),
                _ => (IEmailSender)sp.GetRequiredService<DevEmailSender>()
            };
        });
    }

    private static string GetConnectionString(IServiceProvider sp)
    {
        var connectionString = sp.GetRequiredService<IConfiguration>().GetConnectionString("Default");
        if (string.IsNullOrWhiteSpace(connectionString))
            throw new InvalidOperationException("Не задана строка подключения (переменная окружения ConnectionStrings__Default)");
        return connectionString;
    }
}
