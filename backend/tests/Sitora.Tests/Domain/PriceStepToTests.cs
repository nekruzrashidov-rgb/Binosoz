using Sitora.Domain.Entities;

namespace Sitora.Tests.Domain;

// Аудит 03.12, п. 36: цена «до» в ступени — цена меняется ровно по этажам ступени: на первом этаже — «с», на последнем —
// «до», между ними — по прямой с округлением до 1 единицы валюты. Данные прода не меняются: убывающая ступень (выше —
// дешевле) — решение владельца, правило её честно считает.
public class PriceStepToTests
{
    private static readonly List<PriceStep> Rising = [new() { FromFloor = 2, ToFloor = 6, PricePerM2 = 1000m, PricePerM2To = 1200m }];

    [Theory]
    [InlineData(2, 1000)]
    [InlineData(3, 1050)]
    [InlineData(4, 1100)]
    [InlineData(6, 1200)]
    [InlineData(1, 1000)]   // ниже первой ступени — её начальная цена
    [InlineData(9, 1200)]   // выше последней — её конечная
    public void To_ChangesThePriceEvenlyAcrossTheStep(int floor, decimal expected) =>
        Assert.Equal(expected, PriceRules.PricePerM2(Rising, floor));

    [Fact]
    public void FallingStep_IsCountedAsEntered_AndWithoutToThePriceIsFlat()
    {
        List<PriceStep> falling = [new() { FromFloor = 6, ToFloor = 19, PricePerM2 = 1200m, PricePerM2To = 900m }];
        Assert.Equal(1200m, PriceRules.PricePerM2(falling, 6));
        Assert.Equal(900m, PriceRules.PricePerM2(falling, 19));
        Assert.Equal(Math.Round(1200m - 300m * 7 / 13, 0, MidpointRounding.AwayFromZero), PriceRules.PricePerM2(falling, 13));

        List<PriceStep> flat = [new() { FromFloor = 1, ToFloor = 10, PricePerM2 = 800m }];
        Assert.All(Enumerable.Range(1, 10), f => Assert.Equal(800m, PriceRules.PricePerM2(flat, f)));
    }
}
