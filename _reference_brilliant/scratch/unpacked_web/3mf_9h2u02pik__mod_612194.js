// Chunk: 3mf_9h2u02pik.js
// Module IDs: 612194
const moduleFactory = e => {
    "use strict";
    var t = e.i(769111), n = e.i(571056), r = e.i(590065), i = e.i(145340), o = e.i(771704);
    let l = (0, i.createAttribute)("safe-polygon"), s = `button,a,[role="button"],select,[tabindex]:not([tabindex="-1"]),${o.TYPEABLE_SELECTOR}`;
    class a {
        constructor() { this.pointerType = undefined; this.interactedInside = false; this.handler = undefined; this.blockMouseMove = true; this.performedPointerEventsMutation = false; this.unbindMouseMove = () => { }; this.restTimeoutPending = false; this.openChangeTimeout = new r.Timeout; this.restTimeout = new r.Timeout; this.handleCloseOptions = undefined; }
        static create() { return new a; }
        dispose = () => { this.openChangeTimeout.clear(); this.restTimeout.clear(); };
        disposeEffect = () => this.dispose;
    }
    e.s(["isInteractiveElement", 0, function (e) { return !!e && !!e.closest(s); }, "safePolygonIdentifier", 0, l, "useHoverInteractionSharedState", 0, function (e) { let r = (0, n.useRefWithInit)(a.create).current, i = e.context.dataRef.current; i.hoverInteractionState || (i.hoverInteractionState = r); (0, t.useOnMount)(i.hoverInteractionState.disposeEffect); return i.hoverInteractionState; }]);
};
