// Webpack Module Index: 103
const webpackModule_103 = function (e, t, n) {
    "use strict";
    function r(e, t) { return Object.prototype.hasOwnProperty.call(e, t); }
    e.exports = function (e, t, n, i) { t = t || "&"; n = n || "="; var c = {}; if ("string" != typeof e || 0 === e.length)
        return c; var a = /\+/g; e = e.split(t); var s = 1e3; if (i && "number" == typeof i.maxKeys) {
        (s = i.maxKeys);
    } var u = e.length; if (s > 0 && u > s) {
        (u = s);
    } for (var l = 0; l < u; ++l) {
        var f, d, p, h, b = e[l].replace(a, "%20"), v = b.indexOf(n);
        v >= 0 ? (f = b.substr(0, v), d = b.substr(v + 1)) : (f = b, d = "");
        p = decodeURIComponent(f);
        h = decodeURIComponent(d);
        r(c, p) ? o(c[p]) ? c[p].push(h) : c[p] = [c[p], h] : c[p] = h;
    } return c; };
    var o = Array.isArray || function (e) { return "[object Array]" === Object.prototype.toString.call(e); };
};
