// Chunk: 0vv1eopc-_jyg.js
// Module IDs: 575149
const moduleFactory = (e, t, r) => { !function () {
    "use strict";
    var e = { 922: function (e) { e.exports = function (e, r, n, a) { r = r || "&"; n = n || "="; var s = {}; if ("string" != typeof e || 0 === e.length)
            return s; var o = /\+/g; e = e.split(r); var i = 1e3; if (a && "number" == typeof a.maxKeys) {
            (i = a.maxKeys);
        } var l = e.length; if (i > 0 && l > i) {
            (l = i);
        } for (var c = 0; c < l; ++c) {
            var u, p, d, m, g = e[c].replace(o, "%20"), h = g.indexOf(n);
            (h >= 0 ? (u = g.substr(0, h), p = g.substr(h + 1)) : (u = g, p = ""), d = decodeURIComponent(u), m = decodeURIComponent(p), Object.prototype.hasOwnProperty.call(s, d)) ? t(s[d]) ? s[d].push(m) : s[d] = [s[d], m] : s[d] = m;
        } return s; }; var t = Array.isArray || function (e) { return "[object Array]" === Object.prototype.toString.call(e); }; }, 790: function (e) { var t = function (e) { switch (typeof e) {
            case "string": return e;
            case "boolean": return e ? "true" : "false";
            case "number": return isFinite(e) ? e : "";
            default: return "";
        } }; e.exports = function (e, s, o, i) { return (s = s || "&", o = o || "=", null === e && (e = undefined), "object" == typeof e) ? n(a(e), function (a) { var i = encodeURIComponent(t(a)) + o; return r(e[a]) ? n(e[a], function (e) { return i + encodeURIComponent(t(e)); }).join(s) : i + encodeURIComponent(t(e[a])); }).join(s) : i ? encodeURIComponent(t(i)) + o + encodeURIComponent(t(e)) : ""; }; var r = Array.isArray || function (e) { return "[object Array]" === Object.prototype.toString.call(e); }; function n(e, t) { if (e.map)
            return e.map(t); for (var r = [], n = 0; n < e.length; n++)
            r.push(t(e[n], n)); return r; } var a = Object.keys || function (e) { var t = []; for (var r in e)
            Object.prototype.hasOwnProperty.call(e, r) && t.push(r); return t; }; } }, r = {};
    function n(t) { var a = r[t]; if (undefined !== a)
        return a.exports; var s = r[t] = { exports: {} }, o = true; try {
        e[t](s, s.exports, n);
        o = false;
    }
    finally {
        if (o) {
            delete r[t];
        }
    } return s.exports; }
    n.ab = "/ROOT/srv/next/node_modules/.pnpm/next@16.3.0_@babel+core@7.28.3_supports-color@8.1.1__@opentelemetry+api@1.9.1_@types+no_63b7e2f972a6949b59575dabdd329ff9/node_modules/next/dist/compiled/querystring-es3/";
    var a = {};
    a.decode = a.parse = n(922);
    a.encode = a.stringify = n(790);
    t.exports = a;
}(); };
