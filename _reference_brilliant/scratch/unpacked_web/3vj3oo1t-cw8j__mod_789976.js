// Chunk: 3vj3oo1t-cw8j.js
// Module IDs: 789976, 807012, 292588, 429593
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), r = e.i(130197), a = e.i(61739), n = e.i(549188), i = e.i(383681), l = e.i(127818);
    e.i(305826);
    var s = e.i(97693);
    e.i(622015);
    var o = e.i(252333);
    let u = ({ children: e, paywallCtaType: u, ...d }) => { let { data: c, loading: p } = (0, s.useGetCommonDataQuery)({}), m = (c?.session?.activeUser ?? null) !== null, { openLoginOrSignupModal: y } = (0, l.useLoginSignupContext)(), { checkoutHref: f, onSubscribeClicked: g } = (0, r.useContext)(n.PlansContext); return (0, t.jsx)(i.Button3D, { colorPalette: "iridescent", disabled: p, href: f, onClick: e => { g(u); m || (e.preventDefault(), y(l.ModalState.SignupOptions, { nextUrl: "/subscribe/" })); }, shimmer: "animated", styles: o.css.raw({ width: "full" }), ...d, children: e || (0, t.jsx)(a.FormattedMessage, { defaultMessage: "Subscribe now", id: "mmafso" }) }); };
    e.s(["SubscribeButton", 0, u], 789976);
    e.i(135548);
    var d = e.i(388970);
    let c = (0, r.createContext)({ headerType: "progress-bar", trialLength: 0, setHeaderType: () => undefined });
    e.s(["TrialPaywallHeaderContext", 0, c, "TrialPaywallHeaderProvider", 0, ({ children: e, paywall: a }) => { let [n, i] = (0, r.useState)("progress-bar"), l = "StandardTrialPaywall" === a.__typename, s = (0, r.useMemo)(() => ({ headerType: n, setHeaderType: i, trialLength: l ? a.trialLength : 0 }), [n, l, a, i]); return l ? (0, t.jsx)(c.Provider, { value: s, children: e }) : e ?? null; }], 807012);
    let p = o.css.raw({ gap: { base: "3", lg: "6" }, width: "100%" });
    e.s(["TrialPaywallCTA", 0, ({ paywallCtaType: e, ...n }) => { let { trialLength: i } = (0, r.useContext)(c); return (0, t.jsx)(d.VStack, { styles: p, children: (0, t.jsx)(u, { paywallCtaType: e, ...n, children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "Start your {trialLength}-day free trial", id: "VZ3n+J", values: { trialLength: i } }) }) }); }], 292588);
    e.s(["isTrialPaywall", 0, function (e) { return "StandardTrialPaywall" === e; }], 429593);
};
