// Chunk: 0w4c6n2k4130-.js
// Module IDs: 288586
const moduleFactory = e => {
    "use strict";
    let t = () => Object.create(null);
    let { forEach: r, slice: n } = Array.prototype;
    let { hasOwnProperty: i } = Object.prototype;
    e.s(["Trie", 0, class e {
            constructor(e = true, r = t) { this.weakness = e; this.makeData = r; }
            lookup() { return this.lookupArray(arguments); }
            lookupArray(e) { let t = this; r.call(e, e => t = t.getChildTrie(e)); return i.call(t, "data") ? t.data : t.data = this.makeData(n.call(e)); }
            peek() { return this.peekArray(arguments); }
            peekArray(e) {
                let t = this;
                for (let r = 0, n = e.length; t && r < n; ++r) {
                    let n = t.mapFor(e[r], false);
                    t = n && n.get(e[r]);
                }
                return t && t.data;
            }
            remove() { return this.removeArray(arguments); }
            removeArray(e) {
                let t;
                if (e.length) {
                    let r = e[0];
                    let i = this.mapFor(r, false);
                    let s = i && i.get(r);
                    if (s) {
                        (t = s.removeArray(n.call(e, 1)), s.data || s.weak || s.strong && s.strong.size || i.delete(r));
                    }
                }
                else
                    t = this.data, delete this.data;
                return t;
            }
            getChildTrie(t) { let r = this.mapFor(t, true); let n = r.get(t); n || r.set(t, n = new e(this.weakness, this.makeData)); return n; }
            mapFor(e, t) {
                return this.weakness && function (e) {
                    switch (typeof e) {
                        case "object": if (null === e)
                            break;
                        case "function": return true;
                    }
                    return false;
                }(e) ? this.weak || (t ? this.weak = new WeakMap : undefined) : this.strong || (t ? this.strong = new Map : undefined);
            }
        }]);
};
