// Webpack Module Index: 47
const webpackModule_47 = function (e, t) { var n, r, o = e.exports = {}; function i() { throw new Error("setTimeout has not been defined"); } function c() { throw new Error("clearTimeout has not been defined"); } function a(e) { if (n === setTimeout)
    return setTimeout(e, 0); if ((n === i || !n) && setTimeout)
    return n = setTimeout, setTimeout(e, 0); try {
    return n(e, 0);
}
catch (t) {
    try {
        return n.call(null, e, 0);
    }
    catch (t) {
        return n.call(this, e, 0);
    }
} } !function () { try {
    n = "function" == typeof setTimeout ? setTimeout : i;
}
catch (e) {
    n = i;
} try {
    r = "function" == typeof clearTimeout ? clearTimeout : c;
}
catch (e) {
    r = c;
} }(); var s, u = [], l = false, f = -1; function d() { if (l && s) {
    (l = false, s.length ? u = s.concat(u) : f = -1, u.length && p());
} } function p() { if (!l) {
    var e = a(d);
    l = true;
    for (var t = u.length; t;) {
        for (s = u, u = []; ++f < t;)
            s && s[f].run();
        f = -1;
        t = u.length;
    }
    s = null;
    l = false;
    (function (e) { if (r === clearTimeout)
        return clearTimeout(e); if ((r === c || !r) && clearTimeout)
        return r = clearTimeout, clearTimeout(e); try {
        r(e);
    }
    catch (t) {
        try {
            return r.call(null, e);
        }
        catch (t) {
            return r.call(this, e);
        }
    } })(e);
} } function h(e, t) { this.fun = e; this.array = t; } function b() { } o.nextTick = function (e) { var t = new Array(arguments.length - 1); if (arguments.length > 1)
    for (var n = 1; n < arguments.length; n++)
        t[n - 1] = arguments[n]; u.push(new h(e, t)); 1 !== u.length || l || a(p); }; h.prototype.run = function () { this.fun.apply(null, this.array); }; o.title = "browser"; o.browser = true; o.env = {}; o.argv = []; o.version = ""; o.versions = {}; o.on = b; o.addListener = b; o.once = b; o.off = b; o.removeListener = b; o.removeAllListeners = b; o.emit = b; o.prependListener = b; o.prependOnceListener = b; o.listeners = function (e) { return []; }; o.binding = function (e) { throw new Error("process.binding is not supported"); }; o.cwd = function () { return "/"; }; o.chdir = function (e) { throw new Error("process.chdir is not supported"); }; o.umask = function () { return 0; }; };
