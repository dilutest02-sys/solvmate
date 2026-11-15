// Chunk: 3vj3oo1t-cw8j.js
// Module IDs: 214514, 142956, 752667
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806);
    var r = e.i(130197);
    var a = e.i(792862);
    var n = e.i(61739);
    var i = e.i(506583);
    var l = e.i(902848);
    e.i(862996);
    var s = e.i(743043);
    var o = e.i(198833);
    var u = e.i(463866);
    e.i(135548);
    var d = e.i(77511);
    var c = e.i(882237);
    var p = e.i(388970);
    e.i(622015);
    var m = e.i(252333);
    let y = m.css.raw({ backgroundAttachment: "fixed", backgroundSize: "cover", bgGradient: "paywall.iridescentBgFlipped", height: "100dvh", left: "0", position: "fixed", top: "0", width: "100dvw" });
    e.s(["paywallBackgroundStyles", 0, y], 142956);
    var f = e.i(383681);
    let g = m.css.raw({ width: { base: "full", md: "358px" } });
    let h = ({ children: e, "data-testid": r, isDisabled: a, isLoading: n, onClick: i, styles: l, variant: s }) => { let o = "unstyled" === s; return (0, t.jsx)(f.Button3D, { variant: o ? "secondary" : "primary", colorPalette: o ? "outline" : "default", "data-testid": r, disabled: a, isLoading: n, onClick: i, styles: m.css.raw(g, l), children: e }); };
    e.s(["PaywallCTAButton", 0, h], 752667);
    let v = { name: "ask_a_parent_to_subscribe_viewed", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { paywallLocation: { name: "paywall_location", type: "enum", required: true, values: ["endstate", "mid_lesson", "modal", "nux", "page", "rux", "standalone"] } } };
    var C = e.i(186775);
    var b = e.i(74357);
    let w = { body: (0, a.defineMessage)({ defaultMessage: "A parent is needed to buy Premium. Have them log in with their existing account to keep going.", id: "5RmfIg" }), cta: (0, a.defineMessage)({ defaultMessage: "Back to Brilliant", id: "ZvVb7J" }), heading: (0, a.defineMessage)({ defaultMessage: "Ask a parent to subscribe", id: "OO0wR4" }), illustrationAlt: (0, a.defineMessage)({ defaultMessage: "Koji clipboard", id: "Kh8/Tr" }) };
    let x = m.css.raw({ flexDirection: "column", minHeight: "100dvh", pb: "8", position: "relative", pt: "8", px: "6", width: "full" });
    let M = m.css.raw({ marginInline: "auto", maxWidth: "383px", width: "full", zIndex: "relativeFront" });
    let F = m.css.raw(M, { alignItems: "center", gap: "6", marginTop: "auto", textAlign: "center" });
    let T = m.css.raw(M, { marginBottom: { base: "0", md: "auto" }, marginTop: { base: "auto", md: "6" }, paddingTop: "6" });
    let I = m.css.raw({ height: "120px", width: "120px" });
    let _ = m.css.raw({ textStyle: { base: "heading.lg", md: "heading.md" } });
    let A = m.css.raw({ color: "text.primary", textStyle: "body.base" });
    e.s(["AskParentToSubscribe", 0, ({ onDismiss: e, paywallLocation: a = C.PaywallLocation.STANDALONE }) => { let f = (0, i.useIntl)(); (0, r.useEffect)(() => { (0, b.track)(v, { paywallLocation: a }); }, [a]); return (0, t.jsxs)(c.Flex, { styles: x, children: [(0, t.jsx)(d.Box, { styles: y }), (0, t.jsxs)(p.VStack, { styles: F, children: [(0, t.jsx)(o.Img, { src: l.default, alt: f.formatMessage(w.illustrationAlt), styles: I }), (0, t.jsxs)(p.VStack, { styles: m.css.raw({ gap: "4" }), children: [(0, t.jsx)(s.Heading, { as: "h1", styles: _, children: (0, t.jsx)(n.FormattedMessage, { ...w.heading }) }), (0, t.jsx)(u.P, { styles: A, children: (0, t.jsx)(n.FormattedMessage, { ...w.body }) })] })] }), (0, t.jsx)(d.Box, { styles: T, children: (0, t.jsx)(h, { onClick: e, styles: m.css.raw({ width: "full" }), children: (0, t.jsx)(n.FormattedMessage, { ...w.cta }) }) })] }); }], 214514);
};
