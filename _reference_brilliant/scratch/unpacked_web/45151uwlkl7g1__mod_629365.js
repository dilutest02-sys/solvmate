// Chunk: 45151uwlkl7g1.js
// Module IDs: 629365
const moduleFactory = e => {
    "use strict";
    var t = e.i(291901), r = e.i(520630), i = e.i(539932), o = e.i(831853);
    let a = { current: undefined };
    class s {
        constructor(e, t = {}) { this.canTrackVelocity = null; this.events = {}; this.updateAndNotify = e => { let t = i.time.now(); if (this.updatedAt !== t && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(e), this.current !== this.prev && (this.events.change?.notify(this.current), this.dependents))
            for (let e of this.dependents)
                e.dirty(); }; this.hasAnimated = false; this.setCurrent(e); this.owner = t.owner; }
        setCurrent(e) { this.current = e; this.updatedAt = i.time.now(); if (null === this.canTrackVelocity && undefined !== e) {
            (this.canTrackVelocity = !isNaN(parseFloat(this.current)));
        } }
        setPrevFrameValue(e = this.current) { this.prevFrameValue = e; this.prevUpdatedAt = this.updatedAt; }
        onChange(e) { return this.on("change", e); }
        on(e, r) { this.events[e] || (this.events[e] = new t.SubscriptionManager); let i = this.events[e].add(r); return "change" === e ? () => { i(); o.frame.read(() => { this.events.change.getSize() || this.stop(); }); } : i; }
        clearListeners() { for (let e in this.events)
            this.events[e].clear(); }
        attach(e, t) { this.passiveEffect = e; this.stopPassiveEffect = t; }
        set(e) { this.passiveEffect ? this.passiveEffect(e, this.updateAndNotify) : this.updateAndNotify(e); }
        setWithVelocity(e, t, r) { this.set(t); this.prev = undefined; this.prevFrameValue = e; this.prevUpdatedAt = this.updatedAt - r; }
        jump(e, t = true) { this.updateAndNotify(e); this.prev = e; this.prevUpdatedAt = this.prevFrameValue = undefined; if (t) {
            this.stop();
        } if (this.stopPassiveEffect) {
            this.stopPassiveEffect();
        } }
        dirty() { this.events.change?.notify(this.current); }
        addDependent(e) { this.dependents || (this.dependents = new Set); this.dependents.add(e); }
        removeDependent(e) { if (this.dependents) {
            this.dependents.delete(e);
        } }
        get() { a.current && a.current.push(this); return this.current; }
        getPrevious() { return this.prev; }
        getVelocity() { let e = i.time.now(); if (!this.canTrackVelocity || undefined === this.prevFrameValue || e - this.updatedAt > 30)
            return 0; let t = Math.min(this.updatedAt - this.prevUpdatedAt, 30); return (0, r.velocityPerSecond)(parseFloat(this.current) - parseFloat(this.prevFrameValue), t); }
        start(e) { this.stop(); return new Promise(t => { this.hasAnimated = true; this.animation = e(t); if (this.events.animationStart) {
            this.events.animationStart.notify();
        } }).then(() => { if (this.events.animationComplete) {
            this.events.animationComplete.notify();
        } this.clearAnimation(); }); }
        stop() { if (this.animation) {
            (this.animation.stop(), this.events.animationCancel && this.events.animationCancel.notify());
        } this.clearAnimation(); }
        isAnimating() { return !!this.animation; }
        clearAnimation() { delete this.animation; }
        destroy() { this.dependents?.clear(); this.events.destroy?.notify(); this.clearListeners(); this.stop(); if (this.stopPassiveEffect) {
            this.stopPassiveEffect();
        } }
    }
    e.s(["collectMotionValues", 0, a, "motionValue", 0, function (e, t) { return new s(e, t); }]);
};
