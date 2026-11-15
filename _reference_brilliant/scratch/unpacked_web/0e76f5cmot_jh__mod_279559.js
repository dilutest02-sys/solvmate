// Chunk: 0e76f5cmot_jh.js
// Module IDs: 279559
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var a = { default: function () { return C; }, useLinkStatus: function () { return P; } };
    for (var n in a)
        Object.defineProperty(r, n, { enumerable: true, get: a[n] });
    let o = e.r(127851), i = e.r(566806), l = o._(e.r(130197)), s = e.r(364508), u = e.r(976939), c = e.r(223079), d = e.r(636942), f = e.r(562853), m = e.r(579939), p = e.r(880527), g = e.r(527158), v = e.r(712722), b = e.r(653845), y = new Set;
    function _(e, t, r, a) { if (!("u" < typeof window) && (0, u.isLocalURL)(t)) {
        if (!a.bypassPrefetchedCheck) {
            let n = t + "%" + r + "%" + (undefined !== a.locale ? a.locale : "locale" in e ? e.locale : undefined);
            if (y.has(n))
                return;
            y.add(n);
        }
        e.prefetch(t, r, a).catch(e => { });
    } }
    function h(e) { return "string" == typeof e ? e : (0, c.formatUrl)(e); }
    let E = l.default.forwardRef(function (e, t) { let r, a, { href: n, as: o, children: c, prefetch: y = null, passHref: E, replace: x, shallow: P, scroll: C, locale: F, onClick: w, onNavigate: T, onMouseEnter: D, onTouchStart: I, legacyBehavior: S = false, transitionTypes: k, ...M } = e; r = c; if (S && ("string" == typeof r || "number" == typeof r)) {
        (r = (0, i.jsx)("a", { children: r }));
    } let N = l.default.useContext(m.RouterContext), j = false !== y, { href: L, as: O } = l.default.useMemo(() => { if (!N) {
        let e = h(n);
        return { href: e, as: o ? h(o) : e };
    } let [e, t] = (0, s.resolveHref)(N, n, true); return { href: e, as: o ? (0, s.resolveHref)(N, o) : t || e }; }, [N, n, o]), A = l.default.useRef(L), R = l.default.useRef(O); if (S) {
        (a = l.default.Children.only(r));
    } let U = S ? a && "object" == typeof a && a.ref : t, [V, $, G] = (0, p.useIntersection)({ rootMargin: "200px" }), K = l.default.useCallback(e => { if ((R.current !== O || A.current !== L)) {
        (G(), R.current = O, A.current = L);
    } V(e); }, [O, L, G, V]), z = (0, b.useMergedRef)(K, U); l.default.useEffect(() => { !N || $ && j && _(N, L, O, { bypassPrefetchedCheck: false, locale: F }); }, [O, L, $, F, j, N?.locale, N]); let Z = { ref: z, onClick(e) { S || "function" != typeof w || w(e); if (S && a.props && "function" == typeof a.props.onClick) {
            a.props.onClick(e);
        } !N || e.defaultPrevented || function (e, t, r, a, n, o, i, l, s) { let c, { nodeName: d } = e.currentTarget; if (!("A" === d.toUpperCase() && ((c = e.currentTarget.getAttribute("target")) && "_self" !== c || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.nativeEvent && 2 === e.nativeEvent.which) || e.currentTarget.hasAttribute("download"))) {
            if (!(0, u.isLocalURL)(r)) {
                if (n) {
                    (e.preventDefault(), location.replace(r));
                }
                return;
            }
            e.preventDefault();
            (() => { if (s) {
                let e = false;
                if (s({ preventDefault: () => { e = true; } }), e)
                    return;
            } let e = i ?? true; "beforePopState" in t ? t[n ? "replace" : "push"](r, a, { shallow: o, locale: l, scroll: e }) : t[n ? "replace" : "push"](a || r, { scroll: e }); })();
        } }(e, N, L, O, x, P, C, F, T); }, onMouseEnter(e) { S || "function" != typeof D || D(e); if (S && a.props && "function" == typeof a.props.onMouseEnter) {
            a.props.onMouseEnter(e);
        } if (N) {
            _(N, L, O, { locale: F, priority: true, bypassPrefetchedCheck: true });
        } }, onTouchStart: function (e) { S || "function" != typeof I || I(e); if (S && a.props && "function" == typeof a.props.onTouchStart) {
            a.props.onTouchStart(e);
        } if (N) {
            _(N, L, O, { locale: F, priority: true, bypassPrefetchedCheck: true });
        } } }; if ((0, d.isAbsoluteUrl)(O))
        Z.href = O;
    else if (!S || E || "a" === a.type && !("href" in a.props)) {
        let e = undefined !== F ? F : N?.locale;
        Z.href = N?.isLocaleDomain && (0, g.getDomainLocale)(O, e, N?.locales, N?.domainLocales) || (0, v.addBasePath)((0, f.addLocale)(O, e, N?.defaultLocale));
    } return S ? l.default.cloneElement(a, Z) : (0, i.jsx)("a", { ...M, ...Z, children: r }); }), x = (0, l.createContext)({ pending: false }), P = () => (0, l.useContext)(x), C = E;
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
