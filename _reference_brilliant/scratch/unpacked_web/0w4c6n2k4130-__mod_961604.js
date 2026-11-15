// Chunk: 0w4c6n2k4130-.js
// Module IDs: 961604, 734190, 870535, 497080, 875595, 611488, 568512
const moduleFactory = e => {
    "use strict";
    var t, r = e.i(165807), n = "Invariant Violation", i = Object.setPrototypeOf, s = undefined === i ? function (e, t) { e.__proto__ = t; return e; } : i, o = function (e) { function t(r) { if (undefined === r) {
        (r = n);
    } var i = e.call(this, "number" == typeof r ? n + ": " + r + " (see https://github.com/apollographql/invariant-packages)" : r) || this; i.framesToPop = 1; i.name = n; s(i, t.prototype); return i; } (0, r.__extends)(t, e); return t; }(Error);
    function a(e, t) { if (!e)
        throw new o(t); }
    var l = ["debug", "log", "warn", "error", "silent"], u = l.indexOf("log");
    function c(e) { return function () { if (l.indexOf(e) >= u)
        return (console[e] || console.log).apply(console, arguments); }; }
    (t = a || (a = {})).debug = c("debug");
    t.log = c("log");
    t.warn = c("warn");
    t.error = c("error");
    var h = "3.13.9";
    function f(e) { try {
        return e();
    }
    catch (e) { } }
    e.s(["version", 0, h], 734190);
    e.s(["maybe", 0, f], 870535);
    let p = f(function () { return globalThis; }) || f(function () { return window; }) || f(function () { return self; }) || f(function () { return e.g; }) || f(function () { return f.constructor("return this")(); });
    e.s(["default", 0, p], 497080);
    var d = new Map;
    function y(e) { var t = d.get(e) || 1; d.set(e, t + 1); return "".concat(e, ":").concat(t, ":").concat(Math.random().toString(36).slice(2)); }
    function v(e, t) { if (undefined === t) {
        (t = 0);
    } var r = y("stringifyForDisplay"); return JSON.stringify(e, function (e, t) { return undefined === t ? r : t; }, t).split(JSON.stringify(r)).join("<undefined>"); }
    function m(e) { return function (t) { for (var r = [], n = 1; n < arguments.length; n++)
        r[n - 1] = arguments[n]; if ("number" == typeof t) {
        var i = t;
        (t = _(i)) || (t = T(i, r), r = []);
    } e.apply(undefined, [t].concat(r)); }; }
    e.s(["makeUniqueId", 0, y], 875595);
    e.s(["stringifyForDisplay", 0, v], 611488);
    var g = Object.assign(function (e, t) { for (var r = [], n = 2; n < arguments.length; n++)
        r[n - 2] = arguments[n]; e || a(e, _(t, r) || T(t, r)); }, { debug: m(a.debug), log: m(a.log), warn: m(a.warn), error: m(a.error) }), b = Symbol.for("ApolloErrorMessageHandler_" + h);
    function E(e) { if ("string" == typeof e)
        return e; try {
        return v(e, 2).slice(0, 1e3);
    }
    catch (e) {
        return "<non-serializable>";
    } }
    function _(e, t) { if (undefined === t && (t = []), e)
        return p[b] && p[b](e, t.map(E)); }
    function T(e, t) { if (undefined === t && (t = []), e)
        return "An error occurred! For more details, see the full error text at https://go.apollo.dev/c/err#".concat(encodeURIComponent(JSON.stringify({ version: h, message: e, args: t.map(E) }))); }
    e.s(["invariant", 0, g, "newInvariantError", 0, function (e) { for (var t = [], r = 1; r < arguments.length; r++)
            t[r - 1] = arguments[r]; return new o(_(e, t) || T(e, t)); }], 568512);
    e.s([], 961604);
};
