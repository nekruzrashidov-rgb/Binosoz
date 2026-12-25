using Sitora.Domain.Enums;

namespace Sitora.Domain.Entities;

// Описание класса квартир организации на трёх языках (высота потолков, вид, лифт, паркинг, материалы — как напишет
// застройщик). Нет описания — сайт не сравнивает этот класс.
public class ApartmentClassInfo : BaseEntity
{
    public const int TextMaxLength = 2000;

    public Guid OrganizationId { get; set; }
    public ApartmentClass Class { get; set; }
    public string? DescriptionRu { get; set; }
    public string? DescriptionTg { get; set; }
    public string? DescriptionEn { get; set; }
}
