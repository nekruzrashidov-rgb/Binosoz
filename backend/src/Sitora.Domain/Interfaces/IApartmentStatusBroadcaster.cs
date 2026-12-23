namespace Sitora.Domain.Interfaces;

// Смена статуса квартиры для живого обновления тура, каталога и шахматки (SignalR, хаб /hubs/catalog).
// Без персональных данных: только квартира, её место в доме и статус; цена проданной квартиры не передаётся (Price = null).
public record ApartmentStatusEvent(
    Guid ApartmentId,
    Guid BuildingId,
    string? BlockCode,
    int FloorNumber,
    int Number,
    // Названия как в REST-ответах ("Booked", "TJS"): у хабов SignalR свой JSON без конвертера перечислений.
    string Status,
    decimal? Price,
    string Currency,
    // Закрыта (продана или оплачена): сайт показывает её «Продана», без цены и вне списков.
    bool Closed = false,
    string? Code = null);

public interface IApartmentStatusBroadcaster
{
    Task PublishAsync(IReadOnlyList<ApartmentStatusEvent> events, CancellationToken ct = default);
}
