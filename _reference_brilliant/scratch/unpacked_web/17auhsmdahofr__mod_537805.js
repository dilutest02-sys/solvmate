// Chunk: 17auhsmdahofr.js
// Module IDs: 537805, 669194
const moduleFactory = t => {
    "use strict";
    var e = t.i(425774), i = t.i(643490), s = t.i(706985), n = t.i(324019), r = t.i(880916);
    let a = new Set(["x", "y", "z"]), o = s.transformPropOrder.filter(t => !a.has(t));
    function l(t) { let e = []; o.forEach(i => { let s = t.getValue(i); if (undefined !== s) {
        (e.push([i, s.get()]), s.set(+!!i.startsWith("scale")));
    } }); return e; }
    let u = { width: ({ x: t }, { paddingLeft: e = "0", paddingRight: i = "0", boxSizing: s }) => { let n = t.max - t.min; return "border-box" === s ? n : n - parseFloat(e) - parseFloat(i); }, height: ({ y: t }, { paddingTop: e = "0", paddingBottom: i = "0", boxSizing: s }) => { let n = t.max - t.min; return "border-box" === s ? n : n - parseFloat(e) - parseFloat(i); }, top: (t, { top: e }) => parseFloat(e), left: (t, { left: e }) => parseFloat(e), bottom: ({ y: t }, { top: e }) => parseFloat(e) + (t.max - t.min), right: ({ x: t }, { left: e }) => parseFloat(e) + (t.max - t.min), x: (t, { transform: e }) => (0, i.parseValueFromTransform)(e, "x"), y: (t, { transform: e }) => (0, i.parseValueFromTransform)(e, "y") };
    u.translateX = u.x;
    u.translateY = u.y;
    t.s(["isNumOrPxType", 0, t => t === n.number || t === r.px, "positionalValues", 0, u, "removeNonTranslationalTransform", 0, l], 669194);
    var h = t.i(831853);
    let c = new Set, d = false, m = false, p = false;
    function f() { if (m) {
        let t = Array.from(c).filter(t => t.needsMeasurement), e = new Set(t.map(t => t.element)), i = new Map;
        e.forEach(t => { let e = l(t); if (e.length) {
            (i.set(t, e), t.render());
        } });
        t.forEach(t => t.measureInitialState());
        e.forEach(t => { t.render(); let e = i.get(t); if (e) {
            e.forEach(([e, i]) => { t.getValue(e)?.set(i); });
        } });
        t.forEach(t => t.measureEndState());
        t.forEach(t => { if (undefined !== t.suspendedScrollY) {
            window.scrollTo(0, t.suspendedScrollY);
        } });
    } m = false; d = false; c.forEach(t => t.complete(p)); c.clear(); }
    function g() { c.forEach(t => { t.readKeyframes(); if (t.needsMeasurement) {
        (m = true);
    } }); }
    t.s(["KeyframeResolver", 0, class {
            constructor(t, e, i, s, n, r = false) { this.state = "pending"; this.isAsync = false; this.needsMeasurement = false; this.unresolvedKeyframes = [...t]; this.onComplete = e; this.name = i; this.motionValue = s; this.element = n; this.isAsync = r; }
            scheduleResolve() { this.state = "scheduled"; this.isAsync ? (c.add(this), d || (d = true, h.frame.read(g), h.frame.resolveKeyframes(f))) : (this.readKeyframes(), this.complete()); }
            readKeyframes() { let { unresolvedKeyframes: t, name: i, element: s, motionValue: n } = this; if (null === t[0]) {
                let e = n?.get(), r = t[t.length - 1];
                if (undefined !== e)
                    t[0] = e;
                else if (s && i) {
                    let e = s.readValue(i, r);
                    if (null != e) {
                        (t[0] = e);
                    }
                }
                if (undefined === t[0]) {
                    (t[0] = r);
                }
                if (n && undefined === e) {
                    n.set(t[0]);
                }
            } (0, e.fillWildcards)(t); }
            setFinalKeyframe() { }
            measureInitialState() { }
            renderEndStyles() { }
            measureEndState() { }
            complete(t = false) { this.state = "complete"; this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t); c.delete(this); }
            cancel() { if ("scheduled" === this.state) {
                (c.delete(this), this.state = "pending");
            } }
            resume() { if ("pending" === this.state) {
                this.scheduleResolve();
            } }
        }, "flushKeyframeResolvers", 0, function () { p = true; g(); f(); p = false; }], 537805);
};
