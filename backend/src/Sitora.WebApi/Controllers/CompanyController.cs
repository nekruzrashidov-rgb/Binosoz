using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Infrastructure.Services;
using Sitora.WebApi.Extensions;

namespace Sitora.WebApi.Controllers;

// «О компании» (KLASS_REMONT_RAQAM PR В): страница /company и блок на главной читают публичный ответ; правит только владелец.
[ApiController]
[Route("api/v1")]
[Produces("application/json")]
public class CompanyController(CompanyService company) : ControllerBase
{
    [HttpGet("public/{orgSlug}/company")]
    [AllowAnonymous]
    [OutputCache(PolicyName = CachingSetup.Catalog)]
    public Task<PublicCompanyResponse> Public(string orgSlug, CancellationToken ct) => company.PublicAsync(orgSlug, ct);

    [HttpGet("public/company-projects/{id:guid}/photo")]
    [AllowAnonymous]
    public async Task<IActionResult> Photo(Guid id, CancellationToken ct)
    {
        var f = await company.OpenPhotoAsync(id, ct);
        Response.Headers.CacheControl = "public, max-age=86400";
        return File(f.Content, f.ContentType);
    }

    [HttpGet("owner/company")]
    [Authorize(Roles = Roles.Owner)]
    public Task<CompanyAdminResponse> Admin(CancellationToken ct) => company.AdminAsync(ct);

    [HttpPut("owner/company")]
    [Authorize(Roles = Roles.Owner)]
    public Task<CompanyAdminResponse> SaveProfile(CompanyProfileDto request, CancellationToken ct) =>
        company.SaveProfileAsync(request, ct);

    [HttpPost("owner/company/projects")]
    [Authorize(Roles = Roles.Owner)]
    public Task<CompanyAdminResponse> Create(SaveCompanyProjectRequest request, CancellationToken ct) =>
        company.SaveProjectAsync(null, request, ct);

    [HttpPut("owner/company/projects/{id:guid}")]
    [Authorize(Roles = Roles.Owner)]
    public Task<CompanyAdminResponse> Update(Guid id, SaveCompanyProjectRequest request, CancellationToken ct) =>
        company.SaveProjectAsync(id, request, ct);

    [HttpDelete("owner/company/projects/{id:guid}")]
    [Authorize(Roles = Roles.Owner)]
    public Task<CompanyAdminResponse> Delete(Guid id, CancellationToken ct) =>
        company.DeleteProjectAsync(id, ct);

    [HttpPost("owner/company/projects/{id:guid}/photo")]
    [Authorize(Roles = Roles.Owner)]
    [RequestSizeLimit(CompanyService.MaxPhotoSize + 64 * 1024)]
    public async Task<CompanyAdminResponse> UploadPhoto(Guid id, IFormFile file, CancellationToken ct)
    {
        await using var stream = file.OpenReadStream();
        return await company.UploadPhotoAsync(id, file.FileName, file.Length, stream, ct);
    }
}
