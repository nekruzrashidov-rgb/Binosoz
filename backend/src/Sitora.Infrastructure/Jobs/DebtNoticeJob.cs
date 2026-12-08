using Sitora.Infrastructure.Services;

namespace Sitora.Infrastructure.Jobs;

// Уведомления о задолженности: платёж просрочен 7 дней — документ ОГ- в кабинет и Telegram; дальше раз в 30 дней,
// пока долг есть (OfficialDocumentService.RunDebtNoticesAsync, ключ debt:{платёж}:{круг} — ровно один документ).
public class DebtNoticeJob(OfficialDocumentService documents)
{
    public const string Id = "debt-notices";
    // 05:10 UTC — 10:10 по Душанбе, после напоминаний о просрочке.
    public const string Schedule = "10 5 * * *";

    public Task RunAsync(CancellationToken ct) => documents.RunDebtNoticesAsync(ct);
}
