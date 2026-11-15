// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 719161
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { assign: function () { return c; }, searchParamsToUrlQuery: function () { return o; }, urlQueryToSearchParams: function () { return u; } };
    for (var a in n)
        Object.defineProperty(r, a, { enumerable: true, get: n[a] });
    function o(e) { let t = {}; for (let [r, n] of e.entries()) {
        let e = t[r];
        undefined === e ? t[r] = n : Array.isArray(e) ? e.push(n) : t[r] = [e, n];
    } return t; }
    function i(e) { return "string" == typeof e ? e : ("number" != typeof e || isNaN(e)) && "boolean" != typeof e ? "" : String(e); }
    function u(e) { let t = new URLSearchParams; for (let [r, n] of Object.entries(e))
        if (Array.isArray(n))
            for (let e of n)
                t.append(r, i(e));
        else
            t.set(r, i(n)); return t; }
    function c(e, ...t) { for (let r of t) {
        for (let t of r.keys())
            e.delete(t);
        for (let [t, n] of r.entries())
            e.append(t, n);
    } return e; }
};
