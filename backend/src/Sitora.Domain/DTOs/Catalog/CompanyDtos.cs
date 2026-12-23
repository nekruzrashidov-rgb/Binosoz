using Sitora.Domain.Entities;

namespace Sitora.Domain.DTOs.Catalog;

// «О компании» (KLASS_REMONT_RAQAM PR В). Цифры считаются из данных: объекты застройщика + дома на платформе; что показывать —
// галочки владельца; нет данных — null (сайт блок не рисует).
public record CompanyStatsResponse(int? CompletedBuildings, int? CompletedApartments, int? UnderConstruction);

public record CompanyProjectResponse(Guid? Id, string Name, string? Address, int? Year, int? ApartmentsCount, CompanyProjectStatus Status,
    string? PhotoUrl, bool OnPlatform, Guid? BuildingId);

public record PublicCompanyResponse(string Name, string? About, int? FoundedYear, CompanyStatsResponse? Stats, IReadOnlyList<CompanyProjectResponse> Projects);

// Для CRM владельца: всё как есть, с переводами.
public record CompanyProfileDto(string? AboutRu, string? AboutTg, string? AboutEn, int? FoundedYear, bool ShowCompletedBuildings,
    bool ShowCompletedApartments, bool ShowUnderConstruction, bool ShowPlatformBuildings);

public record CompanyProjectAdminResponse(Guid Id, string NameRu, string? NameTg, string? NameEn, string? Address, int? Year, int? ApartmentsCount,
    CompanyProjectStatus Status, string? PhotoUrl, int SortOrder);

public record SaveCompanyProjectRequest(string NameRu, string? NameTg, string? NameEn, string? Address, int? Year, int? ApartmentsCount,
    CompanyProjectStatus Status, int SortOrder);

public record CompanyAdminResponse(CompanyProfileDto Profile, IReadOnlyList<CompanyProjectAdminResponse> Projects, PublicCompanyResponse Preview);
