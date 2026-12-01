using Sitora.Domain.DTOs.Workers;

namespace Sitora.Domain.Interfaces;

// Рабочие (усто) дома и их явка. Какие дома видны, решают фильтры организации и домов: чужой дом — 404.
public interface IWorkerService
{
    Task<IReadOnlyList<WorkerResponse>> ListAsync(Guid buildingId, bool includeInactive, CancellationToken ct = default);
    Task<WorkerResponse> CreateAsync(Guid buildingId, SaveWorkerRequest request, CancellationToken ct = default);
    Task<WorkerResponse> UpdateAsync(Guid workerId, SaveWorkerRequest request, CancellationToken ct = default);
    // Без отметок явки — удаляется; с отметками — деактивируется (журнал явки сохраняется). true — удалён.
    Task<bool> DeleteAsync(Guid workerId, CancellationToken ct = default);

    Task<IReadOnlyList<AttendanceResponse>> GetAttendanceAsync(Guid workerId, DateOnly? from, DateOnly? to, CancellationToken ct = default);
    Task<BuildingAttendanceResponse> GetBuildingAttendanceAsync(Guid buildingId, DateOnly? from, DateOnly? to, CancellationToken ct = default);
    Task<AttendanceResponse> MarkAsync(Guid workerId, MarkAttendanceRequest request, CancellationToken ct = default);
}
