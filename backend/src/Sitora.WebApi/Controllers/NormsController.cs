using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sitora.Domain.Interfaces;

namespace Sitora.WebApi.Controllers;

// «Проверка норм» в CRM — владельцу и руководителю дома. Чужой дом — 404 (фильтры AppDbContext).
[ApiController]
[Route("api/v1/buildings/{id:guid}")]
[Authorize(Roles = Roles.Workforce)]
public class NormsController(INormCheckService norms) : ControllerBase
{
    /// <summary>Проверка норм дома: правило, порог, у нас, да/нет — по дому, подъездам и квартирам. Концепт, не экспертиза.</summary>
    [HttpGet("norms")]
    [ProducesResponseType<NormReportResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public Task<NormReportResponse> Get(Guid id, CancellationToken ct) => norms.GetAsync(id, ct);

    /// <summary>Все правила одной квартиры.</summary>
    [HttpGet("norms/{apartmentId:guid}")]
    [ProducesResponseType<NormFlatDetailResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<NormFlatDetailResponse> Flat(Guid id, Guid apartmentId, CancellationToken ct) => norms.FlatAsync(id, apartmentId, ct);

    /// <summary>Тот же отчёт в PDF с пометкой «Концепт, не заключение экспертизы». lang — ru, tg или en.</summary>
    [HttpGet("norms.pdf")]
    [ProducesResponseType<FileContentResult>(StatusCodes.Status200OK, "application/pdf")]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Pdf(Guid id, [FromQuery] string? lang, CancellationToken ct)
    {
        var file = await norms.PdfAsync(id, lang, ct);
        return File(file.Content, "application/pdf", file.FileName);
    }
}
