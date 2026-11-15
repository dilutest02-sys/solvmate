// Chunk: 17auhsmdahofr.js
// Module IDs: 356887, 470107, 782403
const moduleFactory = t => {
    "use strict";
    var e = t.i(826540), i = t.i(936692), s = t.i(730398), n = t.i(526270), r = t.i(537805);
    let a = t => /^0[^.\s]+$/u.test(t);
    t.s(["isZeroValueString", 0, a], 470107);
    var o = t.i(227604), l = t.i(222909), u = t.i(621429), h = t.i(26202);
    let c = new Set([l.filter, u.mask]);
    function d(t, e) { let i = (0, h.getDefaultValueType)(t); c.has(i) || (i = o.complex); return i.getAnimatableNone ? i.getAnimatableNone(e) : undefined; }
    t.s(["getAnimatableNone", 0, d], 782403);
    let m = new Set(["auto", "none", "0"]);
    var p = t.i(669194);
    class f extends r.KeyframeResolver {
        constructor(t, e, i, s, n) { super(t, e, i, s, n, true); }
        readKeyframes() { let { unresolvedKeyframes: t, element: r, name: a } = this; if (!r || !r.current)
            return; super.readKeyframes(); for (let e = 0; e < t.length; e++) {
            let i = t[e];
            if ("string" == typeof i && (i = i.trim(), (0, n.isCSSVariableToken)(i))) {
                let n = (0, s.getVariableValue)(i, r.current);
                if (undefined !== n) {
                    (t[e] = n);
                }
                if (e === t.length - 1) {
                    (this.finalKeyframe = i);
                }
            }
        } if (this.resolveNoneKeyframes(), !e.positionalKeys.has(a) || 2 !== t.length)
            return; let [o, l] = t, u = (0, i.findDimensionValueType)(o), h = (0, i.findDimensionValueType)(l); if ((0, n.containsCSSVariable)(o) !== (0, n.containsCSSVariable)(l) && p.positionalValues[a]) {
            this.needsMeasurement = true;
            return;
        } if (u !== h)
            if ((0, p.isNumOrPxType)(u) && (0, p.isNumOrPxType)(h))
                for (let e = 0; e < t.length; e++) {
                    let i = t[e];
                    if ("string" == typeof i) {
                        (t[e] = parseFloat(i));
                    }
                }
            else
                p.positionalValues[a] && (this.needsMeasurement = true); }
        resolveNoneKeyframes() { let { unresolvedKeyframes: t, name: e } = this, i = []; for (let e = 0; e < t.length; e++) {
            var s;
            if ((null === t[e] || ("number" == typeof (s = t[e]) ? 0 === s : null === s || "none" === s || "0" === s || a(s)))) {
                i.push(e);
            }
        } if (i.length) {
            (function (t, e, i) { let s, n = 0; for (; n < t.length && !s;) {
                let e = t[n];
                if ("string" == typeof e && !m.has(e) && (0, o.analyseComplexValue)(e).values.length) {
                    (s = t[n]);
                }
                n++;
            } if (s && i)
                for (let n of e)
                    t[n] = d(i, s); })(t, i, e);
        } }
        measureInitialState() { let { element: t, unresolvedKeyframes: e, name: i } = this; if (!t || !t.current)
            return; if ("height" === i) {
            (this.suspendedScrollY = window.pageYOffset);
        } this.measuredOrigin = p.positionalValues[i](t.measureViewportBox(), window.getComputedStyle(t.current)); e[0] = this.measuredOrigin; let s = e[e.length - 1]; if (undefined !== s) {
            t.getValue(i, s).jump(s, false);
        } }
        measureEndState() { let { element: t, name: e, unresolvedKeyframes: i } = this; if (!t || !t.current)
            return; let s = t.getValue(e); if (s) {
            s.jump(this.measuredOrigin, false);
        } let n = i.length - 1, r = i[n]; i[n] = p.positionalValues[e](t.measureViewportBox(), window.getComputedStyle(t.current)); if (null !== r && undefined === this.finalKeyframe) {
            (this.finalKeyframe = r);
        } if (this.removedTransforms?.length) {
            this.removedTransforms.forEach(([e, i]) => { t.getValue(e).set(i); });
        } this.resolveNoneKeyframes(); }
    }
    t.s(["DOMKeyframesResolver", 0, f], 356887);
};
