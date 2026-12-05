using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.DTOs.Wallets;

namespace Sitora.Domain.Interfaces;

public interface IWalletService
{
    // Кошелёк текущего покупателя; при первом обращении создаётся.
    Task<WalletResponse> GetMineAsync(CancellationToken ct = default);
    Task<WalletResponse> SetPinAsync(string? pin, CancellationToken ct = default);
    Task<IReadOnlyList<WalletOperation>> OperationsAsync(CancellationToken ct = default);
    Task<WalletCardResponse> RevealAsync(string? pin, CancellationToken ct = default);
    Task<OnlinePaymentStatusResponse> PayAsync(WalletPayRequest request, CancellationToken ct = default);

    // Кошельки организации или дома сотрудника — маска и баланс.
    Task<PagedResult<WalletListItem>> ListAsync(string? search, int page, int pageSize, CancellationToken ct = default);
}
