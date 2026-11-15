// Webpack Module Index: 94
const webpackModule_94 = function (e, t, n) { var r; function o(e) { function n() { if (n.enabled) {
    var e = n, o = +new Date, i = o - (r || o);
    e.diff = i;
    e.prev = r;
    e.curr = o;
    r = o;
    for (var c = new Array(arguments.length), a = 0; a < c.length; a++)
        c[a] = arguments[a];
    c[0] = t.coerce(c[0]);
    if ("string" != typeof c[0]) {
        c.unshift("%O");
    }
    var s = 0;
    c[0] = c[0].replace(/%([a-zA-Z%])/g, (function (n, r) { if ("%%" === n)
        return n; s++; var o = t.formatters[r]; if ("function" == typeof o) {
        var i = c[s];
        n = o.call(e, i);
        c.splice(s, 1);
        s--;
    } return n; }));
    t.formatArgs.call(e, c);
    var u = n.log || t.log || console.log.bind(console);
    u.apply(e, c);
} } n.namespace = e; n.enabled = t.enabled(e); n.useColors = t.useColors(); n.color = function (e) { var n, r = 0; for (n in e)
    r = (r << 5) - r + e.charCodeAt(n), r |= 0; return t.colors[Math.abs(r) % t.colors.length]; }(e); "function" == typeof t.init && t.init(n); return n; } (t = e.exports = o.debug = o.default = o).coerce = function (e) { return e instanceof Error ? e.stack || e.message : e; }; t.disable = function () { t.enable(""); }; t.enable = function (e) { t.save(e); t.names = []; t.skips = []; for (var n = ("string" == typeof e ? e : "").split(/[\s,]+/), r = n.length, o = 0; o < r; o++)
    n[o] && ("-" === (e = n[o].replace(/\*/g, ".*?"))[0] ? t.skips.push(new RegExp("^" + e.substr(1) + "$")) : t.names.push(new RegExp("^" + e + "$"))); }; t.enabled = function (e) { var n, r; for (n = 0, r = t.skips.length; n < r; n++)
    if (t.skips[n].test(e))
        return false; for (n = 0, r = t.names.length; n < r; n++)
    if (t.names[n].test(e))
        return true; return false; }; t.humanize = n(95); t.names = []; t.skips = []; t.formatters = {}; };
