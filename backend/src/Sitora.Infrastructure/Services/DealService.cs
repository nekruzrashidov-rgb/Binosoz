using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

public class DealService(
    AppDbContext db,
    ICurrentUser currentUser,
    IAuditService audit,
    IExchangeRateService rates,
    TimeProvider timeProvider,
    CatalogCache cache,
    StatsCache stats,
    BuyerNotifier buyers,
    OfficialDocumentService documents,
    ApartmentStatusFeed statusFeed) : IDealService
{
    private const string DealNotFound = "Сделка не найдена";
    private const string OpenDealExists = "По этой квартире уже есть открытая сделка";
    public const string DealHoldLeadersOnly =
        "Снять блок со сделки (отменить её или вернуть до брони) может только руководитель дома (владелец или руководитель объекта)";
    public const string ChangeLeadersOnly = "Сменить квартиру может только руководитель дома (владелец или руководитель объекта)";
    public const string ChangeTargetBusy = "Новая квартира уже забронирована, продана или под запросом";
    public const string ChangeSameApartment = "Новая квартира совпадает с прежней";
    public const string ChangeClosedDeal = "Сделка закрыта, квартиру сменить нельзя";
    public const string ChangeOtherDeveloper = "Новая квартира принадлежит другому застройщику";
    public const string ChangeRequestPending = "По этой сделке уже есть заявка на смену квартиры, ожидающая решения";
    public const string ChangeRequestNotFound = "Заявка на смену квартиры не найдена";
    public const string ChangeDealMoved = "Сделка изменена другим пользователем: обновите карточку и повторите";

    public async Task<PagedResult<DealResponse>> GetAsync(DealStage? stage, Guid? customerId, int page, int pageSize, CancellationToken ct = default)
    {
        var p = PageRequest.Normalize(page, pageSize);
        var query = db.Deals.AsNoTracking();
        if (stage is not null)
            query = query.Where(d => d.Stage == stage);
        if (customerId is not null)
            query = query.Where(d => d.CustomerId == customerId);

        var total = await query.CountAsync(ct);
        var items = await query.OrderByDescending(d => d.UpdatedAt)
            .Skip(p.Skip).Take(p.PageSize)
            .Select(ToResponse)
            .ToListAsync(ct);
        return new PagedResult<DealResponse>(items, p.Page, p.PageSize, total);
    }

    public async Task<DealResponse> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        await db.Deals.AsNoTracking().Where(d => d.Id == id).Select(ToResponse).FirstOrDefaultAsync(ct)
        ?? throw new NotFoundException(DealNotFound);

    public async Task<IReadOnlyList<DealResponse>> GetMyDealsAsync(CancellationToken ct = default)
    {
        var userId = currentUser.UserId ?? throw new UnauthorizedException("Требуется вход");
        return await db.Deals.AsNoTracking()
            .Where(d => d.Customer.UserId == userId)
            .OrderByDescending(d => d.CreatedAt)
            .Select(ToResponse)
            .ToListAsync(ct);
    }

    public async Task<DealResponse> CreateAsync(CreateDealRequest request, CancellationToken ct = default)
    {
        var organizationId = await db.OrganizationOfApartmentAsync(request.ApartmentId, ct);
        // Валюта договора — из запроса, иначе валюта каталога квартиры. Если они разные, цена пересчитывается по курсу
        // на сегодня: TJS → USD — до целого доллара, USD → TJS — до целого сомони.
        var catalogCurrency = await db.Apartments.Where(a => a.Id == request.ApartmentId).Select(a => (Currency?)a.Currency).FirstOrDefaultAsync(ct)
            ?? Currency.TJS;
        var currency = request.Currency ?? catalogCurrency;
        decimal? usdRate = null;
        if (currency != catalogCurrency)
        {
            usdRate = await rates.GetRateOnAsync(Currency.USD, DushanbeTime.Today(timeProvider.GetUtcNow().UtcDateTime), organizationId, ct)
                ?? throw new BusinessRuleException("Нет курса USD. Бухгалтер должен ввести курс, прежде чем оформлять сделку в долларах");
        }

        var target = request.Stage ?? DealStage.Lead;
        if (target is DealStage.Completed or DealStage.Cancelled)
            throw new BusinessRuleException("Новую сделку нельзя создать сразу завершённой или отменённой");

        var managerId = currentUser.UserId ?? throw new UnauthorizedException("Требуется вход");
        Deal deal;
        ApartmentStatus statusBefore;
        Apartment apartment;

        await using (var transaction = await db.Database.BeginTransactionAsync(ct))
        {
            apartment = await db.LockApartmentAsync(request.ApartmentId, ct);
            statusBefore = apartment.Status;

            var customer = await db.Customers.FirstOrDefaultAsync(c => c.Id == request.CustomerId, ct)
                ?? throw new NotFoundException("Клиент не найден");
            // Сотрудника фильтры и так держат в одной организации; это правило — для создателя платформы.
            if (customer.OrganizationId != organizationId)
                throw new BusinessRuleException("Клиент и квартира принадлежат разным застройщикам");
            if (apartment.Status == ApartmentStatus.Sold)
                throw new ConflictException("Квартира уже продана");
            if (await db.Deals.AnyAsync(d => d.ApartmentId == apartment.Id && d.Stage != DealStage.Cancelled, ct))
                throw new ConflictException(OpenDealExists);

            deal = new Deal { ApartmentId = apartment.Id, CustomerId = customer.Id, ManagerId = managerId };
            // У клиента со сделкой дом всегда известен: без него клиент считался бы «ничьим» (фильтр Customer в AppDbContext).
            if (customer.HomeBuildingId is null)
            {
                customer.HomeBuildingId = await db.Floors.Where(f => f.Id == apartment.FloorId).Select(f => f.BuildingId).FirstAsync(ct);
                audit.Record(nameof(Customer), customer.Id, "HomeBuildingSet", new { HomeBuildingId = (Guid?)null },
                    new { customer.HomeBuildingId, Reason = "Deal" }, organizationId);
            }
            var price = usdRate is not { } rate ? apartment.Price
                : apartment.Currency == Currency.USD
                    ? Math.Round(apartment.Price * rate, 0, MidpointRounding.AwayFromZero)
                    : Math.Round(apartment.Price / rate, 0, MidpointRounding.AwayFromZero);
            deal.SetPrice(price, currency, request.Discount ?? 0, request.DiscountReason);
            if (request.FinishLevelId is { } finishId)
            {
                var (level, finishPrice) = await FinishForAsync(finishId, apartment, currency, organizationId, ct);
                deal.SetFinish(level.Id, level.NameRu, finishPrice);
            }
            db.Deals.Add(deal);

            // Бронь клиента на эту квартиру переходит в сделку, и сделка начинается не раньше этапа «Бронь».
            if (await TakeOverActiveBookingAsync(deal, customer, apartment.Id, ct) && target < DealStage.Booking)
                target = DealStage.Booking;

            if (target != DealStage.Lead)
                deal.ChangeStage(target, null, apartment);

            audit.Record(nameof(Deal), deal.Id, "Created", null, Snapshot(deal));
            RecordApartmentStatus(apartment, statusBefore);

            await SaveAsync(ct);
            await transaction.CommitAsync(ct);
        }

        if (apartment.Status != statusBefore)
        {
            await cache.InvalidateAsync(ct);
            await statusFeed.PublishAsync([apartment.Id], ct);
        }
        // Этап и цена договора меняют выручку и конверсию, даже если статус квартиры тот же.
        await stats.InvalidateAsync(ct);
        return await GetByIdAsync(deal.Id, ct);
    }

    public async Task<DealResponse> ChangeStageAsync(Guid id, ChangeDealStageRequest request, CancellationToken ct = default)
    {
        Apartment apartment;
        ApartmentStatus statusBefore;

        await using (var transaction = await db.Database.BeginTransactionAsync(ct))
        {
            var apartmentId = await db.Deals.Where(d => d.Id == id).Select(d => (Guid?)d.ApartmentId).FirstOrDefaultAsync(ct)
                ?? throw new NotFoundException(DealNotFound);
            apartment = await db.LockApartmentAsync(apartmentId, ct);
            statusBefore = apartment.Status;
            var deal = await db.Deals.Include(d => d.Customer).SingleAsync(d => d.Id == id, ct);
            // Сделка, договор и платёж держат квартиру, пока их не снимет руководитель дома: менеджер не может ни отменить
            // такую сделку, ни вернуть её до этапа, который квартиру не держит (XONAI_MAN PR 1).
            if (Deal.HoldsApartment(deal.Stage) && !Deal.HoldsApartment(request.Stage) && !BookingService.CanReleaseHold(currentUser))
                throw new ForbiddenException(DealHoldLeadersOnly);

            if (Deal.HoldsApartment(request.Stage) && !Deal.HoldsApartment(deal.Stage))
                await TakeOverActiveBookingAsync(deal, deal.Customer, apartment.Id, ct);

            var before = new { deal.Stage, deal.StageReason };
            deal.ChangeStage(request.Stage, request.Reason, apartment);
            audit.Record(nameof(Deal), deal.Id, "StageChanged", before, new { deal.Stage, deal.StageReason });
            RecordApartmentStatus(apartment, statusBefore);

            await SaveAsync(ct);
            await transaction.CommitAsync(ct);
        }

        if (apartment.Status != statusBefore)
        {
            await cache.InvalidateAsync(ct);
            await statusFeed.PublishAsync([apartment.Id], ct);
        }
        // Этап и цена договора меняют выручку и конверсию, даже если статус квартиры тот же.
        await stats.InvalidateAsync(ct);
        await buyers.DealStageChangedAsync(id, ct);
        // Отмена сделки, по которой был договор, — соглашение о расторжении (один раз; без условий и данных — пропуск в лог).
        if (request.Stage == DealStage.Cancelled)
            await documents.AutoTerminationAsync(id, ct);
        return await GetByIdAsync(id, ct);
    }

    // ---------- смена квартиры (покупатель передумал) ----------

    // Атомарно, в одной транзакции: блокировка сделки и обеих квартир (по порядку Id — без взаимных блокировок), сделка
    // переходит на новую квартиру со своими платежами, цена — цена новой квартиры (скидка прежняя), разница ложится на
    // будущие платежи графика, старая квартира освобождается. Только Owner или ObjectAdmin. Документ — ДС- «было / стало»
    // (если по сделке есть договор из системы), покупателю — уведомление.
    public async Task<DealResponse> ChangeApartmentAsync(Guid id, ChangeDealApartmentRequest request, CancellationToken ct = default)
    {
        if (!BookingService.CanReleaseHold(currentUser))
            throw new ForbiddenException(ChangeLeadersOnly);
        var reason = (request.Reason ?? "").Trim();
        if (reason.Length == 0)
            throw new BusinessRuleException("Укажите причину смены квартиры");

        var current = await db.Deals.AsNoTracking().Where(d => d.Id == id)
            .Select(d => new { d.ApartmentId, d.Apartment.Floor.Building.OrganizationId, d.Apartment.Floor.Building.BlockCode, d.Apartment.Kind, d.Apartment.Number })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException(DealNotFound);
        if (request.NewApartmentId == current.ApartmentId)
            throw new BusinessRuleException(ChangeSameApartment);
        if (await db.OrganizationOfApartmentAsync(request.NewApartmentId, ct) != current.OrganizationId)
            throw new BusinessRuleException(ChangeOtherDeveloper);
        var oldUnit = new UnitRef(current.Number, current.BlockCode, current.Kind);

        Apartment from, to;
        await using (var transaction = await db.Database.BeginTransactionAsync(ct))
        {
            // Порядок блокировок как во всём коде (бронь, этап сделки): сначала квартиры — по порядку Id, чтобы две встречные
            // смены не ждали друг друга, — потом сделка. Квартиру сделки прочитали до транзакции: изменилась — 409.
            var locked = new Dictionary<Guid, Apartment>();
            foreach (var apartmentId in new[] { current.ApartmentId, request.NewApartmentId }.Order())
                locked[apartmentId] = await db.LockApartmentAsync(apartmentId, ct);
            var deal = await db.LockDealAsync(id, ct);
            if (deal.ApartmentId != current.ApartmentId)
                throw new ConflictException(ChangeDealMoved);
            (from, to) = (locked[current.ApartmentId], locked[request.NewApartmentId]);

            if (deal.IsClosed)
                throw new BusinessRuleException(ChangeClosedDeal);
            if (to.IsClosed)
                throw new ConflictException(BookingService.ApartmentClosed);
            if (to.Status != ApartmentStatus.Free)
                throw new ConflictException(ChangeTargetBusy);
            if (await db.Deals.IgnoreQueryFilters().AnyAsync(d => d.ApartmentId == to.Id && d.Stage != DealStage.Cancelled, ct))
                throw new ConflictException(OpenDealExists);

            var before = Snapshot(deal);
            var (fromBefore, toBefore) = (from.Status, to.Status);
            var oldFinal = deal.FinalPrice;

            // Старая квартира свободна, новая — в том же состоянии, в каком сделка держала старую.
            if (Deal.HoldsApartment(deal.Stage))
            {
                if (from.Status == ApartmentStatus.Sold)
                    from.RevertSale();
                if (from.Status == ApartmentStatus.Booked)
                    from.ReleaseBooking();
                if (Deal.SellsApartment(deal.Stage))
                    to.Sell();
                else
                    to.Book();
            }

            var price = await PriceInCurrencyAsync(to, deal.Currency, current.OrganizationId, ct);
            // Отделка: тот же уровень в доме новой квартиры — по её площади; уровень другого дома или снятый — отделка снимается.
            var keptFinish = deal.FinishLevelId is { } levelId
                ? await db.FinishLevels.FirstOrDefaultAsync(f => f.Id == levelId && f.BuildingId == to.BuildingId && f.IsActive, ct)
                : null;
            deal.SetFinish(null, null, 0);
            if (deal.Discount >= price)
                throw new BusinessRuleException("Скидка сделки больше цены новой квартиры: сначала измените скидку");
            deal.SetPrice(price, deal.Currency, deal.Discount, deal.DiscountReason);
            if (keptFinish is not null)
                deal.SetFinish(keptFinish.Id, keptFinish.NameRu, await ConvertAsync(keptFinish.PriceFor(to.Area), keptFinish.Currency, deal.Currency, current.OrganizationId, ct));
            deal.ApartmentId = to.Id;

            var plan = await db.PaymentPlans.Include(p => p.Items).FirstOrDefaultAsync(p => p.DealId == id, ct);
            if (plan is not null)
            {
                var planBefore = new { plan.Total, Items = plan.Items.Count };
                var paid = await db.Payments.Where(p => p.DealId == id).SumAsync(p => p.AmountInDealCurrency, ct);
                // Оплаченная сделка закрывает и новую квартиру (старая освобождена вместе с бронью).
                if (paid > 0 && to.Status is ApartmentStatus.Booked or ApartmentStatus.Sold && !to.PaidHold)
                    to.MarkPaid();
                PaymentScheduleCalculator.ApplyPriceChange(plan, deal.FinalPrice - oldFinal, paid, DushanbeTime.Today(timeProvider.GetUtcNow().UtcDateTime));
                db.TrackNewScheduleItems(plan);
                audit.Record(nameof(PaymentPlan), plan.Id, "Recalculated", planBefore, new { plan.Total, Items = plan.Items.Count, Paid = paid });
            }

            audit.Record(nameof(Deal), deal.Id, "ApartmentChanged", before, new { Deal = Snapshot(deal), Reason = reason });
            RecordApartmentStatus(from, fromBefore);
            RecordApartmentStatus(to, toBefore);

            await SaveAsync(ct);
            await transaction.CommitAsync(ct);
        }

        await cache.InvalidateAsync(ct);
        await stats.InvalidateAsync(ct);
        await statusFeed.PublishAsync([from.Id, to.Id], ct);
        await buyers.DealApartmentChangedAsync(id, oldUnit, ct);
        // Договор уже был — доп. соглашение: квартира, цена, площадь и график «было / стало».
        await documents.AutoAnnexAsync(id, ct);
        return await GetByIdAsync(id, ct);
    }

    // Заявка менеджера: квартира сейчас должна быть свободна (иначе заявку не на что одобрять), решает руководитель дома.
    public async Task<ApartmentChangeRequestResponse> RequestApartmentChangeAsync(Guid id, CreateApartmentChangeRequest request, CancellationToken ct = default)
    {
        var deal = await db.Deals.AsNoTracking().Where(d => d.Id == id)
            .Select(d => new { d.Id, d.ApartmentId, d.Stage, d.Apartment.Floor.Building.OrganizationId })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException(DealNotFound);
        if (deal.Stage is DealStage.Completed or DealStage.Cancelled)
            throw new BusinessRuleException(ChangeClosedDeal);
        if (request.NewApartmentId == deal.ApartmentId)
            throw new BusinessRuleException(ChangeSameApartment);
        if (await db.OrganizationOfApartmentAsync(request.NewApartmentId, ct) != deal.OrganizationId)
            throw new BusinessRuleException(ChangeOtherDeveloper);
        var target = await db.Apartments.Where(a => a.Id == request.NewApartmentId).Select(a => new { a.Status, a.PaidHold }).FirstAsync(ct);
        if (target.Status == ApartmentStatus.Sold || target.PaidHold)
            throw new ConflictException(BookingService.ApartmentClosed);
        if (target.Status != ApartmentStatus.Free)
            throw new ConflictException(ChangeTargetBusy);
        if (await db.ApartmentChangeRequests.AnyAsync(r => r.DealId == id && r.Status == ApartmentChangeRequestStatus.Pending, ct))
            throw new ConflictException(ChangeRequestPending);

        var entry = new ApartmentChangeRequest
        {
            DealId = id,
            FromApartmentId = deal.ApartmentId,
            ToApartmentId = request.NewApartmentId,
            Reason = request.Reason.Trim(),
            RequestedById = currentUser.UserId ?? throw new UnauthorizedException("Требуется вход")
        };
        db.ApartmentChangeRequests.Add(entry);
        audit.Record(nameof(ApartmentChangeRequest), entry.Id, "Created", null,
            new { entry.DealId, entry.FromApartmentId, entry.ToApartmentId, entry.Reason }, deal.OrganizationId);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException e) when (e.IsUniqueViolation())
        {
            throw new ConflictException(ChangeRequestPending);
        }
        return await ChangeRequestAsync(entry.Id, ct);
    }

    public async Task<IReadOnlyList<ApartmentChangeRequestResponse>> GetApartmentChangeRequestsAsync(bool pendingOnly, CancellationToken ct = default)
    {
        var query = db.ApartmentChangeRequests.AsNoTracking();
        if (pendingOnly)
            query = query.Where(r => r.Status == ApartmentChangeRequestStatus.Pending);
        var ids = await query.OrderByDescending(r => r.CreatedAt).Take(100).Select(r => r.Id).ToListAsync(ct);
        var list = new List<ApartmentChangeRequestResponse>();
        foreach (var requestId in ids)
            list.Add(await ChangeRequestAsync(requestId, ct));
        return list;
    }

    public async Task<ApartmentChangeRequestResponse> ApproveApartmentChangeAsync(Guid requestId, CancellationToken ct = default)
    {
        if (!BookingService.CanReleaseHold(currentUser))
            throw new ForbiddenException(ChangeLeadersOnly);
        var entry = await db.ApartmentChangeRequests.FirstOrDefaultAsync(r => r.Id == requestId, ct)
                    ?? throw new NotFoundException(ChangeRequestNotFound);
        if (entry.Status != ApartmentChangeRequestStatus.Pending)
            throw new BusinessRuleException("Заявка на смену квартиры уже рассмотрена");
        await ChangeApartmentAsync(entry.DealId, new ChangeDealApartmentRequest(entry.ToApartmentId, entry.Reason), ct);
        db.ChangeTracker.Clear();
        entry = await db.ApartmentChangeRequests.SingleAsync(r => r.Id == requestId, ct);
        entry.Approve(currentUser.UserId ?? Guid.Empty, timeProvider.GetUtcNow().UtcDateTime);
        audit.Record(nameof(ApartmentChangeRequest), entry.Id, "Approved", new { Status = ApartmentChangeRequestStatus.Pending }, new { entry.Status });
        await db.SaveChangesAsync(ct);
        return await ChangeRequestAsync(requestId, ct);
    }

    public async Task<ApartmentChangeRequestResponse> RejectApartmentChangeAsync(Guid requestId, RejectApartmentChangeRequest request, CancellationToken ct = default)
    {
        if (!BookingService.CanReleaseHold(currentUser))
            throw new ForbiddenException(ChangeLeadersOnly);
        var entry = await db.ApartmentChangeRequests.FirstOrDefaultAsync(r => r.Id == requestId, ct)
                    ?? throw new NotFoundException(ChangeRequestNotFound);
        entry.Reject(currentUser.UserId ?? Guid.Empty, timeProvider.GetUtcNow().UtcDateTime, request.Reason);
        audit.Record(nameof(ApartmentChangeRequest), entry.Id, "Rejected", new { Status = ApartmentChangeRequestStatus.Pending },
            new { entry.Status, entry.DecisionComment });
        await db.SaveChangesAsync(ct);
        return await ChangeRequestAsync(requestId, ct);
    }

    private async Task<ApartmentChangeRequestResponse> ChangeRequestAsync(Guid requestId, CancellationToken ct)
    {
        var r = await db.ApartmentChangeRequests.AsNoTracking().Where(x => x.Id == requestId)
            .Select(x => new
            {
                x.Id, x.DealId, Customer = x.Deal.Customer.FullName, x.FromApartmentId, x.ToApartmentId, x.Reason, x.Status,
                x.RequestedById, x.CreatedAt, x.DecidedAt, x.DecisionComment,
                To = new { x.ToApartment.Floor.Building.BlockCode, x.ToApartment.Kind, x.ToApartment.Number }
            })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException(ChangeRequestNotFound);
        var from = await db.Apartments.IgnoreQueryFilters().AsNoTracking().Where(a => a.Id == r.FromApartmentId)
            .Select(a => new { a.Floor.Building.BlockCode, a.Kind, a.Number }).FirstAsync(ct);
        var requestedBy = await db.Users.AsNoTracking().Where(u => u.Id == r.RequestedById).Select(u => u.FullName).FirstOrDefaultAsync(ct);
        return new ApartmentChangeRequestResponse(r.Id, r.DealId, r.Customer, r.FromApartmentId, UnitNames.Short(from.BlockCode, from.Kind, from.Number),
            r.ToApartmentId, UnitNames.Short(r.To.BlockCode, r.To.Kind, r.To.Number), r.Reason, r.Status, requestedBy, r.CreatedAt, r.DecidedAt, r.DecisionComment);
    }

    // Цена квартиры в валюте сделки: та же валюта — как в каталоге, другая — по курсу на сегодня до целой единицы (как CreateAsync).
    private Task<decimal> PriceInCurrencyAsync(Apartment apartment, Currency currency, Guid organizationId, CancellationToken ct) =>
        ConvertAsync(apartment.Price, apartment.Currency, currency, organizationId, ct);

    private async Task<decimal> ConvertAsync(decimal amount, Currency from, Currency to, Guid organizationId, CancellationToken ct)
    {
        if (from == to)
            return amount;
        var rate = await rates.GetRateOnAsync(Currency.USD, DushanbeTime.Today(timeProvider.GetUtcNow().UtcDateTime), organizationId, ct)
                   ?? throw new BusinessRuleException("Нет курса USD. Бухгалтер должен ввести курс, прежде чем оформлять сделку в долларах");
        return from == Currency.USD
            ? Math.Round(amount * rate, 0, MidpointRounding.AwayFromZero)
            : Math.Round(amount / rate, 0, MidpointRounding.AwayFromZero);
    }

    // ---------- отделка (XONAI_MAN PR 3) ----------

    public const string FinishNotOfBuilding = "Этот уровень отделки не относится к дому квартиры или снят с продажи";

    // Уровень дома квартиры (активный) и его цена для площади квартиры в валюте сделки.
    private async Task<(FinishLevel Level, decimal Price)> FinishForAsync(Guid levelId, Apartment apartment, Currency currency, Guid organizationId, CancellationToken ct)
    {
        var buildingId = apartment.BuildingId != Guid.Empty ? apartment.BuildingId
            : await db.Floors.IgnoreQueryFilters().Where(f => f.Id == apartment.FloorId).Select(f => f.BuildingId).FirstAsync(ct);
        var level = await db.FinishLevels.FirstOrDefaultAsync(f => f.Id == levelId && f.BuildingId == buildingId && f.IsActive, ct)
                    ?? throw new BusinessRuleException(FinishNotOfBuilding);
        return (level, await ConvertAsync(level.PriceFor(apartment.Area), level.Currency, currency, organizationId, ct));
    }

    // Выбор или смена уровня: цена сделки = цена квартиры + отделка; разница — на будущие платежи графика (оплаченное
    // остаётся); после договора — доп. соглашение ДС- «было / стало» (AutoAnnex); каждое изменение — в AuditLog.
    public async Task<DealResponse> SetFinishAsync(Guid id, SetDealFinishRequest request, CancellationToken ct = default)
    {
        var apartmentId = await db.Deals.Where(d => d.Id == id).Select(d => (Guid?)d.ApartmentId).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException(DealNotFound);
        await using (var transaction = await db.Database.BeginTransactionAsync(ct))
        {
            var apartment = await db.LockApartmentAsync(apartmentId, ct);
            var deal = await db.LockDealAsync(id, ct);
            if (deal.IsClosed)
                throw new BusinessRuleException("Сделка закрыта, отделку менять нельзя");
            if (deal.FinishLevelId == request.FinishLevelId)
                return await GetByIdAsync(id, ct);
            var organizationId = await db.OrganizationOfDealAsync(id, ct);
            var before = new { deal.FinishLevelId, deal.FinishName, deal.FinishPrice, deal.Price };
            var oldFinal = deal.FinalPrice;
            if (request.FinishLevelId is { } levelId)
            {
                var (level, price) = await FinishForAsync(levelId, apartment, deal.Currency, organizationId, ct);
                deal.SetFinish(level.Id, level.NameRu, price);
            }
            else
                deal.SetFinish(null, null, 0);

            var plan = await db.PaymentPlans.Include(p => p.Items).FirstOrDefaultAsync(p => p.DealId == id, ct);
            if (plan is not null)
            {
                var planBefore = new { plan.Total, Items = plan.Items.Count };
                var paid = await db.Payments.Where(p => p.DealId == id).SumAsync(p => p.AmountInDealCurrency, ct);
                PaymentScheduleCalculator.ApplyPriceChange(plan, deal.FinalPrice - oldFinal, paid, DushanbeTime.Today(timeProvider.GetUtcNow().UtcDateTime));
                db.TrackNewScheduleItems(plan);
                audit.Record(nameof(PaymentPlan), plan.Id, "Recalculated", planBefore, new { plan.Total, Items = plan.Items.Count, Paid = paid });
            }
            var reason = string.IsNullOrWhiteSpace(request.Reason) ? null : request.Reason.Trim();
            audit.Record(nameof(Deal), deal.Id, "FinishChanged", before, new { deal.FinishLevelId, deal.FinishName, deal.FinishPrice, deal.Price, Reason = reason });
            await SaveAsync(ct);
            await transaction.CommitAsync(ct);
        }
        await stats.InvalidateAsync(ct);
        await documents.AutoAnnexAsync(id, ct);
        return await GetByIdAsync(id, ct);
    }

    // «Сколько продано с каким уровнем»: сделки с договором и дальше, по уровню (без выбора — отдельной строкой), по валюте.
    public async Task<IReadOnlyList<FinishSalesRow>> FinishSalesAsync(Guid? buildingId, CancellationToken ct = default)
    {
        // Этапы хранятся строками: «договор и дальше» — явным списком, а не сравнением.
        var sold = new[] { DealStage.Contract, DealStage.Payment, DealStage.Completed };
        var rows = await db.Deals.AsNoTracking()
            .Where(d => sold.Contains(d.Stage) && (buildingId == null || d.Apartment.Floor.BuildingId == buildingId))
            .GroupBy(d => new { d.FinishLevelId, d.FinishName, d.Currency })
            .Select(g => new { g.Key.FinishLevelId, g.Key.FinishName, g.Key.Currency, Deals = g.Count(), Sum = g.Sum(d => d.FinishPrice) })
            .ToListAsync(ct);
        return rows.Select(r => new FinishSalesRow(r.FinishLevelId, r.FinishName, r.Deals, r.Sum, r.Currency)).OrderByDescending(r => r.Deals).ToList();
    }

    // Если на квартире есть активная бронь этого покупателя, сделка забирает её себе.
    // Бронь другого человека не даёт сделке занять квартиру.
    private async Task<bool> TakeOverActiveBookingAsync(Deal deal, Customer customer, Guid apartmentId, CancellationToken ct)
    {
        var booking = await db.Bookings.Include(b => b.Lead)
            .FirstOrDefaultAsync(b => b.ApartmentId == apartmentId && b.Status == BookingStatus.Active, ct);
        if (booking is null)
            return false;

        var sameClient = booking.CustomerId == customer.Id
                         || (booking.CustomerId is null && booking.Lead?.Phone == customer.Phone);
        if (!sameClient)
            throw new ConflictException("Квартира забронирована другим покупателем");

        var before = new { booking.Status };
        booking.Convert();
        deal.BookingId = booking.Id;
        audit.Record(nameof(Booking), booking.Id, "Converted", before, new { booking.Status, DealId = deal.Id });

        if (booking.Lead is { Status: LeadStatus.New or LeadStatus.InProgress } lead)
            lead.Status = LeadStatus.Converted;
        return true;
    }

    private void RecordApartmentStatus(Apartment apartment, ApartmentStatus before)
    {
        if (apartment.Status != before)
            audit.Record(nameof(Apartment), apartment.Id, "StatusChanged", new { Status = before }, new { apartment.Status });
    }

    private async Task SaveAsync(CancellationToken ct)
    {
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException e) when (e.IsUniqueViolation())
        {
            throw new ConflictException(OpenDealExists);
        }
    }

    private static object Snapshot(Deal d) => new
    {
        d.ApartmentId, d.CustomerId, d.ManagerId, d.Stage, d.Price, d.Discount, d.DiscountReason, d.Currency, d.BookingId
    };

    private static readonly Expression<Func<Deal, DealResponse>> ToResponse = d => new DealResponse(
        d.Id,
        d.ApartmentId,
        d.Apartment.Number,
        d.Apartment.Floor.Building.NameRu,
        d.CustomerId,
        d.Customer.FullName,
        d.ManagerId,
        d.Stage,
        d.StageReason,
        d.Price,
        d.Discount,
        d.DiscountReason,
        d.Price - d.Discount,
        d.Currency,
        d.BookingId,
        d.CreatedAt,
        d.UpdatedAt,
        d.Apartment.Floor.Building.BlockCode,
        d.Apartment.Kind,
        d.Manager.FullName,
        d.AcceptanceAt,
        d.Apartment.Code,
        d.FinishLevelId,
        d.FinishName,
        d.FinishPrice);
}
