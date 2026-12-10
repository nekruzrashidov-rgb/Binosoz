using System.Globalization;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Security;

namespace Sitora.Infrastructure.Services;

// Данные покупателя для документов, где он сторона (договор, расторжение, акт, справка): ФИО как в паспорте, паспорт
// (серия, номер, кем и когда выдан), дата рождения, адрес регистрации, телефон. Хранятся в карточке покупателя
// зашифрованными (Customer.IdentityEncrypted); видят и меняют Owner, ObjectAdmin, Manager, Accountant его дома и сам
// покупатель. Журнал — только какие поля изменились, без значений.
public class BuyerIdentityService(
    AppDbContext db,
    DealAccess access,
    ICurrentUser currentUser,
    EncryptionService encryption,
    IAuditService audit,
    INotificationSender notifications,
    TimeProvider time,
    ILogger<BuyerIdentityService> logger)
{
    public static readonly string[] Fields =
        ["fullName", "passportSeries", "passportNumber", "passportIssuedBy", "passportIssuedOn", "birthDate", "registrationAddress", "phone"];

    private record Stored(string? Series, string? Number, string? IssuedBy, DateOnly? IssuedOn, DateOnly? BirthDate, string? Address);

    private DateOnly Today => DushanbeTime.Today(time.GetUtcNow().UtcDateTime);

    // ---------- сотрудник по сделке ----------

    public async Task<BuyerIdentityResponse> GetForDealAsync(Guid dealId, CancellationToken ct)
    {
        var customer = await StaffCustomerAsync(dealId, tracking: false, ct);
        return Response(customer);
    }

    public async Task<BuyerIdentityResponse> SaveForDealAsync(Guid dealId, BuyerIdentityDto dto, CancellationToken ct)
    {
        var customer = await StaffCustomerAsync(dealId, tracking: true, ct);
        Apply(customer, dto);
        await db.SaveChangesAsync(ct);
        return Response(customer);
    }

    // «Проверьте паспортные данные»: уведомление в кабинет покупателя (если у него есть вход).
    public async Task RequestFromBuyerAsync(Guid dealId, CancellationToken ct)
    {
        var customer = await StaffCustomerAsync(dealId, tracking: false, ct);
        if (customer.UserId is null)
            throw new BusinessRuleException("У покупателя нет входа в кабинет — заполните данные вместе с ним");
        await NotifyAsync(customer.UserId, ct);
        audit.Record(nameof(Customer), customer.Id, "IdentityRequested", null, new { DealId = dealId }, customer.OrganizationId);
        await db.SaveChangesAsync(ct);
    }

    public async Task NotifyAsync(Guid? userId, CancellationToken ct)
    {
        if (userId is null)
            return;
        try
        {
            await notifications.SendAsync(userId,
                "Проверьте паспортные данные для документов: Кабинет → Настройки → «Паспортные данные». Шумо: Кабинет → Танзимот → «Маълумоти шиноснома».",
                ct);
        }
        catch (Exception e)
        {
            logger.LogError(e, "Не удалось попросить покупателя проверить паспортные данные");
        }
    }

    private async Task<Customer> StaffCustomerAsync(Guid dealId, bool tracking, CancellationToken ct)
    {
        // Паспорт видят только продажи, бухгалтерия и руководители дома; создатель платформы — только «войдя как владелец».
        var allowed = currentUser.IsInRole(RoleNames.Manager) || currentUser.IsInRole(RoleNames.Accountant)
                      || currentUser.IsInRole(RoleNames.Owner) || currentUser.IsInRole(RoleNames.ObjectAdmin);
        if (!allowed || !await access.CanViewAsync(dealId, ct))
            throw new NotFoundException("Сделка не найдена");
        var customerId = await db.Deals.Where(d => d.Id == dealId).Select(d => d.CustomerId).SingleAsync(ct);
        var query = db.Customers.IgnoreQueryFilters();
        return await (tracking ? query : query.AsNoTracking()).SingleAsync(c => c.Id == customerId, ct);
    }

    // ---------- сотрудник по карточке клиента (новый покупатель при переуступке) ----------

    public async Task<BuyerIdentityResponse> GetForCustomerAsync(Guid customerId, CancellationToken ct) =>
        Response(await StaffCardAsync(customerId, tracking: false, ct));

    public async Task<BuyerIdentityResponse> SaveForCustomerAsync(Guid customerId, BuyerIdentityDto dto, CancellationToken ct)
    {
        var customer = await StaffCardAsync(customerId, tracking: true, ct);
        Apply(customer, dto);
        await db.SaveChangesAsync(ct);
        return Response(customer);
    }

    private async Task<Customer> StaffCardAsync(Guid customerId, bool tracking, CancellationToken ct)
    {
        var allowed = currentUser.IsInRole(RoleNames.Manager) || currentUser.IsInRole(RoleNames.Accountant)
                      || currentUser.IsInRole(RoleNames.Owner) || currentUser.IsInRole(RoleNames.ObjectAdmin);
        // Карточка — через фильтр доступа сотрудника (своя организация и дома).
        var query = tracking ? db.Customers : db.Customers.AsNoTracking();
        return (allowed ? await query.FirstOrDefaultAsync(c => c.Id == customerId, ct) : null)
               ?? throw new NotFoundException("Клиент не найден");
    }

    // ---------- покупатель в кабинете ----------

    public async Task<BuyerIdentityResponse> GetMineAsync(CancellationToken ct)
    {
        var cards = await MyCardsAsync(tracking: false, ct);
        return cards.Count == 0 ? new BuyerIdentityResponse(Empty, Fields, null) : Response(cards[0]);
    }

    // Один человек — одни паспортные данные: меняются во всех его карточках (у разных застройщиков).
    public async Task<BuyerIdentityResponse> SaveMineAsync(BuyerIdentityDto dto, CancellationToken ct)
    {
        var cards = await MyCardsAsync(tracking: true, ct);
        if (cards.Count == 0)
            throw new BusinessRuleException("Карточки покупателя пока нет: она появится после брони или сделки");
        foreach (var card in cards)
            Apply(card, dto);
        await db.SaveChangesAsync(ct);
        return Response(cards[0]);
    }

    private async Task<List<Customer>> MyCardsAsync(bool tracking, CancellationToken ct)
    {
        var userId = currentUser.UserId ?? throw new UnauthorizedException("Требуется вход");
        var query = db.Customers.IgnoreQueryFilters().Where(c => c.UserId == userId).OrderByDescending(c => c.IdentityUpdatedAt).ThenBy(c => c.CreatedAt);
        return await (tracking ? query : query.AsNoTracking()).ToListAsync(ct);
    }

    // ---------- для документов ----------

    // Данные покупателя для документа; null — чего-то не хватает (список — в Missing).
    public async Task<(BuyerIdentityDto Identity, IReadOnlyList<string> Missing)> LoadAsync(Guid customerId, CancellationToken ct)
    {
        var customer = await db.Customers.IgnoreQueryFilters().AsNoTracking().SingleAsync(c => c.Id == customerId, ct);
        var dto = ToDto(customer);
        return (dto, Missing(dto));
    }

    public static string PassportLine(BuyerIdentityDto i, string lang) =>
        lang == "tg"
            ? $"силсила {i.PassportSeries}, рақам {i.PassportNumber}, дода шуд: {i.PassportIssuedBy}, {i.PassportIssuedOn:dd.MM.yyyy}"
            : $"серия {i.PassportSeries} № {i.PassportNumber}, выдан {i.PassportIssuedBy} {i.PassportIssuedOn:dd.MM.yyyy}";

    // ---------- внутреннее ----------

    private static readonly BuyerIdentityDto Empty = new(null, null, null, null, null, null, null, null);

    private BuyerIdentityDto ToDto(Customer c)
    {
        Stored? s = null;
        var json = encryption.Decrypt(c.IdentityEncrypted);
        if (!string.IsNullOrEmpty(json))
            s = JsonSerializer.Deserialize<Stored>(json);
        return new BuyerIdentityDto(c.FullName, s?.Series, s?.Number, s?.IssuedBy, s?.IssuedOn, s?.BirthDate, s?.Address, c.Phone);
    }

    private BuyerIdentityResponse Response(Customer c)
    {
        var dto = ToDto(c);
        return new BuyerIdentityResponse(dto, Missing(dto), c.IdentityUpdatedAt);
    }

    public static IReadOnlyList<string> Missing(BuyerIdentityDto d)
    {
        var missing = new List<string>();
        if (string.IsNullOrWhiteSpace(d.FullName) || d.FullName.Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries).Length < 2) missing.Add("fullName");
        if (string.IsNullOrWhiteSpace(d.PassportSeries)) missing.Add("passportSeries");
        if (string.IsNullOrWhiteSpace(d.PassportNumber)) missing.Add("passportNumber");
        if (string.IsNullOrWhiteSpace(d.PassportIssuedBy)) missing.Add("passportIssuedBy");
        if (d.PassportIssuedOn is null) missing.Add("passportIssuedOn");
        if (d.BirthDate is null) missing.Add("birthDate");
        if (string.IsNullOrWhiteSpace(d.RegistrationAddress)) missing.Add("registrationAddress");
        if (string.IsNullOrWhiteSpace(d.Phone)) missing.Add("phone");
        return missing;
    }

    // Все поля обязательны; сохраняются в карточку (ФИО и телефон — в её столбцы, остальное — шифрованным JSON).
    private void Apply(Customer customer, BuyerIdentityDto dto)
    {
        var name = Clean(dto.FullName, 200, "ФИО");
        var series = Clean(dto.PassportSeries, 10, "Серия паспорта");
        var number = Clean(dto.PassportNumber, 20, "Номер паспорта");
        var issuedBy = Clean(dto.PassportIssuedBy, 200, "Кем выдан паспорт");
        var address = Clean(dto.RegistrationAddress, 300, "Адрес регистрации");
        var phone = PhoneNumber.Normalize(dto.Phone ?? "") ?? throw new BusinessRuleException("Неверный номер телефона");
        var missing = Missing(dto with { FullName = name, PassportSeries = series, PassportNumber = number, PassportIssuedBy = issuedBy, RegistrationAddress = address, Phone = phone });
        if (missing.Count > 0)
        {
            var error = new BusinessRuleException("Заполните данные покупателя: " + string.Join(", ", missing.Select(Label)));
            error.Extensions["missing"] = missing;
            throw error;
        }
        if (dto.BirthDate > Today.AddYears(-14) || dto.BirthDate < new DateOnly(1900, 1, 1))
            throw new BusinessRuleException("Проверьте дату рождения");
        if (dto.PassportIssuedOn > Today || dto.PassportIssuedOn < dto.BirthDate)
            throw new BusinessRuleException("Проверьте дату выдачи паспорта");

        var before = ToDto(customer);
        var stored = new Stored(series, number, issuedBy, dto.PassportIssuedOn, dto.BirthDate, address);
        var changed = Changed(before, new BuyerIdentityDto(name, series, number, issuedBy, dto.PassportIssuedOn, dto.BirthDate, address, phone));
        if (changed.Count == 0)
            return;

        customer.FullName = name!;
        customer.Phone = phone;
        customer.IdentityEncrypted = encryption.Encrypt(JsonSerializer.Serialize(stored));
        // Прежнее поле «паспорт» (договоры из шаблонов, {{buyer.passport}}) — той же строкой.
        customer.PassportDataEncrypted = encryption.Encrypt(PassportLine(new BuyerIdentityDto(name, series, number, issuedBy, dto.PassportIssuedOn, null, null, null), "ru"));
        customer.IdentityUpdatedAt = time.GetUtcNow().UtcDateTime;
        audit.Record(nameof(Customer), customer.Id, "IdentityUpdated", null,
            new { Changed = changed, By = currentUser.IsInRole(RoleNames.Customer) ? "customer" : "staff" }, customer.OrganizationId);
    }

    private static List<string> Changed(BuyerIdentityDto a, BuyerIdentityDto b)
    {
        var changed = new List<string>();
        if (a.FullName != b.FullName) changed.Add("fullName");
        if (a.PassportSeries != b.PassportSeries) changed.Add("passportSeries");
        if (a.PassportNumber != b.PassportNumber) changed.Add("passportNumber");
        if (a.PassportIssuedBy != b.PassportIssuedBy) changed.Add("passportIssuedBy");
        if (a.PassportIssuedOn != b.PassportIssuedOn) changed.Add("passportIssuedOn");
        if (a.BirthDate != b.BirthDate) changed.Add("birthDate");
        if (a.RegistrationAddress != b.RegistrationAddress) changed.Add("registrationAddress");
        if (a.Phone != b.Phone) changed.Add("phone");
        return changed;
    }

    public static string Label(string key) => key switch
    {
        "fullName" => "ФИО полностью",
        "passportSeries" => "серия паспорта",
        "passportNumber" => "номер паспорта",
        "passportIssuedBy" => "кем выдан паспорт",
        "passportIssuedOn" => "дата выдачи паспорта",
        "birthDate" => "дата рождения",
        "registrationAddress" => "адрес регистрации",
        "phone" => "телефон",
        _ => key
    };

    private static string? Clean(string? value, int max, string field)
    {
        var text = value?.Trim();
        if (string.IsNullOrEmpty(text))
            return null;
        text = string.Join(' ', text.Split(' ', StringSplitOptions.RemoveEmptyEntries));
        if (text.Length > max)
            throw new BusinessRuleException($"{field} — не длиннее {max} символов");
        return text;
    }
}
