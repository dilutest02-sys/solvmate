// Chunk: 2nhr9b7bzdw-n.js
// Module IDs: 371298, 96116, 606813
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    let r = e => { let t, r = new Set, n = (e, n) => { let i = "function" == typeof e ? e(t) : e; if (!Object.is(i, t)) {
        let e = t;
        t = (null != n ? n : "object" != typeof i || null === i) ? i : Object.assign({}, t, i);
        r.forEach(r => r(t, e));
    } }, i = () => t, a = { setState: n, getState: i, getInitialState: () => s, subscribe: e => (r.add(e), () => r.delete(e)) }, s = t = e(n, i, a); return a; }, n = e => e ? r(e) : r;
    e.s(["createStore", 0, n], 96116);
    let i = e => e;
    function a(e, r = i) { let n = t.default.useSyncExternalStore(e.subscribe, t.default.useCallback(() => r(e.getState()), [e, r]), t.default.useCallback(() => r(e.getInitialState()), [e, r])); t.default.useDebugValue(n); return n; }
    let s = e => { let t = n(e), r = e => a(t, e); Object.assign(r, t); return r; };
    e.s(["create", 0, e => e ? s(e) : s, "useStore", 0, a], 371298);
    e.s(["subscribeWithSelector", 0, e => (t, r, n) => { let i = n.subscribe; n.subscribe = (e, t, r) => { let a = e; if (t) {
            let i = (null == r ? undefined : r.equalityFn) || Object.is, s = e(n.getState());
            a = r => { let n = e(r); if (!i(s, n)) {
                let e = s;
                t(s = n, e);
            } };
            if ((null == r ? undefined : r.fireImmediately)) {
                t(s, s);
            }
        } return i(a); }; return e(t, r, n); }], 606813);
};
