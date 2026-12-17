namespace Sitora.Domain.DTOs.Documents;

// Документ системы для PDF: рамка (шапка организации, номер, QR), заголовок, место и дата, блоки по порядку, подписи.
// Все строки уже на языке документа — генератор PDF ничего не переводит и не считает.
public record OfficialDocumentData(
    DocumentFrame Frame,
    string Title,
    string NumberLine,
    string PlaceAndDate,
    IReadOnlyList<OfficialBlock> Blocks,
    IReadOnlyList<DocSignature> Signatures,
    DateTime GeneratedAtUtc);

public enum OfficialBlockKind
{
    // Заголовок раздела.
    Heading,
    // Абзац текста (по ширине).
    Paragraph,
    // Пары «подпись: значение» (стороны, объект, суммы).
    Fields,
    // Таблица с шапкой.
    Table,
    // Мелкий текст-пометка (источник курса, «оценочно»).
    Note,
    // Выделенная итоговая строка (сумма к оплате, к возврату).
    Total,
    // Фотографии (ход стройки) — по три в ряд.
    Images
}

public record DocField(string Label, string Value);

public record OfficialBlock(
    OfficialBlockKind Kind,
    string? Text = null,
    IReadOnlyList<DocField>? Fields = null,
    IReadOnlyList<string>? Headers = null,
    IReadOnlyList<IReadOnlyList<string>>? Rows = null,
    // Номера столбцов таблицы, выровненных вправо (суммы).
    IReadOnlyList<int>? RightColumns = null,
    IReadOnlyList<byte[]>? Images = null)
{
    public static OfficialBlock Photos(IReadOnlyList<byte[]> images) => new(OfficialBlockKind.Images, Images: images);
    public static OfficialBlock Heading(string text) => new(OfficialBlockKind.Heading, text);
    public static OfficialBlock Paragraph(string text) => new(OfficialBlockKind.Paragraph, text);
    public static OfficialBlock Note(string text) => new(OfficialBlockKind.Note, text);
    public static OfficialBlock Total(string text) => new(OfficialBlockKind.Total, text);
    public static OfficialBlock List(params DocField[] fields) => new(OfficialBlockKind.Fields, Fields: fields);
    public static OfficialBlock List(IReadOnlyList<DocField> fields) => new(OfficialBlockKind.Fields, Fields: fields);
    public static OfficialBlock Table(IReadOnlyList<string> headers, IReadOnlyList<IReadOnlyList<string>> rows, params int[] right) =>
        new(OfficialBlockKind.Table, Headers: headers, Rows: rows, RightColumns: right);
}

// Подпись стороны: «Сохтмончӣ / Застройщик», должность и ФИО. Линия подписи всегда пустая; Stamp — место печати «М.П.».
public record DocSignature(string Party, string? Position, string Name, bool Stamp);
