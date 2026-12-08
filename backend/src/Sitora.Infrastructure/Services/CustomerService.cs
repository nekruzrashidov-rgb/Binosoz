using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Security;

namespace Sitora.Infrastructure.Services;

public class CustomerService(AppDbContext db, EncryptionService encryption, IAuditService audit, ICurrentUser currentUser) : ICustomerService
{
    public async Task<PagedResult<CustomerListItem>> GetAsync(string? search, int page, int pageSize, CancellationToken ct = default, bool telegram = false,
        bool noBuilding = false, string? segment = null)
    {
        var p = PageRequest.Normalize(page, pageSize);
        var query = ListQuery(search, telegram, noBuilding, segment);
        var total = await query.CountAsync(ct);
        var items = await query.Skip(p.Skip).Take(p.PageSize).ToListAsync(ct);
        return new PagedResult<CustomerListItem>(items, p.Page, p.PageSize, total);
    }

    // Клиенты вкладки, новые сверху. «Покупатель» (IsBuyer) — есть бронь на него, сделка на любом этапе или заявка с его
    // телефоном у этого застройщика (с сайта, «Написать менеджеру», из CRM); иначе «Новый». Считается на лету, без флага:
    // как только появилась бронь, заявка или сделка — клиент сам переходит в «Покупатели».
    private IQueryable<CustomerListItem> ListQuery(string? search, bool telegram, bool noBuilding, string? segment)
    {
        var query = db.Customers.AsNoTracking();
        if (noBuilding)
            query = query.Where(c => c.HomeBuildingId == null);
        if (telegram)
            query = query.Where(c => c.User != null && c.User.IsActive && c.User.TelegramChatId != null && c.User.NotifyByTelegram);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var text = search.Trim();
            var digits = new string(text.Where(char.IsDigit).ToArray());
            query = query.Where(c => EF.Functions.ILike(c.FullName, "%" + text + "%")
                                     || (digits.Length >= 3 && c.Phone.Contains(digits)));
        }

        var rows = query.Select(c => new
        {
            C = c,
            IsBuyer = c.Deals.Any()
                      || db.Bookings.Any(b => b.CustomerId == c.Id)
                      || db.Leads.Any(l => l.OrganizationId == c.OrganizationId && l.Phone == c.Phone)
        });
        rows = segment?.Trim().ToLowerInvariant() switch
        {
            CustomerSegments.New => rows.Where(r => !r.IsBuyer),
            CustomerSegments.Buyers => rows.Where(r => r.IsBuyer),
            null or "" => rows,
            _ => throw new BusinessRuleException("Вкладка клиентов — new или buyers")
        };

