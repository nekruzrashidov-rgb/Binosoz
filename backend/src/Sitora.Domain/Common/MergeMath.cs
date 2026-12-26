using Sitora.Domain.Entities;

namespace Sitora.Domain.Common;

// Правила объединения квартир (PROMPT_PLANHO_GUNOGUN, PR Б): соседние на этаже — общая стена не короче 2 м у каждой пары
// подряд; одна над другой — та же позиция на этажах подряд. Цена — сумма цен квартир плюс доплата (минус скидка).
public static class MergeMath
{
    public const double MinSharedWall = 2.0;

    // Длина общей стены двух квартир этажа (м): сумма совпадающих по прямой отрезков их контуров.
    public static double SharedWall(IReadOnlyList<PlanGenerator.P> a, IReadOnlyList<PlanGenerator.P> b)
    {
        double total = 0;
        for (var i = 0; i < a.Count; i++)
        {
            var (p1, p2) = (a[i], a[(i + 1) % a.Count]);
            for (var j = 0; j < b.Count; j++)
                total += Collinear(p1, p2, b[j], b[(j + 1) % b.Count]);
        }
        return total;
    }

    private static double Collinear(PlanGenerator.P p1, PlanGenerator.P p2, PlanGenerator.P q1, PlanGenerator.P q2)
    {
        var (dx, dy) = (p2.X - p1.X, p2.Y - p1.Y);
        var len = Math.Sqrt(dx * dx + dy * dy);
        if (len < 1e-9) return 0;
        var (ux, uy) = (dx / len, dy / len);
        double Off(PlanGenerator.P q) => Math.Abs((q.X - p1.X) * uy - (q.Y - p1.Y) * ux);
        if (Off(q1) > 0.05 || Off(q2) > 0.05) return 0;
        double T(PlanGenerator.P q) => (q.X - p1.X) * ux + (q.Y - p1.Y) * uy;
        var (t1, t2) = (T(q1), T(q2));
        return Math.Max(0, Math.Min(len, Math.Max(t1, t2)) - Math.Max(0, Math.Min(t1, t2)));
    }

    // Цена объединения: сумма цен квартир (одна валюта) плюс доплата / минус скидка, до копеек.
    public static decimal Price(IEnumerable<decimal> prices, decimal adjustment) =>
        Math.Round(prices.Sum() + adjustment, 2, MidpointRounding.AwayFromZero);
}
