// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 920470
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { PARAM_SEPARATOR: function () { return o; }, hasAdjacentParameterIssues: function () { return i; }, normalizeAdjacentParameters: function () { return u; }, normalizeTokensForRegexp: function () { return c; }, stripNormalizedSeparators: function () { return s; }, stripParameterSeparators: function () { return l; } };
    for (var a in n)
        Object.defineProperty(r, a, { enumerable: true, get: n[a] });
    let o = "_NEXTSEP_";
    function i(e) { return "string" == typeof e && !!(/\/\(\.{1,3}\):[^/\s]+/.test(e) || /:[a-zA-Z_][a-zA-Z0-9_]*:[a-zA-Z_][a-zA-Z0-9_]*/.test(e)); }
    function u(e) { let t = e; return (t = t.replace(/(\([^)]*\)):([^/\s]+)/g, `$1${o}:$2`)).replace(/:([^:/\s)]+)(?=:)/g, `:$1${o}`); }
    function c(e) { return e.map(e => "object" == typeof e && null !== e && "modifier" in e && ("*" === e.modifier || "+" === e.modifier) && "prefix" in e && "suffix" in e && "" === e.prefix && "" === e.suffix ? { ...e, prefix: "/" } : e); }
    function s(e) { return e.replace(RegExp(`\\)${o}`, "g"), ")"); }
    function l(e) { let t = {}; for (let [r, n] of Object.entries(e))
        "string" == typeof n ? t[r] = n.replace(RegExp(`^${o}`), "") : Array.isArray(n) ? t[r] = n.map(e => "string" == typeof e ? e.replace(RegExp(`^${o}`), "") : e) : t[r] = n; return t; }
};
