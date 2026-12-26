using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// Настройки брони (раздел Booking; на сервере — переменная Booking__GuestActivePerIp).
public class BookingOptions
{
    public const string SectionName = "Booking";

    // Сколько активных броней с сайта (гость или покупатель, не сотрудник) может быть с одного IP одновременно.
    // Защита от того, чтобы один человек с разными номерами телефона снял с продажи весь дом.
    // Несколько семей за одним NAT мобильного оператора — поэтому не 1. 0 и меньше — без ограничения.
    public int GuestActivePerIp { get; set; } = 3;
}

public class BookingService(
    AppDbContext db,
    ICurrentUser currentUser,
    IAuditService audit,
    CatalogCache cache,
    INotificationSender notifications,
    TelegramAlertService telegram,
    BuyerNotifier buyers,
    OfficialDocumentService documents,
    TimeProvider timeProvider,
    IOptions<BookingOptions> options,
    ILogger<BookingService> logger) : IBookingService
{
    private const string AlreadyBooked = "Квартира уже забронирована или недоступна";
    public const string OneActivePerBuyer = "У вас уже есть активная бронь. Чтобы забронировать другую квартиру, свяжитесь с менеджером";
    public const string TooManyFromAddress =
        "С этого адреса уже есть несколько активных броней. Чтобы забронировать ещё, свяжитесь с менеджером";

    // Время в уведомлениях показываем по Душанбе (UTC+5, без перехода на летнее время).
    private static readonly TimeSpan DushanbeOffset = TimeSpan.FromHours(5);

    public async Task<BookingResponse> CreateAsync(Guid apartmentId, CreateBookingRequest request, CancellationToken ct = default)
    {
        var isStaff = currentUser.IsInRole(RoleNames.Manager) || currentUser.IsLeader;
        if (request.CustomerId is not null && !isStaff)
            throw new ForbiddenException("Бронировать на клиента может только менеджер");

        // Дом и застройщик квартиры: к ним привязываются заявка гостя и записи аудита.
        var place = await db.Apartments.Where(a => a.Id == apartmentId)
                        .Select(a => new { a.Floor.BuildingId, a.Floor.Building.OrganizationId, a.Floor.Building.Organization.Documents.BookingHours })
                        .FirstOrDefaultAsync(ct)
                    ?? throw new NotFoundException("Квартира не найдена");

        var now = Now;
        Booking booking;
        Apartment apartment;
        string clientName;
        string clientPhone;

        await using (var transaction = await db.Database.BeginTransactionAsync(ct))
        {
            apartment = await db.LockApartmentAsync(apartmentId, ct);
            // Прежняя бронь истекла, но фоновая задача её ещё не сняла (на Render сервис засыпает): снимаем здесь же,
            // под той же блокировкой квартиры и с той же записью в аудит, что и задача.
            if (apartment.Status == ApartmentStatus.Booked && await ExpireStaleBookingAsync(apartment, now, place.OrganizationId, ct))
                await SaveAsync(ct);
            if (apartment.Status != ApartmentStatus.Free)
                throw new ConflictException(AlreadyBooked);

            booking = new Booking { ApartmentId = apartment.Id, ExpiresAt = now.Add(Booking.DurationFor(place.BookingHours)) };
            if (!isStaff)
                booking.ClientIp = await CheckGuestLimitAsync(ct);

            (clientName, clientPhone) = await AttachClientAsync(booking, request, apartment.Id, place.BuildingId, place.OrganizationId, isStaff, now, ct);

            apartment.Book();
            db.Bookings.Add(booking);
            audit.Record(nameof(Booking), booking.Id, "Created", null, Snapshot(booking), place.OrganizationId);
            audit.Record(nameof(Apartment), apartment.Id, "StatusChanged",
                new { Status = ApartmentStatus.Free }, new { apartment.Status }, place.OrganizationId);

            await SaveAsync(ct);
            await transaction.CommitAsync(ct);
        }

        await cache.InvalidateAsync(ct);
        await NotifyAsync($"Новая бронь{(isStaff ? "" : " с сайта")}: {clientName}, {clientPhone}, {UnitNames.Full(await BlockCodeAsync(apartment.Id, ct), apartment.Kind, apartment.Number)}, " +
                          $"до {booking.ExpiresAt.Add(DushanbeOffset):dd.MM.yyyy HH:mm} (Душанбе)", ct);
        await telegram.BookingCreatedAsync(booking.Id, ct);
        await buyers.BookingCreatedAsync(booking.Id, ct);
        // Подтверждение брони — документ БР- (без реквизитов организации не создаётся, бронь от этого не страдает).
        await documents.AutoBookingConfirmationAsync(booking.Id, ct);

        return await ResponseAsync(booking, apartment, ct);
    }

    public const string MergeUnitBusy = "Одна из квартир объединения уже забронирована или продана";

    // Бронь объединения квартир (PROMPT_PLANHO_GUNOGUN, PR Б): одна бронь на все его квартиры. Все квартиры блокируются в
    // одной транзакции (SELECT FOR UPDATE, по порядку Id); хоть одна не свободна — 409 merge_unit_busy, ничего не меняется.
    // Статус каждой квартиры меняет только Apartment.Book(); запись в AuditLog — по каждой.
    public async Task<BookingResponse> CreateForMergeAsync(Guid mergeId, CreateBookingRequest request, CancellationToken ct = default)
    {
        var isStaff = currentUser.IsInRole(RoleNames.Manager) || currentUser.IsLeader;
        if (request.CustomerId is not null && !isStaff)
            throw new ForbiddenException("Бронировать на клиента может только менеджер");
        var publicOnly = currentUser.OrganizationId is null || currentUser.IsInRole(RoleNames.Customer);
        var merge = await db.ApartmentMerges.AsNoTracking()
                        .Where(m => m.Id == mergeId && m.Building.AllowMerge && m.Building.Organization.IsActive && (!publicOnly || m.Building.IsPublished))
                        .Select(m => new { m.Id, m.ApartmentIds, m.BuildingId, m.Building.OrganizationId, m.Building.Organization.Documents.BookingHours })
                        .FirstOrDefaultAsync(ct)
                    ?? throw new NotFoundException(MergeService.MergeNotFound);
        await MergeService.EnsureNeighboursAsync(db, await db.ApartmentMerges.AsNoTracking().FirstAsync(m => m.Id == mergeId, ct), ct);

        var now = Now;
        Booking booking;
        List<Apartment> apartments;
        string clientName, clientPhone;
        await using (var transaction = await db.Database.BeginTransactionAsync(ct))
        {
            apartments = await db.LockApartmentsAsync(merge.ApartmentIds, ct);
            if (apartments.Count != merge.ApartmentIds.Count || apartments.Any(a => a.Status != ApartmentStatus.Free))
                throw new ConflictException(MergeUnitBusy);
            var primaryId = merge.ApartmentIds[0];
            booking = new Booking { ApartmentId = primaryId, MergeId = merge.Id, ExpiresAt = now.Add(Booking.DurationFor(merge.BookingHours)) };
            if (!isStaff)
                booking.ClientIp = await CheckGuestLimitAsync(ct);
            (clientName, clientPhone) = await AttachClientAsync(booking, request, primaryId, merge.BuildingId, merge.OrganizationId, isStaff, now, ct);
            foreach (var apartment in apartments)
            {
                apartment.Book();
                audit.Record(nameof(Apartment), apartment.Id, "StatusChanged", new { Status = ApartmentStatus.Free }, new { apartment.Status, MergeId = merge.Id }, merge.OrganizationId);
            }
            db.Bookings.Add(booking);
            audit.Record(nameof(Booking), booking.Id, "Created", null, Snapshot(booking), merge.OrganizationId);
            await SaveAsync(ct);
            await transaction.CommitAsync(ct);
        }

        await cache.InvalidateAsync(ct);
        var primary = apartments.Single(a => a.Id == booking.ApartmentId);
        var block = await BlockCodeAsync(primary.Id, ct);
        var numbers = string.Join(", ", merge.ApartmentIds.Select(id => apartments.Single(a => a.Id == id)).Select(a => UnitNames.Full(block, a.Kind, a.Number)));
        await NotifyAsync($"Новая бронь объединения{(isStaff ? "" : " с сайта")}: {clientName}, {clientPhone}, {numbers}, " +
                          $"до {booking.ExpiresAt.Add(DushanbeOffset):dd.MM.yyyy HH:mm} (Душанбе)", ct);
        await telegram.BookingCreatedAsync(booking.Id, ct);
        await buyers.BookingCreatedAsync(booking.Id, ct);
        await documents.AutoBookingConfirmationAsync(booking.Id, ct);
        return await ResponseAsync(booking, primary, ct);
    }

    public async Task<BookingResponse> ExtendAsync(Guid id, CancellationToken ct = default)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        var (booking, apartment, _) = await LoadForUpdateAsync(id, ct);

        var before = Snapshot(booking);
        var hours = await db.Apartments.IgnoreQueryFilters().Where(a => a.Id == apartment.Id)
            .Select(a => a.Floor.Building.Organization.Documents.BookingHours).FirstOrDefaultAsync(ct);
        booking.Extend(Now, Booking.DurationFor(hours));
        audit.Record(nameof(Booking), booking.Id, "Extended", before, Snapshot(booking));

        await SaveAsync(ct);
        await transaction.CommitAsync(ct);
        return await ResponseAsync(booking, apartment, ct);
    }

    public async Task<BookingResponse> CancelAsync(Guid id, string reason, CancellationToken ct = default)
    {
        await using (var transaction = await db.Database.BeginTransactionAsync(ct))
        {
            var (booking, apartment, all) = await LoadForUpdateAsync(id, ct);

            var before = Snapshot(booking);
            booking.Cancel(reason.Trim());
            Release(all, null);
            audit.Record(nameof(Booking), booking.Id, "Cancelled", before, Snapshot(booking));

            await SaveAsync(ct);
            await transaction.CommitAsync(ct);

            await cache.InvalidateAsync(ct);
            await buyers.BookingReleasedAsync(booking.Id, ct);
            return await ResponseAsync(booking, apartment, ct);
        }
    }

    public async Task<int> ExpireOverdueAsync(CancellationToken ct = default)
    {
        var now = Now;
        var overdue = await db.Bookings
            .Where(b => b.Status == BookingStatus.Active && b.ExpiresAt <= now)
            .Select(b => b.Id)
            .ToListAsync(ct);

        var expired = 0;
        foreach (var id in overdue)
        {
            if (await TryExpireAsync(id, now, ct))
            {
                expired++;
                await buyers.BookingReleasedAsync(id, ct);
            }
            db.ChangeTracker.Clear();
        }

        if (expired > 0)
        {
            await cache.InvalidateAsync(ct);
            logger.LogInformation("Снято просроченных броней: {Count}", expired);
        }

        return expired;
    }

    private async Task<bool> TryExpireAsync(Guid id, DateTime now, CancellationToken ct)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        var (booking, _, all) = await LoadForUpdateAsync(id, ct);

        // Пока ждали блокировку, бронь могли продлить, отменить или превратить в сделку.
        if (booking.Status != BookingStatus.Active || booking.ExpiresAt > now)
            return false;

        var before = Snapshot(booking);
        booking.Expire();
        Release(all, null);
        audit.Record(nameof(Booking), booking.Id, "Expired", before, Snapshot(booking));

        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return true;
    }

    private async Task<bool> ExpireStaleBookingAsync(Apartment apartment, DateTime now, Guid organizationId, CancellationToken ct)
    {
        var stale = await db.Bookings.IgnoreQueryFilters()
            .FirstOrDefaultAsync(b => b.ApartmentId == apartment.Id && b.Status == BookingStatus.Active, ct);
        if (stale is null || stale.ExpiresAt > now)
            return false;
        // У брони объединения квартиры освобождаются все (остальные блокируются здесь же, по порядку Id).
        var all = stale.MergeId is { } mid
            ? await db.LockApartmentsAsync(await db.ApartmentMerges.IgnoreQueryFilters().Where(m => m.Id == mid).Select(m => m.ApartmentIds).FirstAsync(ct), ct)
            : [apartment];
        var before = Snapshot(stale);
        stale.Expire();
        Release(all.Select(a => a.Id == apartment.Id ? apartment : a).ToList(), organizationId);
        audit.Record(nameof(Booking), stale.Id, "Expired", before, Snapshot(stale), organizationId);
        return true;
    }

    // Клиент брони: карточка клиента (менеджер) или заявка гостя; покупатель под своим входом — ещё и его карточка.
    private async Task<(string Name, string Phone)> AttachClientAsync(Booking booking, CreateBookingRequest request, Guid apartmentId, Guid buildingId,
        Guid organizationId, bool isStaff, DateTime now, CancellationToken ct)
    {
        if (request.CustomerId is { } customerId)
        {
            var customer = await db.Customers.FirstOrDefaultAsync(c => c.Id == customerId, ct)
                ?? throw new NotFoundException("Клиент не найден");
            if (customer.OrganizationId != organizationId)
                throw new BusinessRuleException("Клиент и квартира принадлежат разным застройщикам");
            booking.CustomerId = customer.Id;
            SetHomeBuilding(customer, buildingId, organizationId);
            return (customer.FullName, customer.Phone);
        }
        {
            var lead = await FindOrCreateLeadAsync(request, apartmentId, buildingId, organizationId, isStaff, ct);
            booking.LeadId = lead.Id;
            // Покупатель бронирует на сайте под своим входом: бронь — и его карточки у этого застройщика, чтобы кабинет
            // её показал (а не «У вас пока нет брони») и пришло уведомление покупателю. Заявка для менеджера остаётся.
            if (!isStaff && currentUser.IsInRole(RoleNames.Customer) && currentUser.UserId is { } userId)
            {
                var card = await db.Customers.IgnoreQueryFilters()
                    .Where(c => c.UserId == userId && c.OrganizationId == organizationId)
                    .OrderBy(c => c.CreatedAt).FirstOrDefaultAsync(ct);
                if (card is not null)
                {
                    if (await db.Bookings.AnyAsync(b => b.CustomerId == card.Id && b.Status == BookingStatus.Active && b.ExpiresAt > now, ct))
                        throw new ConflictException(OneActivePerBuyer);
                    booking.CustomerId = card.Id;
                    SetHomeBuilding(card, buildingId, organizationId);
                }
            }
            return (lead.Name, lead.Phone);
        }
    }

    // Дом клиента становится известен с первой бронью: клиент перестаёт быть «ничьим» и виден по правилу домов.
    // Уже заданный дом не перезаписывается.
    private void SetHomeBuilding(Customer customer, Guid buildingId, Guid organizationId)
    {
        if (customer.HomeBuildingId is not null)
            return;
        customer.HomeBuildingId = buildingId;
        audit.Record(nameof(Customer), customer.Id, "HomeBuildingSet", new { HomeBuildingId = (Guid?)null },
            new { HomeBuildingId = buildingId, Reason = "Booking" }, organizationId);
    }

    // Бронь с сайта: не больше Booking:GuestActivePerIp активных броней с одного IP (у всех застройщиков сразу —
    // фильтры организаций здесь не нужны). Возвращает IP, который запоминается в брони. Считаются только действующие:
    // просроченная бронь, которую ExpireBookingsJob ещё не снял (Render спит), лимит не занимает (A-19).
    private async Task<string?> CheckGuestLimitAsync(CancellationToken ct)
    {
        var ip = currentUser.IpAddress;
        if (string.IsNullOrEmpty(ip))
            return null;
        var limit = options.Value.GuestActivePerIp;
        var now = Now;
        if (limit > 0 && await db.Bookings.IgnoreQueryFilters()
                .CountAsync(b => b.Status == BookingStatus.Active && b.ExpiresAt > now && b.ClientIp == ip, ct) >= limit)
        {
            logger.LogWarning("Бронь с сайта отклонена: с адреса уже {Limit} активных броней", limit);
            throw new TooManyRequestsException(TooManyFromAddress);
        }
        return ip;
    }

    private async Task<Lead> FindOrCreateLeadAsync(CreateBookingRequest request, Guid apartmentId, Guid buildingId,
        Guid organizationId, bool isStaff, CancellationToken ct)
    {
        var phone = PhoneNumber.Normalize(request.Phone)
            ?? throw new BusinessRuleException("Неверный номер телефона");

        // Защита от того, чтобы один посетитель сайта занял бронями много квартир (только действующие брони, A-19).
        var now = Now;
        if (!isStaff && await db.Bookings.AnyAsync(b => b.Status == BookingStatus.Active && b.ExpiresAt > now && b.Lead!.Phone == phone, ct))
            throw new ConflictException("На этот номер уже есть активная бронь. Чтобы забронировать другую квартиру, свяжитесь с менеджером");

        // Заявки у каждого застройщика свои: ищем открытую заявку только в организации квартиры.
        var lead = await db.Leads.FirstOrDefaultAsync(
            l => l.OrganizationId == organizationId && l.Phone == phone
                 && (l.Status == LeadStatus.New || l.Status == LeadStatus.InProgress), ct);
        if (lead is null)
        {
            lead = new Lead
            {
                OrganizationId = organizationId,
                Name = request.Name!.Trim(),
                Phone = phone,
                Source = isStaff ? LeadSource.Office : LeadSource.Website,
                Status = LeadStatus.New
            };
            db.Leads.Add(lead);
        }

        lead.ApartmentId = apartmentId;
        lead.BuildingId = buildingId;
        if (!string.IsNullOrWhiteSpace(request.Comment))
            lead.Comment = request.Comment.Trim();
        return lead;
    }

    // Бронь под блокировкой её квартир: у брони объединения — всех, по порядку Id.
    private async Task<(Booking Booking, Apartment Apartment, List<Apartment> All)> LoadForUpdateAsync(Guid id, CancellationToken ct)
    {
        var head = await db.Bookings.Where(b => b.Id == id).Select(b => new { b.ApartmentId, b.MergeId }).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Бронь не найдена");
        var ids = head.MergeId is { } mid
            ? await db.ApartmentMerges.IgnoreQueryFilters().Where(m => m.Id == mid).Select(m => m.ApartmentIds).FirstAsync(ct)
            : [head.ApartmentId];
        var all = await db.LockApartmentsAsync(ids, ct);
        // Читаем бронь уже под блокировкой квартир, чтобы видеть последнее состояние.
        var booking = await db.Bookings.SingleAsync(b => b.Id == id, ct);
        return (booking, all.Single(a => a.Id == head.ApartmentId), all);
    }

    // Квартиры снятой брони снова свободны (только Apartment.ReleaseBooking), запись в AuditLog по каждой.
    private void Release(IReadOnlyList<Apartment> apartments, Guid? organizationId)
    {
        foreach (var a in apartments)
        {
            a.ReleaseBooking();
            audit.Record(nameof(Apartment), a.Id, "StatusChanged", new { Status = ApartmentStatus.Booked }, new { a.Status }, organizationId);
        }
    }

    private async Task SaveAsync(CancellationToken ct)
    {
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException e) when (e.IsUniqueViolation())
        {
            throw new ConflictException(AlreadyBooked);
        }
    }

    private async Task NotifyAsync(string text, CancellationToken ct)
    {
        try
        {
            await notifications.SendAsync(null, text, ct);
        }
        catch (Exception e)
        {
            logger.LogError(e, "Не удалось отправить уведомление о брони");
        }
    }

    private DateTime Now => timeProvider.GetUtcNow().UtcDateTime;

    private static object Snapshot(Booking b) => new { b.ApartmentId, b.MergeId, b.CustomerId, b.LeadId, b.ExpiresAt, b.Status, b.CancelReason };

    private Task<string?> BlockCodeAsync(Guid apartmentId, CancellationToken ct) =>
        db.Apartments.AsNoTracking().Where(a => a.Id == apartmentId).Select(a => a.Floor.Building.BlockCode).FirstOrDefaultAsync(ct);

    private async Task<BookingResponse> ResponseAsync(Booking b, Apartment a, CancellationToken ct) =>
        new(b.Id, b.ApartmentId, a.Number, b.CustomerId, b.LeadId, b.ExpiresAt, b.Status, b.CreatedAt, await BlockCodeAsync(a.Id, ct), a.Kind, b.MergeId);
}
