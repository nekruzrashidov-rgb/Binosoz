using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

public class LeadService(
    AppDbContext db,
    UserManager<AppUser> userManager,
    ICurrentUser currentUser,
    INotificationSender notifications,
    TelegramAlertService telegram,
    IAuditService audit,
    StatsCache stats,
    ILogger<LeadService> logger) : ILeadService
{
    public Task<LeadResponse> CreateAsync(CreateLeadRequest request, CancellationToken ct = default) =>
        CreateCoreAsync(request, null, ct);

    public Task<LeadResponse> CreateForOrganizationAsync(CreateLeadRequest request, Guid organizationId, CancellationToken ct = default) =>
        CreateCoreAsync(request, organizationId, ct);

    private async Task<LeadResponse> CreateCoreAsync(CreateLeadRequest request, Guid? knownOrganizationId, CancellationToken ct)
    {
        var phone = PhoneNumber.Normalize(request.Phone)
            ?? throw new BusinessRuleException("Неверный номер телефона");

        Apartment? apartment = null;
        if (request.ApartmentId is { } apartmentId)
        {
            apartment = await db.Apartments.AsNoTracking()
                .Include(a => a.Floor).ThenInclude(f => f.Building)
                .FirstOrDefaultAsync(a => a.Id == apartmentId, ct)
                ?? throw new NotFoundException("Квартира не найдена");
            // Заявка «на эту квартиру» — только на открытую: оплаченная или проданная закрыта (409 apartment_closed).
            if (apartment.IsClosed)
                throw new ConflictException(BookingService.ApartmentClosed);
        }

        var (organizationId, buildingId) = await ResolvePlaceAsync(apartment, request.BuildingId, knownOrganizationId, ct);
        var lead = new Lead
        {
            OrganizationId = organizationId,
            BuildingId = buildingId,
            Name = request.Name.Trim(),
            Phone = phone,
            Comment = string.IsNullOrWhiteSpace(request.Comment) ? null : request.Comment.Trim(),
            ApartmentId = apartment?.Id,
            Source = request.Source ?? LeadSource.Website,
            Status = LeadStatus.New
        };
        db.Leads.Add(lead);
        audit.Record(nameof(Lead), lead.Id, "Created", null, new { lead.Name, lead.Phone, lead.Source, lead.BuildingId }, organizationId);
        if (buildingId is { } home)
            await SetBuyerHomeAsync(organizationId, home, phone, ct);
        await db.SaveChangesAsync(ct);

        await stats.InvalidateAsync(ct);

        // Заявка уже сохранена; сбой канала уведомлений не должен терять её.
        try
        {
            await notifications.SendAsync(null, BuildNotificationText(lead, apartment), ct);
        }
        catch (Exception e)
        {
            logger.LogError(e, "Не удалось отправить уведомление о заявке {LeadId}", lead.Id);
        }
        await telegram.LeadCreatedAsync(lead.Id, ct);

        return ToResponse(lead);
    }

    public async Task<PagedResult<LeadResponse>> GetAsync(LeadStatus? status, int page, int pageSize, CancellationToken ct = default,
        bool noBuilding = false)
    {
        var p = PageRequest.Normalize(page, pageSize);
        var query = db.Leads.AsNoTracking();
        if (noBuilding)
            query = query.Where(l => l.BuildingId == null);
        if (status is not null)
            query = query.Where(l => l.Status == status);

        var total = await query.CountAsync(ct);
        var items = await query.OrderByDescending(l => l.CreatedAt)
            .Skip(p.Skip).Take(p.PageSize)
            .Select(l => new LeadResponse(l.Id, l.Name, l.Phone, l.Comment, l.ApartmentId, l.Source, l.Status, l.ManagerId, l.CreatedAt, l.BuildingId))
            .ToListAsync(ct);
        return new PagedResult<LeadResponse>(items, p.Page, p.PageSize, total);
    }

    public async Task<LeadResponse> UpdateAsync(Guid id, UpdateLeadRequest request, CancellationToken ct = default)
    {
        var lead = await db.Leads.FirstOrDefaultAsync(l => l.Id == id, ct)
            ?? throw new NotFoundException("Заявка не найдена");

        if (request.ManagerId is { } managerId)
        {
            var manager = await userManager.FindByIdAsync(managerId.ToString());
            if (manager is null || !manager.IsActive || manager.OrganizationId != lead.OrganizationId
                || !(await userManager.IsInRoleAsync(manager, RoleNames.Manager)
                     || await userManager.IsInRoleAsync(manager, RoleNames.Owner)
                     || await userManager.IsInRoleAsync(manager, RoleNames.ObjectAdmin)))
                throw new BusinessRuleException("Ответственным можно назначить только активного менеджера этого застройщика");
        }

        var before = new { lead.Status, lead.ManagerId, lead.Comment };
        lead.Status = request.Status ?? lead.Status;
        lead.ManagerId = request.ManagerId ?? lead.ManagerId;
        if (request.Comment is not null)
            lead.Comment = string.IsNullOrWhiteSpace(request.Comment) ? null : request.Comment.Trim();

        audit.Record(nameof(Lead), lead.Id, "Updated", before, new { lead.Status, lead.ManagerId, lead.Comment });
        await db.SaveChangesAsync(ct);
        return ToResponse(lead);
    }

    // Застройщик и дом заявки: из квартиры, из указанного дома, из организации сотрудника,
    // а если на платформе один застройщик — он. Иначе заявку не к кому отнести.
    private async Task<(Guid OrganizationId, Guid? BuildingId)> ResolvePlaceAsync(Apartment? apartment, Guid? buildingId,
        Guid? knownOrganizationId, CancellationToken ct)
    {
        if (apartment is not null)
            return (apartment.Floor.Building.OrganizationId, apartment.Floor.BuildingId);

        if (buildingId is { } id)
        {
            var organizationId = await db.Buildings.Where(b => b.Id == id).Select(b => (Guid?)b.OrganizationId).FirstOrDefaultAsync(ct)
                ?? throw new NotFoundException("Дом не найден");
            return (organizationId, id);
        }

        if (knownOrganizationId is { } known)
            return (known, null);

        if (currentUser.OrganizationId is { } own)
            return (own, currentUser.BuildingIds is [var single] ? single : null);

        var organizations = await db.Organizations.Where(o => o.IsActive).Select(o => o.Id).Take(2).ToListAsync(ct);
        return organizations.Count == 1
            ? (organizations[0], null)
            : throw new BusinessRuleException("Укажите дом или квартиру, к которой относится заявка");
    }

    // Заявку по дому оставил покупатель под своим входом (или сотрудник на клиента): у карточки клиента этого застройщика
    // дом становится известен. Уже заданный дом не перезаписывается.
    private async Task SetBuyerHomeAsync(Guid organizationId, Guid buildingId, string? phone, CancellationToken ct)
    {
        Customer? card = null;
        if (currentUser.IsInRole(RoleNames.Customer) && currentUser.UserId is { } userId)
            card = await db.Customers.IgnoreQueryFilters()
                .Where(c => c.UserId == userId && c.OrganizationId == organizationId && c.HomeBuildingId == null)
                .OrderBy(c => c.CreatedAt).FirstOrDefaultAsync(ct);
        // Заявку из CRM на клиента («Создать заявку» во вкладке «Новые») заводит сотрудник: клиент — по телефону заявки.
        else if (currentUser.IsRestricted && phone is not null)
            card = await db.Customers.IgnoreQueryFilters()
                .FirstOrDefaultAsync(c => c.OrganizationId == organizationId && c.Phone == phone && c.HomeBuildingId == null, ct);
        if (card is null)
            return;
        card.HomeBuildingId = buildingId;
        audit.Record(nameof(Customer), card.Id, "HomeBuildingSet", new { HomeBuildingId = (Guid?)null },
            new { HomeBuildingId = buildingId, Reason = "Lead" }, organizationId);
    }

    private static LeadResponse ToResponse(Lead l) =>
        new(l.Id, l.Name, l.Phone, l.Comment, l.ApartmentId, l.Source, l.Status, l.ManagerId, l.CreatedAt, l.BuildingId);

    private static string BuildNotificationText(Lead lead, Apartment? apartment)
    {
        var text = $"Новая заявка ({lead.Source}): {lead.Name}, {lead.Phone}";
        if (apartment is not null)
            text += $". {apartment.Floor.Building.NameRu}, этаж {apartment.Floor.Number}, {UnitNames.Full(null, apartment.Kind, apartment.Number)}";
        if (lead.Comment is not null)
            text += $". Комментарий: {lead.Comment}";
        return text;
    }
}
