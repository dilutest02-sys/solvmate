// Chunk: 0w4c6n2k4130-.js
// Module IDs: 939486
const moduleFactory = e => {
    "use strict";
    function t() { }
    let r = "u" > typeof WeakRef ? WeakRef : function (e) { return { deref: () => e }; }, n = "u" > typeof WeakMap ? WeakMap : Map, i = "u" > typeof FinalizationRegistry ? FinalizationRegistry : function () { return { register: t, unregister: t }; };
    e.s(["WeakCache", 0, class {
            constructor(e = 1 / 0, s = t) { this.max = e; this.dispose = s; this.map = new n; this.newest = null; this.oldest = null; this.unfinalizedNodes = new Set; this.finalizationScheduled = false; this.size = 0; this.finalize = () => { let e = this.unfinalizedNodes.values(); for (let t = 0; t < 10024; t++) {
                let t = e.next().value;
                if (!t)
                    break;
                this.unfinalizedNodes.delete(t);
                let n = t.key;
                delete t.key;
                t.keyRef = new r(n);
                this.registry.register(n, t, t);
            } this.unfinalizedNodes.size > 0 ? queueMicrotask(this.finalize) : this.finalizationScheduled = false; }; this.registry = new i(this.deleteNode.bind(this)); }
            has(e) { return this.map.has(e); }
            get(e) { let t = this.getNode(e); return t && t.value; }
            getNode(e) { let t = this.map.get(e); if (t && t !== this.newest) {
                let { older: e, newer: r } = t;
                if (r) {
                    (r.older = e);
                }
                if (e) {
                    (e.newer = r);
                }
                t.older = this.newest;
                t.older.newer = t;
                t.newer = null;
                this.newest = t;
                if (t === this.oldest) {
                    (this.oldest = r);
                }
            } return t; }
            set(e, t) { let r = this.getNode(e); return r ? r.value = t : (r = { key: e, value: t, newer: null, older: this.newest }, this.newest && (this.newest.newer = r), this.newest = r, this.oldest = this.oldest || r, this.scheduleFinalization(r), this.map.set(e, r), this.size++, r.value); }
            clean() { for (; this.oldest && this.size > this.max;)
                this.deleteNode(this.oldest); }
            deleteNode(e) { if (e === this.newest) {
                (this.newest = e.older);
            } if (e === this.oldest) {
                (this.oldest = e.newer);
            } if (e.newer) {
                (e.newer.older = e.older);
            } if (e.older) {
                (e.older.newer = e.newer);
            } this.size--; let t = e.key || e.keyRef && e.keyRef.deref(); this.dispose(e.value, t); e.keyRef ? this.registry.unregister(e) : this.unfinalizedNodes.delete(e); if (t) {
                this.map.delete(t);
            } }
            delete(e) { let t = this.map.get(e); return !!t && (this.deleteNode(t), true); }
            scheduleFinalization(e) { this.unfinalizedNodes.add(e); this.finalizationScheduled || (this.finalizationScheduled = true, queueMicrotask(this.finalize)); }
        }]);
};
