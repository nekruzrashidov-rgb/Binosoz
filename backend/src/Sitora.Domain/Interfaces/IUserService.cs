using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Platform;

namespace Sitora.Domain.Interfaces;

// Сотрудники своей организации: владелец видит всех, админ объекта — сотрудников своего дома.
public interface IUserService
{
    Task<PagedResult<UserResponse>> GetAsync(int page, int pageSize, CancellationToken ct = default);
    Task<UserResponse> CreateAsync(CreateUserRequest request, CancellationToken ct = default);
    Task<UserResponse> SetStatusAsync(Guid id, SetUserStatusRequest request, CancellationToken ct = default);
    Task<UserResponse> SetRoleAsync(Guid id, SetUserRoleRequest request, CancellationToken ct = default);
    Task<UserResponse> SetBuildingsAsync(Guid id, SetUserBuildingsRequest request, CancellationToken ct = default);
}

public interface IInvitationService
{
    Task<InvitationResponse> CreateAsync(CreateInvitationRequest request, CancellationToken ct = default);
    Task<IReadOnlyList<InvitationResponse>> GetPendingAsync(CancellationToken ct = default);
    Task RevokeAsync(Guid id, CancellationToken ct = default);
}

// Только для создателя платформы.
public interface IPlatformService
{
    Task<IReadOnlyList<OrganizationResponse>> GetOrganizationsAsync(CancellationToken ct = default);
    Task<OrganizationDetailsResponse> GetOrganizationAsync(Guid organizationId, CancellationToken ct = default);
    Task<OrganizationDetailsResponse> UpdateOrganizationAsync(Guid organizationId, UpdateOrganizationRequest request, CancellationToken ct = default);
    Task<UserResponse> InviteOwnerAsync(Guid organizationId, InviteOwnerRequest request, CancellationToken ct = default);
    Task<OrganizationResponse> CreateOrganizationAsync(CreateOrganizationRequest request, CancellationToken ct = default);
    Task<UserResponse> AddOwnerAsync(Guid organizationId, AddOwnerRequest request, CancellationToken ct = default);
    Task SetOrganizationActiveAsync(Guid organizationId, bool isActive, CancellationToken ct = default);

    // id — организация (войти «как её владелец») или пользователь (войти под ним самим).
    Task<AccessTokenResponse> ImpersonateAsync(Guid id, CancellationToken ct = default);
    Task<AccessTokenResponse> StopImpersonationAsync(CancellationToken ct = default);
}

// Владелец смотрит систему глазами бухгалтера или админа объекта своей организации — без второго логина.
public interface IOwnerImpersonationService
{
    Task<AccessTokenResponse> ImpersonateAsync(Guid userId, CancellationToken ct = default);
}
