// Chunk: 1d0wmjzc3n8ix.js
// Module IDs: 746689
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), a = e.i(932572), s = e.i(639604);
    e.i(225189);
    var i = e.i(229617), r = e.i(130197), l = e.i(891668), n = e.i(185322), o = e.i(860621);
    e.i(135548);
    var d = e.i(528075), C = e.i(264136), p = e.i(960176), c = e.i(337964);
    e.i(305826);
    var u = e.i(97693);
    e.i(622015);
    var x = e.i(252333);
    let g = () => { let { data: e } = (0, u.useGetCommonDataQuery)({}); return (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)(c.LogoutButton, { variant: "secondaryOutline", styles: x.css.raw({ height: "48px", paddingBottom: "4", paddingLeft: "6", paddingRight: "6", paddingTop: "4" }) }), (0, t.jsx)(C.default, { href: "/", className: (0, x.css)({ _hover: { opacity: .7 } }), children: (0, t.jsx)(p.Center, { styles: x.css.raw({ bg: "yellow.500", borderRadius: "full", color: "white", h: "10", w: "10" }), children: e?.session?.activeUser?.firstName?.charAt(0) ?? "" }) })] }); }, h = () => (0, t.jsx)(o.AppHeaderContainer, { styles: x.css.raw({ position: "sticky" }), children: (0, t.jsx)(d.HStack, { styles: x.css.raw({ display: { base: "none", lg: "flex" }, gap: "4" }), children: (0, t.jsx)(g, {}) }) });
    var m = e.i(749737), f = e.i(882237), b = e.i(792862), y = e.i(612644), w = e.i(511452);
    let v = () => { let e = (0, n.useRouter)(); return (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)(y.AppHeaderButton, { href: (0, w.buildLoginUrl)(e.asPath), message: (0, b.defineMessage)({ defaultMessage: "Sign in", id: "SQJto2" }), styles: x.css.raw({ display: { base: "none", lg: "inline-flex" }, px: "6" }) }), (0, t.jsx)(y.AppHeaderButton, { href: w.nuxWelcomeUrl, variant: "primary", color: "green", message: (0, b.defineMessage)({ defaultMessage: "Sign up", id: "8HJxXG" }), styles: x.css.raw({ px: "5" }) })] }); }, V = () => (0, t.jsx)(o.AppHeaderContainer, { children: (0, t.jsx)(d.HStack, { styles: x.css.raw({ gap: "2" }), children: (0, t.jsx)(v, {}) }) }), j = (0, x.css)({ left: "0", position: "fixed", right: "0", top: "0", zIndex: "appBar" }), L = () => { let [e, a] = (0, r.useState)(false), s = (0, r.useCallback)(() => { a(window.scrollY > 200); }, []); (0, r.useEffect)(() => (s(), window.addEventListener("scroll", s), () => { window.removeEventListener("scroll", s); }), [s]); return (0, t.jsxs)(f.Flex, { styles: x.css.raw({ w: "100%", zIndex: "appBar" }), children: [(0, t.jsx)(V, {}), (0, t.jsx)(m.motion.div, { initial: false, animate: { y: e ? "0%" : "-100%" }, transition: { duration: .2, ease: "easeInOut" }, className: j, children: (0, t.jsx)(V, {}) })] }); };
    var M = e.i(186622);
    let H = (0, l.default)(() => e.A(121927).then(e => e.Banner), { loadableGenerated: { modules: [224587] }, ssr: false }), S = ({ hideBannerForLoggedIn: e = false }) => { let a = (0, n.useRouter)(), { data: s, error: i, loading: l, refetch: d } = (0, u.useGetCommonDataQuery)({}), { data: C, refetch: p } = (0, M.useGetBannerQuery)({ variables: { route: a.asPath } }); return ((0, r.useEffect)(() => { d(); p(); }, [a.asPath, d, p]), l || i || !s) ? (0, t.jsx)(o.AppHeaderContainer, {}) : s.session?.activeUser ? (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)(h, {}), C?.banner && !e && (0, t.jsx)(H, { banner: C.banner })] }) : (0, t.jsxs)(t.Fragment, { children: [C?.banner && (0, t.jsx)(H, { banner: C.banner }), (0, t.jsx)(L, {})] }); };
    var k = e.i(452102), T = e.i(655870);
    let I = x.css.raw({ alignItems: "stretch" });
    e.s(["MarketingPage", 0, function ({ align: e, children: r, contentContainerProps: l, contentContainerStyles: n, fullWidth: o, headerProps: d, hideFooter: C, hideHeader: p, styles: c, ...u }) { let g = (0, T.useHasMounted)() && (0, k.isNativeApp)(), h = c; "stretch" === e && (h = c ? x.css.raw(I, c) : I); return (0, t.jsxs)(a.BasePage, { ...u, styles: h, children: [!p && !g && (0, t.jsx)(S, { ...d }), o ? r : (0, t.jsx)(s.ContainedPageContent, { outerContainerProps: l, outerContainerStyles: n, children: r }), !C && !g && (0, t.jsx)(i.Footer, {})] }); }], 746689);
};
