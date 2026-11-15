// Webpack Module Index: 37
const webpackModule_37 = function (e, t, n) {
    "use strict";
    Object.defineProperty(t, "__esModule", { value: true });
    var r = n(5), o = n(3), i = n(15), c = r.__importDefault(n(67)), a = function (e) { function t() { var t = null !== e && e.apply(this, arguments) || this; t.imageWidth = 0; return t; } r.__extends(t, e); t.prototype.highlighted = function (e) { var t, n; return null !== (n = null === (t = this.quiz._highlightResult[e]) || undefined === t ? undefined : t.value) && undefined !== n ? n : ""; }; t.prototype.mounted = function () { var e = 2 * parseFloat(window.getComputedStyle(this.$el).paddingLeft); this.imageWidth = this.$el.offsetWidth + e; }; r.__decorate([i.Prop(Object)], t.prototype, "quiz", undefined); return t = r.__decorate([o.Options({ components: { LazyImage: c.default } })], t); }(o.Vue);
    t.default = a;
};
