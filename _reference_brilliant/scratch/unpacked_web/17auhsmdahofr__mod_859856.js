// Chunk: 17auhsmdahofr.js
// Module IDs: 859856
const moduleFactory = t => {
    "use strict";
    var e = t.i(680225), i = t.i(47788), s = t.i(539932), n = t.i(246424), r = t.i(156746), a = t.i(537805), o = t.i(150369), l = t.i(702300), u = t.i(840817), h = t.i(585523), c = t.i(847949), d = t.i(25694);
    let m = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/, p = new Set(["color", "backgroundColor", "outlineColor", "fill", "stroke", "borderColor", "borderTopColor", "borderRightColor", "borderBottomColor", "borderLeftColor"]), f = (0, c.memo)(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
    class g extends h.WithPromise {
        constructor({ autoplay: t = true, delay: e = 0, type: i = "keyframes", repeat: n = 0, repeatDelay: r = 0, repeatType: o = "loop", keyframes: l, name: u, motionValue: h, element: c, ...d }) { super(); this.stop = () => { if (this._animation) {
            (this._animation.stop(), this.stopTimeline?.());
        } this.keyframeResolver?.cancel(); }; this.createdAt = s.time.now(); const m = { autoplay: t, delay: e, type: i, repeat: n, repeatDelay: r, repeatType: o, name: u, motionValue: h, element: c, ...d }, p = c?.KeyframeResolver || a.KeyframeResolver; this.keyframeResolver = new p(l, (t, e, i) => this.onKeyframesResolved(t, e, m, !i), u, h, c); this.keyframeResolver?.scheduleResolve(); }
        onKeyframesResolved(t, a, h, c) { let g; this.keyframeResolver = undefined; let { name: y, type: v, velocity: x, delay: T, isHandoff: b, onUpdate: S } = h; this.resolvedAt = s.time.now(); let w = true; (0, l.canAnimate)(t, y, v, x) || (w = false, (e.MotionGlobalConfig.instantAnimations || !T) && S?.((0, r.getFinalKeyframe)(t, h, a)), t[0] = t[t.length - 1], (0, u.makeAnimationInstant)(h), h.repeat = 0); let P = { startTime: c ? this.resolvedAt && this.resolvedAt - this.createdAt > 40 ? this.resolvedAt : this.createdAt : undefined, finalKeyframe: a, ...h, keyframes: t }, V = w && !b && function (t) { let { motionValue: e, name: i, repeatDelay: s, repeatType: n, damping: r, type: a, keyframes: o } = t; if (!(e?.owner?.current instanceof HTMLElement))
            return false; let { onUpdate: l, transformTemplate: u } = e.owner.getProps(); return f() && i && (d.acceleratedValues.has(i) || p.has(i) && function (t) { for (let e = 0; e < t.length; e++)
            if ("string" == typeof t[e] && m.test(t[e]))
                return true; return false; }(o)) && ("transform" !== i || !u) && !l && !s && "mirror" !== n && 0 !== r && "inertia" !== a; }(P), M = P.motionValue?.owner?.current; if (V)
            try {
                g = new o.NativeAnimationExtended({ ...P, element: M });
            }
            catch {
                g = new n.JSAnimation(P);
            }
        else
            g = new n.JSAnimation(P); g.finished.then(() => { this.notifyFinished(); }).catch(i.noop); if (this.pendingTimeline) {
            (this.stopTimeline = g.attachTimeline(this.pendingTimeline), this.pendingTimeline = undefined);
        } this._animation = g; }
        get finished() { return this._animation ? this.animation.finished : this._finished; }
        then(t, e) { return this.finished.finally(t).then(() => { }); }
        get animation() { this._animation || (this.keyframeResolver?.resume(), (0, a.flushKeyframeResolvers)()); return this._animation; }
        get duration() { return this.animation.duration; }
        get iterationDuration() { return this.animation.iterationDuration; }
        get time() { return this.animation.time; }
        set time(t) { this.animation.time = t; }
        get speed() { return this.animation.speed; }
        get state() { return this.animation.state; }
        set speed(t) { this.animation.speed = t; }
        get startTime() { return this.animation.startTime; }
        attachTimeline(t) { this._animation ? this.stopTimeline = this.animation.attachTimeline(t) : this.pendingTimeline = t; return () => this.stop(); }
        play() { this.animation.play(); }
        pause() { this.animation.pause(); }
        complete() { this.animation.complete(); }
        cancel() { if (this._animation) {
            this.animation.cancel();
        } this.keyframeResolver?.cancel(); }
    }
    t.s(["AsyncMotionValueAnimation", 0, g], 859856);
};
