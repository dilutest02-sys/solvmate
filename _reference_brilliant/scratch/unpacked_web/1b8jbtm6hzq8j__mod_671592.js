// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 671592
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { DEFAULT_SEGMENT_KEY: function () { return f; }, NOT_FOUND_SEGMENT_KEY: function () { return p; }, PAGE_SEGMENT_KEY: function () { return l; }, addSearchParamsIfPageSegment: function () { return c; }, computeSelectedLayoutSegment: function () { return s; }, getSegmentValue: function () { return o; }, getSelectedLayoutSegmentPath: function () { return function e(t, r, n = true, a = []) { let i; if (n)
            i = t[1][r];
        else {
            let e = t[1];
            i = e.children ?? Object.values(e)[0];
        } if (!i)
            return a; let u = o(i[0]); return !u || u.startsWith(l) ? a : (a.push(u), e(i, r, false, a)); }; }, isGroupSegment: function () { return i; }, isParallelRouteSegment: function () { return u; } };
    for (var a in n)
        Object.defineProperty(r, a, { enumerable: true, get: n[a] });
    function o(e) { return Array.isArray(e) ? e[1] : e; }
    function i(e) { return "(" === e[0] && e.endsWith(")"); }
    function u(e) { return e.startsWith("@") && "@children" !== e; }
    function c(e, t) { if (e.includes(l)) {
        let e = JSON.stringify(t);
        return "{}" !== e ? l + "?" + e : l;
    } return e; }
    function s(e, t) { if (!e || 0 === e.length)
        return null; let r = "children" === t ? e[0] : e[e.length - 1]; return r === f ? null : r; }
    let l = "__PAGE__", f = "__DEFAULT__", p = "/_not-found";
};
