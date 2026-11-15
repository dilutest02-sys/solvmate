// Chunk: 17auhsmdahofr.js
// Module IDs: 246424
const moduleFactory = t => {
    "use strict";
    var e = t.i(504823);
    var i = t.i(143309);
    var s = t.i(281180);
    var n = t.i(539932);
    var r = t.i(624143);
    var a = t.i(877043);
    var o = t.i(950207);
    var l = t.i(540398);
    var u = t.i(9412);
    var h = t.i(774930);
    var c = t.i(394707);
    var d = t.i(156746);
    var m = t.i(342891);
    var p = t.i(585523);
    let f = t => t / 100;
    class g extends p.WithPromise {
        constructor(t) {
            super();
            this.state = "idle";
            this.startTime = null;
            this.isStopped = false;
            this.currentTime = 0;
            this.holdTime = null;
            this.playbackSpeed = 1;
            this.delayState = { done: false, value: undefined };
            this.stop = () => {
                let { motionValue: t } = this.options;
                if (t && t.updatedAt !== n.time.now()) {
                    this.tick(n.time.now());
                }
                this.isStopped = true;
                if ("idle" !== this.state) {
                    (this.teardown(), this.options.onStop?.());
                }
            };
            r.activeAnimations.mainThread++;
            this.options = t;
            this.initAnimation();
            this.play();
            if (false === t.autoplay) {
                this.pause();
            }
        }
        initAnimation() {
            let { options: t } = this;
            (0, m.replaceTransitionType)(t);
            let { type: i = u.keyframes, repeat: s = 0, repeatDelay: n = 0, repeatType: r, velocity: o = 0 } = t;
            let { keyframes: l } = t;
            let c = i || u.keyframes;
            if (c !== u.keyframes && "number" != typeof l[0]) {
                (this.mixKeyframes = (0, e.pipe)(f, (0, a.mix)(l[0], l[1])), l = [0, 100]);
            }
            let d = c({ ...t, keyframes: l });
            if ("mirror" === r) {
                (this.mirroredGenerator = c({ ...t, keyframes: [...l].reverse(), velocity: -o }));
            }
            if (null === d.calculatedDuration) {
                (d.calculatedDuration = (0, h.calcGeneratorDuration)(d));
            }
            let { calculatedDuration: p } = d;
            this.calculatedDuration = p;
            this.resolvedDuration = p + n;
            this.totalDuration = this.resolvedDuration * (s + 1) - n;
            this.generator = d;
        }
        updateTime(t) { let e = Math.round(t - this.startTime) * this.playbackSpeed; null !== this.holdTime ? this.currentTime = this.holdTime : this.currentTime = e; }
        tick(t, e = false) {
            let s;
            let { generator: n, totalDuration: r, mixKeyframes: a, mirroredGenerator: o, resolvedDuration: u, calculatedDuration: h } = this;
            if (null === this.startTime)
                return n.next(0);
            let { delay: c = 0, keyframes: m, repeat: p, repeatType: f, repeatDelay: g, type: y, onUpdate: v, finalKeyframe: x } = this.options;
            this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime));
            e ? this.currentTime = t : this.updateTime(t);
            let T = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1);
            let b = this.playbackSpeed >= 0 ? T < 0 : T > r;
            this.currentTime = Math.max(T, 0);
            if ("finished" === this.state && null === this.holdTime) {
                (this.currentTime = r);
            }
            let S = this.currentTime;
            let w = n;
            if (p) {
                let t = Math.min(this.currentTime, r) / u;
                let e = Math.floor(t);
                let s = t % 1;
                if (!s && t >= 1) {
                    (s = 1);
                }
                if (1 === s) {
                    e--;
                }
                if ((e = Math.min(e, p + 1)) % 2) {
                    ("reverse" === f ? (s = 1 - s, g && (s -= g / u)) : "mirror" === f && (w = o));
                }
                S = (0, i.clamp)(0, 1, s) * u;
            }
            b ? (this.delayState.value = m[0], s = this.delayState) : s = w.next(S);
            if (a && !b) {
                (s.value = a(s.value));
            }
            let { done: P } = s;
            b || null === h || (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
            let V = null === this.holdTime && ("finished" === this.state || "running" === this.state && P);
            V && y !== l.inertia && (s.value = (0, d.getFinalKeyframe)(m, this.options, x, this.speed));
            v && v(s.value);
            V && this.finish();
            return s;
        }
        then(t, e) { return this.finished.then(t, e); }
        get duration() { return (0, s.millisecondsToSeconds)(this.calculatedDuration); }
        get iterationDuration() { let { delay: t = 0 } = this.options || {}; return this.duration + (0, s.millisecondsToSeconds)(t); }
        get time() { return (0, s.millisecondsToSeconds)(this.currentTime); }
        set time(t) { t = (0, s.secondsToMilliseconds)(t); this.currentTime = t; null === this.startTime || null !== this.holdTime || 0 === this.playbackSpeed ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed); this.driver ? this.driver.start(false) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t)); }
        getGeneratorVelocity() {
            let t = this.currentTime;
            if (t <= 0)
                return this.options.velocity || 0;
            if (this.generator.velocity)
                return this.generator.velocity(t);
            let e = this.generator.next(t).value;
            return (0, c.getGeneratorVelocity)(t => this.generator.next(t).value, t, e);
        }
        get speed() { return this.playbackSpeed; }
        set speed(t) {
            let e = this.playbackSpeed !== t;
            if (e && this.driver) {
                this.updateTime(n.time.now());
            }
            this.playbackSpeed = t;
            if (e && this.driver) {
                (this.time = (0, s.millisecondsToSeconds)(this.currentTime));
            }
        }
        play() {
            if (this.isStopped)
                return;
            let { driver: t = o.frameloopDriver, startTime: e } = this.options;
            this.driver || (this.driver = t(t => this.tick(t)));
            this.options.onPlay?.();
            let i = this.driver.now();
            "finished" === this.state ? (this.updateFinished(), this.startTime = i) : null !== this.holdTime ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = e ?? i);
            if ("finished" === this.state && this.speed < 0) {
                (this.startTime += this.calculatedDuration);
            }
            this.holdTime = null;
            this.state = "running";
            this.driver.start();
        }
        pause() { this.state = "paused"; this.updateTime(n.time.now()); this.holdTime = this.currentTime; }
        complete() {
            if ("running" !== this.state) {
                this.play();
            }
            this.state = "finished";
            this.holdTime = null;
        }
        finish() { this.notifyFinished(); this.teardown(); this.state = "finished"; this.options.onComplete?.(); }
        cancel() { this.holdTime = null; this.startTime = 0; this.tick(0); this.teardown(); this.options.onCancel?.(); }
        teardown() { this.state = "idle"; this.stopDriver(); this.startTime = this.holdTime = null; r.activeAnimations.mainThread--; }
        stopDriver() {
            if (this.driver) {
                (this.driver.stop(), this.driver = undefined);
            }
        }
        sample(t) { this.startTime = 0; return this.tick(t, true); }
        attachTimeline(t) { this.options.allowFlatten && (this.options.type = "keyframes", this.options.ease = "linear", this.initAnimation()); this.driver?.stop(); return t.observe(this); }
    }
    t.s(["JSAnimation", 0, g]);
};
