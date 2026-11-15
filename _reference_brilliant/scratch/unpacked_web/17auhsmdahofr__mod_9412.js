// Chunk: 17auhsmdahofr.js
// Module IDs: 9412
const moduleFactory = t => {
    "use strict";
    var e = t.i(101018), i = t.i(560182), s = t.i(403926), n = t.i(887103), r = t.i(678954);
    t.s(["keyframes", 0, function ({ duration: t = 300, keyframes: a, times: o, ease: l = "easeInOut" }) { var u; let h = (0, i.isEasingArray)(l) ? l.map(s.easingDefinitionToFunction) : (0, s.easingDefinitionToFunction)(l), c = { done: false, value: a[0] }, d = (u = o && o.length === a.length ? o : (0, r.defaultOffset)(a), u.map(e => e * t)), m = (0, n.interpolate)(d, a, { ease: Array.isArray(h) ? h : a.map(() => h || e.easeInOut).splice(0, a.length - 1) }); return { calculatedDuration: t, next: e => (c.value = m(e), c.done = e >= t, c) }; }], 9412);
};
