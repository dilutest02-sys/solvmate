// Chunk: 17auhsmdahofr.js
// Module IDs: 760290, 922598, 568551, 411100, 265032, 80153, 853131
const moduleFactory = t => {
    "use strict";
    function e(t) { return null !== t && "object" == typeof t && "function" == typeof t.start; }
    function i(t) { return "string" == typeof t || Array.isArray(t); }
    t.s(["isAnimationControls", 0, e], 922598);
    t.s(["isVariantLabel", 0, i], 568551);
    let s = ["animate", "whileInView", "whileFocus", "whileHover", "whileTap", "whileDrag", "exit"], n = ["initial", ...s];
    function r(t) { return e(t.animate) || n.some(e => i(t[e])); }
    t.s(["variantPriorityOrder", 0, s, "variantProps", 0, n], 411100);
    t.s(["isControllingVariants", 0, r, "isVariantNode", 0, function (t) { return !!(r(t) || t.variants); }], 760290);
    var a = t.i(629365), o = t.i(809457);
    t.s(["updateMotionValuesFromProps", 0, function (t, e, i) { for (let s in e) {
            let n = e[s], r = i[s];
            if ((0, o.isMotionValue)(n))
                t.addValue(s, n);
            else if ((0, o.isMotionValue)(r))
                t.addValue(s, (0, a.motionValue)(n, { owner: t }));
            else if (r !== n)
                if (t.hasValue(s)) {
                    let e = t.getValue(s);
                    true === e.liveStyle ? e.jump(n) : e.hasAnimated || e.set(n);
                }
                else {
                    let e = t.getStaticValue(s);
                    t.addValue(s, (0, a.motionValue)(undefined !== e ? e : n, { owner: t }));
                }
        } for (let s in i)
            undefined === e[s] && t.removeValue(s); return e; }], 265032);
    let l = { current: null }, u = { current: false };
    t.s(["hasReducedMotionListener", 0, u, "prefersReducedMotion", 0, l], 80153);
    let h = "u" > typeof window;
    t.s(["initPrefersReducedMotion", 0, function () { if (u.current = true, h)
            if (window.matchMedia) {
                let t = window.matchMedia("(prefers-reduced-motion)"), e = () => l.current = t.matches;
                t.addEventListener("change", e);
                e();
            }
            else
                l.current = false; }], 853131);
};
