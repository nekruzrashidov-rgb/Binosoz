using Sitora.Infrastructure.Services;

namespace Sitora.Infrastructure.Jobs;

// Отчёт о ходе строительства раз в квартал: каждому дому с этапами стройки — документ ҲС- (ключ progress:{дом}:{квартал},
// ровно один), покупателям дома — уведомление.
public class ConstructionReportJob(OfficialDocumentService documents)
{
    public const string Id = "construction-reports";
    // 1-го числа января, апреля, июля, октября, 06:00 UTC — 11:00 по Душанбе.
    public const string Schedule = "0 6 1 1,4,7,10 *";

    public Task RunAsync(CancellationToken ct) => documents.RunConstructionReportsAsync(ct);
}
