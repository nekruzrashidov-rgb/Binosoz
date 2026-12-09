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

    /// <summary>Проверка подлинности документа по коду из QR: вид, номер, дата, организация, статус. Без персональных данных и сумм.</summary>
    [HttpGet("public/documents/verify/{code}")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.Verify)]
    [ProducesResponseType<DocumentVerifyResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public Task<DocumentVerifyResponse> Verify(string code, CancellationToken ct) => documents.VerifyAsync(code, ct);
}
