// Webpack Module Index: 32
const webpackModule_32 = function (e, t, n) {
    "use strict";
    Object.defineProperty(t, "__esModule", { value: true });
    var r = n(5), o = n(3), i = n(15), c = r.__importDefault(n(67)), a = function (e) { function t() { var t = null !== e && e.apply(this, arguments) || this; t.showBlurb = false; return t; } r.__extends(t, e); Object.defineProperty(t.prototype, "courseName", { get: function () { var e; return (null === (e = this.course._highlightResult) || undefined === e ? undefined : e.course_name.value.length) > 0 ? this.course._highlightResult.course_name.value : this.course.course_name; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "blurb", { get: function () { var e, t; if (this.showBlurb && (null === (t = null === (e = this.course._highlightResult) || undefined === e ? undefined : e.course_intro_text) || undefined === t ? undefined : t.value.length) > 0)
            return this.course._highlightResult.course_intro_text.value; }, enumerable: false, configurable: true }); r.__decorate([i.Prop(Object)], t.prototype, "course", undefined); r.__decorate([i.Prop(Boolean)], t.prototype, "showBlurb", undefined); return t = r.__decorate([o.Options({ components: { LazyImage: c.default } })], t); }(o.Vue);
    t.default = a;
};
