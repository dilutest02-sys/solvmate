// Chunk: 17auhsmdahofr.js
// Module IDs: 123693
const moduleFactory = t => {
    "use strict";
    var e = t.i(527881), i = t.i(281180), s = t.i(47788), n = t.i(824342), r = t.i(639997), a = t.i(156746), o = t.i(585523), l = t.i(548828), u = t.i(577950), h = t.i(779891);
    class c extends o.WithPromise {
        constructor(t) { if (super(), this.finishedTime = null, this.isStopped = false, this.manualStartTime = null, !t)
            return; const { element: i, name: s, keyframes: r, pseudoElement: o, allowFlatten: c = false, finalKeyframe: d, onComplete: m } = t; this.isPseudoElement = !!o; this.allowFlatten = c; this.options = t; (0, e.invariant)("string" != typeof t.type, 'Mini animate() doesn\'t support "type" as a string.', "mini-spring"); const p = function ({ type: t, ...e }) { return (0, h.isGenerator)(t) && (0, u.supportsLinearEasing)() ? t.applyToOptions(e) : (e.duration ?? (e.duration = 300), e.ease ?? (e.ease = "easeOut"), e); }(t); this.animation = (0, l.startWaapiAnimation)(i, s, r, p, o); if (false === p.autoplay) {
            this.animation.pause();
        } this.animation.onfinish = () => { if (this.finishedTime = this.time, !o) {
            let t = (0, a.getFinalKeyframe)(r, this.options, d, this.speed);
            if (this.updateMotionValue) {
                this.updateMotionValue(t);
            }
            (0, n.setStyle)(i, s, t);
            this.animation.cancel();
        } m?.(); this.notifyFinished(); }; }
        play() { this.isStopped || (this.manualStartTime = null, this.animation.play(), "finished" === this.state && this.updateFinished()); }
        pause() { this.animation.pause(); }
        complete() { this.animation.finish?.(); }
        cancel() { try {
            this.animation.cancel();
        }
        catch (t) { } }
        stop() { if (this.isStopped)
            return; this.isStopped = true; let { state: t } = this; if ("idle" !== t && "finished" !== t) {
            (this.updateMotionValue ? this.updateMotionValue() : this.commitStyles(), this.isPseudoElement || this.cancel());
        } }
        commitStyles() { let t = this.options?.element; if (!this.isPseudoElement && t?.isConnected) {
            this.animation.commitStyles?.();
        } }
        get duration() { let t = this.animation.effect?.getComputedTiming?.().duration || 0; return (0, i.millisecondsToSeconds)(Number(t)); }
        get iterationDuration() { let { delay: t = 0 } = this.options || {}; return this.duration + (0, i.millisecondsToSeconds)(t); }
        get time() { return (0, i.millisecondsToSeconds)(Number(this.animation.currentTime) || 0); }
        set time(t) { let e = null !== this.finishedTime; this.manualStartTime = null; this.finishedTime = null; this.animation.currentTime = (0, i.secondsToMilliseconds)(t); if (e) {
            this.animation.pause();
        } }
        get speed() { return this.animation.playbackRate; }
        set speed(t) { if (t < 0) {
            (this.finishedTime = null);
        } this.animation.playbackRate = t; }
        get state() { return null !== this.finishedTime ? "finished" : this.animation.playState; }
        get startTime() { return this.manualStartTime ?? Number(this.animation.startTime); }
        set startTime(t) { this.manualStartTime = this.animation.startTime = t; }
        attachTimeline({ timeline: t, rangeStart: e, rangeEnd: i, observe: n }) { return (this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && (0, r.supportsScrollTimeline)()) ? (this.animation.timeline = t, e && (this.animation.rangeStart = e), i && (this.animation.rangeEnd = i), s.noop) : n(this); }
    }
    t.s(["NativeAnimation", 0, c], 123693);
};
