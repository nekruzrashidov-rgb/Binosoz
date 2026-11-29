using Sitora.Domain.Common;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Services;

namespace Sitora.Tests.Domain;

// Сумма прописью (договоры): сомони/дирам и доллары/центы, ru и tg; разметка шаблона; маска номера.
public class MoneyInWordsTests
{
    [Theory]
    [InlineData(0, "ноль сомони 00 дирамов")]
    [InlineData(1, "один сомони 00 дирамов")]
    [InlineData(21.01, "двадцать один сомони 01 дирам")]
    [InlineData(2001.03, "две тысячи один сомони 03 дирама")]
    [InlineData(11000, "одиннадцать тысяч сомони 00 дирамов")]
    [InlineData(120500.50, "сто двадцать тысяч пятьсот сомони 50 дирамов")]
    [InlineData(1000000, "один миллион сомони 00 дирамов")]
    [InlineData(2512345.12, "два миллиона пятьсот двенадцать тысяч триста сорок пять сомони 12 дирамов")]
    public void Russian_Somoni(decimal amount, string expected) =>
        Assert.Equal(expected, MoneyInWords.Format(amount, Currency.TJS, "ru"));

    [Theory]
    [InlineData(1, "один доллар США 00 центов")]
    [InlineData(3.02, "три доллара США 02 цента")]
    [InlineData(5, "пять долларов США 00 центов")]
    [InlineData(11.11, "одиннадцать долларов США 11 центов")]
    [InlineData(21000, "двадцать одна тысяча долларов США 00 центов")]
    [InlineData(95400.21, "девяносто пять тысяч четыреста долларов США 21 цент")]
    public void Russian_Dollars(decimal amount, string expected) =>
        Assert.Equal(expected, MoneyInWords.Format(amount, Currency.USD, "ru"));

    [Theory]
    [InlineData(0, "сифр сомонӣ 00 дирам")]
    [InlineData(21, "бисту як сомонӣ 00 дирам")]
    [InlineData(31, "сию як сомонӣ 00 дирам")]
    [InlineData(1500, "як ҳазору панҷсад сомонӣ 00 дирам")]
    [InlineData(120500.50, "саду бист ҳазору панҷсад сомонӣ 50 дирам")]
    [InlineData(1000000, "як миллион сомонӣ 00 дирам")]
    [InlineData(2000015, "ду миллиону понздаҳ сомонӣ 00 дирам")]
    public void Tajik_Somoni(decimal amount, string expected) =>
        Assert.Equal(expected, MoneyInWords.Format(amount, Currency.TJS, "tg"));

    [Fact]
    public void Tajik_Dollars() =>
        Assert.Equal("ҳафтоду панҷ доллари ИМА 05 сент", MoneyInWords.Format(75.05m, Currency.USD, "tg"));

    [Fact]
    public void Kopecks_AreRoundedToTwoDigits_AndNegativeIsRejected()
    {
        Assert.Equal("один сомони 01 дирам", MoneyInWords.Format(1.005m, Currency.TJS));
        Assert.Throws<ArgumentOutOfRangeException>(() => MoneyInWords.Format(-1, Currency.TJS));
    }

    [Fact]
    public void Markup_TitleSectionsParagraphsBoldAndScheduleTable()
    {
        const string body = "# Договор № {{contract.number}}\n\n## 1. Предмет\nПокупатель **{{buyer.fullName}}** покупает\nкв. {{apartment.number}}.\n\n{{schedule.table}}\n\nКонец **без пары";
        var values = new Dictionary<string, string> { ["contract.number"] = "ДКП-2026-0001", ["buyer.fullName"] = "Иванов И.", ["apartment.number"] = "A-45" };

        var blocks = ContractMarkup.Render(body, values);

        Assert.Equal([ContractBlockKind.Title, ContractBlockKind.Section, ContractBlockKind.Paragraph, ContractBlockKind.ScheduleTable, ContractBlockKind.Paragraph],
            blocks.Select(b => b.Kind));
        Assert.Equal("Договор № ДКП-2026-0001", blocks[0].Text);
        Assert.Equal("Покупатель Иванов И. покупает\nкв. A-45.", blocks[2].Text);
        Assert.Contains(blocks[2].Runs, r => r.Bold && r.Text == "Иванов И.");
        Assert.Equal("Конец **без пары", blocks[4].Text);
        Assert.Equal(["contract.number", "buyer.fullName", "apartment.number", "schedule.table"], ContractMarkup.Placeholders(body));
        Assert.Equal(["buyer.nickname"], ContractMarkup.UnknownPlaceholders("{{buyer.fullName}} {{ buyer.nickname }}"));
    }

    [Theory]
    [InlineData("ДКП-{yyyy}-{0001}", 7, "ДКП-2026-0007")]
    [InlineData("{yy}/{001}", 12, "26/012")]
    [InlineData("АПП-{0001}", 12345, "АПП-12345")]
    public void NumberMask(string mask, int value, string expected) =>
        Assert.Equal(expected, ContractService.FormatNumber(mask, 2026, value));
}
