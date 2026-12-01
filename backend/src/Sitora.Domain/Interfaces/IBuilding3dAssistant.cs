using Sitora.Domain.DTOs.Ai;

namespace Sitora.Domain.Interfaces;

// Чтение материалов дома моделью с распознаванием изображений (Claude). Возвращает сырой ответ модели (JSON),
// разбор — Building3dMapper.Parse. Без ключа Claude — ServiceUnavailableException (503).
public interface IFloorPlanReader
{
    Task<string> ReadAsync(IReadOnlyList<AiFile> files, string? description, CancellationToken ct = default);
}

// 3D-помощник в CRM: разбор материалов (ничего не сохраняет) и сохранение проверенных человеком данных.
public interface IBuilding3dAssistant
{
    Task<Building3dProposal> AnalyzeAsync(Guid buildingId, IReadOnlyList<AiFile> files, string? description, CancellationToken ct = default);
    Task<ApplyBuilding3dResult> ApplyAsync(Guid buildingId, ApplyBuilding3dRequest request, CancellationToken ct = default);
}
