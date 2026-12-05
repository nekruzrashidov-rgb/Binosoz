using System.Security.Cryptography;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.DTOs.Wallets;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Security;

namespace Sitora.Infrastructure.Services;

// Демонстрационный кошелёк покупателя. Полные данные карты — только после 4-значного кода кошелька; 5 ошибок — блокировка
// на 15 минут (те же числа, что у кода входа: IdentityOptions.Lockout). Сотрудникам — маска и баланс.
// В журнал номер карты, CVV и код не пишутся.
public class WalletService(
    AppDbContext db,
    ICurrentUser currentUser,
    IAuditService audit,
    EncryptionService encryption,
    IPasswordHasher<AppUser> hasher,
    IOptions<IdentityOptions> identityOptions,
    IPaymentGateway gateway,
    IOnlinePaymentService online,
    IHostEnvironment environment,
    IConfiguration configuration,
    TimeProvider timeProvider) : IWalletService
{
    public const string InvalidPinPrefix = "Неверный код кошелька. Осталось попыток: ";
    public const string PinLockedPrefix = "Кошелёк временно заблокирован. Минут до разблокировки: ";
    public const string WalletNotFound = "Кошелёк не найден";
    public const string PinNotSet = "Сначала задайте код кошелька";
    public const string PinAlreadySet = "Код кошелька уже задан";
    public const string NotEnoughMoney = "На кошельке недостаточно средств";
    public const string WrongCurrency = "Валюта договора не совпадает с валютой кошелька";
    public const string PaymentFailed = "Оплата с кошелька не прошла. Средства возвращены на кошелёк";
    private const string DealNotFound = "Сделка не найдена";

    // Демо-средства нового кошелька — только при включённом тестовом банке (показ): настоящим покупателям деньги не выдумываем.
    public const decimal DemoStartBalance = 50_000m;
    private const int CardYears = 3;
    private const string CardPrefix = "5440";
    private static readonly AppUser HashOwner = new();

    private bool CanPay => gateway is MockPaymentGateway && TestBank.IsEnabled(environment, configuration);
    private DateTime Now => timeProvider.GetUtcNow().UtcDateTime;

    public async Task<WalletResponse> GetMineAsync(CancellationToken ct = default) =>
        await ToResponseAsync(await GetOrCreateIdAsync(ct), ct);

    public async Task<WalletResponse> SetPinAsync(string? pin, CancellationToken ct = default)
    {
        if (WalletPinRules.Check(pin) is { } error)
            throw new BusinessRuleException(error);
        var id = await GetOrCreateIdAsync(ct);
        await using (var transaction = await db.Database.BeginTransactionAsync(ct))
        {
            var wallet = await LockAsync(id, ct);
            if (wallet.PinHash is not null)
                throw new ConflictException(PinAlreadySet);
            wallet.PinHash = hasher.HashPassword(HashOwner, pin!);
            Record(wallet, "WalletPinSet");
            await db.SaveChangesAsync(ct);
            await transaction.CommitAsync(ct);
        }
        return await ToResponseAsync(id, ct);
    }

    // История: списания и возвраты этого кошелька, новые сверху (не больше 50). Просмотр карты и код — не операции.
    public async Task<IReadOnlyList<WalletOperation>> OperationsAsync(CancellationToken ct = default)
    {
        var id = await GetOrCreateIdAsync(ct);
        var rows = await db.AuditLogs.AsNoTracking().IgnoreQueryFilters()
            .Where(a => a.Entity == nameof(Wallet) && a.EntityId == id && (a.Action == "WalletDebited" || a.Action == "WalletReturned"))
            .OrderByDescending(a => a.At).Take(50)
            .Select(a => new { a.At, a.Action, a.Before, a.After })
            .ToListAsync(ct);
        return rows.Select(r =>
        {
            var before = ReadBalance(r.Before, out _);
            var after = ReadBalance(r.After, out var currency);
            return new WalletOperation(r.At, r.Action == "WalletDebited" ? "Debit" : "Return", after - before, after, currency);
        }).ToList();
    }

    private static decimal ReadBalance(string? json, out Currency currency)
    {
        currency = Currency.TJS;
        if (string.IsNullOrEmpty(json))
            return 0m;
        using var doc = System.Text.Json.JsonDocument.Parse(json);
        var root = doc.RootElement;
        if (root.TryGetProperty("Currency", out var c) && c.ValueKind == System.Text.Json.JsonValueKind.String && Enum.TryParse<Currency>(c.GetString(), out var parsed))
            currency = parsed;
        else if (root.TryGetProperty("Currency", out c) && c.ValueKind == System.Text.Json.JsonValueKind.Number)
            currency = (Currency)c.GetInt32();
        return root.TryGetProperty("Balance", out var b) && b.ValueKind == System.Text.Json.JsonValueKind.Number ? b.GetDecimal() : 0m;
    }

    public async Task<WalletCardResponse> RevealAsync(string? pin, CancellationToken ct = default)
    {
        var wallet = await VerifyPinAsync(await GetOrCreateIdAsync(ct), pin, "WalletCardViewed", ct);
        return new WalletCardResponse(wallet.CardNumberFull, wallet.ExpiryMonth, wallet.ExpiryYear, encryption.Decrypt(wallet.CvvEncrypted)!);
    }

    // Оплата ближайшего платежа кодом кошелька. Логика платежей прежняя: попытка и результат — через тестовый банк
    // (OnlinePaymentService → PaymentService), кошелёк лишь заменяет страницу банка и списывает демо-баланс.
    public async Task<OnlinePaymentStatusResponse> PayAsync(WalletPayRequest request, CancellationToken ct = default)
    {
        if (!CanPay)
            throw new NotFoundException(WalletNotFound);
        var id = await GetOrCreateIdAsync(ct);
        var place = await db.Wallets.AsNoTracking().Where(w => w.Id == id).Select(w => new { w.OrganizationId, w.Currency }).SingleAsync(ct);
        var deal = await db.Deals.AsNoTracking()
            .Where(d => d.Id == request.DealId && d.Customer.UserId == currentUser.UserId && d.Customer.OrganizationId == place.OrganizationId)
            .Select(d => new { d.Currency }).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException(DealNotFound);
        if (deal.Currency != place.Currency)
            throw new BusinessRuleException(WrongCurrency);

        await VerifyPinAsync(id, request.Pin, null, ct);
        var attempt = await online.InitiateAsync(request.DealId, new InitiatePaymentRequest(request.Amount), ct);
        if (!await DebitAsync(id, attempt, ct))
        {
            await online.SimulateAsync(new SimulatePaymentRequest(attempt.GatewayPaymentId, false), ct);
            await online.GetStatusAsync(request.DealId, attempt.GatewayPaymentId, ct);
            throw new BusinessRuleException(NotEnoughMoney);
        }

        try
        {
            await online.SimulateAsync(new SimulatePaymentRequest(attempt.GatewayPaymentId, true), ct);
            await online.GetStatusAsync(request.DealId, attempt.GatewayPaymentId, ct);
        }
        catch
        {
            // Обрыв посередине: вернуть деньги, только если платёж по графику так и не появился.
            await ReturnIfNotPaidAsync(id, attempt);
            throw;
        }
        if (await ReturnIfNotPaidAsync(id, attempt))
            throw new BusinessRuleException(PaymentFailed);
        return await online.GetStatusAsync(request.DealId, attempt.GatewayPaymentId, ct);
    }

    public async Task<PagedResult<WalletListItem>> ListAsync(string? search, int page, int pageSize, CancellationToken ct = default)
    {
        var p = PageRequest.Normalize(page, pageSize);
        var query = db.Wallets.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var text = "%" + search.Trim() + "%";
            query = query.Where(w => EF.Functions.ILike(w.Customer.FullName, text));
        }

        var total = await query.CountAsync(ct);
        var rows = await query.OrderByDescending(w => w.LastOperationAt ?? w.CreatedAt).ThenBy(w => w.Id)
            .Skip(p.Skip).Take(p.PageSize)
            .Select(w => new { w.Id, w.CustomerId, w.Customer.FullName, w.CardNumberFull, w.Balance, w.Currency, w.LastOperationAt, w.CreatedAt })
            .ToListAsync(ct);

        // Чужие дома клиента (у админа объекта) отсекает фильтр Deal.
        var customerIds = rows.Select(w => w.CustomerId).ToList();
        var deals = await db.Deals.AsNoTracking()
            .Where(d => customerIds.Contains(d.CustomerId) && d.Stage != DealStage.Cancelled)
            .OrderByDescending(d => d.CreatedAt)
            .Select(d => new
            {
                d.Id, d.CustomerId, d.Apartment.Floor.Building.NameRu, d.Apartment.Floor.Building.NameTg,
                d.Apartment.Number, d.Apartment.Floor.Building.BlockCode, d.Apartment.Kind
            })
            .ToListAsync(ct);
        var tg = System.Globalization.CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "tg";
        var byCustomer = deals.ToLookup(d => d.CustomerId, d => new WalletDealItem(d.Id,
            tg && !string.IsNullOrWhiteSpace(d.NameTg) ? d.NameTg : d.NameRu, d.Number, d.BlockCode, d.Kind));
        var items = rows.Select(w => new WalletListItem(w.Id, w.CustomerId, w.FullName, Mask(w.CardNumberFull), w.Balance, w.Currency,
            w.LastOperationAt, w.CreatedAt, byCustomer[w.CustomerId].ToList())).ToList();
        return new PagedResult<WalletListItem>(items, p.Page, p.PageSize, total);
    }

    // ---------- код кошелька ----------

    // Верный код сбрасывает счётчик ошибок, неверный — увеличивает; строка заблокирована, поэтому параллельный перебор
    // не обойдёт лимит. successAction — что записать в журнал вместе с проверкой.
    private async Task<Wallet> VerifyPinAsync(Guid id, string? pin, string? successAction, CancellationToken ct)
    {
        var lockout = identityOptions.Value.Lockout;
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        var wallet = await LockAsync(id, ct);
        if (wallet.PinHash is null)
            throw new ConflictException(PinNotSet);
        if (wallet.LockedUntil is { } locked && locked > Now)
            throw Locked(locked);

        if (hasher.VerifyHashedPassword(HashOwner, wallet.PinHash, pin ?? "") == PasswordVerificationResult.Failed)
        {
            wallet.FailedPinAttempts++;
            var left = lockout.MaxFailedAccessAttempts - wallet.FailedPinAttempts;
            var isLocked = left <= 0;
            if (isLocked)
            {
                // Как у Identity: блокировка на 15 минут, счётчик начинается заново.
                wallet.LockedUntil = Now.Add(lockout.DefaultLockoutTimeSpan);
                wallet.FailedPinAttempts = 0;
            }
            Record(wallet, isLocked ? "WalletPinLocked" : "WalletPinFailed");
            await db.SaveChangesAsync(ct);
            await transaction.CommitAsync(ct);
            if (isLocked)
                throw Locked(wallet.LockedUntil!.Value);
            // Не 401: вход в кабинет действует, неверен только код кошелька.
            var e = new BusinessRuleException(InvalidPinPrefix + left);
            e.Extensions["attemptsLeft"] = left;
            throw e;
        }

        wallet.FailedPinAttempts = 0;
        wallet.LockedUntil = null;
        if (successAction is not null)
            Record(wallet, successAction);
        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return wallet;
    }

    private TooManyRequestsException Locked(DateTime until)
    {
        var seconds = Math.Max(1, (int)Math.Ceiling((until - Now).TotalSeconds));
        var e = new TooManyRequestsException(PinLockedPrefix + (int)Math.Ceiling(seconds / 60.0));
        e.Extensions["lockedUntil"] = DateTime.SpecifyKind(until, DateTimeKind.Utc);
        e.Extensions["retryAfterSeconds"] = seconds;
        return e;
    }

    // ---------- баланс ----------

    private async Task<bool> DebitAsync(Guid id, InitiatePaymentResponse attempt, CancellationToken ct)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        var wallet = await LockAsync(id, ct);
        if (wallet.Balance < attempt.Amount)
            return false;
        ChangeBalance(wallet, -attempt.Amount, "WalletDebited", attempt);
        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return true;
    }

    // true — платёж по графику не записан, деньги вернулись на кошелёк. Без токена запроса: возврат не должен оборваться.
    private async Task<bool> ReturnIfNotPaidAsync(Guid id, InitiatePaymentResponse attempt)
    {
        db.ChangeTracker.Clear();
        if (await db.OnlinePayments.AnyAsync(p => p.GatewayPaymentId == attempt.GatewayPaymentId && p.PaymentId != null))
            return false;
        await using var transaction = await db.Database.BeginTransactionAsync();
        ChangeBalance(await LockAsync(id, CancellationToken.None), attempt.Amount, "WalletReturned", attempt);
        await db.SaveChangesAsync();
        await transaction.CommitAsync();
        return true;
    }

    private void ChangeBalance(Wallet wallet, decimal amount, string action, InitiatePaymentResponse attempt)
    {
        var before = wallet.Balance;
        wallet.Balance += amount;
        wallet.LastOperationAt = Now;
        audit.Record(nameof(Wallet), wallet.Id, action, new { Balance = before },
            new { wallet.Balance, wallet.Currency, attempt.GatewayPaymentId }, wallet.OrganizationId);
    }

    // ---------- кошелёк ----------

    // Кошелёк один на карточку клиента. У покупателя нескольких застройщиков — уже открытый, иначе по последней сделке.
    private async Task<Guid> GetOrCreateIdAsync(CancellationToken ct)
    {
        var userId = currentUser.UserId ?? throw new UnauthorizedException("Требуется вход");
        if (await FindIdAsync(userId, ct) is { } existing)
            return existing;

        var customer = await db.Deals.AsNoTracking().Where(d => d.Customer.UserId == userId)
                .OrderBy(d => d.Stage == DealStage.Cancelled).ThenByDescending(d => d.CreatedAt)
                .Select(d => new { Id = d.CustomerId, d.Customer.OrganizationId }).FirstOrDefaultAsync(ct)
            ?? await db.Customers.AsNoTracking().Where(c => c.UserId == userId).OrderBy(c => c.CreatedAt)
                .Select(c => new { c.Id, c.OrganizationId }).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException(WalletNotFound);

        var today = DushanbeTime.Today(Now);
        var wallet = new Wallet
        {
            CustomerId = customer.Id,
            OrganizationId = customer.OrganizationId,
            CardNumberFull = NewCardNumber(),
            ExpiryMonth = today.Month,
            ExpiryYear = today.Year + CardYears,
            CvvEncrypted = encryption.Encrypt(RandomNumberGenerator.GetInt32(0, 1000).ToString("D3"))!,
            Balance = CanPay ? DemoStartBalance : 0m
        };
        db.Wallets.Add(wallet);
        audit.Record(nameof(Wallet), wallet.Id, "Created", null,
            new { wallet.CustomerId, Card = Mask(wallet.CardNumberFull), wallet.Balance, wallet.Currency }, wallet.OrganizationId);
        try
        {
            await db.SaveChangesAsync(ct);
            return wallet.Id;
        }
        catch (DbUpdateException e) when (e.IsUniqueViolation())
        {
            // Второе одновременное первое открытие: кошелёк уже создан.
            db.ChangeTracker.Clear();
            return await FindIdAsync(userId, ct) ?? throw new NotFoundException(WalletNotFound);
        }
    }

    private async Task<Guid?> FindIdAsync(Guid userId, CancellationToken ct) =>
        await db.Wallets.AsNoTracking().Where(w => w.Customer.UserId == userId).OrderBy(w => w.CreatedAt)
            .Select(w => (Guid?)w.Id).FirstOrDefaultAsync(ct);

    // Строка кошелька до конца транзакции; уже отслеживаемая копия перечитывается — в ней мог остаться прежний баланс.
    private async Task<Wallet> LockAsync(Guid id, CancellationToken ct)
    {
        var rows = await db.Wallets.FromSql($"SELECT * FROM \"Wallets\" WHERE \"Id\" = {id} FOR UPDATE").IgnoreQueryFilters().ToListAsync(ct);
        var wallet = rows.SingleOrDefault() ?? throw new NotFoundException(WalletNotFound);
        await db.Entry(wallet).ReloadAsync(ct);
        return wallet;
    }

    private async Task<WalletResponse> ToResponseAsync(Guid id, CancellationToken ct)
    {
        var w = await db.Wallets.AsNoTracking().Where(x => x.Id == id).Select(x => new { Wallet = x, x.Customer.FullName }).SingleAsync(ct);
        var locked = w.Wallet.LockedUntil > Now ? w.Wallet.LockedUntil : null;
        return new WalletResponse(Mask(w.Wallet.CardNumberFull), w.Wallet.ExpiryMonth, w.Wallet.ExpiryYear, w.FullName, w.Wallet.Balance,
            w.Wallet.Currency, w.Wallet.PinHash is not null, locked, w.Wallet.LastOperationAt, CanPay);
    }

    private void Record(Wallet wallet, string action) =>
        audit.Record(nameof(Wallet), wallet.Id, action, null, null, wallet.OrganizationId);

    public static string Mask(string number) => $"{number[..4]} •••• •••• {number[^4..]}";

    // Случайный номер с неверной контрольной цифрой: с настоящей картой он совпасть не может.
    private static string NewCardNumber()
    {
        var number = CardPrefix + RandomNumberGenerator.GetString("0123456789", 12);
        return IsLuhnValid(number) ? number[..^1] + (char)('0' + (number[^1] - '0' + 1) % 10) : number;
    }

    public static bool IsLuhnValid(string number)
    {
        var sum = 0;
        for (var i = 0; i < number.Length; i++)
        {
            var digit = number[^(i + 1)] - '0';
            if (i % 2 == 1 && (digit *= 2) > 9)
                digit -= 9;
            sum += digit;
        }
        return sum % 10 == 0;
    }
}
