// Webpack Module Index: 64
const webpackModule_64 = function (e, t, n) {
    "use strict";
    var r = function (e) { switch (typeof e) {
        case "string": return e;
        case "boolean": return e ? "true" : "false";
        case "number": return isFinite(e) ? e : "";
        default: return "";
    } };
    e.exports = function (e, t, n, a) { t = t || "&"; n = n || "="; null === e && (e = undefined); return "object" == typeof e ? i(c(e), (function (c) { var a = encodeURIComponent(r(c)) + n; return o(e[c]) ? i(e[c], (function (e) { return a + encodeURIComponent(r(e)); })).join(t) : a + encodeURIComponent(r(e[c])); })).join(t) : a ? encodeURIComponent(r(a)) + n + encodeURIComponent(r(e)) : ""; };
    var o = Array.isArray || function (e) { return "[object Array]" === Object.prototype.toString.call(e); };
    function i(e, t) { if (e.map)
        return e.map(t); for (var n = [], r = 0; r < e.length; r++)
        n.push(t(e[r], r)); return n; }
    var c = Object.keys || function (e) { var t = []; for (var n in e)
        Object.prototype.hasOwnProperty.call(e, n) && t.push(n); return t; };
};
