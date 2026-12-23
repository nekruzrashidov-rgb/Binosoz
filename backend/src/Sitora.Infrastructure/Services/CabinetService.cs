using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Reviews;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// Сводка кабинета. Покупатель без организации видит всё (фильтры домов к нему не применяются),
// поэтому каждая выборка ограничена его карточками клиента (Customer.UserId).
public class CabinetService(AppDbContext db, ICurrentUser currentUser, ILeadService leads, TimeProvider timeProvider) : ICabinetService
{
    public const string NoBuildings = "У застройщика ещё нет домов на сайте — позвоните по телефону из кабинета";
    public const string TooManyRequests = "Вы уже отправили 5 обращений за сутки — менеджер свяжется с вами";
    public const int RequestsPerDay = 5;

    public async Task<CabinetOverviewResponse> GetOverviewAsync(CancellationToken ct = default)
    {
        var userId = currentUser.UserId ?? throw new UnauthorizedException("Требуется вход");
        var user = await db.Users.AsNoTracking().Where(u => u.Id == userId).Select(u => new { u.FullName }).SingleOrDefaultAsync(ct)
            ?? throw new UnauthorizedException("Требуется вход");

        var deals = await db.Deals.AsNoTracking()
            .Where(d => d.Customer.UserId == userId)
            .OrderByDescending(d => d.CreatedAt)
            .Select(d => new
            {
                d.Id,
                d.ApartmentId,
                d.Apartment.Floor.BuildingId,
                d.Apartment.Floor.Building.NameRu,
                d.Apartment.Floor.Building.NameTg,
                d.Apartment.Number,
                d.Apartment.Kind,
                d.Apartment.Floor.Building.BlockCode,
                Floor = d.Apartment.Floor.Number,
                d.Apartment.Rooms,
                d.Apartment.Area,
                d.Stage,
                FinalPrice = d.Price - d.Discount,
                d.Currency,
                // Сторно хранится со знаком минус: сумма уже за вычетом возвратов.
                Paid = db.Payments.Where(p => p.DealId == d.Id).Sum(p => (decimal?)p.AmountInDealCurrency) ?? 0m,
                ManagerName = d.Manager.FullName,
                d.CreatedAt,
                d.Customer.OrganizationId,
                d.Apartment.Floor.Building.CommissionedOn,
                d.AcceptanceAt,
                d.Apartment.Code,
            })
            .ToListAsync(ct);

        var buildingIds = deals.Select(d => d.BuildingId).Distinct().ToList();
        var reviews = await db.Reviews.AsNoTracking()
            .Where(r => r.Customer.UserId == userId && buildingIds.Contains(r.BuildingId))
            .Select(r => new ReviewResponse(r.Id, r.BuildingId, r.Rating, r.Text, r.Customer.FullName, r.OwnerReply, r.CreatedAt, r.RepliedAt, r.IsPublished))
            .ToListAsync(ct);

        // Контакты — организации последней сделки, иначе — карточки клиента (зарегистрировался, но ещё не купил).
        var organizationId = deals.Select(d => (Guid?)d.OrganizationId).FirstOrDefault()
            ?? await db.Customers.AsNoTracking().Where(c => c.UserId == userId).Select(c => (Guid?)c.OrganizationId).FirstOrDefaultAsync(ct);
        var contacts = organizationId is null
            ? new CabinetContactsResponse(null, null, null, null, null)
            : await db.Organizations.AsNoTracking().Where(o => o.Id == organizationId)
                .Select(o => new CabinetContactsResponse(o.Name, o.Phone, o.Email, o.Telegram, o.Address))
                .SingleOrDefaultAsync(ct) ?? new CabinetContactsResponse(null, null, null, null, null);

        // Название дома — на языке запроса (Accept-Language), как в каталоге.
        var tg = System.Globalization.CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "tg";
        var items = deals.Select(d =>
        {
            var remaining = Math.Max(0m, d.FinalPrice - d.Paid);
            var percent = d.FinalPrice > 0 ? (int)Math.Clamp(Math.Floor(d.Paid * 100m / d.FinalPrice), 0m, 100m) : 0;
            return new CabinetDealResponse(d.Id, d.BuildingId, tg && !string.IsNullOrWhiteSpace(d.NameTg) ? d.NameTg : d.NameRu, d.Number, d.Floor, d.Rooms, d.Area, d.Stage, d.FinalPrice, d.Currency,
                d.Paid, remaining, percent, d.ManagerName, d.CreatedAt, reviews.FirstOrDefault(r => r.BuildingId == d.BuildingId), d.BlockCode, d.Kind, d.ApartmentId,
                d.CommissionedOn, d.AcceptanceAt, d.Code);
        }).ToList();

        // Брони без сделки: бронь с сайта под своим входом (Booking.CustomerId — карточка покупателя), ещё действующая.
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var bookings = (await db.Bookings.AsNoTracking()
            .Where(b => b.Customer!.UserId == userId && b.Status == BookingStatus.Active && b.ExpiresAt > now
                        && !db.Deals.Any(d => d.ApartmentId == b.ApartmentId && d.Stage != DealStage.Cancelled))
            .OrderBy(b => b.ExpiresAt)
            .Select(b => new
            {
                b.Id, b.ApartmentId, b.Apartment.Floor.BuildingId, b.Apartment.Floor.Building.NameRu, b.Apartment.Floor.Building.NameTg,
                b.Apartment.Floor.Building.BlockCode, b.Apartment.Kind, b.Apartment.Number, Floor = b.Apartment.Floor.Number,
                b.Apartment.Rooms, b.Apartment.Area, b.Apartment.Price, b.Apartment.Currency, b.ExpiresAt
            })
            .ToListAsync(ct))
            .Select(b => new CabinetBookingResponse(b.Id, b.ApartmentId, b.BuildingId, tg && !string.IsNullOrWhiteSpace(b.NameTg) ? b.NameTg : b.NameRu,
                b.BlockCode, b.Kind, b.Number, b.Floor, b.Rooms, b.Area, b.Price, b.Currency, b.ExpiresAt))
            .ToList();

        // Опубликованные дома застройщика — для «Хода стройки» до покупки (те же данные, что на сайте).
        var buildings = organizationId is null ? [] : (await db.Buildings.AsNoTracking()
                .Where(b => b.OrganizationId == organizationId && b.IsPublished)
                .OrderBy(b => b.SortOrder).ThenBy(b => b.NameRu)
                .Select(b => new { b.Id, b.NameRu, b.NameTg, b.BlockCode })
                .ToListAsync(ct))
            .Select(b => new CabinetBuildingResponse(b.Id, tg && !string.IsNullOrWhiteSpace(b.NameTg) ? b.NameTg : b.NameRu, b.BlockCode))
            .ToList();

        return new CabinetOverviewResponse(items.Count > 0, user.FullName, contacts, items, bookings, buildings);
    }

