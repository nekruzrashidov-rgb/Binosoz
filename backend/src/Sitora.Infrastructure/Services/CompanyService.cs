using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// «О компании» (KLASS_REMONT_RAQAM PR В): описание и год основания, объекты застройщика (CompanyProject, вносит владелец) и
// дома организации на платформе (сданные — по CommissionedOn). Цифры считаются из этих данных; что показывать — галочки
// владельца. Ничего не подставляется: нет данных — блока нет (null / пустой список).
public class CompanyService(AppDbContext db, ICurrentUser currentUser, IAuditService audit, IFileStorage storage, CatalogCache cache, TimeProvider timeProvider)
{
    public const string ProjectNotFound = "Объект не найден";
    public const long MaxPhotoSize = 4 * 1024 * 1024;
    public const int MaxProjects = 100;

    private static string Lang => CultureInfo.CurrentUICulture.TwoLetterISOLanguageName switch { "tg" => "tg", "en" => "en", _ => "ru" };
    private DateOnly Today => DushanbeTime.Today(timeProvider.GetUtcNow().UtcDateTime);

    public async Task<PublicCompanyResponse> PublicAsync(string orgSlug, CancellationToken ct = default)
    {
        var slug = (orgSlug ?? "").Trim().ToLowerInvariant();
        var org = await db.Organizations.IgnoreQueryFilters().AsNoTracking().Where(o => o.Slug == slug && o.IsActive)
            .Select(o => new { o.Id, o.Name }).FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Организация не найдена");
        return await BuildAsync(org.Id, org.Name, Lang, publicOnly: true, ct);
    }

    private async Task<PublicCompanyResponse> BuildAsync(Guid orgId, string orgName, string lang, bool publicOnly, CancellationToken ct)
    {
        var profile = await db.Organizations.IgnoreQueryFilters().AsNoTracking().Where(o => o.Id == orgId).Select(o => o.Company).FirstAsync(ct);
        var projects = (await db.CompanyProjects.IgnoreQueryFilters().AsNoTracking().Where(p => p.OrganizationId == orgId).ToListAsync(ct))
            .OrderBy(p => p.Status).ThenBy(p => p.SortOrder).ThenByDescending(p => p.Year)
            .Select(p => new CompanyProjectResponse(p.Id, p.Name(lang), p.Address, p.Year, p.ApartmentsCount, p.Status,
                p.PhotoFileKey is null ? null : $"/api/v1/public/company-projects/{p.Id}/photo?v={p.PhotoVersion}", false, null))
            .ToList();
        if (profile.ShowPlatformBuildings)
        {
            var today = Today;
            var buildings = await db.Buildings.IgnoreQueryFilters().AsNoTracking()
                .Where(b => b.OrganizationId == orgId && (!publicOnly || b.IsPublished))
                .Select(b => new
                {
                    b.Id, b.NameRu, b.NameTg, b.NameEn, b.Address, b.CommissionedOn,
                    Apartments = b.Floors.SelectMany(f => f.Apartments).Count(a => a.Kind == ApartmentKind.Residential || a.Kind == ApartmentKind.Penthouse)
                })
                .ToListAsync(ct);
            foreach (var b in buildings.OrderBy(b => b.CommissionedOn is null).ThenBy(b => b.NameRu))
            {
                var done = b.CommissionedOn is { } c && c <= today;
                var name = lang == "tg" && !string.IsNullOrWhiteSpace(b.NameTg) ? b.NameTg : lang == "en" && !string.IsNullOrWhiteSpace(b.NameEn) ? b.NameEn! : b.NameRu;
                projects.Add(new CompanyProjectResponse(null, name, b.Address, b.CommissionedOn?.Year, b.Apartments > 0 ? b.Apartments : null,
                    done ? CompanyProjectStatus.Completed : CompanyProjectStatus.UnderConstruction, null, true, b.Id));
            }
        }
        return new PublicCompanyResponse(orgName, string.IsNullOrWhiteSpace(profile.About(lang)) ? null : profile.About(lang)!.Trim(),
            profile.FoundedYear, Stats(profile, projects), projects);
    }

