using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Services;
using Sitora.WebApi.Extensions;

namespace Sitora.WebApi.Controllers;

// Документы, которые формирует система (подтверждение брони, уведомление о задолженности, справка о полной оплате, акт
// приёма-передачи, соглашение о расторжении), данные покупателя для них и публичная проверка по QR.
// Нет реквизитов — 422 requisites_missing; нет данных покупателя — 422 buyer_data_missing (в обоих — список missing).
[ApiController]
[Route("api/v1")]
[Produces("application/json")]
public class OfficialDocumentsController(OfficialDocumentService documents, BuyerIdentityService identities) : ControllerBase
{
    // Паспорт покупателя видят и меняют продажи, бухгалтерия и руководители его дома (не создатель платформы и не контент).
    private const string IdentityStaff = RoleNames.Manager + "," + RoleNames.Accountant + "," + RoleNames.Owner + "," + RoleNames.ObjectAdmin;
    // Табель — руководители дома и бухгалтер; документы дома — они же и контент (акты материалов).
    private const string TimesheetRoles = Roles.Workforce + "," + RoleNames.Accountant;
    private const string BuildingDocs = Roles.Workforce + "," + RoleNames.Accountant + "," + RoleNames.Content;

    /// <summary>
    /// Создать документ по сделке: DebtNotice, PaymentCertificate, AcceptanceAct (с полями acceptance), Termination,
    /// BookingConfirmation. Повтор — тот же номер, версия + 1, прежняя — «заменён». Покупатель — только справку о полной
    /// оплате и подтверждение брони своей сделки (готовая — без новой версии).
    /// </summary>
    [HttpPost("deals/{dealId:guid}/documents/generate")]
    [Authorize(Roles = Roles.DealViewers)]
    [ProducesResponseType<GeneratedDocumentResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<GeneratedDocumentResponse>> Generate(Guid dealId, GenerateDocumentRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await documents.GenerateForDealAsync(dealId, request, ct));

    /// <summary>Подтверждение брони (PDF): сотрудник — новая версия, покупатель своей брони — готовое (нет — создаётся).</summary>
    [HttpPost("bookings/{bookingId:guid}/confirmation")]
    [Authorize(Roles = Roles.DealViewers)]
    [ProducesResponseType<DocumentResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<ActionResult<DocumentResponse>> BookingConfirmation(Guid bookingId, GenerateBookingConfirmationRequest? request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await documents.BookingConfirmationAsync(bookingId, request?.Lang, ct));

    /// <summary>Документы брони (до сделки): подтверждение брони и его версии.</summary>
    [HttpGet("bookings/{bookingId:guid}/documents")]
    [Authorize(Roles = Roles.DealViewers)]
    public Task<IReadOnlyList<DocumentResponse>> BookingDocuments(Guid bookingId, CancellationToken ct) =>
        documents.BookingDocumentsAsync(bookingId, ct);

    /// <summary>Данные покупателя для документов (окно «Данные покупателя»): значения и список незаполненных полей.</summary>
    [HttpGet("deals/{dealId:guid}/buyer-identity")]
    [Authorize(Roles = IdentityStaff)]
    public Task<BuyerIdentityResponse> GetIdentity(Guid dealId, CancellationToken ct) => identities.GetForDealAsync(dealId, ct);

    /// <summary>Сохранить данные покупателя в карточку: все поля обязательны; журнал IdentityUpdated — без значений.</summary>
    [HttpPut("deals/{dealId:guid}/buyer-identity")]
    [Authorize(Roles = IdentityStaff)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public Task<BuyerIdentityResponse> SaveIdentity(Guid dealId, BuyerIdentityDto request, CancellationToken ct) =>
        identities.SaveForDealAsync(dealId, request, ct);

    /// <summary>Попросить покупателя проверить или заполнить паспортные данные в кабинете (уведомление).</summary>
    [HttpPost("deals/{dealId:guid}/buyer-identity/request")]
    [Authorize(Roles = IdentityStaff)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> RequestIdentity(Guid dealId, CancellationToken ct)
    {
        await identities.RequestFromBuyerAsync(dealId, ct);
        return NoContent();
    }

    /// <summary>Покупатель: свои паспортные данные (Настройки → «Паспортные данные»).</summary>
    [HttpGet("profile/identity")]
    [Authorize(Roles = Roles.Customer)]
    public Task<BuyerIdentityResponse> MyIdentity(CancellationToken ct) => identities.GetMineAsync(ct);

    [HttpPut("profile/identity")]
    [Authorize(Roles = Roles.Customer)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public Task<BuyerIdentityResponse> SaveMyIdentity(BuyerIdentityDto request, CancellationToken ct) => identities.SaveMineAsync(request, ct);

    /// <summary>Данные покупателя по карточке клиента (новый покупатель при переуступке).</summary>
    [HttpGet("customers/{customerId:guid}/identity")]
    [Authorize(Roles = IdentityStaff)]
    public Task<BuyerIdentityResponse> CustomerIdentity(Guid customerId, CancellationToken ct) => identities.GetForCustomerAsync(customerId, ct);

    [HttpPut("customers/{customerId:guid}/identity")]
    [Authorize(Roles = IdentityStaff)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public Task<BuyerIdentityResponse> SaveCustomerIdentity(Guid customerId, BuyerIdentityDto request, CancellationToken ct) =>
        identities.SaveForCustomerAsync(customerId, request, ct);

    /// <summary>
    /// Переуступка (договор уступки ГҲ-): только владелец (согласие Owner); без просрочки; новый покупатель — карточка с
    /// заполненными данными. Сделка переходит к новому покупателю, история сохраняется.
    /// </summary>
    [HttpPost("deals/{dealId:guid}/assignment")]
    [Authorize(Roles = Roles.Owner)]
    [ProducesResponseType<DocumentResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<ActionResult<DocumentResponse>> Assign(Guid dealId, AssignmentRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await documents.AssignAsync(dealId, request, ct));

    /// <summary>Покупатель выбирает время приёмки (местное время Душанбе, пн–сб 9:00–18:00, в ближайшие 90 дней).</summary>
    [HttpPut("deals/{dealId:guid}/acceptance-time")]
    [Authorize(Roles = Roles.Customer)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> AcceptanceTime(Guid dealId, AcceptanceTimeRequest request, CancellationToken ct) =>
        Ok(new { acceptanceAt = await documents.SetAcceptanceTimeAsync(dealId, request.At, ct) });

    /// <summary>Документы дома: табели, акты приёма материалов, отчёты о ходе стройки.</summary>
    [HttpGet("buildings/{buildingId:guid}/documents")]
    [Authorize(Roles = BuildingDocs)]
    public Task<IReadOnlyList<DocumentResponse>> BuildingDocuments(Guid buildingId, CancellationToken ct) =>
        documents.BuildingDocumentsAsync(buildingId, ct);

    /// <summary>Табель учёта и расчёт оплаты рабочих за месяц (PDF в документы дома).</summary>
    [HttpPost("buildings/{buildingId:guid}/timesheet")]
    [Authorize(Roles = TimesheetRoles)]
    [ProducesResponseType<DocumentResponse>(StatusCodes.Status201Created)]
    public async Task<ActionResult<DocumentResponse>> Timesheet(Guid buildingId, TimesheetRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await documents.TimesheetAsync(buildingId, request, ct));

    /// <summary>Табель за месяц в Excel: дни явки по числам, часы, ставка, к оплате.</summary>
    [HttpGet("buildings/{buildingId:guid}/timesheet.xlsx")]
    [Authorize(Roles = TimesheetRoles)]
    [Produces("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")]
    public async Task<IActionResult> TimesheetExcel(Guid buildingId, [FromQuery] string month, CancellationToken ct) =>
        File(await documents.TimesheetExcelAsync(buildingId, month, ct), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"tabel-{month}.xlsx");

    /// <summary>Акт приёма материалов по записи о материале (поставщик, позиция, количество, цена).</summary>
    [HttpPost("materials/{materialId:guid}/act")]
    [Authorize(Roles = Roles.MaterialEditors + "," + RoleNames.Accountant)]
    [ProducesResponseType<DocumentResponse>(StatusCodes.Status201Created)]
    public async Task<ActionResult<DocumentResponse>> MaterialsAct(Guid materialId, GenerateBookingConfirmationRequest? request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await documents.MaterialsActAsync(materialId, request?.Lang, ct));

    /// <summary>Отчёт о ходе строительства за квартал (руководители): этапы, %, фото; покупатели дома получают уведомление.</summary>
    [HttpPost("buildings/{buildingId:guid}/progress-report")]
    [Authorize(Roles = Roles.Leaders)]
    [ProducesResponseType<DocumentResponse>(StatusCodes.Status201Created)]
    public async Task<ActionResult<DocumentResponse>> ProgressReport(Guid buildingId, GenerateBookingConfirmationRequest? request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await documents.ConstructionReportAsync(buildingId, request?.Lang, ct));

    /// <summary>Проверка подлинности документа по коду из QR: вид, номер, дата, организация, статус. Без персональных данных и сумм.</summary>
    [HttpGet("public/documents/verify/{code}")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Verify)]
    [ProducesResponseType<DocumentVerifyResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<DocumentVerifyResponse> Verify(string code, CancellationToken ct) => documents.VerifyAsync(code, ct);

    /// <summary>Проверка квартиры по номеру («A-61»): «продана · договор действителен · дата». Без персональных данных и сумм.</summary>
    [HttpGet("public/{orgSlug}/apartments/verify")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Verify)]
    [ProducesResponseType<ApartmentVerifyResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<ApartmentVerifyResponse> VerifyApartment(string orgSlug, [FromQuery] string? unit, CancellationToken ct) =>
        documents.VerifyApartmentAsync(orgSlug, unit, ct);
}
