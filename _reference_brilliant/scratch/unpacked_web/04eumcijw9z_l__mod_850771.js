// Chunk: 04eumcijw9z_l.js
// Module IDs: 850771
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(779476), r = e.i(269925);
    e.s(["useTransitionStatus", 0, function (e, i = false, s = false) { let [o, a] = t.useState(e && i ? "idle" : undefined), [u, l] = t.useState(e); e && !u && (l(true), a("starting")); e || !u || "ending" === o || s || a("ending"); e || u || "ending" !== o || a(undefined); (0, n.useIsoLayoutEffect)(() => { if (!e && u && "ending" !== o && s) {
            let e = r.AnimationFrame.request(() => { a("ending"); });
            return () => { r.AnimationFrame.cancel(e); };
        } }, [e, u, o, s]); (0, n.useIsoLayoutEffect)(() => { if (!e || i)
            return; let t = r.AnimationFrame.request(() => { a(undefined); }); return () => { r.AnimationFrame.cancel(t); }; }, [i, e]); (0, n.useIsoLayoutEffect)(() => { if (!e || !i)
            return; if (e && u && "idle" !== o) {
            a("starting");
        } let t = r.AnimationFrame.request(() => { a("idle"); }); return () => { r.AnimationFrame.cancel(t); }; }, [i, e, u, a, o]); return t.useMemo(() => ({ mounted: u, setMounted: l, transitionStatus: o }), [u, o]); }]);
};
