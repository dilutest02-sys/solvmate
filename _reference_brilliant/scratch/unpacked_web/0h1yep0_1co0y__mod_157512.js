// Chunk: 0h1yep0_1co0y.js
// Module IDs: 157512
const moduleFactory = (e, t, r) => { var n = { 156: function (e) { var t, r, n, i = e.exports = {}; function o() { throw Error("setTimeout has not been defined"); } function a() { throw Error("clearTimeout has not been defined"); } try {
        t = "function" == typeof setTimeout ? setTimeout : o;
    }
    catch (e) {
        t = o;
    } try {
        r = "function" == typeof clearTimeout ? clearTimeout : a;
    }
    catch (e) {
        r = a;
    } function s(e) { if (t === setTimeout)
        return setTimeout(e, 0); if ((t === o || !t) && setTimeout)
        return t = setTimeout, setTimeout(e, 0); try {
        return t(e, 0);
    }
    catch (r) {
        try {
            return t.call(null, e, 0);
        }
        catch (r) {
            return t.call(this, e, 0);
        }
    } } var c = [], u = false, l = -1; function f() { if (u && n) {
        (u = false, n.length ? c = n.concat(c) : l = -1, c.length && h());
    } } function h() { if (!u) {
        var e = s(f);
        u = true;
        for (var t = c.length; t;) {
            for (n = c, c = []; ++l < t;)
                n && n[l].run();
            l = -1;
            t = c.length;
        }
        n = null;
        u = false;
        (function (e) { if (r === clearTimeout)
            return clearTimeout(e); if ((r === a || !r) && clearTimeout)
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
    } } function p(e, t) { this.fun = e; this.array = t; } function d() { } i.nextTick = function (e) { var t = Array(arguments.length - 1); if (arguments.length > 1)
        for (var r = 1; r < arguments.length; r++)
            t[r - 1] = arguments[r]; c.push(new p(e, t)); 1 !== c.length || u || s(h); }; p.prototype.run = function () { this.fun.apply(null, this.array); }; i.title = "browser"; i.browser = true; i.env = {}; i.argv = []; i.version = ""; i.versions = {}; i.on = d; i.addListener = d; i.once = d; i.off = d; i.removeListener = d; i.removeAllListeners = d; i.emit = d; i.prependListener = d; i.prependOnceListener = d; i.listeners = function (e) { return []; }; i.binding = function (e) { throw Error("process.binding is not supported"); }; i.cwd = function () { return "/"; }; i.chdir = function (e) { throw Error("process.chdir is not supported"); }; i.umask = function () { return 0; }; } }, i = {}; function o(e) { var t = i[e]; if (undefined !== t)
    return t.exports; var r = i[e] = { exports: {} }, a = true; try {
    n[e](r, r.exports, o);
    a = false;
}
finally {
    if (a) {
        delete i[e];
    }
} return r.exports; } o.ab = "/ROOT/srv/next/node_modules/.pnpm/next@16.3.0_@babel+core@7.28.3_supports-color@8.1.1__@opentelemetry+api@1.9.1_@types+no_63b7e2f972a6949b59575dabdd329ff9/node_modules/next/dist/compiled/process/"; t.exports = o(156); };
