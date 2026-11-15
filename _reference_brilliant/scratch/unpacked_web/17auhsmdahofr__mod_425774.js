// Chunk: 17auhsmdahofr.js
// Module IDs: 425774, 643490
const moduleFactory = t => {
    "use strict";
    t.s(["fillWildcards", 0, function (t) { for (let e = 1; e < t.length; e++)
            t[e] ?? (t[e] = t[e - 1]); }], 425774);
    let e = t => 180 * t / Math.PI, i = t => n(e(Math.atan2(t[1], t[0]))), s = { x: 4, y: 5, translateX: 4, translateY: 5, scaleX: 0, scaleY: 3, scale: t => (Math.abs(t[0]) + Math.abs(t[3])) / 2, rotate: i, rotateZ: i, skewX: t => e(Math.atan(t[1])), skewY: t => e(Math.atan(t[2])), skew: t => (Math.abs(t[1]) + Math.abs(t[2])) / 2 }, n = t => ((t %= 360) < 0 && (t += 360), t), r = t => Math.sqrt(t[0] * t[0] + t[1] * t[1]), a = t => Math.sqrt(t[4] * t[4] + t[5] * t[5]), o = { x: 12, y: 13, z: 14, translateX: 12, translateY: 13, translateZ: 14, scaleX: r, scaleY: a, scale: t => (r(t) + a(t)) / 2, rotateX: t => n(e(Math.atan2(t[6], t[5]))), rotateY: t => n(e(Math.atan2(-t[2], t[0]))), rotateZ: i, rotate: i, skewX: t => e(Math.atan(t[4])), skewY: t => e(Math.atan(t[1])), skew: t => (Math.abs(t[1]) + Math.abs(t[4])) / 2 };
    function l(t) { return +!!t.includes("scale"); }
    function u(t, e) { let i, n; if (!t || "none" === t)
        return l(e); let r = t.match(/^matrix3d\(([-\d.e\s,]+)\)$/u); if (r)
        i = o, n = r;
    else {
        let e = t.match(/^matrix\(([-\d.e\s,]+)\)$/u);
        i = s;
        n = e;
    } if (!n)
        return l(e); let a = i[e], u = n[1].split(",").map(h); return "function" == typeof a ? a(u) : u[a]; }
    function h(t) { return parseFloat(t.trim()); }
    t.s(["defaultTransformValue", 0, l, "parseValueFromTransform", 0, u, "readTransformValue", 0, (t, e) => { let { transform: i = "none" } = getComputedStyle(t); return u(i, e); }], 643490);
};