        return rows.OrderByDescending(r => r.C.CreatedAt).ThenBy(r => r.C.Id)
            .Select(r => new CustomerListItem(r.C.Id, r.C.FullName, r.C.Phone, r.C.Email, r.C.CreatedAt, r.C.Deals.Count, r.C.HomeBuildingId,
                r.IsBuyer, r.C.ManagerId, db.Users.Where(u => u.Id == r.C.ManagerId).Select(u => u.FullName).FirstOrDefault()));
    }

    public async Task<byte[]> ExportAsync(string? search, string? segment, bool noBuilding, CancellationToken ct = default)
    {
        var items = await ListQuery(search, false, noBuilding, segment).Take(10_000).ToListAsync(ct);
        var buildings = await db.Buildings.AsNoTracking().Select(b => new { b.Id, b.NameRu }).ToDictionaryAsync(b => b.Id, b => b.NameRu, ct);
        var now = DateTime.UtcNow;

        using var workbook = new XLWorkbook();
        var sheet = workbook.Worksheets.Add(segment == CustomerSegments.New ? "Новые" : segment == CustomerSegments.Buyers ? "Покупатели" : "Клиенты");
        string[] headers = ["ФИО", "Телефон", "Почта", "Дом", "Сделок", "Дата регистрации", "Дней без контакта", "Ответственный"];
        for (var i = 0; i < headers.Length; i++)
            sheet.Cell(1, i + 1).Value = headers[i];
        sheet.Range(1, 1, 1, headers.Length).Style.Font.Bold = true;
        var row = 2;
        foreach (var c in items)
        {
            sheet.Cell(row, 1).Value = c.FullName;
            sheet.Cell(row, 2).Value = c.Phone;
            sheet.Cell(row, 3).Value = c.Email ?? "";
            sheet.Cell(row, 4).Value = c.HomeBuildingId is { } b && buildings.TryGetValue(b, out var name) ? name : "Без дома";
            sheet.Cell(row, 5).Value = c.DealsCount;
            sheet.Cell(row, 6).Value = c.CreatedAt.AddHours(5);
            sheet.Cell(row, 6).Style.DateFormat.Format = "dd.MM.yyyy";
            if (!c.IsBuyer)
                sheet.Cell(row, 7).Value = (int)(now - c.CreatedAt).TotalDays;
            sheet.Cell(row, 8).Value = c.ManagerName ?? "";
            row++;
        }
        sheet.SheetView.FreezeRows(1);
        sheet.Columns(1, headers.Length).AdjustToContents();
        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

    // Ответственный за клиента: руководитель назначает любого активного сотрудника продаж своей организации,
    // менеджер — только себя («Взять себе»). Клиент остаётся во вкладке, где был: назначение — не активность покупателя.
    public async Task<CustomerResponse> SetManagerAsync(Guid id, SetCustomerManagerRequest request, CancellationToken ct = default)
    {
        var customer = await db.Customers.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException("Клиент не найден");
        if (request.ManagerId is { } managerId)
        {
            if (!currentUser.IsLeader && managerId != currentUser.UserId)
                throw new ForbiddenException("Менеджер может назначить ответственным только себя");
            var allowed = await (from u in db.Users
                                 join ur in db.UserRoles on u.Id equals ur.UserId
                                 join r in db.Roles on ur.RoleId equals r.Id
                                 where u.Id == managerId && u.IsActive && u.OrganizationId == customer.OrganizationId
                                       && (r.Name == RoleNames.Manager || r.Name == RoleNames.Owner || r.Name == RoleNames.ObjectAdmin)
                                 select u.Id).AnyAsync(ct);
            if (!allowed)
                throw new BusinessRuleException("Ответственным можно назначить только активного менеджера этого застройщика");
        }
        else if (!currentUser.IsLeader && customer.ManagerId is { } current && current != currentUser.UserId)
            throw new ForbiddenException("Снять чужого ответственного может только руководитель");

        if (customer.ManagerId == request.ManagerId)
            return ToResponse(customer);
        var before = new { customer.ManagerId };
        customer.ManagerId = request.ManagerId;
        audit.Record(nameof(Customer), customer.Id, "ManagerAssigned", before, new { customer.ManagerId }, customer.OrganizationId);
        await db.SaveChangesAsync(ct);
        return ToResponse(customer);
    }

    public async Task<CustomerResponse> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var customer = await db.Customers.AsNoTracking().FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException("Клиент не найден");
        return ToResponse(customer);
    }

    public async Task<CustomerResponse> CreateAsync(CreateCustomerRequest request, CancellationToken ct = default)
    {
        var phone = PhoneNumber.Normalize(request.Phone)
            ?? throw new BusinessRuleException("Неверный номер телефона");
        string? email = null;
        if (!string.IsNullOrWhiteSpace(request.Email))
            email = EmailAddress.Normalize(request.Email) ?? throw new BusinessRuleException("Неверный адрес почты");

        var organizationId = currentUser.OrganizationId
            ?? throw new BusinessRuleException("Выберите организацию: войдите как её владелец");

        // Дом клиента: указанный (если он доступен сотруднику) или единственный дом сотрудника.
        Guid? homeBuildingId = request.BuildingId ?? (currentUser.BuildingIds is [var single] ? single : null);
        if (homeBuildingId is { } buildingId && !await db.Buildings.AnyAsync(b => b.Id == buildingId, ct))
            throw new NotFoundException("Дом не найден");
        if (homeBuildingId is null && currentUser.BuildingIds is { Count: > 1 })
            throw new BusinessRuleException("Укажите дом, в котором заводите клиента");

        var customer = new Customer
        {
            OrganizationId = organizationId,
            HomeBuildingId = homeBuildingId,
            FullName = request.FullName.Trim(),
            Phone = phone,
            Email = email,
            PassportDataEncrypted = encryption.Encrypt(request.PassportData?.Trim())
        };
        db.Customers.Add(customer);

        if (request.LeadId is { } leadId)
            await ConvertLeadAsync(leadId, customer, ct);

        // Паспортные данные в аудит не попадают: там только факт их наличия.
        audit.Record(nameof(Customer), customer.Id, "Created", null,
            new { customer.FullName, customer.Phone, customer.Email, HasPassportData = customer.PassportDataEncrypted is not null });

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException e) when (e.IsUniqueViolation())
        {
            // Телефон уникален в пределах застройщика; клиента из чужого дома этот сотрудник может не видеть.
            throw new ConflictException("Клиент с таким телефоном уже есть у этого застройщика");
        }

        return ToResponse(customer);
    }

    public async Task<CustomerResponse> UpdateAsync(Guid id, UpdateCustomerRequest request, CancellationToken ct = default)
    {
        var customer = await db.Customers.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException("Клиент не найден");
        var name = request.FullName?.Trim();
        if (string.IsNullOrEmpty(name) || name.Length > 200)
            throw new BusinessRuleException("Имя — от 1 до 200 символов");
        var phone = PhoneNumber.Normalize(request.Phone)
            ?? throw new BusinessRuleException("Неверный номер телефона");
        string? email = null;
        if (!string.IsNullOrWhiteSpace(request.Email))
            email = EmailAddress.Normalize(request.Email) ?? throw new BusinessRuleException("Неверный адрес почты");
        if (customer.UserId is not null && (phone != customer.Phone || !string.Equals(email, customer.Email, StringComparison.OrdinalIgnoreCase)))
            throw new BusinessRuleException("У покупателя с кабинетом почту и телефон меняет он сам");

        var before = new { customer.FullName, customer.Phone, customer.Email, HasPassportData = customer.PassportDataEncrypted is not null };
        customer.FullName = name;
        customer.Phone = phone;
        customer.Email = email;
        customer.PassportDataEncrypted = encryption.Encrypt(request.PassportData?.Trim());
        // Паспортные данные в аудит не попадают: там только факт их наличия.
        audit.Record(nameof(Customer), customer.Id, "Updated", before,
            new { customer.FullName, customer.Phone, customer.Email, HasPassportData = customer.PassportDataEncrypted is not null });
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException e) when (e.IsUniqueViolation())
        {
            throw new ConflictException("Клиент с таким телефоном уже есть у этого застройщика");
        }

        return ToResponse(customer);
    }

    // Дом клиента выбирает владелец или руководитель дома: дом должен быть ему доступен (фильтр Buildings).
    // Руководитель части домов, переведя клиента в чужой дом, перестаёт его видеть — это ожидаемо.
    public async Task<CustomerResponse> SetBuildingAsync(Guid id, SetCustomerBuildingRequest request, CancellationToken ct = default)
    {
        var customer = await db.Customers.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException("Клиент не найден");
        var organizationId = await db.Buildings.Where(b => b.Id == request.BuildingId).Select(b => (Guid?)b.OrganizationId).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Дом не найден");
        if (organizationId != customer.OrganizationId)
            throw new NotFoundException("Дом не найден");
        if (customer.HomeBuildingId == request.BuildingId)
            return ToResponse(customer);

        var before = new { customer.HomeBuildingId };
        customer.HomeBuildingId = request.BuildingId;
        audit.Record(nameof(Customer), customer.Id, "HomeBuildingSet", before,
            new { customer.HomeBuildingId, Reason = "Manual" }, customer.OrganizationId);
        await db.SaveChangesAsync(ct);
        return ToResponse(customer);
    }

    private async Task ConvertLeadAsync(Guid leadId, Customer customer, CancellationToken ct)
    {
        var lead = await db.Leads.FirstOrDefaultAsync(l => l.Id == leadId, ct)
            ?? throw new NotFoundException("Заявка не найдена");

        var before = new { lead.Status };
        lead.Status = LeadStatus.Converted;
        audit.Record(nameof(Lead), lead.Id, "Converted", before, new { lead.Status, CustomerId = customer.Id });

        var bookings = await db.Bookings
            .Where(b => b.LeadId == leadId && b.Status == BookingStatus.Active)
            .ToListAsync(ct);
        foreach (var booking in bookings)
            booking.CustomerId = customer.Id;
    }

    private CustomerResponse ToResponse(Customer c) =>
        new(c.Id, c.FullName, c.Phone, c.Email, encryption.Decrypt(c.PassportDataEncrypted), c.UserId, c.CreatedAt, c.HomeBuildingId, c.ManagerId);
}
