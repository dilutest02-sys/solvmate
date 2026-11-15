// Chunk: 0gcsg2lnty846.js
// Module IDs: 110219
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(665399), r = e.i(497894), o = e.i(590065), i = e.i(327123), a = e.i(338124), s = e.i(667908), u = e.i(553123), l = e.i(145340);
    let c = r.isMac && r.isSafari;
    e.s(["useFocus", 0, function (e, r = {}) { let d = "rootStore" in e ? e.rootStore : e, { events: p, dataRef: f } = d.context, { enabled: g = true, delay: v } = r, m = t.useRef(false), R = t.useRef(null), E = (0, o.useTimeout)(), S = t.useRef(true); t.useEffect(() => { let e = d.select("domReferenceElement"); if (!g)
            return; let t = (0, n.getWindow)(e); function r() { let e = d.select("domReferenceElement"); if (!d.select("open") && (0, n.isHTMLElement)(e) && e === (0, a.activeElement)((0, i.ownerDocument)(e))) {
            (m.current = true);
        } } function o() { S.current = true; } function s() { S.current = false; } t.addEventListener("blur", r); c && (t.addEventListener("keydown", o, true), t.addEventListener("pointerdown", s, true)); return () => { t.removeEventListener("blur", r); if (c) {
            (t.removeEventListener("keydown", o, true), t.removeEventListener("pointerdown", s, true));
        } }; }, [d, g]); t.useEffect(() => { if (g)
            return p.on("openchange", e), () => { p.off("openchange", e); }; function e(e) { if (e.reason === u.REASONS.triggerPress || e.reason === u.REASONS.escapeKey) {
            let e = d.select("domReferenceElement");
            if ((0, n.isElement)(e)) {
                (R.current = e, m.current = true);
            }
        } } }, [p, g, d]); let b = t.useMemo(() => ({ onMouseLeave() { m.current = false; R.current = null; }, onFocus(e) { let t = e.currentTarget; if (m.current) {
                if (R.current === t)
                    return;
                m.current = false;
                R.current = null;
            } let r = (0, a.getTarget)(e.nativeEvent); if ((0, n.isElement)(r)) {
                if (c && !e.relatedTarget) {
                    if (!S.current && !(0, a.isTypeableElement)(r))
                        return;
                }
                else if (!(0, a.matchesFocusVisible)(r))
                    return;
            } let o = (0, a.isTargetInsideEnabledTrigger)(e.relatedTarget, d.context.triggerElements), { nativeEvent: i, currentTarget: l } = e, p = "function" == typeof v ? v() : v; d.select("open") && o || 0 === p || undefined === p ? d.setOpen(true, (0, s.createChangeEventDetails)(u.REASONS.triggerFocus, i, l)) : E.start(p, () => { m.current || d.setOpen(true, (0, s.createChangeEventDetails)(u.REASONS.triggerFocus, i, l)); }); }, onBlur(e) { m.current = false; R.current = null; let t = e.relatedTarget, r = e.nativeEvent, o = (0, n.isElement)(t) && t.hasAttribute((0, l.createAttribute)("focus-guard")) && "outside" === t.getAttribute("data-type"); E.start(0, () => { let e = d.select("domReferenceElement"), n = (0, a.activeElement)(e ? e.ownerDocument : document); if (!t && n === e || (0, a.contains)(f.current.floatingContext?.refs.floating.current, n) || (0, a.contains)(e, n) || o)
                return; let i = t ?? n; (0, a.isTargetInsideEnabledTrigger)(i, d.context.triggerElements) || d.setOpen(false, (0, s.createChangeEventDetails)(u.REASONS.triggerFocus, r)); }); } }), [f, d, E, v]); return t.useMemo(() => g ? { reference: b, trigger: b } : {}, [g, b]); }]);
};
