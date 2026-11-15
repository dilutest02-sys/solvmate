// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 567720
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { safeCompile: function () { return c; }, safePathToRegexp: function () { return u; }, safeRegexpToFunction: function () { return s; }, safeRouteMatcher: function () { return l; } };
    for (var a in n)
        Object.defineProperty(r, a, { enumerable: true, get: n[a] });
    let o = e.r(427778), i = e.r(920470);
    function u(e, t, r) { if ("string" != typeof e)
        return (0, o.pathToRegexp)(e, t, r); let n = (0, i.hasAdjacentParameterIssues)(e), a = n ? (0, i.normalizeAdjacentParameters)(e) : e; try {
        return (0, o.pathToRegexp)(a, t, r);
    }
    catch (a) {
        if (!n)
            try {
                let n = (0, i.normalizeAdjacentParameters)(e);
                return (0, o.pathToRegexp)(n, t, r);
            }
            catch (e) { }
        throw a;
    } }
    function c(e, t) { let r = (0, i.hasAdjacentParameterIssues)(e), n = r ? (0, i.normalizeAdjacentParameters)(e) : e; try {
        let e = (0, o.compile)(n, t);
        if (r)
            return t => (0, i.stripNormalizedSeparators)(e(t));
        return e;
    }
    catch (n) {
        if (!r)
            try {
                let r = (0, i.normalizeAdjacentParameters)(e), n = (0, o.compile)(r, t);
                return e => (0, i.stripNormalizedSeparators)(n(e));
            }
            catch (e) { }
        throw n;
    } }
    function s(e, t) { let r = (0, o.regexpToFunction)(e, t || []); return e => { let t = r(e); return !!t && { ...t, params: (0, i.stripParameterSeparators)(t.params) }; }; }
    function l(e) { return t => { let r = e(t); return !!r && (0, i.stripParameterSeparators)(r); }; }
};
