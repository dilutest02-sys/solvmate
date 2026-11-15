// Chunk: 17auhsmdahofr.js
// Module IDs: 439253
const moduleFactory = t => {
    "use strict";
    var e = t.i(281180), i = t.i(680225), s = t.i(859856), n = t.i(246424), r = t.i(363548), a = t.i(840817), o = t.i(706985);
    let l = { type: "spring", stiffness: 500, damping: 25, restSpeed: 10 }, u = { type: "keyframes", duration: .8 }, h = { type: "keyframes", ease: [.25, .1, .35, 1], duration: .3 };
    var c = t.i(156746);
    let d = new Set(["when", "delay", "delayChildren", "staggerChildren", "staggerDirection", "repeat", "repeatType", "repeatDelay", "from", "elapsed"]);
    var m = t.i(831853);
    t.s(["animateMotionValue", 0, (t, p, f, g = {}, y, v) => x => { let T = (0, r.getValueTransition)(g, t) || {}, b = T.delay || g.delay || 0, { elapsed: S = 0 } = g; S -= (0, e.secondsToMilliseconds)(b); let w = { keyframes: Array.isArray(f) ? f : [null, f], ease: "easeOut", velocity: p.getVelocity(), ...T, delay: -S, onUpdate: t => { p.set(t); if (T.onUpdate) {
                T.onUpdate(t);
            } }, onComplete: () => { x(); if (T.onComplete) {
                T.onComplete();
            } }, name: t, motionValue: p, element: v ? undefined : y }; if (!function (t) { for (let e in t)
            if (!d.has(e))
                return true; return false; }(T)) {
            Object.assign(w, ((t, { keyframes: e }) => e.length > 2 ? u : o.transformProps.has(t) ? t.startsWith("scale") ? { type: "spring", stiffness: 550, damping: 0 === e[1] ? 2 * Math.sqrt(550) : 30, restSpeed: 10 } : l : h)(t, w));
        } if (w.duration) {
            (w.duration = (0, e.secondsToMilliseconds)(w.duration));
        } if (w.repeatDelay) {
            (w.repeatDelay = (0, e.secondsToMilliseconds)(w.repeatDelay));
        } if (undefined !== w.from) {
            (w.keyframes[0] = w.from);
        } let P = false; if (false !== w.type && (0 !== w.duration || w.repeatDelay) || ((0, a.makeAnimationInstant)(w), 0 === w.delay && (P = true)), (i.MotionGlobalConfig.instantAnimations || i.MotionGlobalConfig.skipAnimations || y?.shouldSkipAnimations) && (P = true, (0, a.makeAnimationInstant)(w), w.delay = 0), w.allowFlatten = !T.type && !T.ease, P && !v && undefined !== p.get()) {
            let t = (0, c.getFinalKeyframe)(w.keyframes, T);
            if (undefined !== t)
                return void m.frame.update(() => { w.onUpdate(t); w.onComplete(); });
        } return T.isSync ? new n.JSAnimation(w) : new s.AsyncMotionValueAnimation(w); }], 439253);
};
