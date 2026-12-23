using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Sitora.Domain.Enums;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// Без хаба (фоновые задачи вне веб-приложения, тесты сервисов) события никуда не уходят.
public sealed class NullApartmentStatusBroadcaster : IApartmentStatusBroadcaster
{
    public Task PublishAsync(IReadOnlyList<ApartmentStatusEvent> events, CancellationToken ct = default) => Task.CompletedTask;
}

// «Статус квартиры изменился» — после коммита транзакции: читает уже записанный статус из базы (не из памяти), поэтому
// откат транзакции не даёт ложного события. Ошибка отправки не ломает бронь или сделку: клиенты перечитают каталог сами.
public class ApartmentStatusFeed(AppDbContext db, IApartmentStatusBroadcaster broadcaster, ILogger<ApartmentStatusFeed> logger)
{
    public async Task PublishAsync(IEnumerable<Guid> apartmentIds, CancellationToken ct = default)
    {
        var ids = apartmentIds.Distinct().ToList();
        if (ids.Count == 0)
            return;
        try
        {
            var rows = await db.Apartments.IgnoreQueryFilters().AsNoTracking()
                .Where(a => ids.Contains(a.Id))
                .Select(a => new { a.Id, a.Floor.BuildingId, a.Floor.Building.BlockCode, FloorNumber = a.Floor.Number, a.Number, a.Status, a.Price, a.Currency, a.PaidHold, a.Code })
                .ToListAsync(ct);
            var events = rows.Select(a => new ApartmentStatusEvent(a.Id, a.BuildingId, a.BlockCode, a.FloorNumber, a.Number, a.Status.ToString(),
                a.Status == ApartmentStatus.Sold || a.PaidHold ? null : a.Price, a.Currency.ToString(),
                a.Status == ApartmentStatus.Sold || a.PaidHold, a.Code)).ToList();
            await broadcaster.PublishAsync(events, ct);
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            logger.LogWarning(e, "Не удалось разослать смену статуса квартир");
        }
    }
}
