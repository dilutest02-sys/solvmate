// Chunk: 0fr06-mqas8-j.js
// Module IDs: 558088
const moduleFactory = (e, r, o) => {
    "use strict";
    Object.defineProperty(o, "__esModule", { value: true });
    var a = { default: function () { return d; }, noSSR: function () { return p; } };
    for (var s in a)
        Object.defineProperty(o, s, { enumerable: true, get: a[s] });
    let l = e.r(840769), n = e.r(566806);
    e.r(130197);
    let t = l._(e.r(69383)), c = "u" < typeof window;
    function i(e) { return { default: e?.default || e }; }
    function p(e, r) { if (delete r.webpack, delete r.modules, !c)
        return e(r); let o = r.loading; return () => (0, n.jsx)(o, { error: null, isLoading: true, pastDelay: false, timedOut: false }); }
    function d(e, r) { let o = t.default, a = { loading: ({ error: e, isLoading: r, pastDelay: o }) => null }; e instanceof Promise ? a.loader = () => e : "function" == typeof e ? a.loader = e : "object" == typeof e && (a = { ...a, ...e }); let s = (a = { ...a, ...r }).loader; return (a.loadableGenerated && (a = { ...a, ...a.loadableGenerated }, delete a.loadableGenerated), "boolean" != typeof a.ssr || a.ssr) ? o({ ...a, loader: () => null != s ? s().then(i) : Promise.resolve(i(() => null)) }) : (delete a.webpack, delete a.modules, p(o, a)); }
    if (("function" == typeof o.default || "object" == typeof o.default && null !== o.default) && undefined === o.default.__esModule) {
        (Object.defineProperty(o.default, "__esModule", { value: true }), Object.assign(o.default, o), r.exports = o.default);
    }
};