    // Обращения «Написать менеджеру» — заявки этого покупателя с источником «Кабинет» (по телефону карточки и застройщику).
    public async Task<IReadOnlyList<CabinetRequestResponse>> GetRequestsAsync(CancellationToken ct = default)
    {
        var card = await CardAsync(ct);
        return await db.Leads.AsNoTracking().IgnoreQueryFilters()
            .Where(l => l.OrganizationId == card.OrganizationId && l.Phone == card.Phone && l.Source == LeadSource.Cabinet)
            .OrderByDescending(l => l.CreatedAt).Take(20)
            .Select(l => new CabinetRequestResponse(l.Id, l.Comment ?? "", l.Status, l.CreatedAt))
            .ToListAsync(ct);
    }

    // Чат привязан к сделке; без сделки сообщение менеджеру — заявка (уведомления те же, что у заявки с сайта).
    public async Task<CabinetRequestResponse> CreateRequestAsync(CabinetRequestCreate request, CancellationToken ct = default)
    {
        var card = await CardAsync(ct);
        var since = timeProvider.GetUtcNow().UtcDateTime.AddDays(-1);
        if (await db.Leads.IgnoreQueryFilters().CountAsync(l => l.OrganizationId == card.OrganizationId && l.Phone == card.Phone
                && l.Source == LeadSource.Cabinet && l.CreatedAt > since, ct) >= RequestsPerDay)
            throw new BusinessRuleException(TooManyRequests);

        // Дом заявки: забронированная квартира, иначе дом покупателя. Без дома заявка «ничья» — её видят все
        // сотрудники продаж застройщика (раньше подставлялся первый дом, и руководитель другого дома обращения не видел).
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var apartmentId = await db.Bookings.AsNoTracking()
            .Where(b => b.CustomerId == card.Id && b.Status == BookingStatus.Active && b.ExpiresAt > now)
            .OrderBy(b => b.ExpiresAt).Select(b => (Guid?)b.ApartmentId).FirstOrDefaultAsync(ct);
        var buildingId = apartmentId is null ? card.HomeBuildingId : null;

        var lead = await leads.CreateForOrganizationAsync(new CreateLeadRequest(card.FullName, card.Phone, apartmentId, LeadSource.Cabinet,
            request.Text.Trim(), buildingId), card.OrganizationId, ct);
        return new CabinetRequestResponse(lead.Id, lead.Comment ?? "", lead.Status, lead.CreatedAt);
    }

    // Карточка покупателя — последняя (у покупателя нескольких застройщиков их несколько).
    private async Task<Sitora.Domain.Entities.Customer> CardAsync(CancellationToken ct)
    {
        var userId = currentUser.UserId ?? throw new UnauthorizedException("Требуется вход");
        return await db.Customers.AsNoTracking().IgnoreQueryFilters().Where(c => c.UserId == userId)
                   .OrderByDescending(c => db.Deals.Any(d => d.CustomerId == c.Id)).ThenByDescending(c => c.CreatedAt)
                   .FirstOrDefaultAsync(ct)
               ?? throw new NotFoundException("Карточка покупателя не найдена");
    }
}
