// Chunk: 08_ckwmt4dkvw.js
// Module IDs: 311284
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), a = e.i(130197), r = e.i(738619), n = e.i(505509), i = e.i(348772);
    let s = `(min-width: ${n.breakpoints.lg})`, o = (0, a.createContext)(undefined);
    e.s(["ViewportContext", 0, o, "ViewportProvider", 0, function ({ children: e, isDesktop: n, isMobileNarrow: l }) { let c = (0, r.useMediaQuery)(s, { initializeWithValue: false }), u = (0, r.useMediaQuery)("(max-width: 491px)", { initializeWithValue: false }), { isLoading: d, matches: m } = (0, i.useHydratedMediaQuery)(s), g = (0, a.useMemo)(() => ({ hydrated: d ? { isDesktop: null, isLoading: d } : { isDesktop: m, isLoading: d }, isDesktop: n ?? c, isMobileNarrow: l ?? u }), [m, c, n, d, u, l]); return (0, t.jsx)(o.Provider, { value: g, children: e }); }, "useViewport", 0, function () { let e = (0, a.useContext)(o); if (undefined === e)
            throw Error("useViewport must be used within a ViewportProvider"); return e; }]);
};
