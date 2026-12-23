using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// Сквозная нумерация документов: организация × серия × год (таблица ContractNumberCounters, столбец Kind — серия).
// Номер берётся UPDATE … RETURNING внутри транзакции создания документа: строка счётчика заблокирована до конца
// транзакции, параллельные запросы ждут и получают следующие номера; откат транзакции возвращает номер — дыр нет.
public static class DocumentNumbering
{
    // Префиксы серий документов системы (ru и tg одинаковы: номер — один на документ).
    public static string Prefix(DocumentType type) => type switch
    {
        DocumentType.BookingConfirmation => "БР",
        DocumentType.DebtNotice => "ОГ",
        DocumentType.PaymentCertificate => "СП",
        DocumentType.AcceptanceAct => "СҚ",
        DocumentType.Termination => "БК",
        DocumentType.Invoice => "ҲФ",
        DocumentType.Annex => "ДС",
        DocumentType.Assignment => "ГҲ",
        DocumentType.ReadinessNotice => "ТЙ",
        DocumentType.Timesheet => "Т",
        DocumentType.MaterialsAct => "М",
        DocumentType.ConstructionReport => "ҲС",
        DocumentType.RenovationAcceptance => "РҚ",
        _ => "Д"
    };

    public static string Format(DocumentType type, int year, int value) =>
        $"{Prefix(type)}-{year.ToString("0000", CultureInfo.InvariantCulture)}-{value.ToString("0000", CultureInfo.InvariantCulture)}";

    public static async Task<int> NextAsync(AppDbContext db, Guid organizationId, string series, int year, CancellationToken ct)
    {
        await db.Database.ExecuteSqlAsync(
            $"""INSERT INTO "ContractNumberCounters" ("OrganizationId", "Kind", "Year", "LastValue") VALUES ({organizationId}, {series}, {year}, 0) ON CONFLICT DO NOTHING""",
            ct);
        return (await db.Database.SqlQuery<int>(
            $"""UPDATE "ContractNumberCounters" SET "LastValue" = "LastValue" + 1 WHERE "OrganizationId" = {organizationId} AND "Kind" = {series} AND "Year" = {year} RETURNING "LastValue" AS "Value" """)
            .ToListAsync(ct)).Single();
    }

    // Код проверки для QR: 12 знаков без похожих букв (≈ 60 бит) — не подбирается перебором.
    public static string NewVerifyCode()
    {
        const string alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
        Span<byte> bytes = stackalloc byte[12];
        System.Security.Cryptography.RandomNumberGenerator.Fill(bytes);
        var chars = new char[12];
        for (var i = 0; i < chars.Length; i++)
            chars[i] = alphabet[bytes[i] % alphabet.Length];
        return new string(chars);
    }
}
