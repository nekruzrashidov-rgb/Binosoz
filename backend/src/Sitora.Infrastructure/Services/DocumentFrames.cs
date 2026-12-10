using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.Entities;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Integrations;

namespace Sitora.Infrastructure.Services;

// Рамка документа организации: название, логотип из хранилища, реквизиты строкой, номер и адрес проверки /verify/{код}.
// Адрес сайта — из Email:InviteUrl (как ссылки в письмах); не задан — QR не рисуется.
public class DocumentFrames(IFileStorage storage, IOptions<EmailOptions> site, ILogger<DocumentFrames> logger)
{
    private const int MaxLogoBytes = 2 * 1024 * 1024;

    public string? VerifyUrl(string? code)
    {
        if (string.IsNullOrWhiteSpace(code) || !Uri.TryCreate(site.Value.InviteUrl, UriKind.Absolute, out var url))
            return null;
        return url.GetLeftPart(UriPartial.Authority) + "/verify/" + code;
    }

    public async Task<DocumentFrame> ForAsync(Organization org, string lang, string? number, string? verifyCode, CancellationToken ct)
    {
        var name = string.IsNullOrWhiteSpace(org.Requisites.LegalName) ? org.Name : org.Requisites.LegalName!;
        return new DocumentFrame(name, await LogoAsync(org, ct), RequisitesLine(org.Requisites, lang), number, VerifyUrl(verifyCode), lang);
    }

    private async Task<byte[]?> LogoAsync(Organization org, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(org.LogoFileKey))
            return null;
        try
        {
            await using var stream = await storage.OpenReadAsync(org.LogoFileKey, ct);
            using var buffer = new MemoryStream();
            await stream.CopyToAsync(buffer, ct);
            return buffer.Length is > 0 and <= MaxLogoBytes ? buffer.ToArray() : null;
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            logger.LogWarning(e, "Логотип организации не прочитан — документ без логотипа");
            return null;
        }
    }

    // «РМА 020012345 · РЯМ 0110012345 · Душанбе, ул. Рудаки, 1 · Р/с 2020… в Алиф Банк» — то, что заполнено.
    public static string? RequisitesLine(OrganizationRequisites r, string lang)
    {
        var tg = lang == "tg";
        var parts = new List<string>();
        if (!string.IsNullOrWhiteSpace(r.Inn)) parts.Add((tg ? "РМА " : "ИНН ") + r.Inn);
        if (!string.IsNullOrWhiteSpace(r.Rym)) parts.Add("РЯМ " + r.Rym);
        if (!string.IsNullOrWhiteSpace(r.LegalAddress)) parts.Add(r.LegalAddress!);
        if (!string.IsNullOrWhiteSpace(r.BankAccount))
            parts.Add((tg ? "С/ҳ " : "Р/с ") + r.BankAccount + (string.IsNullOrWhiteSpace(r.BankName) ? "" : (tg ? ", " : " в ") + r.BankName));
        if (!string.IsNullOrWhiteSpace(r.Bik)) parts.Add("БИК " + r.Bik);
        return parts.Count == 0 ? null : string.Join(" · ", parts);
    }
}
