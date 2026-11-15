// Chunk: 04eumcijw9z_l.js
// Module IDs: 590065
const moduleFactory = e => {
    "use strict";
    var t = e.i(571056), n = e.i(769111);
    class r {
        static create() { return new r; }
        currentId = 0;
        start(e, t) { this.clear(); this.currentId = setTimeout(() => { this.currentId = 0; t(); }, e); }
        isStarted() { return 0 !== this.currentId; }
        clear = () => { if (0 !== this.currentId) {
            (clearTimeout(this.currentId), this.currentId = 0);
        } };
        disposeEffect = () => this.clear;
    }
    e.s(["Timeout", 0, r, "useTimeout", 0, function () { let e = (0, t.useRefWithInit)(r.create).current; (0, n.useOnMount)(e.disposeEffect); return e; }]);
};
