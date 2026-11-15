// Webpack Module Index: 3
const webpackModule_3 = function (e, t, n) {
    "use strict";
    n.r(t);
    n.d(t, "Options", (function () { return g; }));
    n.d(t, "Vue", (function () { return m; }));
    n.d(t, "createDecorator", (function () { return _; }));
    n.d(t, "mixins", (function () { return j; }));
    n.d(t, "setup", (function () { return O; }));
    var r = n(1);
    /**
      * vue-class-component v8.0.0-alpha.6
      * (c) 2015-present Evan You
      * @license MIT
      */ function o(e, t) { if (!(e instanceof t))
        throw new TypeError("Cannot call a class as a function"); }
    function i(e, t) { for (var n = 0; n < t.length; n++) {
        var r = t[n];
        r.enumerable = r.enumerable || false;
        r.configurable = true;
        if ("value" in r) {
            (r.writable = true);
        }
        Object.defineProperty(e, r.key, r);
    } }
    function c(e, t, n) { t in e ? Object.defineProperty(e, t, { value: n, enumerable: true, configurable: true, writable: true }) : e[t] = n; return e; }
    function a(e, t) { var n = Object.keys(e); if (Object.getOwnPropertySymbols) {
        var r = Object.getOwnPropertySymbols(e);
        if (t) {
            (r = r.filter((function (t) { return Object.getOwnPropertyDescriptor(e, t).enumerable; })));
        }
        n.push.apply(n, r);
    } return n; }
    function s(e) { for (var t = 1; t < arguments.length; t++) {
        var n = null != arguments[t] ? arguments[t] : {};
        t % 2 ? a(Object(n), true).forEach((function (t) { c(e, t, n[t]); })) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : a(Object(n)).forEach((function (t) { Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t)); }));
    } return e; }
    function u(e, t) { if ("function" != typeof t && null !== t)
        throw new TypeError("Super expression must either be null or a function"); e.prototype = Object.create(t && t.prototype, { constructor: { value: e, writable: true, configurable: true } }); if (t) {
        f(e, t);
    } }
    function l(e) { return (l = Object.setPrototypeOf ? Object.getPrototypeOf : function (e) { return e.__proto__ || Object.getPrototypeOf(e); })(e); }
    function f(e, t) { return (f = Object.setPrototypeOf || function (e, t) { e.__proto__ = t; return e; })(e, t); }
    function d(e, t) { return !t || "object" != typeof t && "function" != typeof t ? function (e) { if (undefined === e)
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }(e) : t; }
    function p(e) { var t = function () { if ("undefined" == typeof Reflect || !Reflect.construct)
        return false; if (Reflect.construct.sham)
        return false; if ("function" == typeof Proxy)
        return true; try {
        Date.prototype.toString.call(Reflect.construct(Date, [], (function () { })));
        return true;
    }
    catch (e) {
        return false;
    } }(); return function () { var n, r = l(e); if (t) {
        var o = l(this).constructor;
        n = Reflect.construct(r, arguments, o);
    }
    else
        n = r.apply(this, arguments); return d(this, n); }; }
    function h(e) { return function (e) { if (Array.isArray(e))
        return b(e); }(e) || function (e) { if ("undefined" != typeof Symbol && Symbol.iterator in Object(e))
        return Array.from(e); }(e) || function (e, t) { if (!e)
        return; if ("string" == typeof e)
        return b(e, t); var n = Object.prototype.toString.call(e).slice(8, -1); if ("Object" === n && e.constructor) {
        (n = e.constructor.name);
    } if ("Map" === n || "Set" === n)
        return Array.from(e); if ("Arguments" === n || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n))
        return b(e, t); }(e) || function () { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }(); }
    function b(e, t) { if ((null == t || t > e.length)) {
        (t = e.length);
    } for (var n = 0, r = new Array(t); n < t; n++)
        r[n] = e[n]; return r; }
    function v(e, t, n) { Object.defineProperty(e, t, { get: n, enumerable: false, configurable: true }); }
    var y = function () { function e(t, n) { var r = this; o(this, e); v(this, "$props", (function () { return t; })); v(this, "$attrs", (function () { return n.attrs; })); v(this, "$slots", (function () { return n.slots; })); v(this, "$emit", (function () { return n.emit; })); Object.keys(t).forEach((function (e) { Object.defineProperty(r, e, { enumerable: false, configurable: true, writable: true, value: t[e] }); })); } var t, n, c; t = e; c = [{ key: "registerHooks", value: function (e) { var t; (t = this.__vccHooks).push.apply(t, h(e)); } }, { key: "__vccOpts", get: function () { if (this === m)
                return {}; var e = this.hasOwnProperty("__vccCache") && this.__vccCache; if (e)
                return e; var t = this, n = this.__vccCache = this.hasOwnProperty("__vccBase") ? s({}, this.__vccBase) : {}; n.extends = function (e) { var t = Object.getPrototypeOf(e.prototype); if (t)
                return t.constructor.__vccOpts; }(t); var o = this.hasOwnProperty("__vccMixins") && this.__vccMixins; if (o) {
                (n.mixins = n.mixins ? n.mixins.concat(o) : o);
            } n.methods = s({}, n.methods); n.computed = s({}, n.computed); var i = t.prototype; Object.getOwnPropertyNames(i).forEach((function (e) { if ("constructor" !== e)
                if (t.__vccHooks.indexOf(e) > -1)
                    n[e] = i[e];
                else {
                    var r = Object.getOwnPropertyDescriptor(i, e);
                    "function" != typeof r.value ? (r.get || r.set) && (n.computed[e] = { get: r.get, set: r.set }) : n.methods[e] = r.value;
                } })); n.setup = function (e, n) { var o = new t(e, n), i = Object.keys(o), c = Object(r.k)({}); i.forEach((function (e) { undefined === o[e] || o[e] && o[e].__s || (c[e] = o[e], function (e, t, n) { Object.defineProperty(e, t, { get: function () { return n[t]; }, set: function (e) { n[t] = e; }, enumerable: true, configurable: true }); }(o, e, c)); })); i.forEach((function (e) { if (o[e] && o[e].__s) {
                (c[e] = o[e].__s());
            } })); return c; }; var c = this.hasOwnProperty("__vccDecorators") && this.__vccDecorators; c && c.forEach((function (e) { return e(n); })); ["render", "ssrRender", "__file", "__cssModules", "__scopeId", "__hmrId"].forEach((function (e) { if (t[e]) {
                (n[e] = t[e]);
            } })); return n; } }]; (n = null) && i(t.prototype, n); c && i(t, c); return e; }();
    y.__vccHooks = ["data", "beforeCreate", "created", "beforeMount", "mounted", "beforeUnmount", "unmounted", "beforeUpdate", "updated", "activated", "deactivated", "render", "errorCaptured", "serverPrefetch"];
    var m = y;
    function g(e) { return function (t) { t.__vccBase = e; return t; }; }
    function _(e) { return function (t, n, r) { var o = "function" == typeof t ? t : t.constructor; o.__vccDecorators || (o.__vccDecorators = []); if ("number" != typeof r) {
        (r = undefined);
    } o.__vccDecorators.push((function (t) { return e(t, n, r); })); }; }
    function j() { for (var e = arguments.length, t = new Array(e), n = 0; n < e; n++)
        t[n] = arguments[n]; var r; (r = function (e) { u(r, e); var n = p(r); function r(e, i) { var c; o(this, r); c = n.call(this, e, i); t.forEach((function (t) { var n = new t(e, i); Object.keys(n).forEach((function (e) { c[e] = n[e]; })); })); return c; } return r; }(m)).__vccMixins = t.map((function (e) { return e.__vccOpts; })); return r; }
    function O(e) { return { __s: e }; }
};
