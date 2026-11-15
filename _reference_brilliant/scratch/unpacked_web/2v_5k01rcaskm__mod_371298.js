// Chunk: 2v_5k01rcaskm.js
// Module IDs: 371298, 96116, 606813
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    let a = e => { let t, a = new Set, i = (e, i) => { let s = "function" == typeof e ? e(t) : e; if (!Object.is(s, t)) {
        let e = t;
        t = (null != i ? i : "object" != typeof s || null === s) ? s : Object.assign({}, t, s);
        a.forEach(a => a(t, e));
    } }, s = () => t, r = { setState: i, getState: s, getInitialState: () => o, subscribe: e => (a.add(e), () => a.delete(e)) }, o = t = e(i, s, r); return r; }, i = e => e ? a(e) : a;
    e.s(["createStore", 0, i], 96116);
    let s = e => e;
    function r(e, a = s) { let i = t.default.useSyncExternalStore(e.subscribe, t.default.useCallback(() => a(e.getState()), [e, a]), t.default.useCallback(() => a(e.getInitialState()), [e, a])); t.default.useDebugValue(i); return i; }
    let o = e => { let t = i(e), a = e => r(t, e); Object.assign(a, t); return a; };
    e.s(["create", 0, e => e ? o(e) : o, "useStore", 0, r], 371298);
    e.s(["subscribeWithSelector", 0, e => (t, a, i) => { let s = i.subscribe; i.subscribe = (e, t, a) => { let r = e; if (t) {
            let s = (null == a ? undefined : a.equalityFn) || Object.is, o = e(i.getState());
            r = a => { let i = e(a); if (!s(o, i)) {
                let e = o;
                t(o = i, e);
            } };
            if ((null == a ? undefined : a.fireImmediately)) {
                t(o, o);
            }
        } return s(r); }; return e(t, a, i); }], 606813);
};
