// Chunk: 3mf_9h2u02pik.js
// Module IDs: 412441
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(473832), r = e.i(665399), i = e.i(405668), o = e.i(82876), l = e.i(327123), s = e.i(338124), a = e.i(201735), u = e.i(667908), c = e.i(553123), f = e.i(570800), g = e.i(399294), d = e.i(612194);
    function m(e) { return "function" == typeof e ? e() : e; }
    let p = { current: null };
    e.s(["useHoverReferenceInteraction", 0, function (e, h = {}) { let E = "rootStore" in e ? e.rootStore : e, { dataRef: v, events: y } = E.context, { enabled: b = true, delay: S = 0, handleClose: T = null, mouseOnly: R = false, restMs: C = 0, move: x = true, triggerElementRef: w = p, externalTree: M, isActiveTrigger: A = true } = h, P = (0, g.useFloatingTree)(M), I = (0, d.useHoverInteractionSharedState)(E), O = (0, i.useValueAsRef)(T), L = (0, i.useValueAsRef)(S), k = (0, i.useValueAsRef)(C), D = (0, i.useValueAsRef)(b); if (A) {
            (I.handleCloseOptions = O.current?.__options);
        } let H = (0, o.useStableCallback)(() => !!I.interactedInside || !!v.current.openEvent && ["click", "mousedown"].includes(v.current.openEvent.type)), $ = (0, o.useStableCallback)(e => (0, s.isTargetInsideEnabledTrigger)(e, E.context.triggerElements)), N = t.useCallback((e, t = true) => { let n = (0, f.getDelay)(L.current, "close", I.pointerType); n && !I.handler ? I.openChangeTimeout.start(n, () => E.setOpen(false, (0, u.createChangeEventDetails)(c.REASONS.triggerHover, e))) : t && (I.openChangeTimeout.clear(), E.setOpen(false, (0, u.createChangeEventDetails)(c.REASONS.triggerHover, e))); }, [L, E, I]), V = (0, o.useStableCallback)(() => { I.unbindMouseMove(); I.handler = undefined; }), B = (0, o.useStableCallback)(() => { if (I.performedPointerEventsMutation) {
            let e = (0, l.ownerDocument)(E.select("domReferenceElement")).body;
            e.style.pointerEvents = "";
            e.removeAttribute(d.safePolygonIdentifier);
            I.performedPointerEventsMutation = false;
        } }); t.useEffect(() => { if (b)
            return y.on("openchange", e), () => { y.off("openchange", e); }; function e(e) { e.open || (I.openChangeTimeout.clear(), I.restTimeout.clear(), I.blockMouseMove = true, I.restTimeoutPending = false); } }, [b, y, I]); let F = (0, o.useStableCallback)(e => { if (H() || !v.current.floatingContext || $(e.relatedTarget))
            return; let t = w.current; O.current?.({ ...v.current.floatingContext, tree: P, x: e.clientX, y: e.clientY, onClose() { B(); V(); H() || t !== E.select("domReferenceElement") || N(e); } })(e); }); t.useEffect(() => { if (!b)
            return; let e = w.current ?? (A ? E.select("domReferenceElement") : null); if ((0, r.isElement)(e))
            return E.select("open") && e.addEventListener("mouseleave", i), x && e.addEventListener("mousemove", t, { once: true }), e.addEventListener("mouseenter", t), e.addEventListener("mouseleave", n), () => { e.removeEventListener("mouseleave", i); if (x) {
                e.removeEventListener("mousemove", t);
            } e.removeEventListener("mouseenter", t); e.removeEventListener("mouseleave", n); }; function t(e) { if (I.openChangeTimeout.clear(), I.blockMouseMove = false, R && !(0, a.isMouseLikePointerType)(I.pointerType) || m(k.current) > 0 && !(0, f.getDelay)(L.current, "open"))
            return; let t = (0, f.getDelay)(L.current, "open", I.pointerType), n = E.select("domReferenceElement"), r = E.context.triggerElements, i = (r.hasElement(e.target) || r.hasMatchingElement(t => (0, s.contains)(t, e.target))) && (!n || !(0, s.contains)(n, e.target)), o = e.currentTarget ?? null, l = E.select("open"), g = !l || i; i && l ? E.setOpen(true, (0, u.createChangeEventDetails)(c.REASONS.triggerHover, e, o)) : t ? I.openChangeTimeout.start(t, () => { if (g) {
            E.setOpen(true, (0, u.createChangeEventDetails)(c.REASONS.triggerHover, e, o));
        } }) : g && E.setOpen(true, (0, u.createChangeEventDetails)(c.REASONS.triggerHover, e, o)); } function n(e) { if (H())
            return void B(); I.unbindMouseMove(); let t = E.select("domReferenceElement"), n = (0, l.ownerDocument)(t); if (I.restTimeout.clear(), I.restTimeoutPending = false, !$(e.relatedTarget)) {
            if (O.current && v.current.floatingContext) {
                E.select("open") || I.openChangeTimeout.clear();
                let t = w.current;
                I.handler = O.current({ ...v.current.floatingContext, tree: P, x: e.clientX, y: e.clientY, onClose() { B(); V(); if (D.current && !H() && t === E.select("domReferenceElement")) {
                        N(e, true);
                    } } });
                let r = I.handler;
                r(e);
                n.addEventListener("mousemove", r);
                I.unbindMouseMove = () => { n.removeEventListener("mousemove", r); };
                return;
            }
            "touch" === I.pointerType && (0, s.contains)(E.select("floatingElement"), e.relatedTarget) || N(e);
        } } function i(e) { F(e); } }, [V, B, v, L, N, E, b, O, F, I, A, H, $, R, x, k, w, P, D]); return t.useMemo(() => { if (b)
            return { onPointerDown: e, onPointerEnter: e, onMouseMove(e) { let { nativeEvent: t } = e, r = e.currentTarget, i = E.select("domReferenceElement"), o = E.context.triggerElements, l = E.select("open"), f = (o.hasElement(e.target) || o.hasMatchingElement(t => (0, s.contains)(t, e.target))) && (!i || !(0, s.contains)(i, e.target)); function g() { if (I.restTimeoutPending = false, H())
                    return; let e = E.select("open"); I.blockMouseMove || e && !f || E.setOpen(true, (0, u.createChangeEventDetails)(c.REASONS.triggerHover, t, r)); } if ((!R || (0, a.isMouseLikePointerType)(I.pointerType)) && (!l || f) && 0 !== m(k.current)) {
                    (!f && I.restTimeoutPending && e.movementX ** 2 + e.movementY ** 2 < 2 || (I.restTimeout.clear(), "touch" === I.pointerType ? n.flushSync(() => { g(); }) : f && l ? g() : (I.restTimeoutPending = true, I.restTimeout.start(m(k.current), g))));
                } } }; function e(e) { I.pointerType = e.pointerType; } }, [b, I, H, R, E, k]); }]);
};
