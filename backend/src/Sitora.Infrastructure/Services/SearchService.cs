using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.Enums;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// Поиск Ctrl+K: клиент (имя, телефон), квартира (номер или «A-45»), сделка (покупатель, квартира, номер договора), документ
// (имя файла, номер договора). Видно только то, что сотруднику и так видно (фильтры AppDbContext по организации и домам);
// клиенты, сделки и документы — только тем, кому видны сделки (контент-менеджер ищет квартиры).
public partial class SearchService(AppDbContext db, ICurrentUser currentUser)
{
    public const int PerKind = 6;

    public async Task<List<SearchHit>> SearchAsync(string? q, CancellationToken ct = default)
    {
        q = (q ?? "").Trim();
        if (q.Length < 2 || q.Length > 100)
            return [];
        var like = "%" + q.Replace("\\", "\\\\").Replace("%", @"\%").Replace("_", @"\_") + "%";
        var digits = new string(q.Where(char.IsDigit).ToArray());
        var unit = UnitCode().Match(q);
        string? block = unit.Success && unit.Groups["b"].Success ? unit.Groups["b"].Value.ToUpperInvariant() : null;
        int? number = unit.Success ? int.Parse(unit.Groups["n"].Value) : null;
        var hits = new List<SearchHit>();

        if (number is { } n)
        {
            var apts = await db.Apartments.AsNoTracking()
                .Where(a => a.Number == n && (block == null || a.Floor.Building.BlockCode == block))
                .OrderBy(a => a.Floor.Building.SortOrder).Take(PerKind)
                .Select(a => new { a.Id, a.Number, a.Kind, a.Floor.Building.BlockCode, a.Floor.Building.NameRu, Floor = a.Floor.Number, a.Status, a.Floor.BuildingId })
                .ToListAsync(ct);
            hits.AddRange(apts.Select(a => new SearchHit("apartment", a.Id, UnitNames.Full(a.BlockCode, a.Kind, a.Number),
                null, null, a.BuildingId, a.NameRu, a.Floor, a.Status.ToString())));
        }

        if (!currentUser.IsDealStaff)
            return hits;

        var customers = await db.Customers.AsNoTracking()
            .Where(c => EF.Functions.ILike(c.FullName, like, "\\") || (digits.Length >= 3 && c.Phone.Contains(digits)) || (c.Email != null && EF.Functions.ILike(c.Email, like, "\\")))
            .OrderBy(c => c.FullName).Take(PerKind)
            .Select(c => new { c.Id, c.FullName, c.Phone, Deal = c.Deals.Where(d => d.Stage != DealStage.Cancelled).OrderByDescending(d => d.CreatedAt).Select(d => (Guid?)d.Id).FirstOrDefault() })
            .ToListAsync(ct);
        hits.AddRange(customers.Select(c => new SearchHit("customer", c.Id, c.FullName, c.Phone, c.Deal, null)));

        var deals = await db.Deals.AsNoTracking()
            .Where(d => EF.Functions.ILike(d.Customer.FullName, like, "\\") || (number != null && d.Apartment.Number == number && (block == null || d.Apartment.Floor.Building.BlockCode == block))
                        || db.Documents.Any(x => x.DealId == d.Id && x.ContractNumber != null && EF.Functions.ILike(x.ContractNumber, like, "\\")))
            .OrderByDescending(d => d.CreatedAt).Take(PerKind)
            .Select(d => new { d.Id, d.Customer.FullName, d.Apartment.Number, d.Apartment.Kind, d.Apartment.Floor.Building.BlockCode, d.Stage, d.Apartment.Floor.BuildingId })
            .ToListAsync(ct);
        hits.AddRange(deals.Select(d => new SearchHit("deal", d.Id, $"{d.FullName} — {UnitNames.Short(d.BlockCode, d.Kind, d.Number)}", d.Stage.ToString(), d.Id, d.BuildingId)));

        var docs = await db.Documents.AsNoTracking()
            .Where(x => EF.Functions.ILike(x.FileName, like, "\\") || (x.ContractNumber != null && EF.Functions.ILike(x.ContractNumber, like, "\\")))
            .OrderByDescending(x => x.CreatedAt).Take(PerKind)
            // Документ брони — без сделки (DealId пуст): дом записан в самом документе.
            .Select(x => new { x.Id, x.FileName, x.ContractNumber, x.DealId, FullName = x.Deal != null ? x.Deal.Customer.FullName : null, x.BuildingId })
            .ToListAsync(ct);
        hits.AddRange(docs.Select(x => new SearchHit("document", x.Id, x.ContractNumber is { } c ? $"№ {c} · {x.FileName}" : x.FileName, x.FullName, x.DealId, x.BuildingId)));
        return hits;
    }

    // «45», «A-45», «A45», «Н-3», «кв 45».
    [GeneratedRegex(@"^(?:кв\.?\s*)?(?:(?<b>[A-Za-zА-Яа-я])\s*-?\s*)?(?<n>\d{1,5})$")]
    private static partial Regex UnitCode();
}
