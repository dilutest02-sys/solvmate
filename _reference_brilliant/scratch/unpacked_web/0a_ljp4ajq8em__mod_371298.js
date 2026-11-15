// Chunk: 0a_ljp4ajq8em.js
// Module IDs: 371298, 96116, 606813
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    let r = e => { let t, r = new Set, n = (e, n) => { let i = "function" == typeof e ? e(t) : e; if (!Object.is(i, t)) {
        let e = t;
        t = (null != n ? n : "object" != typeof i || null === i) ? i : Object.assign({}, t, i);
        r.forEach(r => r(t, e));
    } }, i = () => t, a = { setState: n, getState: i, getInitialState: () => o, subscribe: e => (r.add(e), () => r.delete(e)) }, o = t = e(n, i, a); return a; }, n = e => e ? r(e) : r;
    e.s(["createStore", 0, n], 96116);
    let i = e => e;
    function a(e, r = i) { let n = t.default.useSyncExternalStore(e.subscribe, t.default.useCallback(() => r(e.getState()), [e, r]), t.default.useCallback(() => r(e.getInitialState()), [e, r])); t.default.useDebugValue(n); return n; }
    let o = e => { let t = n(e), r = e => a(t, e); Object.assign(r, t); return r; };
    e.s(["create", 0, e => e ? o(e) : o, "useStore", 0, a], 371298);
    e.s(["subscribeWithSelector", 0, e => (t, r, n) => { let i = n.subscribe; n.subscribe = (e, t, r) => { let a = e; if (t) {
            let i = (null == r ? undefined : r.equalityFn) || Object.is, o = e(n.getState());
            a = r => { let n = e(r); if (!i(o, n)) {
                let e = o;
                t(o = n, e);
            } };
            if ((null == r ? undefined : r.fireImmediately)) {
                t(o, o);
            }
        } return i(a); }; return e(t, r, n); }], 606813);
};
