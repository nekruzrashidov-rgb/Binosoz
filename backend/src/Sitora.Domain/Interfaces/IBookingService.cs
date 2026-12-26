using Sitora.Domain.DTOs.Sales;

namespace Sitora.Domain.Interfaces;

public interface IBookingService
{
    Task<BookingResponse> CreateAsync(Guid apartmentId, CreateBookingRequest request, CancellationToken ct = default);
    // Бронь объединения квартир: одна на все его квартиры, блокировка всех сразу; занята хоть одна — 409.
    Task<BookingResponse> CreateForMergeAsync(Guid mergeId, CreateBookingRequest request, CancellationToken ct = default);
    Task<BookingResponse> ExtendAsync(Guid id, CancellationToken ct = default);
    Task<BookingResponse> CancelAsync(Guid id, string reason, CancellationToken ct = default);

    // Снимает просроченные брони; возвращает число снятых.
    Task<int> ExpireOverdueAsync(CancellationToken ct = default);
}
