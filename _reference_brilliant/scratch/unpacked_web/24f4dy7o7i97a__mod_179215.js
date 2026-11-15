// Chunk: 24f4dy7o7i97a.js
// Module IDs: 179215
const moduleFactory = (t, e, a) => { var r = 0 / 0, n = /^\s+|\s+$/g, o = /^[-+]0x[0-9a-f]+$/i, s = /^0b[01]+$/i, i = /^0o[0-7]+$/i, l = parseInt, d = t.g && t.g.Object === Object && t.g, u = "object" == typeof self && self && self.Object === Object && self, c = d || u || Function("return this")(), f = Object.prototype.toString, m = Math.max, p = Math.min, g = function () { return c.Date.now(); }; function h(t) { var e = typeof t; return !!t && ("object" == e || "function" == e); } function v(t) { if ("number" == typeof t)
    return t; if ("symbol" == typeof (e = t) || e && "object" == typeof e && "[object Symbol]" == f.call(e))
    return r; if (h(t)) {
    var e, a = "function" == typeof t.valueOf ? t.valueOf() : t;
    t = h(a) ? a + "" : a;
} if ("string" != typeof t)
    return 0 === t ? t : +t; t = t.replace(n, ""); var d = s.test(t); return d || i.test(t) ? l(t.slice(2), d ? 2 : 8) : o.test(t) ? r : +t; } e.exports = function (t, e, a) { var r, n, o, s, i, l, d = 0, u = false, c = false, f = true; if ("function" != typeof t)
    throw TypeError("Expected a function"); function y(e) { var a = r, o = n; r = n = undefined; d = e; return s = t.apply(o, a); } function b(t) { var a = t - l, r = t - d; return undefined === l || a >= e || a < 0 || c && r >= o; } function w() { var t, a, r, n = g(); if (b(n))
    return x(n); i = setTimeout(w, (t = n - l, a = n - d, r = e - t, c ? p(r, o - a) : r)); } function x(t) { return (i = undefined, f && r) ? y(t) : (r = n = undefined, s); } function E() { var t, a = g(), o = b(a); if (r = arguments, n = this, l = a, o) {
    if (undefined === i)
        return d = t = l, i = setTimeout(w, e), u ? y(t) : s;
    if (c)
        return i = setTimeout(w, e), y(l);
} undefined === i && (i = setTimeout(w, e)); return s; } e = v(e) || 0; h(a) && (u = !!a.leading, o = (c = "maxWait" in a) ? m(v(a.maxWait) || 0, e) : o, f = "trailing" in a ? !!a.trailing : f); E.cancel = function () { if (undefined !== i) {
    clearTimeout(i);
} d = 0; r = l = n = i = undefined; }; E.flush = function () { return undefined === i ? s : x(g()); }; return E; }; };
