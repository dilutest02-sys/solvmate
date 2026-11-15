// Webpack Module Index: 31
const webpackModule_31 = function (e, t, n) {
    "use strict";
    Object.defineProperty(t, "__esModule", { value: true });
    var r = n(5), o = n(3), i = n(15), c = r.__importDefault(n(66)), a = function (e) { function t() { return null !== e && e.apply(this, arguments) || this; } r.__extends(t, e); t.prototype.tappedCourse = function (e, t) { this.$emit("tapped-course", e, t + 1); }; r.__decorate([i.Prop(Object)], t.prototype, "group", undefined); return t = r.__decorate([o.Options({ components: { CourseSearchCard: c.default }, emits: ["tapped-course"] })], t); }(o.Vue);
    t.default = a;
};
