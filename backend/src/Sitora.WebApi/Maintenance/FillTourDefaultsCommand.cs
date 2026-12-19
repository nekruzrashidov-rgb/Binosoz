using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Services;

namespace Sitora.WebApi.Maintenance;

// Разовая команда `--fill-tour-defaults` (PROMPT_3D_ZINDA, PR А): параметры 3D-тура для блоков A, B, C организации по
// умолчанию (Rich Tower) — значения, которые дал владелец 18.12. Заполняет ТОЛЬКО пустые поля (то, что руководитель уже
// ввёл в CRM, не трогается), удобства только добавляет. Идемпотентна: второй запуск ничего не меняет. Отметка «Проверено»
// снимается у блока, где что-то заполнено, — в CRM горит плашка «Значения заполнены автоматически — проверьте».
// Каждое изменение — в журнал (TourDefaultsFilled). Не часть сидеров и обычного --migrate.
public static class FillTourDefaultsCommand
{
    public const string Name = "--fill-tour-defaults";

    public static readonly string[] BlockCodes = ["A", "B", "C"];
    public const int Entrances = 1, Lifts = 2, FreightLifts = 1, DefaultParkingSpaces = 120;
    public const decimal CeilingHeight = 3.0m;
    public static readonly string[] Amenities = ["playground", "football_field", "commercial_floor"];

    public record Line(string Block, IReadOnlyList<string> Filled);

    public static async Task<int> RunAsync(IServiceProvider services, TextWriter output, CancellationToken ct = default)
    {
        var lines = await RunWithResultAsync(services, output, ct);
        return lines is null ? 1 : 0;
    }

    public static async Task<IReadOnlyList<Line>?> RunWithResultAsync(IServiceProvider services, TextWriter output, CancellationToken ct = default)
    {
        await using var scope = services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var audit = scope.ServiceProvider.GetRequiredService<IAuditService>();

        var blocks = await db.Buildings.IgnoreQueryFilters()
            .Where(b => b.OrganizationId == Organization.DefaultId && b.BlockCode != null && BlockCodes.Contains(b.BlockCode))
            .OrderBy(b => b.BlockCode).ToListAsync(ct);
        if (blocks.Count == 0)
        {
            await output.WriteLineAsync("Блоки A, B, C в организации по умолчанию не найдены — ничего не сделано");
            return null;
        }
        // Мест в паркинге — сколько машино-мест блока заведено в каталоге (честные данные); их нет — значение владельца.
        var spots = await db.Apartments.IgnoreQueryFilters()
            .Where(a => a.Kind == ApartmentKind.Parking && blocks.Select(b => b.Id).Contains(a.Floor.BuildingId))
            .GroupBy(a => a.Floor.BuildingId).Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Count, ct);

        var result = new List<Line>();
        foreach (var b in blocks)
        {
            var filled = new List<string>();
            void Set<T>(string name, T? current, T value, Action<T> apply) where T : struct
            {
                if (current is not null) return;
                apply(value);
                filled.Add($"{name} = {value}");
            }
            Set(nameof(b.FacadeAzimuthDeg), b.FacadeAzimuthDeg, (int)BuildingTourMath.MainFacadeAzimuth(b), v => b.FacadeAzimuthDeg = v);
            Set(nameof(b.EntrancesCount), b.EntrancesCount, Entrances, v => b.EntrancesCount = v);
            Set(nameof(b.LiftsPerEntrance), b.LiftsPerEntrance, Lifts, v => b.LiftsPerEntrance = v);
            Set(nameof(b.FreightLiftsPerEntrance), b.FreightLiftsPerEntrance, FreightLifts, v => b.FreightLiftsPerEntrance = v);
            Set(nameof(b.StairType), b.StairType, StairType.Enclosed, v => b.StairType = v);
            Set(nameof(b.CorridorHasWindow), b.CorridorHasWindow, true, v => b.CorridorHasWindow = v);
            Set(nameof(b.CeilingHeightM), b.CeilingHeightM, CeilingHeight, v => b.CeilingHeightM = v);
            Set(nameof(b.ParkingUnderground), b.ParkingUnderground, true, v => b.ParkingUnderground = v);
            Set(nameof(b.ParkingSpaces), b.ParkingSpaces, spots.GetValueOrDefault(b.Id, DefaultParkingSpaces), v => b.ParkingSpaces = v);
            Set(nameof(b.ParkingEntranceSide), b.ParkingEntranceSide, CardinalSide.S, v => b.ParkingEntranceSide = v);
            Set(nameof(b.GroundFloorCommercial), b.GroundFloorCommercial, true, v => b.GroundFloorCommercial = v);
            var amenities = BuildingAmenities.Normalize(b.Amenities.Concat(Amenities));
            var added = amenities.Except(b.Amenities).ToList();
            if (added.Count > 0)
            {
                b.Amenities = amenities;
                filled.Add("удобства + " + string.Join(", ", added));
            }

            if (filled.Count > 0)
            {
                b.TourDataVerifiedAt = null;
                audit.Record(nameof(Building), b.Id, "TourDefaultsFilled", null, new { Filled = filled }, b.OrganizationId);
            }
            await output.WriteLineAsync($"Блок {b.BlockCode}: " + (filled.Count == 0 ? "всё уже заполнено, без изменений" : string.Join("; ", filled)));
            result.Add(new Line(b.BlockCode!, filled));
        }
        await db.SaveChangesAsync(ct);
        // Сайт и CRM видят новые значения сразу, а не через 30 секунд кэша каталога.
        await scope.ServiceProvider.GetRequiredService<CatalogCache>().InvalidateAsync(ct);
        await output.WriteLineAsync("Готово. В CRM («Дома → блок → Параметры дома») горит плашка «проверьте», пока руководитель не нажмёт «Проверено».");
        return result;
    }
}
