// Chunk: 04eumcijw9z_l.js
// Module IDs: 146842, 590251, 103235
const moduleFactory = e => {
    "use strict";
    var t = e.i(864657), n = e.i(130197), r = e.i(687728), i = e.i(801726), s = e.i(82876), o = e.i(779476), a = e.i(387592);
    class u extends r.Store {
        constructor(e, t = {}, n) { super(e); this.context = t; this.selectors = n; }
        useSyncedValue(e, t) { n.useDebugValue(e); (0, o.useIsoLayoutEffect)(() => { if (this.state[e] !== t) {
            this.set(e, t);
        } }, [e, t]); }
        useSyncedValueWithCleanup(e, t) { let n = this; (0, o.useIsoLayoutEffect)(() => (n.state[e] !== t && n.set(e, t), () => { n.set(e, undefined); }), [n, e, t]); }
        useSyncedValues(e) { let t = this, n = Object.values(e); (0, o.useIsoLayoutEffect)(() => { t.update(e); }, [t, ...n]); }
        useControlledProp(e, t) { n.useDebugValue(e); let r = undefined !== t; (0, o.useIsoLayoutEffect)(() => { if (r && !Object.is(this.state[e], t)) {
            super.setState({ ...this.state, [e]: t });
        } }, [e, t, r]); }
        select(e, t, n, r) { return (0, this.selectors[e])(this.state, t, n, r); }
        useState(e, t, r, s) { n.useDebugValue(e); return (0, i.useStore)(this, this.selectors[e], t, r, s); }
        useContextCallback(e, t) { n.useDebugValue(e); let r = (0, s.useStableCallback)(t ?? a.NOOP); this.context[e] = r; }
        useStateSetter(e) { let t = n.useRef(undefined); undefined === t.current && (t.current = t => { this.set(e, t); }); return t.current; }
        observe(e, t) { let n, r = (n = "function" == typeof e ? e : this.selectors[e])(this.state); t(r, r, this); return this.subscribe(e => { let i = n(e); if (!Object.is(r, i)) {
            let e = r;
            r = i;
            t(i, e, this);
        } }); }
    }
    e.s(["ReactStore", 0, u], 590251);
    var l = e.i(300133), c = e.i(201735);
    let d = { open: (0, t.createSelector)(e => e.open), domReferenceElement: (0, t.createSelector)(e => e.domReferenceElement), referenceElement: (0, t.createSelector)(e => e.positionReference ?? e.referenceElement), floatingElement: (0, t.createSelector)(e => e.floatingElement), floatingId: (0, t.createSelector)(e => e.floatingId) };
    e.s(["FloatingRootStore", 0, class extends u {
            constructor(e) { const { nested: t, noEmit: n, onOpenChange: r, triggerElements: i, ...s } = e; super({ ...s, positionReference: s.referenceElement, domReferenceElement: s.referenceElement }, { onOpenChange: r, dataRef: { current: {} }, events: (0, l.createEventEmitter)(), nested: t, noEmit: n, triggerElements: i }, d); }
            setOpen = (e, t) => { if ((!e || !this.state.open || (0, c.isClickLikeEvent)(t.event)) && (this.context.dataRef.current.openEvent = e ? t.event : undefined), !this.context.noEmit) {
                let n = { open: e, reason: t.reason, nativeEvent: t.event, nested: this.context.nested, triggerElement: t.trigger };
                this.context.events.emit("openchange", n);
            } this.context.onOpenChange?.(e, t); };
        }], 146842);
    e.s(["PopupTriggerMap", 0, class {
            constructor() { this.elementsSet = new Set; this.idMap = new Map; }
            add(e, t) { let n = this.idMap.get(e); if (n !== t) {
                (undefined !== n && this.elementsSet.delete(n), this.elementsSet.add(t), this.idMap.set(e, t));
            } }
            delete(e) { let t = this.idMap.get(e); if (t) {
                (this.elementsSet.delete(t), this.idMap.delete(e));
            } }
            hasElement(e) { return this.elementsSet.has(e); }
            hasMatchingElement(e) { for (let t of this.elementsSet)
                if (e(t))
                    return true; return false; }
            getById(e) { return this.idMap.get(e); }
            entries() { return this.idMap.entries(); }
            elements() { return this.elementsSet.values(); }
            get size() { return this.idMap.size; }
        }], 103235);
};
