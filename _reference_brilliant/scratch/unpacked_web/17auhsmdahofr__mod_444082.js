// Chunk: 17auhsmdahofr.js
// Module IDs: 444082
const moduleFactory = t => {
    "use strict";
    var e = t.i(363548), i = t.i(365631), s = t.i(826540), n = t.i(223478), r = t.i(407301), a = t.i(224040), o = t.i(439253), l = t.i(831853);
    t.s(["animateTarget", 0, function (t, u, { delay: h = 0, transitionOverride: c, type: d } = {}) { let { transition: m, transitionEnd: p, ...f } = u, g = t.getDefaultTransition(); m = m ? (0, i.resolveTransition)(m, g) : g; let y = m?.reduceMotion; if (c) {
            (m = c);
        } let v = [], x = d && t.animationState && t.animationState.getState()[d]; for (let i in f) {
            let n = t.getValue(i, t.latestValues[i] ?? null), u = f[i];
            if (undefined === u || x && function ({ protectedKeys: t, needsAnimating: e }, i) { let s = t.hasOwnProperty(i) && true !== e[i]; e[i] = false; return s; }(x, i))
                continue;
            let c = { delay: h, ...(0, e.getValueTransition)(m || {}, i) }, d = n.get();
            if (undefined !== d && !n.isAnimating() && !Array.isArray(u) && u === d && !c.velocity) {
                l.frame.update(() => n.set(u));
                continue;
            }
            let p = false;
            if (window.MotionHandoffAnimation) {
                let e = (0, a.getOptimisedAppearId)(t);
                if (e) {
                    let t = window.MotionHandoffAnimation(e, i, l.frame);
                    if (null !== t) {
                        (c.startTime = t, p = true);
                    }
                }
            }
            (0, r.addValueToWillChange)(t, i);
            let g = y ?? t.shouldReduceMotion;
            n.start((0, o.animateMotionValue)(i, n, u, g && s.positionalKeys.has(i) ? { type: false } : c, t, p));
            let T = n.animation;
            if (T) {
                v.push(T);
            }
        } if (p) {
            let e = () => l.frame.update(() => { if (p) {
                (0, n.setTarget)(t, p);
            } });
            v.length ? Promise.all(v).then(e) : e();
        } return v; }]);
};
