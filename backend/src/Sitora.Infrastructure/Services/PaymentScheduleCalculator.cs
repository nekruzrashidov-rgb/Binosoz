using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;

namespace Sitora.Infrastructure.Services;

public static class PaymentScheduleCalculator
{
    public const int MaxMonths = 360;
    // До 28-го, чтобы день платежа был в каждом месяце.
    public const int MaxPaymentDay = 28;

    // Взнос = цена × процент, месячный платёж = (цена − взнос) ÷ месяцы; оба округляются
    // до целой единицы валюты, последний месячный платёж забирает остаток округлений.
    public static List<PaymentScheduleItem> Build(decimal total, decimal downPaymentPct, int months, int paymentDay, DateOnly startDate)
    {
        if (total <= 0)
            throw new BusinessRuleException("Сумма договора должна быть больше нуля");
        if (downPaymentPct is < 0 or >= 100)
            throw new BusinessRuleException("Первоначальный взнос должен быть от 0 до 100% (не включая 100)");
        if (months is < 1 or > MaxMonths)
            throw new BusinessRuleException($"Срок должен быть от 1 до {MaxMonths} месяцев");
        if (paymentDay is < 1 or > MaxPaymentDay)
            throw new BusinessRuleException($"День платежа должен быть от 1 до {MaxPaymentDay}");

        var downPayment = Math.Round(total * downPaymentPct / 100m, 0, MidpointRounding.AwayFromZero);
        var rest = total - downPayment;
        var monthly = Math.Round(rest / months, 0, MidpointRounding.AwayFromZero);
        var last = rest - monthly * (months - 1);
        if (monthly <= 0 || last <= 0)
            throw new BusinessRuleException("Срок слишком большой для такой суммы");

        var items = new List<PaymentScheduleItem>();
        if (downPayment > 0)
            items.Add(new PaymentScheduleItem { Kind = ScheduleItemKind.DownPayment, DueDate = startDate, AmountDue = downPayment });

        for (var i = 1; i <= months; i++)
        {
            var month = startDate.AddMonths(i);
            items.Add(new PaymentScheduleItem
            {
                Kind = ScheduleItemKind.Monthly,
                DueDate = new DateOnly(month.Year, month.Month, paymentDay),
                AmountDue = i == months ? last : monthly
            });
        }

        return items;
    }

    public const string OverpaidAfterChange =
        "Оплачено больше, чем стоит новая квартира: сначала оформите возврат (сторно), потом смените квартиру";

    // Цена сделки изменилась на delta (смена квартиры): оплаченное остаётся, разница ложится на будущие неоплаченные платежи.
    // Доплата делится поровну между ними (последний забирает копейки); если будущих нет — отдельный платёж в ближайший
    // день платежа. Уменьшение снимается с конца графика; оплачено больше новой цены — ошибка (сначала возврат).
    public static void ApplyPriceChange(PaymentPlan plan, decimal delta, decimal paid, DateOnly today)
    {
        plan.ApplyPayments(paid);
        var open = plan.Items.Where(i => i.AmountPaid < i.AmountDue && i.DueDate >= today)
            .OrderBy(i => i.DueDate).ThenBy(i => i.Kind).ToList();
        if (delta > 0)
        {
            if (open.Count == 0)
            {
                var next = new DateOnly(today.Year, today.Month, Math.Min(plan.PaymentDay, MaxPaymentDay));
                if (next < today)
                    next = next.AddMonths(1);
                plan.Items.Add(new PaymentScheduleItem { Kind = ScheduleItemKind.Monthly, DueDate = next, AmountDue = delta });
            }
            else
            {
                var part = Math.Round(delta / open.Count, 2, MidpointRounding.AwayFromZero);
                for (var n = 0; n < open.Count; n++)
                    open[n].AmountDue += n == open.Count - 1 ? delta - part * (open.Count - 1) : part;
            }
        }
        else if (delta < 0)
        {
            var left = -delta;
            if (left > open.Sum(i => i.AmountDue - i.AmountPaid))
                throw new BusinessRuleException(OverpaidAfterChange);
            foreach (var item in Enumerable.Reverse(open))
            {
                var cut = Math.Min(left, item.AmountDue - item.AmountPaid);
                item.AmountDue -= cut;
                left -= cut;
                if (item.AmountDue == 0)
                    plan.Items.Remove(item);
                if (left == 0)
                    break;
            }
        }
        plan.ApplyPayments(paid);
    }
}
