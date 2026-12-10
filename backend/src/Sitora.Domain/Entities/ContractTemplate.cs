using Sitora.Domain.Enums;

namespace Sitora.Domain.Entities;

// Шаблон договора организации: вид (ДКП, рассрочка, бронь, допсоглашение, акт приёма-передачи), язык (ru / tg), текст
// с полями {{…}} (ContractMarkup) и маска номера. Изменение текста повышает Version; сформированный документ помнит версию.
// Активен один шаблон на (организация, вид, язык) — его предлагает кнопка «Сформировать договор».
public class ContractTemplate : BaseEntity
{
    public Guid OrganizationId { get; set; }
    public ContractKind Kind { get; set; }
    public string Lang { get; set; } = "ru";
    public string Name { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    // Маска номера: {yyyy} / {yy} — год, {0001} — порядковый номер с нулями (ширина — число цифр).
    public string NumberMask { get; set; } = string.Empty;
    public int Version { get; set; } = 1;
    public bool IsActive { get; set; }
}

// Счётчик номеров документов: организация × серия × год. Серия — вид договора («Sale», «Installment»…) или тип документа
// системы («BookingConfirmation», «DebtNotice»…; столбец Kind). Номер берётся UPDATE … RETURNING в транзакции создания
// документа: откат транзакции откатывает и номер — номера идут без дыр.
public class ContractNumberCounter
{
    public Guid OrganizationId { get; set; }
    public string Kind { get; set; } = string.Empty;
    public int Year { get; set; }
    public int LastValue { get; set; }
}
