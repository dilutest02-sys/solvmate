// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 975001
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { PathnameContextProviderAdapter: function () { return m; }, adaptForAppRouterInstance: function () { return f; }, adaptForPathParams: function () { return h; }, adaptForSearchParams: function () { return p; } };
    for (var o in n)
        Object.defineProperty(r, o, { enumerable: true, get: n[o] });
    let a = e.r(127851), i = e.r(566806), l = a._(e.r(130197)), s = e.r(526758), u = e.r(181061), c = e.r(674264), d = e.r(436932);
    function f(e) { return { back() { e.back(); }, forward() { e.forward(); }, refresh() { e.reload(); }, hmrRefresh() { }, push(t, { scroll: r } = {}) { e.push(t, undefined, { scroll: r }); }, replace(t, { scroll: r } = {}) { e.replace(t, undefined, { scroll: r }); }, prefetch(t) { e.prefetch(t); }, bfcacheId: "0" }; }
    function p(e) { return e.isReady && e.query ? (0, c.asPathToSearchParams)(e.asPath) : new URLSearchParams; }
    function h(e) { if (!e.isReady || !e.query)
        return null; let t = {}; for (let r of Object.keys((0, d.getRouteRegex)(e.pathname).groups))
        t[r] = e.query[r]; return t; }
    function m({ children: e, router: t, ...r }) { let n = (0, l.useRef)(r.isAutoExport), o = (0, l.useMemo)(() => { let e, r = n.current; if (r && (n.current = false), (0, u.isDynamicRoute)(t.pathname) && (t.isFallback || r && !t.isReady))
        return null; try {
        e = new URL(t.asPath, "http://f");
    }
    catch (e) {
        return "/";
    } return e.pathname; }, [t.asPath, t.isFallback, t.isReady, t.pathname]); return (0, i.jsx)(s.PathnameContext.Provider, { value: o, children: e }); }
};
