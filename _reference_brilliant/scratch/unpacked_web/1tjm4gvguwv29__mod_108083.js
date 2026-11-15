// Chunk: 1tjm4gvguwv29.js
// Module IDs: 108083
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), a = e.i(130197), s = e.i(506583), i = e.i(738619), l = e.i(871684), r = e.i(652433), n = e.i(549188), o = e.i(789976), d = e.i(292588);
    e.i(862996);
    var c = e.i(463866);
    e.i(135548);
    var u = e.i(77511), p = e.i(882237), m = e.i(388970), x = e.i(505509);
    e.i(622015);
    var y = e.i(252333), g = e.i(429593);
    let f = y.css.raw({ paddingBottom: "20" }), h = y.css.raw({ backgroundColor: "bg.primary", bottom: "0", boxShadow: "elevation.md", left: "0", position: "fixed", right: "0", zIndex: "docked", _dark: { borderTopColor: "border.primary", borderTopStyle: "solid", borderTopWidth: "1px", boxShadow: "none" } }), w = y.css.raw(h, { p: "[12px 24px 24px 24px]" }), b = y.css.raw(h, { p: "6" }), j = y.css.raw({ justifyContent: "center", width: "100%" }), C = y.css.raw({ color: "text.primary", fontSize: 14, marginBottom: "3", textAlign: "center" }), M = y.css.raw({ gap: "3", width: "100%" }), v = y.css.raw({ mb: "2" });
    e.s(["FixedMobileCTA", 0, e => { let { children: h, isUpgrade: P } = e, { discount: S, paywallType: L, selectedPlan: F } = (0, a.useContext)(n.PlansContext), k = "MaturePaywallType" === L, { height: A } = (0, i.useWindowSize)(), [I, T] = (0, a.useState)(0), D = (0, s.useIntl)(); if ((0, i.useEventListener)("scroll", () => k ? T(window.scrollY) : undefined), (0, i.useMediaQuery)(`(min-width: ${x.breakpoints.md})`, { defaultValue: true, initializeWithValue: false }))
            return (0, t.jsx)(u.Box, { children: h }); let B = P ? { children: D.formatMessage({ defaultMessage: "Upgrade now", id: "9tBhzB" }) } : {}, _ = (0, g.isTrialPaywall)(L); return (0, t.jsxs)(u.Box, { styles: f, children: [h, (!k || A < I) && (0, t.jsx)(u.Box, { styles: _ ? w : b, children: _ ? (0, t.jsxs)(t.Fragment, { children: [null !== S ? (0, t.jsx)(p.Flex, { styles: j, children: (0, t.jsx)(l.DiscountTag, { discount: S, styles: v }) }) : null, "StandardTrialPaywall" === L && F ? (0, t.jsx)(c.P, { styles: C, children: (0, t.jsx)(r.PlanBillingMessage, { plan: F }) }) : null, (0, t.jsx)(m.VStack, { styles: M, children: (0, t.jsx)(d.TrialPaywallCTA, { paywallCtaType: "footer", styles: y.css.raw({ width: "full" }) }) })] }) : (0, t.jsx)(o.SubscribeButton, { ...B, paywallCtaType: "footer" }) })] }); }]);
};
