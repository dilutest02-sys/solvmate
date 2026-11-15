// Webpack Module Index: 15
const webpackModule_15 = function (e, t, n) {
    "use strict";
    n.r(t);
    n.d(t, "Inject", (function () { return i; }));
    n.d(t, "InjectReactive", (function () { return c; }));
    n.d(t, "Provide", (function () { return u; }));
    n.d(t, "ProvideReactive", (function () { return l; }));
    n.d(t, "Model", (function () { return p; }));
    n.d(t, "Prop", (function () { return h; }));
    n.d(t, "PropSync", (function () { return b; }));
    n.d(t, "Watch", (function () { return v; }));
    n.d(t, "Emit", (function () { return m; }));
    n.d(t, "Ref", (function () { return g; }));
    var r = n(4);
    n.d(t, "Vue", (function () { return r.default; }));
    var o = n(3);
    n.d(t, "Component", (function () { return o.default; }));
    n.d(t, "Mixins", (function () { return o.mixins; }));
    function i(e) { return Object(o.createDecorator)((function (t, n) { if (undefined === t.inject) {
        (t.inject = {});
    } Array.isArray(t.inject) || (t.inject[n] = e || n); })); }
    function c(e) { return Object(o.createDecorator)((function (t, n) { if (undefined === t.inject && (t.inject = {}), !Array.isArray(t.inject)) {
        var r = e ? e.from || e : n, o = !!e && e.default || undefined;
        t.computed || (t.computed = {});
        t.computed[n] = function () { var e = this.__reactiveInject__; return e ? e[r] : o; };
        t.inject.__reactiveInject__ = "__reactiveInject__";
    } })); }
    function a(e) { var t = function () { var n = this, r = "function" == typeof e ? e.call(this) : e; for (var o in (r = Object.create(r || null)).__reactiveInject__ = this.__reactiveInject__ || {}, t.managed)
        r[t.managed[o]] = this[o]; var i = function (e) { r[t.managedReactive[e]] = c[e]; Object.defineProperty(r.__reactiveInject__, t.managedReactive[e], { enumerable: true, get: function () { return n[e]; } }); }, c = this; for (var o in t.managedReactive)
        i(o); return r; }; t.managed = {}; t.managedReactive = {}; return t; }
    function s(e) { return "function" != typeof e || !e.managed && !e.managedReactive; }
    function u(e) { return Object(o.createDecorator)((function (t, n) { var r = t.provide; if (s(r)) {
        (r = t.provide = a(r));
    } r.managed[n] = e || n; })); }
    function l(e) { return Object(o.createDecorator)((function (t, n) { var r = t.provide; Array.isArray(t.inject) || (t.inject = t.inject || {}, t.inject.__reactiveInject__ = { from: "__reactiveInject__", default: {} }); if (s(r)) {
        (r = t.provide = a(r));
    } r.managedReactive[n] = e || n; })); }
    var f = "undefined" != typeof Reflect && undefined !== Reflect.getMetadata;
    function d(e, t, n) { if (f && !Array.isArray(e) && "function" != typeof e && undefined === e.type) {
        var r = Reflect.getMetadata("design:type", t, n);
        if (r !== Object) {
            (e.type = r);
        }
    } }
    function p(e, t) { undefined === t && (t = {}); return function (n, r) { d(t, n, r); Object(o.createDecorator)((function (n, r) { (n.props || (n.props = {}))[r] = t; n.model = { prop: r, event: e || r }; }))(n, r); }; }
    function h(e) { undefined === e && (e = {}); return function (t, n) { d(e, t, n); Object(o.createDecorator)((function (t, n) { (t.props || (t.props = {}))[n] = e; }))(t, n); }; }
    function b(e, t) { undefined === t && (t = {}); return function (n, r) { d(t, n, r); Object(o.createDecorator)((function (n, r) { (n.props || (n.props = {}))[e] = t; (n.computed || (n.computed = {}))[r] = { get: function () { return this[e]; }, set: function (t) { this.$emit("update:" + e, t); } }; }))(n, r); }; }
    function v(e, t) { if (undefined === t) {
        (t = {});
    } var n = t.deep, r = undefined !== n && n, i = t.immediate, c = undefined !== i && i; return Object(o.createDecorator)((function (t, n) { if ("object" != typeof t.watch) {
        (t.watch = Object.create(null));
    } var o = t.watch; "object" != typeof o[e] || Array.isArray(o[e]) ? undefined === o[e] && (o[e] = []) : o[e] = [o[e]]; o[e].push({ handler: n, deep: r, immediate: c }); })); }
    var y = /\B([A-Z])/g;
    function m(e) { return function (t, n, r) { var o = n.replace(y, "-$1").toLowerCase(), i = r.value; r.value = function () { for (var t = this, n = [], r = 0; r < arguments.length; r++)
        n[r] = arguments[r]; var c = function (r) { var i = e || o; undefined === r ? 0 === n.length ? t.$emit(i) : 1 === n.length ? t.$emit(i, n[0]) : t.$emit.apply(t, [i].concat(n)) : 0 === n.length ? t.$emit(i, r) : 1 === n.length ? t.$emit(i, r, n[0]) : t.$emit.apply(t, [i, r].concat(n)); }, a = i.apply(this, n); _(a) ? a.then(c) : c(a); return a; }; }; }
    function g(e) { return Object(o.createDecorator)((function (t, n) { t.computed = t.computed || {}; t.computed[n] = { cache: false, get: function () { return this.$refs[e || n]; } }; })); }
    function _(e) { return e instanceof Promise || e && "function" == typeof e.then; }
};
