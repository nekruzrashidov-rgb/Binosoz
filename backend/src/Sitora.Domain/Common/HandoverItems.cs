namespace Sitora.Domain.Common;

// Состояние квартиры при передаче (галочки в карточке дома): что сделано и чего нет. В договор попадает выбранный список.
public static class HandoverItems
{
    public record Item(string Key, string Ru, string Tg);

    public static readonly IReadOnlyList<Item> All =
    [
        new("entranceDoor", "входная дверь установлена", "дари даромадгоҳ насб шудааст"),
        new("windows", "окна установлены", "тирезаҳо насб шудаанд"),
        new("electricity", "электропроводка разведена", "симкашии барқ гузаронида шудааст"),
        new("water", "водопровод и канализация подведены", "қубурҳои об ва канализатсия гузаронида шудаанд"),
        new("heating", "отопление подведено", "гармидиҳӣ гузаронида шудааст"),
        new("noPlaster", "без штукатурки стен", "бе андова кардани деворҳо"),
        new("noScreed", "без стяжки пола", "бе тахтапӯш (стяжка)-и фарш"),
        new("noInnerDoors", "без межкомнатных дверей", "бе дарҳои байни ҳуҷраҳо"),
        new("noPlumbing", "без сантехники", "бе асбобҳои санитарӣ"),
        new("plaster", "стены оштукатурены", "деворҳо андова шудаанд"),
        new("screed", "стяжка пола выполнена", "стяжкаи фарш иҷро шудааст"),
    ];

    public static readonly IReadOnlySet<string> Keys = All.Select(i => i.Key).ToHashSet(StringComparer.Ordinal);

    public static string Text(IEnumerable<string> keys, string lang) =>
        string.Join("; ", All.Where(i => keys.Contains(i.Key)).Select(i => lang == "tg" ? i.Tg : i.Ru));
}
