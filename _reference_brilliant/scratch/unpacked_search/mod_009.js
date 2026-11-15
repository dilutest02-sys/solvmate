// Webpack Module Index: 9
const webpackModule_9 = function (e, t, n) {
    "use strict";
    Object.defineProperty(t, "__esModule", { value: true });
    var r = n(5), o = n(3), i = r.__importDefault(n(14)), c = n(24), a = function (e) { function t() { return null !== e && e.apply(this, arguments) || this; } r.__extends(t, e); t.prototype.beforeCreate = function () { if ("android" === c.Platform.iOS) {
        (window.addEventListener("load", (function () { return i.default.IOS.loaded(); })), document.addEventListener("touchstart", (function () { }), true));
    } }; return t; }(o.Vue);
    t.default = a;
};
