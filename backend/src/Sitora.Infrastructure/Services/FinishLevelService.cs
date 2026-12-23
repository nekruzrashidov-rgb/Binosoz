using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// Уровни отделки дома (XONAI_MAN PR 3): ведёт застройщик (контент, владелец, руководитель объекта) в CRM «Дом → Отделка»;
// сайт показывает активные уровни опубликованного дома. Каждое изменение — в AuditLog; фото — в IFileStorage.
public class FinishLevelService(
    AppDbContext db,
    ICurrentUser currentUser,
    IAuditService audit,
    IFileStorage storage,
    CatalogCache cache,
    TimeProvider timeProvider)
{
    public const string NotFound = "Уровень отделки не найден";
    public const string CodeTaken = "Уровень с таким кодом в этом доме уже есть";
    public const string InvalidCode = "Код уровня — латинские буквы, цифры, дефис, до 32 символов";
    public const long MaxImageSize = 5 * 1024 * 1024;

    private bool PublicOnly => currentUser.OrganizationId is null || currentUser.IsInRole(RoleNames.Customer);

    private static string Lang => CultureInfo.CurrentUICulture.TwoLetterISOLanguageName switch { "tg" => "tg", "en" => "en", _ => "ru" };

    public async Task<IReadOnlyList<FinishLevelResponse>> ListAsync(Guid buildingId, CancellationToken ct = default)
    {
        var publicOnly = PublicOnly;
        if (!await db.Buildings.AnyAsync(b => b.Id == buildingId && b.Organization.IsActive && (!publicOnly || b.IsPublished), ct))
            throw new NotFoundException("Дом не найден");
        var levels = await db.FinishLevels.AsNoTracking()
            .Where(f => f.BuildingId == buildingId && (!publicOnly || f.IsActive))
            .OrderBy(f => f.SortOrder).ThenBy(f => f.NameRu)
            .ToListAsync(ct);
        return levels.Select(ToResponse).ToList();
    }

    public async Task<FinishLevelResponse> CreateAsync(Guid buildingId, SaveFinishLevelRequest request, CancellationToken ct = default)
    {
        var building = await db.Buildings.FirstOrDefaultAsync(b => b.Id == buildingId, ct) ?? throw new NotFoundException("Дом не найден");
        var level = new FinishLevel { BuildingId = building.Id };
        Apply(level, request);
        await EnsureCodeFreeAsync(building.Id, level.Code, null, ct);
        db.FinishLevels.Add(level);
        audit.Record(nameof(FinishLevel), level.Id, "Created", null, Snapshot(level), building.OrganizationId);
        await SaveAsync(ct);
        return ToResponse(level);
    }

    public async Task<FinishLevelResponse> UpdateAsync(Guid id, SaveFinishLevelRequest request, CancellationToken ct = default)
    {
        var level = await db.FinishLevels.FirstOrDefaultAsync(f => f.Id == id, ct) ?? throw new NotFoundException(NotFound);
        var before = Snapshot(level);
        Apply(level, request);
        await EnsureCodeFreeAsync(level.BuildingId, level.Code, level.Id, ct);
        audit.Record(nameof(FinishLevel), level.Id, "Updated", before, Snapshot(level));
        await SaveAsync(ct);
        return ToResponse(level);
    }

    public async Task<FinishLevelResponse> UploadImageAsync(Guid id, string fileName, long length, Stream content, CancellationToken ct = default)
    {
        var level = await db.FinishLevels.FirstOrDefaultAsync(f => f.Id == id, ct) ?? throw new NotFoundException(NotFound);
        var (buffer, contentType, extension) = await FileTypes.ReadCheckedAsync(FileTypes.Images, fileName, length, content, MaxImageSize, "PNG, JPG", ct);
        await using var _ = buffer;
        var oldKey = level.ImageFileKey;
        var version = timeProvider.GetUtcNow().ToUnixTimeSeconds();
        var key = $"finish/{level.BuildingId:N}/{level.Id:N}-{version}{extension}";
        await storage.SaveAsync(key, buffer, ct);
        (level.ImageFileKey, level.ImageContentType, level.ImageVersion) = (key, contentType, version);
        audit.Record(nameof(FinishLevel), level.Id, "ImageUploaded", null, new { level.ImageVersion });
        try
        {
            await SaveAsync(ct);
        }
        catch
        {
            await storage.DeleteAsync(key, CancellationToken.None);
            throw;
        }
        if (oldKey is not null)
            await storage.DeleteAsync(oldKey, CancellationToken.None);
        return ToResponse(level);
    }

    public async Task<FinishLevelResponse> DeleteImageAsync(Guid id, CancellationToken ct = default)
    {
        var level = await db.FinishLevels.FirstOrDefaultAsync(f => f.Id == id, ct) ?? throw new NotFoundException(NotFound);
        var oldKey = level.ImageFileKey;
        (level.ImageFileKey, level.ImageContentType, level.ImageVersion) = (null, null, null);
        audit.Record(nameof(FinishLevel), level.Id, "ImageDeleted", null, null);
        await SaveAsync(ct);
        if (oldKey is not null)
            await storage.DeleteAsync(oldKey, CancellationToken.None);
        return ToResponse(level);
    }

    // Фото уровня для сайта: только активный уровень опубликованного дома (сотруднику — любой свой).
    public async Task<FinishImageFile> OpenImageAsync(Guid id, CancellationToken ct = default)
    {
        var publicOnly = PublicOnly;
        var image = await db.FinishLevels.AsNoTracking()
            .Where(f => f.Id == id && f.ImageFileKey != null && (!publicOnly || (f.IsActive && f.Building.IsPublished && f.Building.Organization.IsActive)))
            .Select(f => new { f.ImageFileKey, f.ImageContentType })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException(NotFound);
        return new FinishImageFile(await storage.OpenReadAsync(image.ImageFileKey!, ct), image.ImageContentType ?? "image/jpeg");
    }

    private static void Apply(FinishLevel level, SaveFinishLevelRequest r)
    {
        var code = (r.Code ?? "").Trim().ToLowerInvariant();
        if (code.Length is 0 or > FinishLevel.CodeMaxLength || !code.All(c => char.IsAsciiLetterOrDigit(c) || c == '-'))
            throw new BusinessRuleException(InvalidCode);
        level.Code = code;
        level.NameRu = Required(r.NameRu, FinishLevel.NameMaxLength, "Название уровня");
        level.NameTg = Optional(r.NameTg, FinishLevel.NameMaxLength);
        level.NameEn = Optional(r.NameEn, FinishLevel.NameMaxLength);
        level.IncludesRu = Optional(r.IncludesRu, FinishLevel.IncludesMaxLength);
        level.IncludesTg = Optional(r.IncludesTg, FinishLevel.IncludesMaxLength);
        level.IncludesEn = Optional(r.IncludesEn, FinishLevel.IncludesMaxLength);
        if (r.Price < 0)
            throw new BusinessRuleException("Цена отделки не может быть отрицательной");
        level.Pricing = r.Pricing;
        level.Price = Math.Round(r.Price, 2, MidpointRounding.AwayFromZero);
        level.Currency = r.Currency;
        if (r.ReadyMonths is < 0 or > 120)
            throw new BusinessRuleException("Срок готовности — от 0 до 120 месяцев");
        level.ReadyMonths = r.ReadyMonths;
        level.Visual = r.Visual;
        level.SortOrder = r.SortOrder;
        level.IsActive = r.IsActive;
    }

    private static string Required(string? v, int max, string what)
    {
        var s = v?.Trim();
        if (string.IsNullOrEmpty(s) || s.Length > max)
            throw new BusinessRuleException($"{what} — от 1 до {max} символов");
        return s;
    }

    private static string? Optional(string? v, int max)
    {
        var s = v?.Trim();
        return string.IsNullOrEmpty(s) ? null : s.Length > max ? s[..max] : s;
    }

    private async Task EnsureCodeFreeAsync(Guid buildingId, string code, Guid? except, CancellationToken ct)
    {
        if (await db.FinishLevels.IgnoreQueryFilters().AnyAsync(f => f.BuildingId == buildingId && f.Code == code && f.Id != except, ct))
            throw new ConflictException(CodeTaken);
    }

    private async Task SaveAsync(CancellationToken ct)
    {
        await db.SaveChangesAsync(ct);
        await cache.InvalidateAsync(ct);
    }

    public static IReadOnlyList<string> Lines(string? text) =>
        string.IsNullOrWhiteSpace(text) ? [] : text.Split('\n').Select(l => l.Trim().TrimStart('-', '•', '*').Trim()).Where(l => l.Length > 0).ToList();

    private static FinishLevelResponse ToResponse(FinishLevel f)
    {
        var lang = Lang;
        var includes = lang switch { "tg" => f.IncludesTg ?? f.IncludesRu, "en" => f.IncludesEn ?? f.IncludesRu, _ => f.IncludesRu };
        return new FinishLevelResponse(f.Id, f.BuildingId, f.Code, f.Name(lang), Lines(includes), f.Pricing, f.Price, f.Currency, f.ReadyMonths, f.Visual,
            f.ImageVersion is { } v ? $"/api/v1/finish-levels/{f.Id}/image?v={v}" : null, f.SortOrder, f.IsActive,
            f.NameRu, f.NameTg, f.NameEn, f.IncludesRu, f.IncludesTg, f.IncludesEn);
    }

    private static object Snapshot(FinishLevel f) => new { f.Code, f.NameRu, f.NameTg, f.NameEn, f.Pricing, f.Price, f.Currency, f.ReadyMonths, f.Visual, f.SortOrder, f.IsActive };
}
