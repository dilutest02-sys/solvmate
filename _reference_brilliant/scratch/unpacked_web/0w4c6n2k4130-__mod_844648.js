// Chunk: 0w4c6n2k4130-.js
// Module IDs: 844648
const moduleFactory = e => {
    "use strict";
    function t() { }
    e.s(["StrongCache", 0, class {
            constructor(e = 1 / 0, r = t) { this.max = e; this.dispose = r; this.map = new Map; this.newest = null; this.oldest = null; }
            has(e) { return this.map.has(e); }
            get(e) { let t = this.getNode(e); return t && t.value; }
            get size() { return this.map.size; }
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
            set(e, t) { let r = this.getNode(e); return r ? r.value = t : (r = { key: e, value: t, newer: null, older: this.newest }, this.newest && (this.newest.newer = r), this.newest = r, this.oldest = this.oldest || r, this.map.set(e, r), r.value); }
            clean() { for (; this.oldest && this.map.size > this.max;)
                this.delete(this.oldest.key); }
            delete(e) { let t = this.map.get(e); return !!t && (t === this.newest && (this.newest = t.older), t === this.oldest && (this.oldest = t.newer), t.newer && (t.newer.older = t.older), t.older && (t.older.newer = t.newer), this.map.delete(e), this.dispose(t.value, e), true); }
        }]);
};
