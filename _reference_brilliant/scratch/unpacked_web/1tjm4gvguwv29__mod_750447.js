// Chunk: 1tjm4gvguwv29.js
// Module IDs: 750447
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), a = e.i(130197), s = e.i(70486), i = e.i(335667);
    e.i(862996);
    var l = e.i(743043), r = e.i(463866);
    e.i(135548);
    var n = e.i(77511), o = e.i(244969), d = e.i(796348), c = e.i(119520), u = e.i(890002);
    e.i(622015);
    var p = e.i(252333);
    e.i(543658);
    var m = e.i(493559);
    let x = p.css.raw({ display: "block", _dark: { display: "none" } }), y = p.css.raw({ display: "none", _dark: { display: "block" } }), g = p.css.raw({ backgroundImage: "linear-gradient(0deg, rgba(255, 255, 255, 0.00) 0%, {colors.white} 62.11%), linear-gradient(0deg, rgba(255, 255, 255, 0.80) 0%, rgba(255, 255, 255, 0.80) 100%), linear-gradient(66deg, {colors.blue.400} 14.55%, {colors.pink.400} 42.56%, {colors.yellow.500} 73.53%)", _dark: { backgroundImage: "linear-gradient(0deg, rgba(20, 20, 20, 0.00) 0%, {colors.gray.950} 62.11%), linear-gradient(0deg, rgba(20, 20, 20, 0.70) 0%, rgba(20, 20, 20, 0.70) 100%), linear-gradient(66deg, {colors.blue.400} 14.55%, {colors.pink.400} 42.56%, {colors.yellow.500} 73.53%)" } }), f = p.css.raw({ color: "text.primary", fontSize: { base: "36", lg: "60" }, fontWeight: 500, letterSpacing: { base: "[-0.36px]", lg: "[-1.2px]" }, lineHeight: "110%", textAlign: "center" }), h = p.css.raw({ color: "text.primary", textAlign: "center", textStyle: { base: "body.base", lg: "body.lg" } }), w = p.css.raw({ h: "auto", mt: { base: "2", md: "0" }, pb: { base: "4", md: "12" }, pt: { base: "4", md: "12" }, width: { base: "180px", md: "211px" } }), b = p.css.raw({ pb: "0", pt: "0", py: "0" });
    e.s(["PaywallHeaderLayout", 0, e => { let { children: j, disableSectionBackground: C, enableAboveTheFoldOnly: M, heading: v, headingStyleOverrides: P, image: S, imageStyleOverrides: L, onClose: F, paywallSectionStyleOverrides: k, showCloseButton: A = true, subheading: I } = e, { isModal: T } = (0, a.useContext)(u.ModalContext); return (0, t.jsxs)(i.PaywallSection, { styles: p.css.raw(b, C ? undefined : g, M ? { minHeight: "100vh" } : undefined, k), children: [T && A ? (0, t.jsx)(c.PaywallCloseButton, { onClose: F ?? (() => { }) }) : null, (0, t.jsxs)(s.PaywallContainer, { children: [S ?? (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)(d.KojiKeyIridescent, { withDarkKeyhole: true, styles: p.css.raw(w, x, L) }), (0, t.jsx)(o.KojiKeyDarkIridescent, { styles: p.css.raw(w, y, L) })] }), (0, t.jsx)(l.Heading, { as: "h1", style: m.coFoRobertFont.style, styles: p.css.raw(P?.textStyle ? { color: "text.primary", textAlign: "center" } : f, { marginBottom: { base: "4", lg: !T || I ? "4" : "0" } }, P), children: v }), I ? (0, t.jsx)(r.P, { styles: h, children: I }) : null, (0, t.jsx)(n.Box, { styles: p.css.raw({ w: "full" }), children: j })] })] }); }]);
};
