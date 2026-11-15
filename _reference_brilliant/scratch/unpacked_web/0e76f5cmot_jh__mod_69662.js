// Chunk: 0e76f5cmot_jh.js
// Module IDs: 69662
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "default", { enumerable: true, get: function () { return l; } });
    let a = e.r(130197), n = "u" < typeof window, o = n ? () => { } : a.useLayoutEffect, i = n ? () => { } : a.useEffect;
    function l(e) { let { headManager: t, reduceComponentsToState: r } = e; function l() { if (t && t.mountedInstances) {
        let e = a.Children.toArray(Array.from(t.mountedInstances).filter(Boolean));
        t.updateHead(r(e));
    } } n && (t?.mountedInstances?.add(e.children), l()); o(() => (t?.mountedInstances?.add(e.children), () => { t?.mountedInstances?.delete(e.children); })); o(() => (t && (t._pendingUpdate = l), () => { if (t) {
        (t._pendingUpdate = l);
    } })); i(() => (t && t._pendingUpdate && (t._pendingUpdate(), t._pendingUpdate = null), () => { if (t && t._pendingUpdate) {
        (t._pendingUpdate(), t._pendingUpdate = null);
    } })); return null; }
};
