namespace Sitora.Domain.Interfaces;

// Чертежи из frontend/tools/blender (PROMPT_3D_BLENDER_FULL, этап 1): лист квартиры A3 в PDF и альбом проекта.
// Файлы — статика сайта (img/plans, img/estate); PDF собирается по запросу, в репозитории его нет.
public interface IPlanSheetService
{
    // Лист квартиры: её чертёж с номером, этажом и датой в штампе. Квартира без чертежа (другой дом, планировка изменена
    // в CRM и уже не совпадает с чертежом) — 404 plan_sheet_not_found.
    Task<PlanSheetFile> ApartmentPdfAsync(Guid apartmentId, string? lang, CancellationToken ct = default);

    // Альбом проекта организации текущего пользователя (A3, альбомный): обложка, генплан, этажи, фасады, разрез, типы
    // квартир (чертежи и цветные планы); рендеров дома нет. Нет чертежей для её домов — 404 album_not_found.
    // Объединение квартир: общий план (сервер строит из геометрии, с пометкой «концепт, требуется согласование проекта»)
    // и листы квартир. Не видно объединение — 404.
    Task<PlanSheetFile> MergePdfAsync(Guid mergeId, string? lang, CancellationToken ct = default);

    Task<PlanSheetFile> AlbumPdfAsync(string? lang, CancellationToken ct = default);
}

public sealed record PlanSheetFile(byte[] Content, string FileName);
