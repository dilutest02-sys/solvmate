// Chunk: 04eumcijw9z_l.js
// Module IDs: 687728, 801726
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(264947), r = e.i(945708), i = e.i(356193), s = e.i(806554);
    let o = (0, i.isReactVersionAtLeast)(19) ? function (e, r, i, o, a) { let u, l = (0, s.getInstance)(); if (!l) {
        let s;
        s = t.useCallback(() => r(e.getSnapshot(), i, o, a), [e, r, i, o, a]);
        return (0, n.useSyncExternalStore)(e.subscribe, s, s);
    } let c = l.syncIndex; l.syncIndex += 1; l.didInitialize ? (u = l.syncHooks[c]).store === e && u.selector === r && Object.is(u.a1, i) && Object.is(u.a2, o) && Object.is(u.a3, a) || (u.store !== e && (l.didChangeStore = true), u.store = e, u.selector = r, u.a1 = i, u.a2 = o, u.a3 = a, u.didChange = true) : (u = { store: e, selector: r, a1: i, a2: o, a3: a, value: r(e.getSnapshot(), i, o, a), didChange: false }, l.syncHooks.push(u)); return u.value; } : function (e, t, n, i, s) { return (0, r.useSyncExternalStoreWithSelector)(e.subscribe, e.getSnapshot, e.getSnapshot, e => t(e, n, i, s)); };
    function a(e, t, n, r, i) { return o(e, t, n, r, i); }
    (0, s.register)({ before(e) { e.syncIndex = 0; e.didInitialize || (e.syncTick = 1, e.syncHooks = [], e.didChangeStore = true, e.getSnapshot = () => { let t = false; for (let n = 0; n < e.syncHooks.length; n += 1) {
            let r = e.syncHooks[n], i = r.selector(r.store.state, r.a1, r.a2, r.a3);
            if ((r.didChange || !Object.is(r.value, i))) {
                (t = true, r.value = i, r.didChange = false);
            }
        } t && (e.syncTick += 1); return e.syncTick; }); }, after(e) { if (e.syncHooks.length > 0) {
            (e.didChangeStore && (e.didChangeStore = false, e.subscribe = t => { let n = new Set; for (let t of e.syncHooks)
                n.add(t.store); let r = []; for (let e of n)
                r.push(e.subscribe(t)); return () => { for (let e of r)
                e(); }; }), (0, n.useSyncExternalStore)(e.subscribe, e.getSnapshot, e.getSnapshot));
        } } });
    e.s(["useStore", 0, a], 801726);
    e.s(["Store", 0, class {
            constructor(e) { this.state = e; this.listeners = new Set; this.updateTick = 0; }
            subscribe = e => (this.listeners.add(e), () => { this.listeners.delete(e); });
            getSnapshot = () => this.state;
            setState(e) { if (this.state === e)
                return; this.state = e; this.updateTick += 1; let t = this.updateTick; for (let n of this.listeners) {
                if (t !== this.updateTick)
                    return;
                n(e);
            } }
            update(e) { for (let t in e)
                if (!Object.is(this.state[t], e[t]))
                    return void this.setState({ ...this.state, ...e }); }
            set(e, t) { Object.is(this.state[e], t) || this.setState({ ...this.state, [e]: t }); }
            notifyAll() { let e = { ...this.state }; this.setState(e); }
            use(e, t, n, r) { return a(this, e, t, n, r); }
        }], 687728);
};
