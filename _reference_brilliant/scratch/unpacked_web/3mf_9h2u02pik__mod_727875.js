// Chunk: 3mf_9h2u02pik.js
// Module IDs: 727875
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(665399), r = e.i(82876), i = e.i(779476), o = e.i(327123), l = e.i(338124), s = e.i(201735), a = e.i(667908), u = e.i(553123), c = e.i(399294), f = e.i(612194);
    let g = new Set(["click", "mousedown"]);
    e.s(["useHoverFloatingInteraction", 0, function (e, d = {}) { let m = "rootStore" in e ? e.rootStore : e, p = m.useState("open"), h = m.useState("floatingElement"), E = m.useState("domReferenceElement"), { dataRef: v } = m.context, { enabled: y = true, closeDelay: b = 0 } = d, S = (0, f.useHoverInteractionSharedState)(m), T = (0, c.useFloatingTree)(), R = (0, c.useFloatingParentNodeId)(), C = (0, r.useStableCallback)(() => !!S.interactedInside || !!v.current.openEvent && g.has(v.current.openEvent.type)), x = (0, r.useStableCallback)(() => { let e = v.current.openEvent?.type; return e?.includes("mouse") && "mousedown" !== e; }), w = (0, r.useStableCallback)(e => (0, l.isTargetInsideEnabledTrigger)(e, m.context.triggerElements)), M = t.useCallback((e, t = true) => { var n, r; let i = (n = b, (r = S.pointerType) && !(0, s.isMouseLikePointerType)(r) ? 0 : "function" == typeof n ? n() : n); i && !S.handler ? S.openChangeTimeout.start(i, () => m.setOpen(false, (0, a.createChangeEventDetails)(u.REASONS.triggerHover, e))) : t && (S.openChangeTimeout.clear(), m.setOpen(false, (0, a.createChangeEventDetails)(u.REASONS.triggerHover, e))); }, [b, m, S]), A = (0, r.useStableCallback)(() => { S.unbindMouseMove(); S.handler = undefined; }), P = (0, r.useStableCallback)(() => { if (S.performedPointerEventsMutation) {
            let e = (0, o.ownerDocument)(h).body;
            e.style.pointerEvents = "";
            e.removeAttribute(f.safePolygonIdentifier);
            S.performedPointerEventsMutation = false;
        } }), I = (0, r.useStableCallback)(e => { let t = (0, l.getTarget)(e); if (!(0, f.isInteractiveElement)(t)) {
            S.interactedInside = false;
            return;
        } S.interactedInside = true; }); (0, i.useIsoLayoutEffect)(() => { p || (S.pointerType = undefined, S.restTimeoutPending = false, S.interactedInside = false, A(), P()); }, [p, S, A, P]); t.useEffect(() => () => { A(); }, [A]); t.useEffect(() => P, [P]); (0, i.useIsoLayoutEffect)(() => { if (y && p && S.handleCloseOptions?.blockPointerEvents && x() && (0, n.isElement)(E) && h) {
            S.performedPointerEventsMutation = true;
            let e = (0, o.ownerDocument)(h).body;
            e.setAttribute(f.safePolygonIdentifier, "");
            let t = T?.nodesRef.current.find(e => e.id === R)?.context?.elements.floating;
            t && (t.style.pointerEvents = "");
            e.style.pointerEvents = "none";
            E.style.pointerEvents = "auto";
            h.style.pointerEvents = "auto";
            return () => { e.style.pointerEvents = ""; E.style.pointerEvents = ""; h.style.pointerEvents = ""; };
        } }, [y, p, E, h, S, x, T, R]); t.useEffect(() => { if (y)
            return h && (h.addEventListener("mouseleave", e), h.addEventListener("mouseenter", t), h.addEventListener("mouseleave", n), h.addEventListener("pointerdown", I, true)), () => { if (h) {
                (h.removeEventListener("mouseleave", e), h.removeEventListener("mouseenter", t), h.removeEventListener("mouseleave", n), h.removeEventListener("pointerdown", I, true));
            } }; function e(e) { if (!C() && v.current.floatingContext && m.select("open") && !w(e.relatedTarget)) {
            (P(), A(), C() || M(e));
        } } function t(e) { S.openChangeTimeout.clear(); P(); S.handler?.(e); A(); } function n(e) { C() || M(e, false); } }, [y, h, m, v, C, w, M, P, A, I, S]); }]);
};
