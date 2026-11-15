// Chunk: 0fr06-mqas8-j.js
// Module IDs: 750350, 525997
const moduleFactory = e => {
    "use strict";
    var r = e.i(566806);
    var o = e.i(130197);
    var a = e.i(891668);
    e.i(135548);
    var s = e.i(77511);
    var l = e.i(960176);
    var n = e.i(882237);
    var t = e.i(388970);
    var c = e.i(758001);
    e.i(622015);
    var i = e.i(252333);
    var p = e.i(320585);
    var d = e.i(452102);
    var g = e.i(833851);
    let u = i.css.raw({ maxW: { base: "540px", lg: "353px" }, mb: "1", w: "full" });
    let b = i.css.raw({ maxW: "393px" });
    let y = { gap: "2.5", pb: { base: (0, d.isIosNativeApp)() ? `max(${g.safeAreaInsetBottom.reference}, ${p.token.var("spacing.4")})` : `calc(${g.safeAreaInsetBottom.reference} + ${p.token.var("spacing.4")})`, lg: `calc(${g.safeAreaInsetBottom.reference} + ${p.token.var("spacing.5")})` }, pt: { base: "4", lg: "5" } };
    e.s(["FOOTER_Y_DIMENSIONS", 0, y, "LAYOUT_CONTAINER_MAX_HEIGHT", 0, { lg: "852px" }, "ctaButtonBaseStyles", 0, u, "estimateFooterHeight", 0, function (e) { let { gap: r, pb: o, pt: a } = y; let s = p.token.var(`spacing.${r}`); let l = p.token.var(`spacing.${a.base}`); let n = p.token.var(`spacing.${a.lg}`); let t = `calc(52px * ${e})`; let c = `calc(${s} * ${e - 1})`; let i = `calc(${l} + ${o.base})`; let d = `calc(${n} + ${o.lg})`; return { base: `calc(${t} + ${c} + ${i})`, lg: `calc(${t} + ${c} + ${d})` }; }, "maxContentContainerWidth", 0, b], 525997);
    var m = e.i(46310);
    var f = e.i(795129);
    var v = e.i(813172);
    let h = (0, a.default)(() => e.A(410489).then(e => e.FooterPlaceholder), { loadableGenerated: { modules: [541067] }, ssr: false });
    let x = ({ children: e, contentRef: o, footerRef: a, style: s, styles: l }) => { let n = (0, m.useElementOverlap)(o, a) ? i.css.raw({ bgColor: "bg.elevated", boxShadow: "[0px 0px 25px 0px token(colors.elevation.shadow.medium)]" }) : i.css.raw({ boxShadow: "none" }); return (0, r.jsx)(t.VStack, { ref: a, style: s, styles: i.css.raw(n, l), children: e }); };
    let F = i.css.raw({ pl: "var(--safe-area-content-inset-left)", pr: "var(--safe-area-content-inset-right)" });
    e.s(["CopyContainer", 0, ({ children: e, style: o, styles: a }) => { let l = (0, c.useDebugMode)(); return (0, r.jsx)(s.Box, { styles: i.css.raw(b, { minH: { base: "150px", md: "223px" }, mx: "auto" }, a), style: { ...(0, c.debugBgColor)({ color: "pink.200", debugMode: l }), ...o }, children: e }); }, "Layout", 0, ({ content: e, contentContainerStyle: a, contentContainerStyles: t, footer: c, footerContainerStyle: p, footerContainerStyles: d, layoutContainerStyle: g, layoutContainerStyles: u, showFooterPlaceholder: b = false, viewportContainerStyle: m, viewportContainerStyles: w }) => { let I = (0, o.useRef)(null); let C = (0, o.useRef)(null); let z = (0, f.useRefHeight)(C); return (0, r.jsx)(l.Center, { styles: i.css.raw({ alignItems: "center", flexDir: "column", justifyContent: { base: "flex-start", lg: "center" }, minH: "100dvh", minW: "100dvw" }, w), style: m, children: (0, r.jsxs)(n.Flex, { styles: i.css.raw({ flexDir: "column", h: "100dvh", justifyContent: "space-between", w: "100dvw", maxH: { lg: "852px" }, minH: "fit-content", pt: "var(--safe-area-inset-top)" }, u), style: { ...(0, v.styleWithCssVars)({ "--footer-pb-base": y.pb.base, "--footer-pb-lg": y.pb.lg, textWrap: "pretty" }), ...g }, children: [(0, r.jsxs)(s.Box, { ref: I, style: a, styles: i.css.raw(F, t), children: [e, b && (0, r.jsx)(h, { footerHeight: z })] }), null != c && (0, r.jsx)(x, { contentRef: I, footerRef: C, style: p, styles: i.css.raw({ bottom: "0", gap: "2.5", mt: "auto", pb: { base: "var(--footer-pb-base)", lg: "var(--footer-pb-lg)" }, pl: "[calc(var(--safe-area-content-inset-left) + token(spacing.4))]", position: "sticky", pr: "[calc(var(--safe-area-content-inset-right) + token(spacing.4))]", pt: { base: "4", lg: "5" }, w: "full", zIndex: "relativeFront" }, d), children: c })] }) }); }, "RiveContainer", 0, ({ children: e, style: o, styles: a }) => { let s = (0, c.useDebugMode)(); return (0, r.jsx)(n.Flex, { styles: i.css.raw(b, { flexDir: "column", h: "50dvh", justifyContent: "center", maxH: "426px", minH: "200px", minW: "200px", mx: "auto", p: "5", w: "full", "& div > canvas": (0, c.debugOutline)({ color: "red.400", debugMode: s }).styles }, a, (0, c.debugInsetShadow)({ color: "green.400", debugMode: s }).styles), style: { ...(0, c.debugBgColor)({ color: "blue.200", debugMode: s }), ...(0, c.debugInsetShadow)({ color: "green.400", debugMode: s }).style, ...(0, c.debugOutline)({ color: "red.400", debugMode: s }).style, ...o }, children: e }); }], 750350);
};
