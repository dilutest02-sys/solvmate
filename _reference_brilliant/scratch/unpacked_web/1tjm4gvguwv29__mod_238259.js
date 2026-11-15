// Chunk: 1tjm4gvguwv29.js
// Module IDs: 238259
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), a = e.i(61739), s = e.i(506583);
    e.i(862996);
    var i = e.i(463866), l = e.i(513257);
    e.i(135548);
    var r = e.i(882237), n = e.i(528075), o = e.i(388970);
    e.i(622015);
    var d = e.i(252333), c = e.i(755226), u = e.i(422362);
    let p = d.css.raw({ color: "text.secondary", fontSize: { base: "14", md: "16" }, order: 1 }), m = d.css.raw({ _after: { color: "inherit", content: '"*"', position: "absolute" } }), x = ({ showSidenote: e }) => (0, t.jsx)(l.Span, { styles: d.css.raw(p, e ? m : undefined), children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "/month", id: "6t5GFw" }) }), y = d.css.raw({ fontSize: { base: "16" }, gap: "0" }), g = d.css.raw({ fontWeight: 700 }), f = d.css.raw({ fontWeight: 700, width: "max-content" }), h = d.css.raw({ alignItems: { base: "flex-end", md: "center" }, gap: { base: "[3px]", md: "[26px]" } }), w = d.css.raw({ flex: 1, flexWrap: "wrap" }), b = d.css.raw({ color: "text.primary", fontWeight: 700 }), j = d.css.raw({ color: "text.secondary" }), C = d.css.raw({ color: "text.secondary", fontSize: "inherit", textDecoration: "line-through" }), M = d.css.raw({ fontSize: { base: "16" }, gap: "0" });
    e.s(["PlanCardPrice", 0, e => { let { paywallType: s, plan: u, showSidenote: x = false } = e, { kind: y } = u, v = e => (0, t.jsx)("b", { children: e }), P = null, S = null, L = null; if (u.familyPlanUpgradeMonthlyAmount)
            L = u.familyPlanUpgradeMonthlyAmount;
        else
            switch (y) {
                case "month":
                    P = u.monthlyAmount, S = u.monthlyDiscountAmount;
                    break;
                case "year":
                    u.yearUpgradeMonthlyAmount ? L = u.yearUpgradeMonthlyAmount : "GiftPaywall" === s ? (P = u.annualAmount, S = u.annualDiscountAmount) : (P = u.monthlyAmount, S = u.monthlyDiscountAmount);
                    break;
                case "lifetime":
                    P = u.amount, S = u.lifetimeDiscountAmount;
                    break;
                default: return (0, c.unreachableCase)(y);
            } let F = "GroupPaywall" === s ? (0, t.jsx)(a.FormattedMessage, { defaultMessage: "/month per person", id: "RG+FuP" }) : (0, t.jsx)(a.FormattedMessage, { defaultMessage: "/month", id: "6t5GFw" }), k = "GiftPaywall" !== s && "lifetime" !== y && (0, t.jsx)(l.Span, { styles: d.css.raw(p, x ? m : undefined), children: F }); return (0, t.jsx)(n.HStack, { styles: M, children: (() => { if (L) {
                let e = (0, t.jsx)(l.Span, { children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "Only an extra", id: "QgNmT5" }) }), s = (0, t.jsx)(l.Span, { children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "/month", id: "6t5GFw" }) }), r = (0, t.jsx)(l.Span, { styles: b, children: L });
                return (0, t.jsx)(i.P, { styles: d.css.raw(j, x ? m : undefined), children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "{prefixCopy} {upgradeAmount}{postfixCopy}", id: "PHtnPW", values: { postfixCopy: s, prefixCopy: e, upgradeAmount: r } }) });
            } return "GroupPaywall" === s ? (0, t.jsxs)(t.Fragment, { children: [(0, t.jsxs)(i.P, { children: [(0, t.jsx)(a.FormattedMessage, { defaultMessage: "<b>3 seats</b> for", id: "Sr2taz", values: { b: v } }), " ", (0, t.jsx)(l.Span, { styles: g, children: P })] }), k] }) : S ? (0, t.jsx)(o.VStack, { styles: h, children: (0, t.jsxs)(n.HStack, { styles: d.css.raw({ alignItems: "center", gap: "1", justifyContent: "center" }, w), children: [(0, t.jsx)(l.Span, { styles: C, children: P }), (0, t.jsxs)(r.Flex, { styles: d.css.raw({ alignItems: "center" }), children: [(0, t.jsx)(l.Span, { styles: f, children: S }), k] })] }) }) : (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)(l.Span, { styles: g, children: P }), k] }); })() }); }, "PlanCardPricePure", 0, ({ amount: e, currency: a, discount: i, interval: o, intervalCount: c, showSidenote: p }) => { let m = (0, s.useIntl)(), g = (0, u.calculateMonthlyAmounts)(e, o, c, i), h = i && g.discountedMonthlyAmount ? d.css.raw({ color: "text.secondary", fontWeight: 700, marginRight: "1", textDecoration: "line-through" }) : d.css.raw({ fontWeight: 700 }); return (0, t.jsxs)(n.HStack, { styles: y, children: [(0, t.jsx)(l.Span, { styles: h, children: (0, u.formatCurrency)(m, g.originalMonthlyAmount, a, "stripIfInteger") }), i && g.discountedMonthlyAmount ? (0, t.jsxs)(r.Flex, { styles: d.css.raw({ alignItems: "center" }), children: [(0, t.jsx)(l.Span, { styles: f, children: (0, u.formatCurrency)(m, g.discountedMonthlyAmount, a, "stripIfInteger") }), (0, t.jsx)(x, { showSidenote: p })] }) : (0, t.jsx)(x, { showSidenote: p })] }); }]);
};
