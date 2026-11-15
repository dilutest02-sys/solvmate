// Chunk: 17auhsmdahofr.js
// Module IDs: 150369, 702300, 840817
const moduleFactory = t => {
    "use strict";
    var e = t.i(143309), i = t.i(539932), s = t.i(824342), n = t.i(246424), r = t.i(123693), a = t.i(342891), o = t.i(751492), l = t.i(52527);
    let u = { anticipate: t.i(593544).anticipate, backInOut: l.backInOut, circInOut: o.circInOut };
    class h extends r.NativeAnimation {
        constructor(t) { !function (t) { if ("string" == typeof t.ease && t.ease in u) {
            (t.ease = u[t.ease]);
        } }(t); (0, a.replaceTransitionType)(t); super(t); if (undefined !== t.startTime && false !== t.autoplay) {
            (this.startTime = t.startTime);
        } this.options = t; }
        updateMotionValue(t) { let { motionValue: r, onUpdate: a, onComplete: o, element: l, ...u } = this.options; if (!r)
            return; if (undefined !== t)
            return void r.set(t); let h = new n.JSAnimation({ ...u, autoplay: false }), c = Math.max(10, i.time.now() - this.startTime), d = (0, e.clamp)(0, 10, c - 10), m = h.sample(c).value, { name: p } = this.options; if (l && p) {
            (0, s.setStyle)(l, p, m);
        } r.setWithVelocity(h.sample(Math.max(0, c - d)).value, m, d); h.stop(); }
    }
    t.s(["NativeAnimationExtended", 0, h], 150369);
    var c = t.i(527881), d = t.i(779891), m = t.i(227604);
    let p = (t, e) => "zIndex" !== e && !!("number" == typeof t || Array.isArray(t) || "string" == typeof t && (m.complex.test(t) || "0" === t) && !t.startsWith("url("));
    t.s(["canAnimate", 0, function (t, e, i, s) { let n = t[0]; if (null === n)
            return false; if ("display" === e || "visibility" === e)
            return true; let r = t[t.length - 1], a = p(n, e), o = p(r, e); (0, c.warning)(a === o, `You are trying to animate ${e} from "${n}" to "${r}". "${a ? r : n}" is not an animatable value.`, "value-not-animatable"); return !!a && !!o && (function (t) { let e = t[0]; if (1 === t.length)
            return true; for (let i = 0; i < t.length; i++)
            if (t[i] !== e)
                return true; }(t) || ("spring" === i || (0, d.isGenerator)(i)) && s); }], 702300);
    t.s(["makeAnimationInstant", 0, function (t) { t.duration = 0; t.type = "keyframes"; }], 840817);
};
