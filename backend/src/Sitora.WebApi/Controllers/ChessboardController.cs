using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sitora.Domain.DTOs.Reports;
using Sitora.Infrastructure.Services;

namespace Sitora.WebApi.Controllers;

// Шахматка, «День» владельца и стороны квартир. Шахматку видят все сотрудники своих домов (контент-менеджер — без денег
// покупателей), «День» — владелец и руководитель дома, стороны задают редакторы каталога. Чужой дом — 404.
[ApiController]
[Route("api/v1")]
[Produces("application/json")]
public class ChessboardController(ChessboardService chess, OwnerDayService day) : ControllerBase
{
    private const string ExcelType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

    /// <summary>Шахматка: блок (buildingId) или все видимые дома; кэш 45 с, сброс при смене статуса, брони, сделки, платежа.</summary>
    [HttpGet("dashboard/chessboard")]
    [Authorize(Roles = Roles.AllStaff)]
    [ProducesResponseType<ChessboardResponse>(StatusCodes.Status200OK)]
    public Task<ChessboardResponse> Get(Guid? buildingId, CancellationToken ct) => chess.GetAsync(buildingId, ct);

    /// <summary>Выгрузка шахматки: format=xlsx (по умолчанию) или pdf (A3 альбом).</summary>
    [HttpGet("dashboard/chessboard/export")]
    [Authorize(Roles = Roles.AllStaff)]
    public async Task<IActionResult> Export(Guid? buildingId, string? format, CancellationToken ct)
    {
        var stamp = DateTime.UtcNow.ToString("yyyy-MM-dd");
        if (string.Equals(format, "pdf", StringComparison.OrdinalIgnoreCase))
            return File(await chess.ExportPdfAsync(buildingId, ct), "application/pdf", $"shakhmatka-{stamp}.pdf");
        return File(await chess.ExportExcelAsync(buildingId, ct), ExcelType, $"shakhmatka-{stamp}.xlsx");
    }

    /// <summary>Стороны квартир по позиции на этаже (север/юг/восток/запад, во двор/на улицу); null — стереть.</summary>
    [HttpPut("buildings/{id:guid}/sides")]
    [Authorize(Roles = Roles.CatalogEditors)]
    [ProducesResponseType<SidesResult>(StatusCodes.Status200OK)]
    public Task<SidesResult> Sides(Guid id, SidesRequest request, CancellationToken ct) => chess.SetSidesAsync(id, request, ct);

    /// <summary>Лента дня: события с автором и временем, итоги дня (по Душанбе). Без даты — сегодня.</summary>
    [HttpGet("dashboard/day")]
    [Authorize(Roles = Roles.Workforce)]
    [ProducesResponseType<DayFeedResponse>(StatusCodes.Status200OK)]
    public Task<DayFeedResponse> Day(DateOnly? date, CancellationToken ct) => day.GetAsync(date, ct);

    /// <summary>График за 7–365 дней (по умолчанию 30): продано, поступления TJS, отмены.</summary>
    [HttpGet("dashboard/day/series")]
    [Authorize(Roles = Roles.Workforce)]
    [ProducesResponseType<DaySeriesResponse>(StatusCodes.Status200OK)]
    public Task<DaySeriesResponse> Series(int? days, CancellationToken ct) => day.SeriesAsync(days ?? 30, ct);
}
