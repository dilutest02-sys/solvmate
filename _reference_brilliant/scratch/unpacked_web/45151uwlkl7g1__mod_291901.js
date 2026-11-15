// Chunk: 45151uwlkl7g1.js
// Module IDs: 291901, 229949
const moduleFactory = e => {
    "use strict";
    function t(e, t) { if (-1 === e.indexOf(t)) {
        e.push(t);
    } }
    function r(e, t) { let r = e.indexOf(t); if (r > -1) {
        e.splice(r, 1);
    } }
    e.s(["addUniqueItem", 0, t, "removeItem", 0, r], 229949);
    e.s(["SubscriptionManager", 0, class {
            constructor() { this.subscriptions = []; }
            add(e) { t(this.subscriptions, e); return () => r(this.subscriptions, e); }
            notify(e, t, r) { let i = this.subscriptions.length; if (i)
                if (1 === i)
                    this.subscriptions[0](e, t, r);
                else
                    for (let o = 0; o < i; o++) {
                        let i = this.subscriptions[o];
                        if (i) {
                            i(e, t, r);
                        }
                    } }
            getSize() { return this.subscriptions.length; }
            clear() { this.subscriptions.length = 0; }
        }], 291901);
};
