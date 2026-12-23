using System.Linq.Expressions;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Query;
using Sitora.Domain.Common;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Interfaces;

namespace Sitora.Infrastructure.Data;

// currentUser == null — контекст без пользователя (миграции, сидеры в тестах): ограничений нет.
public class AppDbContext(DbContextOptions<AppDbContext> options, TimeProvider timeProvider, ICurrentUser? currentUser = null)
    : IdentityDbContext<AppUser, IdentityRole<Guid>, Guid>(options)
{
    // Параметры фильтров доступа. EF читает их у текущего экземпляра контекста при каждом запросе.
    public bool ScopeAll => currentUser?.OrganizationId is null;
    public Guid ScopeOrganizationId => currentUser?.OrganizationId ?? Guid.Empty;
    public bool ScopeAllBuildings => currentUser?.BuildingIds is null;
    public Guid[] ScopeBuildingIds => currentUser?.BuildingIds?.ToArray() ?? [];
    // Сотрудник продаж (владелец, руководитель дома, менеджер): ему видны и «ничьи» клиенты и заявки — без дома.
    public bool ScopeSales => currentUser is not null && (currentUser.IsInRole(RoleNames.Owner)
        || currentUser.IsInRole(RoleNames.ObjectAdmin) || currentUser.IsInRole(RoleNames.Manager));

    public DbSet<Organization> Organizations => Set<Organization>();
    public DbSet<UserBuilding> UserBuildings => Set<UserBuilding>();
    public DbSet<EmailCode> EmailCodes => Set<EmailCode>();
    public DbSet<Invitation> Invitations => Set<Invitation>();
    public DbSet<OrgApplication> OrgApplications => Set<OrgApplication>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<PasswordResetToken> PasswordResetTokens => Set<PasswordResetToken>();
    public DbSet<TariffPlan> TariffPlans => Set<TariffPlan>();
    public DbSet<OrganizationTariff> OrganizationTariffs => Set<OrganizationTariff>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<OnlinePayment> OnlinePayments => Set<OnlinePayment>();
    public DbSet<Building> Buildings => Set<Building>();
    public DbSet<Floor> Floors => Set<Floor>();
    public DbSet<Apartment> Apartments => Set<Apartment>();
    public DbSet<Lead> Leads => Set<Lead>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<BuyerMessage> BuyerMessages => Set<BuyerMessage>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Wallet> Wallets => Set<Wallet>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<Deal> Deals => Set<Deal>();
    public DbSet<ApartmentChangeRequest> ApartmentChangeRequests => Set<ApartmentChangeRequest>();
    public DbSet<IssuedUnitCode> IssuedUnitCodes => Set<IssuedUnitCode>();
    public DbSet<FinishLevel> FinishLevels => Set<FinishLevel>();
    public DbSet<ApartmentClassInfo> ApartmentClassInfos => Set<ApartmentClassInfo>();
    public DbSet<RenovationMaterial> RenovationMaterials => Set<RenovationMaterial>();
    public DbSet<RenovationVariant> RenovationVariants => Set<RenovationVariant>();
    public DbSet<RenovationOrder> RenovationOrders => Set<RenovationOrder>();
    public DbSet<RenovationOrderPhoto> RenovationOrderPhotos => Set<RenovationOrderPhoto>();
    public DbSet<CompanyProject> CompanyProjects => Set<CompanyProject>();
    public DbSet<PaymentPlan> PaymentPlans => Set<PaymentPlan>();
    public DbSet<PaymentScheduleItem> PaymentScheduleItems => Set<PaymentScheduleItem>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<CashTransaction> CashTransactions => Set<CashTransaction>();
    public DbSet<WeeklyReport> WeeklyReports => Set<WeeklyReport>();
    public DbSet<FloorPlan> FloorPlans => Set<FloorPlan>();
    public DbSet<Layout> Layouts => Set<Layout>();
    public DbSet<ExchangeRate> ExchangeRates => Set<ExchangeRate>();
    public DbSet<Document> Documents => Set<Document>();
    public DbSet<IssuedPdf> IssuedPdfs => Set<IssuedPdf>();
    public DbSet<SmsCode> SmsCodes => Set<SmsCode>();
    public DbSet<ConstructionStage> ConstructionStages => Set<ConstructionStage>();
    public DbSet<Worker> Workers => Set<Worker>();
    public DbSet<WorkerAttendance> WorkerAttendance => Set<WorkerAttendance>();
    public DbSet<ConstructionMaterial> ConstructionMaterials => Set<ConstructionMaterial>();
    public DbSet<ConstructionPhoto> ConstructionPhotos => Set<ConstructionPhoto>();
    public DbSet<ChatMessage> ChatMessages => Set<ChatMessage>();
    public DbSet<PlatformSetting> PlatformSettings => Set<PlatformSetting>();
    public DbSet<MessageTemplate> MessageTemplates => Set<MessageTemplate>();
    public DbSet<ContractTemplate> ContractTemplates => Set<ContractTemplate>();
    public DbSet<ContractNumberCounter> ContractNumberCounters => Set<ContractNumberCounter>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<AppUser>().ToTable("Users");
        builder.Entity<IdentityRole<Guid>>().ToTable("Roles");
        builder.Entity<IdentityUserRole<Guid>>().ToTable("UserRoles");
        builder.Entity<IdentityUserClaim<Guid>>().ToTable("UserClaims");
        builder.Entity<IdentityUserLogin<Guid>>().ToTable("UserLogins");
        builder.Entity<IdentityUserToken<Guid>>().ToTable("UserTokens");
        builder.Entity<IdentityRoleClaim<Guid>>().ToTable("RoleClaims");

        builder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
        ApplyAccessFilters(builder);
    }

    // Мультиарендность на уровне запросов к базе: сотрудник видит только данные своей организации
    // и своих домов, что бы ни делал контроллер или сервис. Для каждой сущности задаётся путь
    // до организации и до дома. Обойти фильтр можно только явным IgnoreQueryFilters().
    private void ApplyAccessFilters(ModelBuilder builder)
    {
        ByBuilding<Building>(builder, x => x.OrganizationId, x => x.Id);
        ByBuilding<Floor>(builder, x => x.Building.OrganizationId, x => x.BuildingId);
        ByBuilding<Apartment>(builder, x => x.Floor.Building.OrganizationId, x => x.Floor.BuildingId);
        ByBuilding<Booking>(builder, x => x.Apartment.Floor.Building.OrganizationId, x => x.Apartment.Floor.BuildingId);
        ByBuilding<Deal>(builder, x => x.Apartment.Floor.Building.OrganizationId, x => x.Apartment.Floor.BuildingId);
        ByBuilding<PaymentPlan>(builder, x => x.Deal.Apartment.Floor.Building.OrganizationId, x => x.Deal.Apartment.Floor.BuildingId);
        ByBuilding<PaymentScheduleItem>(builder, x => x.Plan.Deal.Apartment.Floor.Building.OrganizationId, x => x.Plan.Deal.Apartment.Floor.BuildingId);
        ByBuilding<Payment>(builder, x => x.Deal.Apartment.Floor.Building.OrganizationId, x => x.Deal.Apartment.Floor.BuildingId);
        ByBuilding<ApartmentChangeRequest>(builder, x => x.Deal.Apartment.Floor.Building.OrganizationId, x => x.Deal.Apartment.Floor.BuildingId);
        ByBuilding<OnlinePayment>(builder, x => x.Deal.Apartment.Floor.Building.OrganizationId, x => x.Deal.Apartment.Floor.BuildingId);
        ByBuilding<CashTransaction>(builder, x => x.Building.OrganizationId, x => x.BuildingId);
        ByBuilding<WeeklyReport>(builder, x => x.Building.OrganizationId, x => x.BuildingId);
        ByBuilding<FloorPlan>(builder, x => x.Building.OrganizationId, x => x.BuildingId);
        // Уровни отделки: сотрудник — своих домов; гость и покупатель (без организации) видят все, сервис отдаёт им только опубликованные дома.
        ByBuilding<FinishLevel>(builder, x => x.Building.OrganizationId, x => x.BuildingId);
        ByBuilding<Review>(builder, x => x.Building.OrganizationId, x => x.BuildingId);
        // Документ хранит свою организацию и дом (документ брони — до сделки, документ организации — без дома).
        builder.Entity<Document>().HasQueryFilter(x => ScopeAll || (x.OrganizationId == ScopeOrganizationId
            && (ScopeAllBuildings || (x.BuildingId != null && ScopeBuildingIds.Contains(x.BuildingId.Value)))));
        ByBuilding<ChatMessage>(builder, x => x.Deal.Apartment.Floor.Building.OrganizationId, x => x.Deal.Apartment.Floor.BuildingId);
        ByBuilding<ConstructionStage>(builder, x => x.Building.OrganizationId, x => x.BuildingId);
        ByBuilding<ConstructionPhoto>(builder, x => x.Stage.Building.OrganizationId, x => x.Stage.BuildingId);
        ByBuilding<ConstructionMaterial>(builder, x => x.Apartment.Floor.Building.OrganizationId, x => x.Apartment.Floor.BuildingId);
        ByBuilding<Worker>(builder, x => x.Building.OrganizationId, x => x.BuildingId);
        ByBuilding<WorkerAttendance>(builder, x => x.Worker.Building.OrganizationId, x => x.Worker.BuildingId);

        // Запись без дома (заявка без BuildingId, клиент без HomeBuildingId) — «ничья»: её видят все сотрудники продаж
        // организации, чтобы руководитель дома или менеджер подхватил нового покупателя. Как только дом известен
        // (бронь, сделка, заявка по квартире) — HomeBuildingId проставляется и действует обычное правило по домам.
        // Сделка всегда проставляет клиенту дом (DealService, миграция CustomerHomeFromDeals), поэтому клиент
        // без дома — это клиент без сделок. Deals здесь сами под фильтром, поэтому на них «ничейность» не проверяем.
        builder.Entity<Lead>().HasQueryFilter(x => ScopeAll || (x.OrganizationId == ScopeOrganizationId
            && (ScopeAllBuildings
                || (x.BuildingId == null && ScopeSales)
                || (x.BuildingId != null && ScopeBuildingIds.Contains(x.BuildingId.Value)))));

        // Клиента сотрудник с частью домов видит, если клиента завели в его доме, у клиента там сделка или клиент ничей.
        builder.Entity<Customer>().HasQueryFilter(x => ScopeAll || (x.OrganizationId == ScopeOrganizationId
            && (ScopeAllBuildings
                || (x.HomeBuildingId == null && ScopeSales)
                || (x.HomeBuildingId != null && ScopeBuildingIds.Contains(x.HomeBuildingId.Value))
                || x.Deals.Any(d => ScopeBuildingIds.Contains(d.Apartment.Floor.BuildingId)))));

        // Кошелёк виден там же, где его покупатель.
        builder.Entity<Wallet>().HasQueryFilter(x => ScopeAll || (x.OrganizationId == ScopeOrganizationId
            && (ScopeAllBuildings
                || (x.Customer.HomeBuildingId == null && ScopeSales)
                || (x.Customer.HomeBuildingId != null && ScopeBuildingIds.Contains(x.Customer.HomeBuildingId.Value))
                || x.Customer.Deals.Any(d => ScopeBuildingIds.Contains(d.Apartment.Floor.BuildingId)))));

        builder.Entity<AuditLog>().HasQueryFilter(x => ScopeAll || x.OrganizationId == ScopeOrganizationId);
        builder.Entity<Invitation>().HasQueryFilter(x => ScopeAll || x.OrganizationId == ScopeOrganizationId);
        builder.Entity<Organization>().HasQueryFilter(x => ScopeAll || x.Id == ScopeOrganizationId);
        builder.Entity<OrganizationTariff>().HasQueryFilter(x => ScopeAll || x.OrganizationId == ScopeOrganizationId);
        builder.Entity<MessageTemplate>().HasQueryFilter(x => ScopeAll || x.OrganizationId == ScopeOrganizationId);
        builder.Entity<ContractTemplate>().HasQueryFilter(x => ScopeAll || x.OrganizationId == ScopeOrganizationId);
        builder.Entity<ContractNumberCounter>().HasQueryFilter(x => ScopeAll || x.OrganizationId == ScopeOrganizationId);
        builder.Entity<BuyerMessage>().HasQueryFilter(x => ScopeAll || x.OrganizationId == ScopeOrganizationId);
        builder.Entity<ApartmentClassInfo>().HasQueryFilter(x => ScopeAll || x.OrganizationId == ScopeOrganizationId);
        builder.Entity<RenovationMaterial>().HasQueryFilter(x => ScopeAll || x.OrganizationId == ScopeOrganizationId);
        builder.Entity<RenovationVariant>().HasQueryFilter(x => ScopeAll || x.OrganizationId == ScopeOrganizationId);
        ByBuilding<RenovationOrder>(builder, x => x.OrganizationId, x => x.BuildingId);
        ByBuilding<RenovationOrderPhoto>(builder, x => x.Order.OrganizationId, x => x.Order.BuildingId);
        builder.Entity<CompanyProject>().HasQueryFilter(x => ScopeAll || x.OrganizationId == ScopeOrganizationId);
    }

    private void ByBuilding<T>(ModelBuilder builder, Expression<Func<T, Guid>> organizationId, Expression<Func<T, Guid>> buildingId)
        where T : class
    {
        Expression<Func<Guid, Guid, bool>> rule = (org, building) =>
            ScopeAll || (org == ScopeOrganizationId && (ScopeAllBuildings || ScopeBuildingIds.Contains(building)));

        var entity = organizationId.Parameters[0];
        var body = ReplacingExpressionVisitor.Replace(
            [rule.Parameters[0], rule.Parameters[1]],
            [organizationId.Body, ReplacingExpressionVisitor.Replace(buildingId.Parameters[0], entity, buildingId.Body)],
            rule.Body);
        builder.Entity<T>().HasQueryFilter(Expression.Lambda<Func<T, bool>>(body, entity));
    }

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<decimal>().HavePrecision(18, 2);

        // Перечисления храним строками: так данные читаются в SQL и работают частичные индексы по статусу.
        configurationBuilder.Properties<ApartmentStatus>().HaveConversion<string>().HaveMaxLength(32);
        configurationBuilder.Properties<Currency>().HaveConversion<string>().HaveMaxLength(3);
        configurationBuilder.Properties<LeadStatus>().HaveConversion<string>().HaveMaxLength(32);
        configurationBuilder.Properties<LeadSource>().HaveConversion<string>().HaveMaxLength(32);
        configurationBuilder.Properties<BookingStatus>().HaveConversion<string>().HaveMaxLength(32);
        configurationBuilder.Properties<DealStage>().HaveConversion<string>().HaveMaxLength(32);
        configurationBuilder.Properties<ApartmentClass>().HaveConversion<string>().HaveMaxLength(16);
        configurationBuilder.Properties<PaymentMethod>().HaveConversion<string>().HaveMaxLength(32);
        configurationBuilder.Properties<ScheduleItemKind>().HaveConversion<string>().HaveMaxLength(32);
        configurationBuilder.Properties<ScheduleItemStatus>().HaveConversion<string>().HaveMaxLength(32);
        configurationBuilder.Properties<RateSource>().HaveConversion<string>().HaveMaxLength(32);
        configurationBuilder.Properties<DocumentType>().HaveConversion<string>().HaveMaxLength(32);
        configurationBuilder.Properties<CashDirection>().HaveConversion<string>().HaveMaxLength(32);
        configurationBuilder.Properties<CashCategory>().HaveConversion<string>().HaveMaxLength(32);
        configurationBuilder.Properties<MaterialUnit>().HaveConversion<string>().HaveMaxLength(32);
        configurationBuilder.Properties<ContractKind>().HaveConversion<string>().HaveMaxLength(32);
    }

    public override async Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        StampTimestamps();
        await ApartmentBuildingsAsync(cancellationToken);
        await UnitCodesAsync(cancellationToken);
        return await base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        StampTimestamps();
        ApartmentBuildingsAsync(CancellationToken.None).GetAwaiter().GetResult();
        UnitCodesAsync(CancellationToken.None).GetAwaiter().GetResult();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    // Дом квартиры (Apartments.BuildingId) — дом её этажа: для новых квартир и перенесённых на другой этаж. Этаж,
    // добавленный в том же сохранении, известен по навигации; остальные — одним запросом.
    private async Task ApartmentBuildingsAsync(CancellationToken ct)
    {
        var pending = new List<Apartment>();
        foreach (var entry in ChangeTracker.Entries<Apartment>())
        {
            if (entry.State != EntityState.Added && !(entry.State == EntityState.Modified && entry.Property(a => a.FloorId).IsModified))
                continue;
            if (entry.Entity.Floor is { BuildingId: var b } && b != Guid.Empty)
                entry.Entity.BuildingId = b;
            else
                pending.Add(entry.Entity);
        }
        if (pending.Count == 0)
            return;
        var floorIds = pending.Select(a => a.FloorId).Distinct().ToList();
        var buildings = await Floors.IgnoreQueryFilters().AsNoTracking().Where(f => floorIds.Contains(f.Id))
            .ToDictionaryAsync(f => f.Id, f => f.BuildingId, ct);
        foreach (var a in pending)
            if (buildings.TryGetValue(a.FloorId, out var b))
                a.BuildingId = b;
    }

    // Постоянный код новой квартиры (UnitCodes): префикс организации, блок, этаж, место. Этаж, дом и организация могут быть
    // ещё не сохранены (сидеры, 3D-помощник создают их вместе) — тогда берутся из того, что отслеживает контекст. Выданный
    // однажды код (реестр IssuedUnitCode) повторно не выдаётся: совпадение — суффикс -2, -3….
    private async Task UnitCodesAsync(CancellationToken ct)
    {
        var added = ChangeTracker.Entries<Apartment>().Where(e => e.State == EntityState.Added && string.IsNullOrEmpty(e.Entity.Code))
            .Select(e => e.Entity).ToList();
        if (added.Count == 0)
            return;
        Floor? TrackedFloor(Guid id) => ChangeTracker.Entries<Floor>().Select(e => e.Entity).FirstOrDefault(f => f.Id == id);
        Building? TrackedBuilding(Guid id) => ChangeTracker.Entries<Building>().Select(e => e.Entity).FirstOrDefault(b => b.Id == id);
        Organization? TrackedOrganization(Guid id) => ChangeTracker.Entries<Organization>().Select(e => e.Entity).FirstOrDefault(o => o.Id == id);

        var taken = new Dictionary<Guid, HashSet<string>>();
        foreach (var a in added)
        {
            var floor = a.Floor ?? TrackedFloor(a.FloorId);
            var floorNumber = floor?.Number ?? await Floors.IgnoreQueryFilters().Where(f => f.Id == a.FloorId).Select(f => f.Number).FirstAsync(ct);
            var buildingId = a.BuildingId != Guid.Empty ? a.BuildingId : floor?.BuildingId ?? Guid.Empty;
            var building = floor?.Building ?? TrackedBuilding(buildingId);
            var (orgId, block) = building is not null
                ? (building.OrganizationId, building.BlockCode)
                : await Buildings.IgnoreQueryFilters().Where(b => b.Id == buildingId).Select(b => new ValueTuple<Guid, string?>(b.OrganizationId, b.BlockCode)).FirstAsync(ct);
            var org = building?.Organization ?? TrackedOrganization(orgId);
            var (prefix, name, slug) = org is not null
                ? (org.UnitCodePrefix, org.Name, org.Slug)
                : await Organizations.IgnoreQueryFilters().Where(o => o.Id == orgId).Select(o => new ValueTuple<string?, string, string>(o.UnitCodePrefix, o.Name, o.Slug)).FirstAsync(ct);
            if (!UnitCodes.IsPrefix(prefix))
                prefix = UnitCodes.DefaultPrefix(name, slug);

            var code = UnitCodes.Make(prefix!, block, floorNumber, a.PlanSlot);
            // Выданные коды организации читаются один раз на сохранение (сидер добавляет сотни квартир разом).
            if (!taken.TryGetValue(orgId, out var used))
                taken[orgId] = used = (await IssuedUnitCodes.AsNoTracking().Where(c => c.OrganizationId == orgId).Select(c => c.Code).ToListAsync(ct)).ToHashSet();
            var candidate = code;
            for (var n = 2; used.Contains(candidate); n++)
                candidate = code + "-" + n;
            used.Add(candidate);
            a.AssignCode(candidate);
            IssuedUnitCodes.Add(new IssuedUnitCode { OrganizationId = orgId, Code = candidate, ApartmentId = a.Id, IssuedAt = timeProvider.GetUtcNow().UtcDateTime });
        }
    }

    private void StampTimestamps()
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        foreach (var entry in ChangeTracker.Entries<IHasTimestamps>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt = now;
                entry.Entity.UpdatedAt = now;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = now;
            }
        }
    }
}
