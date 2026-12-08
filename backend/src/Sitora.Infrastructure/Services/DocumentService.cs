using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.Entities;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Integrations;
using Sitora.Infrastructure.Security;

namespace Sitora.Infrastructure.Services;

public class DocumentService(
    AppDbContext db,
    DealAccess access,
    IFileStorage storage,
    FileLinkSigner links,
    ICurrentUser currentUser,
    IAuditService audit,
    INotificationSender notifications,
    BuyerNotifier buyers,
    ILogger<DocumentService> logger) : IDocumentService
{
    public const long MaxFileSize = 20 * 1024 * 1024;

    public async Task<IReadOnlyList<DocumentResponse>> GetAsync(Guid dealId, CancellationToken ct = default)
    {
        if (!await access.CanViewAsync(dealId, ct))
            throw new NotFoundException("Сделка не найдена");

        // Документы сделки и её брони (подтверждение брони создаётся до сделки).
        var deal = await db.Deals.Where(d => d.Id == dealId).Select(d => new { d.BookingId, d.Apartment.Floor.BuildingId }).FirstAsync(ct);
        var bookingId = deal.BookingId;
        // И отчёты о ходе стройки её дома (документы дома, без сделки).
        return await db.Documents.IgnoreQueryFilters().AsNoTracking()
            .Where(d => d.DealId == dealId || (bookingId != null && d.BookingId == bookingId)
                        || (d.DealId == null && d.BookingId == null && d.BuildingId == deal.BuildingId && d.Type == Sitora.Domain.Enums.DocumentType.ConstructionReport))
            .OrderByDescending(d => d.CreatedAt)
            .Select(ToResponse)
            .ToListAsync(ct);
    }

    public static readonly System.Linq.Expressions.Expression<Func<Document, DocumentResponse>> ToResponse = d => new DocumentResponse(
        d.Id, d.DealId, d.Type, d.FileName, d.ContentType, d.SizeBytes, d.SignedAt, d.CreatedAt,
        d.ContractNumber, d.Version, d.Status, d.Lang, d.VerifyCode, d.BookingId);

    private static readonly Func<Document, DocumentResponse> Compiled = ToResponse.Compile();

    public static DocumentResponse ToResponseOf(Document d) => Compiled(d);

    public async Task<DocumentResponse> UploadAsync(Guid dealId, UploadDocumentRequest request, CancellationToken ct = default)
    {
        if (!await access.CanViewAsync(dealId, ct))
            throw new NotFoundException("Сделка не найдена");
        var place = await db.Deals.Where(d => d.Id == dealId)
            .Select(d => new { d.Apartment.Floor.Building.OrganizationId, d.Apartment.Floor.BuildingId }).SingleAsync(ct);

        var (buffer, contentType, extension) = await FileTypes.ReadCheckedAsync(FileTypes.Documents,
            request.FileName, request.Length, request.Content, MaxFileSize, "PDF, PNG, JPG, DOCX", ct);
        await using var _ = buffer;

        var document = new Document
        {
            DealId = dealId,
            OrganizationId = place.OrganizationId,
            BuildingId = place.BuildingId,
            Type = request.Type,
            FileName = SafeFileName(request.FileName),
            ContentType = contentType,
            SizeBytes = buffer.Length,
            SignedAt = request.SignedAt,
            UploadedById = currentUser.UserId,
            // Страницы PDF — для счётчика «Зелёного эффекта» (сэкономленная бумага).
            PageCount = contentType == "application/pdf" ? PdfPages.Count(buffer.ToArray()) : null
        };
        document.FileKey = $"documents/{dealId:N}/{document.Id:N}{extension}";

        await storage.SaveAsync(document.FileKey, buffer, ct);
        db.Documents.Add(document);
        audit.Record(nameof(Document), document.Id, "Uploaded", null,
            new { document.DealId, document.Type, document.FileName, document.SizeBytes, document.SignedAt });
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            await storage.DeleteAsync(document.FileKey, CancellationToken.None);
            throw;
        }

        await NotifyCustomerAsync(dealId, $"Добавлен документ: {document.FileName}", ct);
        await buyers.DocumentAddedAsync(dealId, ct);
        return ToResponseOf(document);
    }

    public async Task<FileLinkResponse> CreateDownloadLinkAsync(Guid documentId, CancellationToken ct = default)
    {
        var owner = await db.Documents.IgnoreQueryFilters().Where(d => d.Id == documentId)
            .Select(d => new { d.DealId, d.BookingId, d.BuildingId, d.Type }).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Документ не найден");
        if (!await CanViewOwnerAsync(owner.DealId, owner.BookingId, ct) && !await CanViewBuildingDocAsync(owner.DealId, owner.BookingId, owner.BuildingId, owner.Type, ct))
            throw new NotFoundException("Документ не найден");

        return links.CreateLink(FileLinkKind.Document, documentId);
    }

    // Документ сделки — по правам на сделку; документ брони (до сделки) — сотрудник её дома или покупатель этой брони.
    private async Task<bool> CanViewOwnerAsync(Guid? dealId, Guid? bookingId, CancellationToken ct)
    {
        if (dealId is { } d)
            return await access.CanViewAsync(d, ct);
        if (bookingId is not { } b)
            return false;
        if (currentUser.IsDealStaff)
            return await db.Bookings.AnyAsync(x => x.Id == b, ct);
        return currentUser.IsInRole(Sitora.Domain.Enums.RoleNames.Customer) && currentUser.UserId is { } userId
               && await db.Bookings.IgnoreQueryFilters().AnyAsync(x => x.Id == b && x.Customer != null && x.Customer.UserId == userId, ct);
    }

    // Документ дома: сотрудники дома (кроме контента — табели и акты денежные); отчёт о стройке — и покупатели дома.
    private async Task<bool> CanViewBuildingDocAsync(Guid? dealId, Guid? bookingId, Guid? buildingId, Sitora.Domain.Enums.DocumentType type, CancellationToken ct)
    {
        if (dealId is not null || bookingId is not null || buildingId is not { } b)
            return false;
        if (currentUser.IsDealStaff || currentUser.IsInRole(Sitora.Domain.Enums.RoleNames.Content))
            return await db.Buildings.AnyAsync(x => x.Id == b, ct);
        return type == Sitora.Domain.Enums.DocumentType.ConstructionReport && await access.CanViewBuildingProgressAsync(b, ct);
    }

    private async Task NotifyCustomerAsync(Guid dealId, string text, CancellationToken ct)
    {
        var userId = await db.Deals.Where(d => d.Id == dealId).Select(d => d.Customer.UserId).SingleAsync(ct);
        if (userId is null)
            return;
        try
        {
            await notifications.SendAsync(userId, text, ct);
        }
        catch (Exception e)
        {
            logger.LogError(e, "Не удалось уведомить покупателя о документе");
        }
    }

    private static string SafeFileName(string fileName)
    {
        var name = Path.GetFileName(fileName);
        name = new string(name.Where(c => !char.IsControl(c) && !Path.GetInvalidFileNameChars().Contains(c)).ToArray());
        return name.Length switch
        {
            0 => "document",
            > 200 => name[^200..],
            _ => name
        };
    }
}
