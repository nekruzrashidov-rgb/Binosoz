namespace Sitora.Domain.Entities;

// Реквизиты организации для договоров: юридическое название, ИНН (РМА), РЯМ, банк, счёт, БИК, руководитель и его
// должность, юридический адрес. Хранятся в таблице Organizations (столбцы Requisites*). Заполняет владелец в CRM
// «Договоры → Реквизиты». Документ системы без обязательных реквизитов не создаётся (422 requisites_missing).
public class OrganizationRequisites
{
    public string? LegalName { get; set; }
    public string? Inn { get; set; }
    // РЯМ — рақами ягонаи мушаххас (единый идентификационный номер в госреестре юрлиц Таджикистана).
    public string? Rym { get; set; }
    public string? BankName { get; set; }
    public string? BankAccount { get; set; }
    public string? Bik { get; set; }
    public string? Director { get; set; }
    // Должность подписанта: «Директор», «Генеральный директор»…
    public string? DirectorPosition { get; set; }
    public string? LegalAddress { get; set; }

    // Что обязательно для документа системы: подпись в шапке, реквизиты внизу. БИК — по желанию.
    public IReadOnlyList<string> MissingForDocuments()
    {
        var missing = new List<string>();
        if (string.IsNullOrWhiteSpace(LegalName)) missing.Add("legalName");
        if (string.IsNullOrWhiteSpace(Inn)) missing.Add("inn");
        if (string.IsNullOrWhiteSpace(Rym)) missing.Add("rym");
        if (string.IsNullOrWhiteSpace(LegalAddress)) missing.Add("legalAddress");
        if (string.IsNullOrWhiteSpace(BankName)) missing.Add("bankName");
        if (string.IsNullOrWhiteSpace(BankAccount)) missing.Add("bankAccount");
        if (string.IsNullOrWhiteSpace(Director)) missing.Add("director");
        if (string.IsNullOrWhiteSpace(DirectorPosition)) missing.Add("directorPosition");
        return missing;
    }
}

// Условия документов организации (столбцы Doc*): из них берут цифры договор, уведомление о задолженности и соглашение
// о расторжении. Не заполнено — документ, которому цифра нужна, не создаётся (422), ничего не подставляется «по умолчанию».
public class OrganizationDocumentSettings
{
    // Удержание при расторжении, % от оплаченного.
    public decimal? TerminationRetentionPct { get; set; }
    // Неустойка за просрочку, % от просроченной суммы в день, и потолок, % от просроченной суммы.
    public decimal? PenaltyDailyPct { get; set; }
    public decimal? PenaltyCapPct { get; set; }
    // Срок брони, часов (null — 48, как раньше); срок возврата денег при расторжении и срок приёмки, дней.
    public int? BookingHours { get; set; }
    public int? RefundDays { get; set; }
    public int? AcceptanceDays { get; set; }
    // Язык документов по умолчанию: ru или tg (null — ru).
    public string? DefaultLang { get; set; }

    public string Lang => DefaultLang is "tg" ? "tg" : "ru";
}
