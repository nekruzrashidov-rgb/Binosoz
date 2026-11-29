using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sitora.Domain.DTOs.Sales;
using Sitora.Infrastructure.Services;

namespace Sitora.WebApi.Controllers;

// R-12: шаблон сообщения покупателю в Telegram. Продажи и руководители своей организации; чужой покупатель — 404,
// демо-менеджер — 403 demo_read_only (DemoReadOnlyMiddleware).
[ApiController]
[Route("api/v1/customers/{id:guid}/telegram-message")]
[Authorize(Roles = Roles.Sales)]
[Produces("application/json")]
public class CustomerTelegramController(TemplateMessageService messages) : ControllerBase
{
    /// <summary>
    /// Текст шаблона с подставленными {name}, {apt}, {amount} — в очередь BuyerMessages (канал Telegram). dryRun=true —
    /// только предпросмотр. 400 — для подстановки нужна сделка или неоплаченный платёж; 404 — покупатель, шаблон или
    /// сделка не найдены; 409 telegram_not_linked — Telegram не подключён или выключен в «Настройках» кабинета;
    /// 429 — шаблон уже отправлен этому покупателю сегодня или у менеджера 50 сообщений за сутки.
    /// </summary>
    [HttpPost]
    [ProducesResponseType<TemplateMessageResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public Task<TemplateMessageResponse> Send(Guid id, TemplateMessageRequest request, CancellationToken ct) =>
        messages.SendAsync(id, request, ct);
}
