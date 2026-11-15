// Chunk: 04eumcijw9z_l.js
// Module IDs: 269925
const moduleFactory = e => {
    "use strict";
    var t = e.i(571056), n = e.i(769111);
    let r = new class {
        callbacks = [];
        callbacksCount = 0;
        nextId = 1;
        startId = 1;
        isScheduled = false;
        tick = e => { this.isScheduled = false; let t = this.callbacks, n = this.callbacksCount; if (this.callbacks = [], this.callbacksCount = 0, this.startId = this.nextId, n > 0)
            for (let n = 0; n < t.length; n += 1)
                t[n]?.(e); };
        request(e) { let t = this.nextId; this.nextId += 1; this.callbacks.push(e); this.callbacksCount += 1; this.isScheduled || (requestAnimationFrame(this.tick), this.isScheduled = true); return t; }
        cancel(e) { let t = e - this.startId; t < 0 || t >= this.callbacks.length || (this.callbacks[t] = null, this.callbacksCount -= 1); }
    };
    class i {
        static create() { return new i; }
        static request(e) { return r.request(e); }
        static cancel(e) { return r.cancel(e); }
        currentId = null;
        request(e) { this.cancel(); this.currentId = r.request(() => { this.currentId = null; e(); }); }
        cancel = () => { if (null !== this.currentId) {
            (r.cancel(this.currentId), this.currentId = null);
        } };
        disposeEffect = () => this.cancel;
    }
    e.s(["AnimationFrame", 0, i, "useAnimationFrame", 0, function () { let e = (0, t.useRefWithInit)(i.create).current; (0, n.useOnMount)(e.disposeEffect); return e; }]);
};
