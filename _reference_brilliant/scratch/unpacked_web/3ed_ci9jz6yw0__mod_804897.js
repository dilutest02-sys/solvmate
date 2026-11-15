// Chunk: 3ed_ci9jz6yw0.js
// Module IDs: 804897
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(82876), o = e.i(779476), r = e.i(850771), a = e.i(979373);
    function i(e, n) { let o = t.useRef(null), r = t.useRef(null); return t.useCallback(t => { if (undefined !== e) {
        if (null !== o.current) {
            let e = o.current, t = r.current, a = n.context.triggerElements.getById(e);
            if (t && a === t) {
                n.context.triggerElements.delete(e);
            }
            o.current = null;
            r.current = null;
        }
        if (null !== t) {
            (o.current = e, r.current = t, n.context.triggerElements.add(e, t));
        }
    } }, [n, e]); }
    e.s(["useImplicitActiveTrigger", 0, function (e) { let t = e.useState("open"); (0, o.useIsoLayoutEffect)(() => { if (t && !e.select("activeTriggerId") && 1 === e.context.triggerElements.size) {
            let t = e.context.triggerElements.entries().next();
            if (!t.done) {
                let [n, o] = t.value;
                e.update({ activeTriggerId: n, activeTriggerElement: o });
            }
        } }, [t, e]); }, "useOpenStateTransitions", 0, function (e, t, o) { let { mounted: i, setMounted: s, transitionStatus: l } = (0, r.useTransitionStatus)(e); t.useSyncedValues({ mounted: i, transitionStatus: l }); let u = (0, n.useStableCallback)(() => { s(false); t.update({ activeTriggerId: null, activeTriggerElement: null, mounted: false }); o?.(); t.context.onOpenChangeComplete?.(false); }), p = t.useState("preventUnmountingOnClose"); (0, a.useOpenChangeComplete)({ enabled: !p, open: e, ref: t.context.popupRef, onComplete() { e || u(); } }); return { forceUnmount: u, transitionStatus: l }; }, "useTriggerDataForwarding", 0, function (e, t, r, a) { let s = r.useState("isMountedByTrigger", e), l = i(e, r), u = (0, n.useStableCallback)(t => { if (l(t), !t || !r.select("open"))
            return; let n = r.select("activeTriggerId"); n === e ? r.update({ activeTriggerElement: t, ...a }) : null == n && r.update({ activeTriggerId: e, activeTriggerElement: t, ...a }); }); (0, o.useIsoLayoutEffect)(() => { if (s) {
            r.update({ activeTriggerElement: t.current, ...a });
        } }, [s, r, t, ...Object.values(a)]); return { registerTrigger: u, isMountedByThisTrigger: s }; }, "useTriggerRegistration", 0, i]);
};