    // Цифры — только из списка объектов; нулевая или не выбранная владельцем — null; все null — блока цифр нет.
    private static CompanyStatsResponse? Stats(OrganizationCompanyProfile p, IReadOnlyList<CompanyProjectResponse> projects)
    {
        var completed = projects.Where(x => x.Status == CompanyProjectStatus.Completed).ToList();
        int? Pos(int v) => v > 0 ? v : null;
        var stats = new CompanyStatsResponse(
            p.ShowCompletedBuildings ? Pos(completed.Count) : null,
            p.ShowCompletedApartments ? Pos(completed.Sum(x => x.ApartmentsCount ?? 0)) : null,
            p.ShowUnderConstruction ? Pos(projects.Count(x => x.Status == CompanyProjectStatus.UnderConstruction)) : null);
        return stats is { CompletedBuildings: null, CompletedApartments: null, UnderConstruction: null } ? null : stats;
    }

    // ---------- CRM владельца ----------

    private Guid OrgId => currentUser.OrganizationId ?? throw new ForbiddenException("Доступно владельцу организации");

    public async Task<CompanyAdminResponse> AdminAsync(CancellationToken ct = default)
    {
        var orgId = OrgId;
        var org = await db.Organizations.AsNoTracking().Where(o => o.Id == orgId).Select(o => new { o.Name, o.Company }).FirstAsync(ct);
        var c = org.Company;
        var projects = (await db.CompanyProjects.AsNoTracking().Where(p => p.OrganizationId == orgId).ToListAsync(ct))
            .OrderBy(p => p.SortOrder).ThenByDescending(p => p.Year)
            .Select(p => new CompanyProjectAdminResponse(p.Id, p.NameRu, p.NameTg, p.NameEn, p.Address, p.Year, p.ApartmentsCount, p.Status,
                p.PhotoFileKey is null ? null : $"/api/v1/public/company-projects/{p.Id}/photo?v={p.PhotoVersion}", p.SortOrder)).ToList();
        return new CompanyAdminResponse(
            new CompanyProfileDto(c.AboutRu, c.AboutTg, c.AboutEn, c.FoundedYear, c.ShowCompletedBuildings, c.ShowCompletedApartments, c.ShowUnderConstruction, c.ShowPlatformBuildings),
            projects, await BuildAsync(orgId, org.Name, Lang, publicOnly: true, ct));
    }

    public async Task<CompanyAdminResponse> SaveProfileAsync(CompanyProfileDto r, CancellationToken ct = default)
    {
        var org = await db.Organizations.FirstAsync(o => o.Id == OrgId, ct);
        if (r.FoundedYear is { } y && (y < 1900 || y > Today.Year))
            throw new BusinessRuleException($"Год основания — от 1900 до {Today.Year}");
        static string? Text(string? s) => string.IsNullOrWhiteSpace(s) ? null
            : s.Trim().Length > OrganizationCompanyProfile.AboutMaxLength ? throw new BusinessRuleException($"Описание — до {OrganizationCompanyProfile.AboutMaxLength} символов") : s.Trim();
        var c = org.Company;
        var before = new { c.AboutRu, c.AboutTg, c.AboutEn, c.FoundedYear, c.ShowCompletedBuildings, c.ShowCompletedApartments, c.ShowUnderConstruction, c.ShowPlatformBuildings };
        (c.AboutRu, c.AboutTg, c.AboutEn, c.FoundedYear) = (Text(r.AboutRu), Text(r.AboutTg), Text(r.AboutEn), r.FoundedYear);
        (c.ShowCompletedBuildings, c.ShowCompletedApartments, c.ShowUnderConstruction, c.ShowPlatformBuildings) =
            (r.ShowCompletedBuildings, r.ShowCompletedApartments, r.ShowUnderConstruction, r.ShowPlatformBuildings);
        audit.Record(nameof(Organization), org.Id, "CompanyProfileUpdated", before,
            new { c.AboutRu, c.AboutTg, c.AboutEn, c.FoundedYear, c.ShowCompletedBuildings, c.ShowCompletedApartments, c.ShowUnderConstruction, c.ShowPlatformBuildings }, org.Id);
        await db.SaveChangesAsync(ct);
        await cache.InvalidateAsync(ct);
        return await AdminAsync(ct);
    }

