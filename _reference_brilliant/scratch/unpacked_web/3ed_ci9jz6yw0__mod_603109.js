// Chunk: 3ed_ci9jz6yw0.js
// Module IDs: 603109
const moduleFactory = e => {
    "use strict";
    var t = e.i(951301), n = e.i(571056), o = e.i(779476), r = e.i(665399), a = e.i(399294), i = e.i(146842);
    e.s(["useSyncedFloatingRootContext", 0, function (e) { let { popupStore: s, noEmit: l = false, treatPopupAsFloatingElement: u = false, onOpenChange: p } = e, d = (0, t.useId)(), c = null != (0, a.useFloatingParentNodeId)(), g = s.useState("open"), m = s.useState("activeTriggerElement"), f = s.useState(u ? "popupElement" : "positionerElement"), S = s.context.triggerElements, v = (0, n.useRefWithInit)(() => new i.FloatingRootStore({ open: g, referenceElement: m, floatingElement: f, triggerElements: S, onOpenChange: p, floatingId: d, nested: c, noEmit: l })).current; (0, o.useIsoLayoutEffect)(() => { let e = { open: g, floatingId: d, referenceElement: m, floatingElement: f }; if ((0, r.isElement)(m)) {
            (e.domReferenceElement = m);
        } if (v.state.positionReference === v.state.referenceElement) {
            (e.positionReference = m);
        } v.update(e); }, [g, d, m, f, v]); v.context.onOpenChange = p; v.context.nested = c; v.context.noEmit = l; return v; }]);
};
