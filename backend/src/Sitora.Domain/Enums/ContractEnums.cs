namespace Sitora.Domain.Enums;

// Вид договора из шаблона.
public enum ContractKind
{
    // Договор купли-продажи (ДКП).
    Sale,
    // Договор с рассрочкой.
    Installment,
    // Договор бронирования.
    Booking,
    // Дополнительное соглашение (например, к графику платежей).
    Annex,
    // Акт приёма-передачи.
    Acceptance,
    // Договор долевого участия в строительстве (ДДУ) — основной договор на практике Душанбе.
    Equity
}

public static class ContractKinds
{
    // Тип документа сделки, под которым сохраняется сформированный файл.
    public static DocumentType DocumentType(this ContractKind kind) => kind switch
    {
        ContractKind.Annex => Enums.DocumentType.Annex,
        ContractKind.Acceptance => Enums.DocumentType.Act,
        _ => Enums.DocumentType.Contract
    };

    // Маска номера по умолчанию: «ДКП-2026-0001».
    public static string DefaultMask(this ContractKind kind) => kind switch
    {
        ContractKind.Sale => "ДКП-{yyyy}-{0001}",
        ContractKind.Installment => "ДР-{yyyy}-{0001}",
        ContractKind.Booking => "ДБ-{yyyy}-{0001}",
        ContractKind.Annex => "ДС-{yyyy}-{0001}",
        ContractKind.Equity => "ДДУ-{yyyy}-{0001}",
        _ => "АПП-{yyyy}-{0001}"
    };
}
