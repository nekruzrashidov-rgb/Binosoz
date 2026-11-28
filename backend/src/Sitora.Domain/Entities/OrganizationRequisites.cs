namespace Sitora.Domain.Entities;

// Реквизиты организации для договоров: юридическое название, ИНН, банк, счёт, БИК, руководитель, юридический адрес.
// Хранятся в таблице Organizations (столбцы Requisites*). Заполняет владелец в CRM «Настройки → Реквизиты».
public class OrganizationRequisites
{
    public string? LegalName { get; set; }
    public string? Inn { get; set; }
    public string? BankName { get; set; }
    public string? BankAccount { get; set; }
    public string? Bik { get; set; }
    public string? Director { get; set; }
    public string? LegalAddress { get; set; }
}
