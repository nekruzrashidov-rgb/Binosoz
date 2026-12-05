using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.DTOs.Wallets;
using Sitora.Domain.Interfaces;

namespace Sitora.WebApi.Controllers;

// Демонстрационный кошелёк покупателя — только свой (по входу, без id в адресе).
[ApiController]
[Route("api/v1/cabinet/wallet")]
[Authorize(Roles = Roles.Customer)]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
[Produces("application/json")]
public class WalletController(IWalletService wallets) : ControllerBase
{
    /// <summary>Свой кошелёк (при первом обращении создаётся): маска карты, срок, баланс, задан ли код.</summary>
    [HttpGet]
    [ProducesResponseType<WalletResponse>(StatusCodes.Status200OK)]
    public Task<WalletResponse> Get(CancellationToken ct) => wallets.GetMineAsync(ct);

    /// <summary>Задать 4-значный код кошелька (один раз; уже задан — 409).</summary>
    /// <summary>История кошелька: списания и возвраты, новые сверху (не больше 50).</summary>
    [HttpGet("operations")]
    [ProducesResponseType<IReadOnlyList<WalletOperation>>(StatusCodes.Status200OK)]
    public Task<IReadOnlyList<WalletOperation>> Operations(CancellationToken ct) => wallets.OperationsAsync(ct);

    [HttpPost("pin")]
    [ProducesResponseType<WalletResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public Task<WalletResponse> SetPin(WalletPinRequest request, CancellationToken ct) => wallets.SetPinAsync(request.Pin, ct);

    /// <summary>Полный номер, срок и CVV по коду кошелька. Неверный код — 422 (attemptsLeft), 5 ошибок — 429 на 15 минут.</summary>
    [HttpPost("reveal")]
    [ProducesResponseType<WalletCardResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public Task<WalletCardResponse> Reveal(WalletPinRequest request, CancellationToken ct) => wallets.RevealAsync(request.Pin, ct);

    /// <summary>Оплатить платёж графика с кошелька (код кошелька вместо страницы тестового банка). Тестовый банк выключен — 404.</summary>
    [HttpPost("pay")]
    [ProducesResponseType<OnlinePaymentStatusResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public Task<OnlinePaymentStatusResponse> Pay(WalletPayRequest request, CancellationToken ct) => wallets.PayAsync(request, ct);
}

// «Кошельки» в CRM: маска карты и баланс, без полного номера, CVV и кода.
[ApiController]
[Route("api/v1/wallets")]
[Authorize(Roles = Roles.WalletViewers)]
[Produces("application/json")]
public class WalletsController(IWalletService wallets) : ControllerBase
{
    /// <summary>Кошельки покупателей своей организации (админ объекта — своих домов); search — по имени.</summary>
    [HttpGet]
    [ProducesResponseType<PagedResult<WalletListItem>>(StatusCodes.Status200OK)]
    public Task<PagedResult<WalletListItem>> List(string? search, int page = 1, int pageSize = PageRequest.DefaultPageSize, CancellationToken ct = default) =>
        wallets.ListAsync(search, page, pageSize, ct);
}
