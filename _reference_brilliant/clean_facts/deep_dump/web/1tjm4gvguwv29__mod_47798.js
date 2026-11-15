// Chunk: 1tjm4gvguwv29.js
// Module IDs: 47798
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806);
    var a = e.i(130197);
    var s = e.i(61739);
    var i = e.i(738619);
    var l = e.i(262708);
    e.i(862996);
    var r = e.i(743043);
    var n = e.i(198833);
    var o = e.i(463866);
    var d = e.i(513257);
    e.i(135548);
    var c = e.i(528075);
    var u = e.i(388970);
    var p = e.i(72118);
    var m = e.i(750350);
    e.i(622015);
    var x = e.i(252333);
    let y = e => (0, t.jsx)(d.Span, { styles: x.css.raw({ fontWeight: "bold" }), children: e });
    let g = e => (0, t.jsx)(d.Span, { styles: x.css.raw({ fontWeight: "normal" }), children: e });
    e.s(["MatureDiscountScreenContent", 0, ({ comparisonDiscountPercentOff: e, countdownRemainingSeconds: d, discountPercentOff: f, formattedMaximumAnnualSavings: h, isLoading: w, isReturningLearner: b }) => { let j; let C; let [M, { startCountdown: v, stopCountdown: P }] = (0, i.useCountdown)({ countStart: d ?? 0, countStop: 0, intervalMs: 1e3 }); let S = M > 0 ? (j = Math.floor(M / 3600), C = Math.floor(M % 3600 / 60), `${j}h ${C}m ${M % 60}s`) : null; (0, a.useEffect)(() => (v(), () => P()), [v, P]); return (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)(m.RiveContainer, { styles: x.css.raw({ h: { base: "auto", lg: "452px" }, maxH: "none", maxW: "none", minH: "390px", mt: { base: "5", md: "8", lg: "0" }, p: { base: "0", md: "8", lg: "0" } }), children: (0, t.jsx)(n.Img, { alt: "", src: l.default, styles: x.css.raw({ h: { base: "auto", lg: "452px" }, marginX: "auto", maxW: "none", w: { base: "100%", lg: "452px" } }) }) }), (0, t.jsxs)(m.CopyContainer, { styles: x.css.raw({ alignItems: "center", display: "flex", flexDir: "column", gap: { base: "2.5", md: "3" }, justifyContent: "flex-start", minH: { base: "230px", md: "260px" }, px: "4" }), children: [(0, t.jsx)(r.Heading, { as: "h1", styles: x.css.raw({ color: "text.onColor.primary", textAlign: "center", textStyle: "heading.md" }), children: b ? (0, t.jsx)(s.FormattedMessage, { defaultMessage: "<bold>Limited-time offer</bold>{br}<regular>for returning learners</regular>", id: "gBkPc9", values: { bold: y, br: (0, t.jsx)("br", {}), regular: g } }) : (0, t.jsx)(s.FormattedMessage, { defaultMessage: "<bold>Limited-time offer</bold>{br}<regular>for active learners</regular>", id: "fNbET4", values: { bold: y, br: (0, t.jsx)("br", {}), regular: g } }) }), !w && h && (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)(o.P, { styles: x.css.raw({ color: "text.onColor.primary", opacity: .65, textAlign: "center", textStyle: "heading.xl" }), children: (0, t.jsx)(s.FormattedMessage, { defaultMessage: "Up to:", id: "AkO/+v" }) }), (0, t.jsx)(o.P, { styles: x.css.raw({ fontFamily: "brilliant", fontWeight: "bold", textAlign: "center", textStyle: "display.6xl" }), children: (0, t.jsx)(s.FormattedMessage, { defaultMessage: "<gradient>{maximumAnnualSavings} Off</gradient>", id: "0v0BDf", values: { maximumAnnualSavings: h, gradient: e => (0, p.FormattedGradient)(e, "iridescentPremiumCopy") } }) })] }), !w && !h && (0, t.jsxs)(t.Fragment, { children: [null != e && (0, t.jsx)(o.P, { styles: x.css.raw({ color: "text.onColor.primary", opacity: .65, textAlign: "center", textDecoration: "line-through", textStyle: "heading.xl" }), children: (0, t.jsx)(s.FormattedMessage, { defaultMessage: "{comparisonDiscountPercentOff}% Off", id: "xztfyY", values: { comparisonDiscountPercentOff: e } }) }), (0, t.jsx)(o.P, { styles: x.css.raw({ fontFamily: "brilliant", fontWeight: "bold", textAlign: "center", textStyle: "display.6xl" }), children: (0, t.jsx)(s.FormattedMessage, { defaultMessage: "<gradient>{discountPercentOff}% Off</gradient>", id: "fcuwjp", values: { discountPercentOff: f, gradient: e => (0, p.FormattedGradient)(e, "iridescentPremiumCopy") } }) })] }), S && (0, t.jsxs)(u.VStack, { styles: x.css.raw({ gap: "1" }), children: [(0, t.jsx)(o.P, { styles: x.css.raw({ color: "text.onColor.primary", opacity: .65, textAlign: "center", textStyle: "body.sm" }), children: (0, t.jsx)(s.FormattedMessage, { defaultMessage: "Offer expires in", id: "sOZmCQ" }) }), (0, t.jsx)(c.HStack, { styles: x.css.raw({ bgColor: "special.endstate.upsell.countdown.bg", borderRadius: "full", color: "special.endstate.upsell.countdown.text", fontVariantNumeric: "tabular-nums", fontWeight: "bold", px: "3", py: "1", textStyle: "body.sm" }), children: S })] })] })] }); }]);
};