    public async Task<CompanyAdminResponse> SaveProjectAsync(Guid? id, SaveCompanyProjectRequest r, CancellationToken ct = default)
    {
        var orgId = OrgId;
        CompanyProject p;
        object? before = null;
        if (id is { } existing)
        {
            p = await db.CompanyProjects.FirstOrDefaultAsync(x => x.Id == existing, ct) ?? throw new NotFoundException(ProjectNotFound);
            before = Snapshot(p);
        }
        else
        {
            if (await db.CompanyProjects.CountAsync(x => x.OrganizationId == orgId, ct) >= MaxProjects)
                throw new BusinessRuleException($"Не больше {MaxProjects} объектов");
            p = new CompanyProject { OrganizationId = orgId };
            db.CompanyProjects.Add(p);
        }
        static string? Opt(string? s, int max) => string.IsNullOrWhiteSpace(s) ? null : s.Trim().Length > max ? s.Trim()[..max] : s.Trim();
        var name = (r.NameRu ?? "").Trim();
        if (name.Length is 0 or > CompanyProject.NameMaxLength)
            throw new BusinessRuleException($"Название объекта — от 1 до {CompanyProject.NameMaxLength} символов");
        if (r.Year is { } y && (y < 1900 || y > Today.Year + 10))
            throw new BusinessRuleException("Проверьте год сдачи");
        if (r.ApartmentsCount is < 0 or > 100000)
            throw new BusinessRuleException("Проверьте число квартир");
        if (!Enum.IsDefined(r.Status))
            throw new BusinessRuleException("Статус — сдан или строится");
        if (r.Status == CompanyProjectStatus.Completed && r.Year is { } done && done > Today.Year)
            throw new BusinessRuleException("Сданный объект не может иметь год сдачи в будущем");
        (p.NameRu, p.NameTg, p.NameEn, p.Address) = (name, Opt(r.NameTg, CompanyProject.NameMaxLength), Opt(r.NameEn, CompanyProject.NameMaxLength), Opt(r.Address, CompanyProject.AddressMaxLength));
        (p.Year, p.ApartmentsCount, p.Status, p.SortOrder) = (r.Year, r.ApartmentsCount, r.Status, r.SortOrder);
        audit.Record(nameof(CompanyProject), p.Id, id is null ? "Created" : "Updated", before, Snapshot(p), orgId);
        await db.SaveChangesAsync(ct);
        await cache.InvalidateAsync(ct);
        return await AdminAsync(ct);
    }

    public async Task<CompanyAdminResponse> DeleteProjectAsync(Guid id, CancellationToken ct = default)
    {
        var p = await db.CompanyProjects.FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException(ProjectNotFound);
        db.CompanyProjects.Remove(p);
        audit.Record(nameof(CompanyProject), p.Id, "Deleted", Snapshot(p), null, p.OrganizationId);
        await db.SaveChangesAsync(ct);
        await cache.InvalidateAsync(ct);
        if (p.PhotoFileKey is not null)
            await storage.DeleteAsync(p.PhotoFileKey, CancellationToken.None);
        return await AdminAsync(ct);
    }

    public async Task<CompanyAdminResponse> UploadPhotoAsync(Guid id, string fileName, long length, Stream content, CancellationToken ct = default)
    {
        var p = await db.CompanyProjects.FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException(ProjectNotFound);
        var (buffer, contentType, extension) = await FileTypes.ReadCheckedAsync(FileTypes.Images, fileName, length, content, MaxPhotoSize, "PNG, JPG, WebP", ct);
        await using var _ = buffer;
        var old = p.PhotoFileKey;
        var version = timeProvider.GetUtcNow().ToUnixTimeSeconds();
        var key = $"company/{p.OrganizationId:N}/{p.Id:N}-{version}{extension}";
        await storage.SaveAsync(key, buffer, ct);
        (p.PhotoFileKey, p.PhotoContentType, p.PhotoVersion) = (key, contentType, version);
        audit.Record(nameof(CompanyProject), p.Id, "PhotoUploaded", null, new { p.PhotoVersion }, p.OrganizationId);
        await db.SaveChangesAsync(ct);
        await cache.InvalidateAsync(ct);
        if (old is not null && old != key)
            await storage.DeleteAsync(old, CancellationToken.None);
        return await AdminAsync(ct);
    }

    public async Task<FinishImageFile> OpenPhotoAsync(Guid id, CancellationToken ct = default)
    {
        var p = await db.CompanyProjects.IgnoreQueryFilters().AsNoTracking()
            .Where(x => x.Id == id && x.PhotoFileKey != null && db.Organizations.Any(o => o.Id == x.OrganizationId && o.IsActive))
            .Select(x => new { x.PhotoFileKey, x.PhotoContentType }).FirstOrDefaultAsync(ct) ?? throw new NotFoundException(ProjectNotFound);
        return new FinishImageFile(await storage.OpenReadAsync(p.PhotoFileKey!, ct), p.PhotoContentType ?? "image/jpeg");
    }

    private static object Snapshot(CompanyProject p) => new { p.NameRu, p.NameTg, p.NameEn, p.Address, p.Year, p.ApartmentsCount, p.Status, p.SortOrder };
}
