using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.AspNetCore.RateLimiting;
using Sitora.Domain.Interfaces;
using Sitora.WebApi.Extensions;

namespace Sitora.WebApi.Controllers;

// Чертежи в PDF (PROMPT_3D_BLENDER_FULL, этап 1): лист квартиры — всем, кто видит квартиру в каталоге; альбом проекта —
// руководителям организации (кнопка в CRM владельца).
[ApiController]
[Route("api/v1")]
public class PlanSheetsController(IPlanSheetService sheets) : ControllerBase
{
    /// <summary>План квартиры A3 в PDF: чертёж с номером, этажом и датой в штампе. lang — ru, tg или en.</summary>
    [HttpGet("apartments/{id:guid}/plan.pdf")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.PlanPdf)]
    [OutputCache(PolicyName = CachingSetup.PublicShort)]
    [ProducesResponseType<FileContentResult>(StatusCodes.Status200OK, "application/pdf")]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ApartmentPlan(Guid id, [FromQuery] string? lang, CancellationToken ct)
    {
        var file = await sheets.ApartmentPdfAsync(id, lang, ct);
        return File(file.Content, "application/pdf", file.FileName);
    }

    /// <summary>Объединение квартир в PDF: общий план (концепт, требуется согласование проекта) и листы квартир.</summary>
    [HttpGet("merges/{id:guid}/plan.pdf")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.PlanPdf)]
    [ProducesResponseType<FileContentResult>(StatusCodes.Status200OK, "application/pdf")]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> MergePlan(Guid id, [FromQuery] string? lang, CancellationToken ct)
    {
        var file = await sheets.MergePdfAsync(id, lang, ct);
        return File(file.Content, "application/pdf", file.FileName);
    }

    /// <summary>Альбом проекта A3 в PDF: обложка, генплан, этажи, фасады, разрез, типы квартир (чертежи и цветные планы).</summary>
    [HttpGet("owner/album.pdf")]
    [Authorize(Roles = Roles.Workforce)]
    [ProducesResponseType<FileContentResult>(StatusCodes.Status200OK, "application/pdf")]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Album([FromQuery] string? lang, CancellationToken ct)
    {
        var file = await sheets.AlbumPdfAsync(lang, ct);
        return File(file.Content, "application/pdf", file.FileName);
    }
}
