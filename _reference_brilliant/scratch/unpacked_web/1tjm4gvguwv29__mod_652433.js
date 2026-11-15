// Chunk: 1tjm4gvguwv29.js
// Module IDs: 652433
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), a = e.i(130197), s = e.i(61739), i = e.i(549188);
    e.i(305826);
    var l = e.i(430815), r = e.i(923379);
    e.s(["PlanBillingMessage", 0, e => { let { offers: n, paywallType: o } = (0, a.useContext)(i.PlansContext), { paywallType: d, plan: c } = e, u = d ?? o, p = (0, r.useIsShorterPaywall)(); if (n && c.interval === l.RecurringInterval.Month)
            return "UpgradePaywallType" === u ? (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*Final price will include a credit for the unused time on your current plan. Billed monthly, cancel anytime. You can turn off auto-renew from your settings.", id: "+XiFfa" }) : (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*Billed monthly, cancel anytime. You can turn off auto-renew from your settings.", id: "4yE5sN" }); if (n && c.interval === l.RecurringInterval.Year && "UpgradePaywallType" !== u)
            return p ? (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*Billed as one payment, renews annually. You can turn off auto-renew from your settings.", id: "YiLtPO" }) : (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*Billed as one payment. Renews annually, cancel anytime. You can turn off auto-renew from your settings.", id: "T7xb/v" }); if ("MaturePaywallType" === u) {
            if ("year" === c.kind)
                return (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*Billed as one payment. Renews annually, cancel anytime. You can turn off auto-renew from your settings.", id: "T7xb/v" });
            if ("month" === c.kind)
                return 3 === c.intervalCount ? (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*Billed as one payment. Renews every 3 months, cancel anytime. You can turn off auto-renew from your settings.", id: "GdVeE4" }) : (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*Billed monthly, cancel anytime. You can turn off auto-renew from your settings.", id: "4yE5sN" });
        }
        else if ("StandardTrialPaywall" === u) {
            if ("year" === c.kind)
                return (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*Billed annually after free trial ends, cancel anytime.", id: "/3dc1k" });
        }
        else if ("UpgradePaywallType" === u) {
            if (c.planType === l.ApiPlanType.Family || c.tier === l.Tier.Pro)
                return (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*Billed as one payment. Final price will include a credit for the unused time on your current plan. Renews annually, cancel anytime. You can turn off auto-renew from your settings.", id: "TFn24e" });
            if ("year" === c.kind && c.annualAmount && c.annualDiscountAmount)
                return (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*{discountAmount} discount applied for first year. Billed {amountToday} today ({discountedAmountPerMonth}/month, billed annually), then {amountPerYear} per year.", id: "XWozjj", values: { amountPerYear: c.annualAmount, amountToday: c.annualDiscountAmount, discountAmount: c.discountAmount, discountedAmountPerMonth: c.monthlyDiscountAmount } });
            if ("lifetime" === c.kind && c.amount && c.discountAmount)
                return (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*{discountAmount} discount applied. {lifetimeDiscountAmount} one time payment, plus applicable taxes", id: "s2V+/8", values: { discountAmount: c.discountAmount, lifetimeDiscountAmount: c.lifetimeDiscountAmount } });
        }
        else if ("GroupPaywall" === u && "year" === c.kind && "upToNumSeats" in c)
            return (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*{upToNumSeats} seats for {firstXSeatsTotalAmount}/month + {aboveXSeatsMonthlyAmount}/month for each extra seat. Billed as one payment. Renews annually, cancel anytime. You can turn off auto-renew from your settings.", id: "TiK5+f", values: { aboveXSeatsMonthlyAmount: c.aboveXSeatsMonthlyAmount, firstXSeatsTotalAmount: c.firstXSeatsTotalAmount, upToNumSeats: c.upToNumSeats } }); if (c.discount?.percentOff) {
            if ("year" === c.kind)
                return (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*{percentOff}% discount applied. {amountPerYear} per year ({amountPerMonth}/month, billed annually), plus applicable taxes", id: "VFu4bW", values: { amountPerMonth: c.monthlyDiscountAmount, amountPerYear: c.annualDiscountAmount, percentOff: c.discount.percentOff } });
            if ("month" === c.kind)
                return (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*{percentOff}% discount applied. {amountPerMonth} per month (billed monthly), plus applicable taxes", id: "bJnFJy", values: { amountPerMonth: c.monthlyDiscountAmount, percentOff: c.discount.percentOff } });
            if ("lifetime" === c.kind)
                return (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*{percentOff}% discount applied. {discountAmount} one time payment, plus applicable taxes", id: "WHDFLP", values: { discountAmount: c.discountAmount, percentOff: c.discount.percentOff } });
        } return "year" === c.kind ? (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*{amountPerYear} per year ({amountPerMonth}/month, billed annually), plus applicable taxes", id: "u5fVw2", values: { amountPerMonth: c.monthlyAmount, amountPerYear: c.annualAmount } }) : "month" === c.kind ? (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*{amountPerMonth} per month (billed monthly), plus applicable taxes", id: "y1l1pt", values: { amountPerMonth: c.monthlyAmount } }) : "lifetime" === c.kind ? (0, t.jsx)(s.FormattedMessage, { defaultMessage: "*{amount} one time payment, plus applicable taxes", id: "ZXPYxr", values: { amount: c.amount } }) : null; }]);
};
