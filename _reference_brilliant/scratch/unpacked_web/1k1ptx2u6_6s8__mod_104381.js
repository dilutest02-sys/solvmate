// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 104381
const moduleFactory = (e, t, r) => {
    "use strict";
    let n, o, a, i, l, s, u, c, d, f, p, h;
    Object.defineProperty(r, "__esModule", { value: true });
    var m = { emitter: function () { return H; }, hydrate: function () { return ef; }, initialize: function () { return $; }, router: function () { return n; }, version: function () { return B; } };
    for (var _ in m)
        Object.defineProperty(r, _, { enumerable: true, get: m[_] });
    let y = e.r(840769), b = e.r(566806);
    e.r(112877);
    let g = y._(e.r(130197)), E = y._(e.r(121830)), v = e.r(881574), P = y._(e.r(267091)), R = e.r(579939), S = e.r(214117), j = e.r(627132), x = e.r(719161), w = e.r(636942), O = e.r(811170), T = y._(e.r(75986)), A = y._(e.r(628091)), C = e.r(646947), M = e.r(647820), N = e.r(828911), L = e.r(806516), D = e.r(874208), k = e.r(354356), I = e.r(474891), q = e.r(975001), F = e.r(526758), U = e.r(281299);
    e.r(872981);
    e.r(462331);
    let B = "16.3.0", H = (0, P.default)(), X = false;
    class W extends g.default.Component {
        componentDidCatch(e, t) { this.props.fn(e, t); }
        componentDidMount() { this.scrollToHash(); if (n.isSsr && (o.isFallback || o.nextExport && ((0, j.isDynamicRoute)(n.pathname) || location.search || 1) || o.props && o.props.__N_SSG && (location.search || 1))) {
            n.replace(n.pathname + "?" + String((0, x.assign)((0, x.urlQueryToSearchParams)(n.query), new URLSearchParams(location.search))), a, { _h: 1, shallow: !o.isFallback && !X }).catch(e => { if (!e.cancelled)
                throw e; });
        } }
        componentDidUpdate() { this.scrollToHash(); }
        scrollToHash() { let { hash: e } = location; if (!(e = e && e.substring(1)))
            return; let t = document.getElementById(e); if (t) {
            setTimeout(() => t.scrollIntoView(), 0);
        } }
        render() { return this.props.children; }
    }
    async function $(t = {}) { o = JSON.parse(document.getElementById("__NEXT_DATA__").textContent); window.__NEXT_DATA__ = o; h = o.defaultLocale; let r = o.assetPrefix || ""; self.__next_set_public_path__(`${r}/_next/`); a = (0, w.getURL)(); if ((0, k.hasBasePath)(a)) {
        (a = (0, D.removeBasePath)(a));
    } {
        let { normalizeLocalePath: t } = e.r(63527), { detectDomainLocale: r } = e.r(34251), { parseRelativeUrl: n } = e.r(525234), { formatUrl: i } = e.r(223079);
        if (o.locales) {
            let e = n(a), l = t(e.pathname, o.locales);
            l.detectedLocale ? (e.pathname = l.pathname, a = i(e)) : h = o.locale;
            let s = r(false, window.location.hostname);
            if (s) {
                (h = s.defaultLocale);
            }
        }
    } if (o.scriptLoader) {
        let { initScriptLoader: t } = e.r(833579);
        t(o.scriptLoader);
    } i = new A.default(o.buildId, r); let u = ([e, t]) => i.routeLoader.onEntrypoint(e, t); window.__NEXT_P && window.__NEXT_P.map(e => setTimeout(() => u(e), 0)); window.__NEXT_P = []; window.__NEXT_P.push = u; (s = (0, T.default)()).getIsSsr = () => n.isSsr; l = document.getElementById("__next"); return { assetPrefix: r }; }
    function z(e, t) { return (0, b.jsx)(e, { ...t }); }
    function G({ children: e }) { let t = g.default.useMemo(() => (0, q.adaptForAppRouterInstance)(n), []); return (0, b.jsx)(W, { fn: e => Q({ App: d, err: e }).catch(e => console.error("Error rendering page: ", e)), children: (0, b.jsx)(I.AppRouterContext.Provider, { value: t, children: (0, b.jsx)(F.SearchParamsContext.Provider, { value: (0, q.adaptForSearchParams)(n), children: (0, b.jsx)(q.PathnameContextProviderAdapter, { router: n, isAutoExport: self.__NEXT_DATA__.autoExport ?? false, children: (0, b.jsx)(F.PathParamsContext.Provider, { value: (0, q.adaptForPathParams)(n), children: (0, b.jsx)(R.RouterContext.Provider, { value: (0, M.makePublicRouterInstance)(n), children: (0, b.jsx)(v.HeadManagerContext.Provider, { value: s, children: (0, b.jsx)(L.ImageConfigContext.Provider, { value: { deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840], imageSizes: [32, 48, 64, 96, 128, 256, 384], qualities: [75, 90], path: "/_next/image/", loader: "custom", dangerouslyAllowSVG: false, unoptimized: false }, children: e }) }) }) }) }) }) }) }); }
    let V = e => t => { let r = { ...t, Component: p, err: o.err, router: n }; return (0, b.jsx)(G, { children: z(e, r) }); };
    function Q(t) { let { App: r, err: l } = t; console.error(l); console.error("A client-side exception has occurred, see here for more info: https://nextjs.org/docs/messages/client-side-exception-occurred"); return i.loadPage("/_error").then(({ page: n, styleSheets: o }) => u?.Component === n ? e.A(4611).then(n => e.A(825274).then(e => (t.App = r = e.default, n))).then(e => ({ ErrorComponent: e.default, styleSheets: [] })) : { ErrorComponent: n, styleSheets: o }).then(({ ErrorComponent: e, styleSheets: i }) => { let s = V(r), u = { Component: e, AppTree: s, router: n, ctx: { err: l, pathname: o.page, query: o.query, asPath: a, AppTree: s } }; return Promise.resolve(t.props?.err ? t.props : (0, w.loadGetInitialProps)(r, u)).then(r => ec({ ...t, err: l, Component: e, styleSheets: i, props: r })); }); }
    function J({ callback: e }) { g.default.useLayoutEffect(() => e(), [e]); return null; }
    let K = "beforeRender", Y = "afterRender", Z = "afterHydrate", ee = "routeChange", et = "Next.js-hydration", er = "Next.js-route-change-to-render", en = "Next.js-render", eo = null, ea = true;
    function ei() { [K, Z, Y, ee].forEach(e => performance.clearMarks(e)); }
    function el() { if (w.ST) {
        (performance.mark(Z), performance.getEntriesByName(K, "mark").length && (performance.measure("Next.js-before-hydration", "navigationStart", K), performance.measure(et, K, Z)), f && performance.getEntriesByName(et).forEach(f), ei());
    } }
    function es() { if (!w.ST)
        return; performance.mark(Y); let e = performance.getEntriesByName(ee, "mark"); if (e.length) {
        (performance.getEntriesByName(K, "mark").length && (performance.measure(er, e[0].name, K), performance.measure(en, K, Y), f && (performance.getEntriesByName(en).forEach(f), performance.getEntriesByName(er).forEach(f))), ei(), [er, en].forEach(e => performance.clearMeasures(e)));
    } }
    function eu({ callbacks: e, children: t }) { g.default.useLayoutEffect(() => e.forEach(e => e()), [e]); return t; }
    function ec(e) { var t, r; let o, a, { App: i, Component: s, props: d, err: f } = e, p = "initial" in e ? undefined : e.styleSheets; s = s || u.Component; let h = { ...d = d || u.props, Component: s, err: f, router: n }; u = h; let m = new Promise((e, t) => { if (c) {
        c();
    } a = () => { c = null; e(); }; c = () => { c = null; let e = Object.defineProperty(Error("Cancel rendering route"), "__NEXT_ERROR_CODE", { value: "E503", enumerable: false, configurable: true }); e.cancelled = true; t(e); }; }); function _() { a(); } !function () { let e; if (!p)
        return; let t = new Set((e = document.querySelectorAll("style[data-n-href]"), [].slice.call(e)).map(e => e.getAttribute("data-n-href"))), r = document.querySelector("noscript[data-n-css]"), n = r?.getAttribute("data-n-css"); p.forEach(({ href: e, text: r }) => { if (!t.has(e)) {
        let t = document.createElement("style");
        t.setAttribute("data-n-href", e);
        t.setAttribute("media", "x");
        if (n) {
            t.setAttribute("nonce", n);
        }
        document.head.appendChild(t);
        t.appendChild(document.createTextNode(r));
    } }); }(); let y = (0, b.jsxs)(b.Fragment, { children: [(0, b.jsx)(J, { callback: function () { if (e.scroll) {
                    let { x: t, y: r } = e.scroll;
                    (0, S.disableSmoothScrollDuringRouteTransition)(() => { window.scrollTo(t, r); });
                } } }), (0, b.jsxs)(G, { children: [z(i, h), (0, b.jsx)(O.Portal, { type: "next-route-announcer", children: (0, b.jsx)(C.RouteAnnouncer, {}) })] })] }); t = l; r = e => (0, b.jsx)(eu, { callbacks: [e, _], children: (0, b.jsx)(g.default.StrictMode, { children: y }) }); w.ST && performance.mark(K); o = r(ea ? el : es); eo ? (0, g.default.startTransition)(() => { eo.render(o); }) : (eo = E.default.hydrateRoot(t, o, { onRecoverableError: U.onRecoverableError }), ea = false); return m; }
    async function ed(e) { if (e.err && (undefined === e.Component || !e.isHydratePass))
        return void await Q(e); try {
        await ec(e);
    }
    catch (r) {
        let t = (0, N.getProperError)(r);
        if (t.cancelled)
            throw t;
        await Q({ ...e, err: t });
    } }
    async function ef(e) { let t = o.err; try {
        let e = await i.routeLoader.whenEntrypoint("/_app");
        if ("error" in e)
            throw e.error;
        let { component: t, exports: r } = e;
        d = t;
        if (r && r.reportWebVitals) {
            (f = ({ id: e, name: t, startTime: n, value: o, duration: a, entryType: i, entries: l, attribution: s }) => { let u, c = `${Date.now()}-${Math.floor(Math.random() * (9e12 - 1)) + 1e12}`; if (l && l.length) {
                (u = l[0].startTime);
            } let d = { id: e || c, name: t, startTime: n || u, value: null == o ? a : o, label: "mark" === i || "measure" === i ? "custom" : "web-vital" }; if (s) {
                (d.attribution = s);
            } r.reportWebVitals(d); });
        }
        let n = await i.routeLoader.whenEntrypoint(o.page);
        if ("error" in n)
            throw n.error;
        p = n.component;
    }
    catch (e) {
        t = (0, N.getProperError)(e);
    } if (window.__NEXT_PRELOADREADY) {
        await window.__NEXT_PRELOADREADY(o.dynamicIds);
    } n = (0, M.createRouter)(o.page, o.query, a, { initialProps: o.props, pageLoader: i, App: d, Component: p, wrapApp: V, err: t, isFallback: !!o.isFallback, subscription: (e, t, r) => ed(Object.assign({}, e, { App: t, scroll: r })), locale: o.locale, locales: o.locales, defaultLocale: h, domainLocales: o.domainLocales, isPreview: o.isPreview }); X = await n._initialMatchesMiddlewarePromise; let r = { App: d, initial: true, Component: p, props: o.props, err: t, isHydratePass: true }; if (e?.beforeRender) {
        await e.beforeRender();
    } ed(r); }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
