// Chunk: 1d0wmjzc3n8ix.js
// Module IDs: 583061, 856048
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), a = e.i(130197), s = e.i(891668);
    e.i(135548);
    var i = e.i(77511);
    e.i(622015);
    var r = e.i(252333);
    let l = { base: "5", md: "6", lg: "8" }, n = r.css.raw({ marginX: "auto", maxWidth: "calc(1176px + 2 * token(spacing.8))", paddingX: l, width: "full" });
    e.s(["CONTENT_COLUMN_WIDTH_PX", 0, 1176, "contentColumnGutters", 0, l, "contentColumnStyles", 0, n], 856048);
    var o = e.i(265501), d = e.i(554809), C = e.i(738619), p = e.i(508940);
    let c = (0, s.default)(() => e.A(121927).then(e => e.Banner), { loadableGenerated: { modules: [224587] }, ssr: false }), u = r.css.raw({ bg: "bg.oat", boxShadow: "[0 0 0 100vmax token(colors.bg.oat)]", clipPath: "[inset(0 -100vmax)]", marginLeft: { xl: `[calc(${o.LOHP_INSET} * -1)]` }, marginRight: { xl: `[calc(${o.LOHP_INSET} * -1)]` }, marginTop: { xl: "-8" }, paddingLeft: { xl: `[${o.LOHP_INSET}]` }, paddingRight: { xl: `[${o.LOHP_INSET}]` }, paddingTop: { xl: "8" }, '[data-content-width="full"] &': { marginTop: "0", marginX: "0", paddingTop: "0", paddingX: "0" } }), x = r.css.raw({ bg: "transparent" });
    e.s(["LohpShell", 0, function ({ aboveFoldBackground: e = "default", banner: s, belowHero: n, children: g, contentWidth: h = "contained", ctaPersona: m, hero: f, navAppearance: b = "default", sem: y }) { let w = (0, a.useRef)(null), v = (0, a.useRef)(null); !function (e) { let { bannerHeight: t } = (0, p.useBanner)(); (0, C.useIsomorphicLayoutEffect)(() => { let a = e.current; if (!a)
            return; if (0 === t) {
            a.style.transform = "";
            return;
        } let s = 0, i = () => { s = 0; let e = Math.max(0, t - window.scrollY); a.style.transform = e > 0 ? `translateY(${e}px)` : ""; }, r = () => { s || (s = window.requestAnimationFrame(i)); }; i(); window.addEventListener("scroll", r, { passive: true }); return () => { window.removeEventListener("scroll", r); if (s) {
            window.cancelAnimationFrame(s);
        } }; }, [t, e]); }(v); return (0, t.jsxs)(t.Fragment, { children: [s && (0, t.jsx)(c, { banner: s }), (0, t.jsxs)(i.Box, { "data-slot": "logged-out-homepage", "data-content-width": h, styles: r.css.raw({ bg: { base: "bg.oat", xl: "bg.primary" }, display: "flex", flexDirection: "column", marginX: "auto", maxWidth: "1440px", paddingBottom: "0", paddingLeft: { base: "0", xl: `[${o.LOHP_INSET}]` }, paddingRight: { base: "0", xl: `[${o.LOHP_INSET}]` }, paddingTop: { base: "0", xl: "8" }, width: "full", '&[data-content-width="full"]': { maxWidth: "none", paddingLeft: "0", paddingRight: "0", paddingTop: "0" } }), children: [(0, t.jsx)(i.Box, { "data-slot": "lohp-nav-fixed", "data-appearance": b, ref: v, styles: r.css.raw({ left: { base: "5", xl: `[${o.LOHP_INSET}]` }, marginX: { xl: "auto" }, maxWidth: { xl: `calc(1440px - ${o.LOHP_INSET} * 2)` }, position: "fixed", right: { base: "5", xl: `[${o.LOHP_INSET}]` }, top: { base: "4", xl: "6" }, zIndex: "sticky", '&[data-appearance="glassPill"]': { left: l, maxWidth: "1176px", right: l, top: { base: "4", lg: "[26px]" } } }), children: (0, t.jsx)(d.LohpNavBar, { appearance: b, ctaPersona: m, heroRef: w, sem: y }) }), (0, t.jsxs)(i.Box, { "data-slot": "lohp-above-fold", styles: "oat" === e ? u : x, children: [(0, t.jsx)(i.Box, { "data-slot": "lohp-nav-spacer", "data-nav-appearance": b, styles: r.css.raw({ height: { base: "68px", xl: "56px" }, '&[data-nav-appearance="glassPill"]': { height: { base: `calc(token(spacing.4) + ${d.GLASS_PILL_HEIGHT_PX}px)`, lg: `calc(26px + ${d.GLASS_PILL_HEIGHT_PX}px)` } } }) }), (0, t.jsx)(i.Box, { ref: w, children: f }), n] }), g] })] }); }], 583061);
};
