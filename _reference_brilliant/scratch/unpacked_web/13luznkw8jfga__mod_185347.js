// Chunk: 13luznkw8jfga.js
// Module IDs: 185347
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(353644), r = e.i(665399), o = e.i(98269), i = e.i(405668), l = e.i(82876), s = e.i(779476), u = e.i(28774), a = e.i(590065), c = e.i(497894), f = e.i(269925), d = e.i(327123), p = e.i(618278), g = e.i(846448), m = e.i(338124), v = e.i(201735), b = e.i(646605), h = e.i(878956), E = e.i(667908), y = e.i(553123), w = e.i(145340), R = e.i(380189);
    let T = { inert: new WeakMap, "aria-hidden": new WeakMap, none: new WeakMap };
    function k(e) { return "inert" === e ? T.inert : "aria-hidden" === e ? T["aria-hidden"] : T.none; }
    let S = new WeakSet, C = {}, L = 0, P = e => e && (e.host || P(e.parentNode));
    var O = e.i(160476), M = e.i(399294), A = e.i(719257), N = e.i(563126), x = e.i(566806);
    let I = [];
    function W() { I = I.filter(e => e.deref()?.isConnected); }
    function D() { W(); return I[I.length - 1]?.deref(); }
    function F(e, t) { if (!t.current.includes("floating") && !e.getAttribute("role")?.includes("dialog"))
        return; let r = (0, h.getTabbableOptions)(), o = (0, n.focusable)(e, r).filter(e => { let t = e.getAttribute("data-tabindex") || ""; return (0, n.isTabbable)(e, r) || e.hasAttribute("data-tabindex") && !t.startsWith("-"); }), i = e.getAttribute("tabindex"); t.current.includes("floating") || 0 === o.length ? "0" !== i && e.setAttribute("tabindex", "0") : ("-1" !== i || e.hasAttribute("data-tabindex") && "-1" !== e.getAttribute("data-tabindex")) && (e.setAttribute("tabindex", "-1"), e.setAttribute("data-tabindex", "-1")); }
    e.s(["FloatingFocusManager", 0, function (e) { let { context: H, children: Y, disabled: B = false, initialFocus: _ = true, returnFocus: $ = true, restoreFocus: j = false, modal: K = true, closeOnFocusOut: U = true, openInteractionType: q = "", nextFocusableElement: V, previousFocusableElement: X, beforeContentFocusGuardRef: G, externalTree: z } = e, J = "rootStore" in H ? H.rootStore : H, Z = J.useState("open"), Q = J.useState("domReferenceElement"), ee = J.useState("floatingElement"), { events: et, dataRef: en } = J.context, er = (0, l.useStableCallback)(() => en.current.floatingContext?.nodeId), eo = false === _, ei = (0, m.isTypeableCombobox)(Q) && eo, el = t.useRef(["content"]), es = (0, i.useValueAsRef)(_), eu = (0, i.useValueAsRef)($), ea = (0, i.useValueAsRef)(q), ec = (0, M.useFloatingTree)(z), ef = (0, O.usePortalContext)(), ed = t.useRef(null), ep = t.useRef(null), eg = t.useRef(false), em = t.useRef(false), ev = t.useRef(false), eb = t.useRef(-1), eh = t.useRef(""), eE = t.useRef(""), ey = t.useRef(null), ew = t.useRef(null), eR = (0, o.useMergedRefs)(ey, G, ef?.beforeInsideRef), eT = (0, o.useMergedRefs)(ew, ef?.afterInsideRef), ek = (0, a.useTimeout)(), eS = (0, a.useTimeout)(), eC = (0, f.useAnimationFrame)(), eL = null != ef, eP = (0, m.getFloatingFocusElement)(ee), eO = (0, l.useStableCallback)((e = eP) => e ? (0, n.tabbable)(e, (0, h.getTabbableOptions)()) : []), eM = (0, l.useStableCallback)(e => { let t = eO(e); return el.current.map(() => t).filter(Boolean).flat(); }); t.useEffect(() => { if (B || !K)
            return; function e(e) { if ("Tab" === e.key && (0, m.contains)(eP, (0, m.activeElement)((0, d.ownerDocument)(eP))) && 0 === eO().length && !ei) {
            (0, v.stopEvent)(e);
        } } let t = (0, d.ownerDocument)(eP); t.addEventListener("keydown", e); return () => { t.removeEventListener("keydown", e); }; }, [B, Q, eP, K, el, ei, eO, eM]); t.useEffect(() => { if (B || !Z)
            return; let e = (0, d.ownerDocument)(eP); function t() { ev.current = false; } function n(e) { let t = (0, m.getTarget)(e); ev.current = !((0, m.contains)(ee, t) || (0, m.contains)(Q, t) || (0, m.contains)(ef?.portalNode, t)); eE.current = e.pointerType || "keyboard"; if (t?.closest(`[${A.CLICK_TRIGGER_IDENTIFIER}]`)) {
            (em.current = true);
        } } function r() { eE.current = "keyboard"; } e.addEventListener("pointerdown", n, true); e.addEventListener("pointerup", t, true); e.addEventListener("pointercancel", t, true); e.addEventListener("keydown", r, true); return () => { e.removeEventListener("pointerdown", n, true); e.removeEventListener("pointerup", t, true); e.removeEventListener("pointercancel", t, true); e.removeEventListener("keydown", r, true); }; }, [B, ee, Q, eP, Z, ef]); t.useEffect(() => { if (B || !U)
            return; let e = (0, d.ownerDocument)(eP); function t() { em.current = true; eS.start(0, () => { em.current = false; }); } function n(e) { let t = (0, m.getTarget)(e), n = eO().indexOf(t); if (-1 !== n) {
            (eb.current = n);
        } } function o(t) { let n = t.relatedTarget, o = t.currentTarget, i = (0, m.getTarget)(t); queueMicrotask(() => { let l = er(), s = J.context.triggerElements, u = n?.hasAttribute((0, w.createAttribute)("focus-guard")) && [ey.current, ew.current, ef?.beforeInsideRef.current, ef?.afterInsideRef.current, ef?.beforeOutsideRef.current, ef?.afterOutsideRef.current, (0, N.resolveRef)(X), (0, N.resolveRef)(V)].includes(n), a = !((0, m.contains)(Q, n) || (0, m.contains)(ee, n) || (0, m.contains)(n, ee) || (0, m.contains)(ef?.portalNode, n) || null != n && s.hasElement(n) || s.hasMatchingElement(e => (0, m.contains)(e, n)) || u || ec && ((0, b.getNodeChildren)(ec.nodesRef.current, l).find(e => (0, m.contains)(e.context?.elements.floating, n) || (0, m.contains)(e.context?.elements.domReference, n)) || (0, b.getNodeAncestors)(ec.nodesRef.current, l).find(e => [e.context?.elements.floating, (0, m.getFloatingFocusElement)(e.context?.elements.floating)].includes(n) || e.context?.elements.domReference === n))); if (o === Q && eP && F(eP, el), j && o !== Q && !(i && i.isConnected && ("function" == typeof i.checkVisibility ? i.checkVisibility() : "none" !== (0, r.getComputedStyle)(i).display)) && (0, m.activeElement)(e) === e.body) {
            if ((0, r.isHTMLElement)(eP) && (eP.focus(), "popup" === j))
                return void eC.request(() => { eP.focus(); });
            let e = eb.current, t = eO(), n = t[e] || t[t.length - 1] || eP;
            if ((0, r.isHTMLElement)(n)) {
                n.focus();
            }
        } if (en.current.insideReactTree) {
            en.current.insideReactTree = false;
            return;
        } if ((ei || !K) && n && a && !em.current && (ei || n !== D())) {
            (eg.current = true, J.setOpen(false, (0, E.createChangeEventDetails)(y.REASONS.focusOut, t)));
        } }); } function i() { ev.current || (en.current.insideReactTree = true, ek.start(0, () => { en.current.insideReactTree = false; })); } let l = (0, r.isHTMLElement)(Q) ? Q : null, s = []; if (ee || l)
            return l && (l.addEventListener("focusout", o), l.addEventListener("pointerdown", t), s.push(() => { l.removeEventListener("focusout", o); l.removeEventListener("pointerdown", t); })), ee && (ee.addEventListener("focusin", n), ee.addEventListener("focusout", o), ef && (ee.addEventListener("focusout", i, true), s.push(() => { ee.removeEventListener("focusout", i, true); })), s.push(() => { ee.removeEventListener("focusin", n); ee.removeEventListener("focusout", o); })), () => { s.forEach(e => { e(); }); }; }, [B, Q, ee, eP, K, ec, ef, J, U, j, eO, ei, er, el, en, ek, eS, eC, V, X]); t.useEffect(() => { if (B || !ee || !Z)
            return; let e = Array.from(ef?.portalNode?.querySelectorAll(`[${(0, w.createAttribute)("portal")}]`) || []), t = ec ? (0, b.getNodeAncestors)(ec.nodesRef.current, er()) : []; return function (e, t = false, n = false) { var o; let i, l, s, u, a, c, f, p = (0, d.ownerDocument)(e[0]).body; o = e.concat(Array.from(p.querySelectorAll("[aria-live]"))); i = "data-base-ui-inert"; l = n ? "inert" : t ? "aria-hidden" : null; s = o.map(e => { if (p.contains(e))
            return e; let t = P(e); return p.contains(t) ? t : null; }).filter(e => null != e); u = new Set; a = new Set(s); c = []; C[i] || (C[i] = new WeakMap); f = C[i]; s.forEach(function e(t) { if (!(!t || u.has(t))) {
            (u.add(t), t.parentNode && e(t.parentNode));
        } }); (function e(t) { !t || a.has(t) || [].forEach.call(t.children, t => { if ("script" !== (0, r.getNodeName)(t))
            if (u.has(t))
                e(t);
            else {
                let e = l ? t.getAttribute(l) : null, n = null !== e && "false" !== e, r = k(l), o = (r.get(t) || 0) + 1, s = (f.get(t) || 0) + 1;
                r.set(t, o);
                f.set(t, s);
                c.push(t);
                if (1 === o && n) {
                    S.add(t);
                }
                if (1 === s) {
                    t.setAttribute(i, "");
                }
                if (!n && l) {
                    t.setAttribute(l, "inert" === l ? "" : "true");
                }
            } }); })(p); u.clear(); L += 1; return () => { c.forEach(e => { let t = k(l), n = (t.get(e) || 0) - 1, r = (f.get(e) || 0) - 1; t.set(e, n); f.set(e, r); n || (!S.has(e) && l && e.removeAttribute(l), S.delete(e)); r || e.removeAttribute(i); }); (L -= 1) || (T.inert = new WeakMap, T["aria-hidden"] = new WeakMap, T.none = new WeakMap, S = new WeakSet, C = {}); }; }([ee, t.find(e => (0, m.isTypeableCombobox)(e.context?.elements.domReference || null))?.context?.elements.domReference, ...e, ed.current, ep.current, ey.current, ew.current, ef?.beforeOutsideRef.current, ef?.afterOutsideRef.current, (0, N.resolveRef)(X), (0, N.resolveRef)(V), ei ? Q : null].filter(e => null != e), K || ei); }, [Z, B, Q, ee, K, el, ef, ei, ec, er, V, X]); (0, s.useIsoLayoutEffect)(() => { if (!Z || B || !(0, r.isHTMLElement)(eP))
            return; let e = (0, d.ownerDocument)(eP), t = (0, m.activeElement)(e); queueMicrotask(() => { let e, n = eM(eP), r = es.current, o = "function" == typeof r ? r(ea.current || "") : r; undefined === o || false === o || (e = (e = true === o || null === o ? n[0] || eP : (0, N.resolveRef)(o)) || n[0] || eP, (0, m.contains)(eP, t) || (0, R.enqueueFocus)(e, { preventScroll: e === eP })); }); }, [B, Z, eP, eo, eM, es, ea]); (0, s.useIsoLayoutEffect)(() => { var e; if (B || !eP)
            return; let t = (0, d.ownerDocument)(eP); function o(e) { var t, n; let r; if (e.open || (t = e.nativeEvent, n = eE.current, r = (0, p.ownerWindow)(t.target), eh.current = t instanceof r.KeyboardEvent ? "keyboard" : t instanceof r.FocusEvent ? n || "keyboard" : "pointerType" in t ? t.pointerType || "keyboard" : "touches" in t ? "touch" : t instanceof r.MouseEvent ? n || (0 === t.detail ? "keyboard" : "mouse") : ""), e.reason === y.REASONS.triggerHover && "mouseleave" === e.nativeEvent.type && (eg.current = true), e.reason === y.REASONS.outsidePress)
            if (e.nested)
                eg.current = false;
            else if ((0, v.isVirtualClick)(e.nativeEvent) || (0, v.isVirtualPointerEvent)(e.nativeEvent))
                eg.current = false;
            else {
                let e = false;
                document.createElement("div").focus({ get preventScroll() { e = true; return false; } });
                e ? eg.current = false : eg.current = true;
            } } e = (0, m.activeElement)(t); W(); if (e && "body" !== (0, r.getNodeName)(e)) {
            (I.push(new WeakRef(e)), I.length > 20 && (I = I.slice(-20)));
        } et.on("openchange", o); let i = t.createElement("span"); i.setAttribute("tabindex", "-1"); i.setAttribute("aria-hidden", "true"); Object.assign(i.style, u.visuallyHidden); eL && Q && Q.insertAdjacentElement("afterend", i); return () => { et.off("openchange", o); let e = (0, m.activeElement)(t), l = (0, m.contains)(ee, e) || ec && (0, b.getNodeChildren)(ec.nodesRef.current, er(), false).some(t => (0, m.contains)(t.context?.elements.floating, e)), s = function () { let e = eu.current, t = "function" == typeof e ? e(eh.current) : e; if (undefined === t || false === t)
            return null; if (null === t && (t = true), "boolean" == typeof t) {
            let e = Q || D();
            return e && e.isConnected ? e : i;
        } let n = Q || D() || i; return (0, N.resolveRef)(t) || n; }(); queueMicrotask(() => { let o = function (e) { if (!e)
            return null; let t = (0, h.getTabbableOptions)(); return (0, n.isTabbable)(e, t) ? e : (0, n.tabbable)(e, t)[0] || e; }(s), u = "boolean" != typeof eu.current; if (eu.current && !eg.current && (0, r.isHTMLElement)(o) && (u || o === e || e === t.body || l)) {
            o.focus({ preventScroll: true });
        } i.remove(); eg.current = false; }); }; }, [B, ee, eP, eu, en, et, ec, eL, Q, er]); (0, s.useIsoLayoutEffect)(() => { if (!c.isWebKit || Z || !ee)
            return; let e = (0, m.activeElement)((0, d.ownerDocument)(ee)); if ((0, r.isHTMLElement)(e) && (0, m.isTypeableElement)(e) && (0, m.contains)(ee, e)) {
            e.blur();
        } }, [Z, ee]); (0, s.useIsoLayoutEffect)(() => { if (!B && ef)
            return ef.setFocusManagerState({ modal: K, closeOnFocusOut: U, open: Z, onOpenChange: J.setOpen, domReference: Q }), () => { ef.setFocusManagerState(null); }; }, [B, ef, K, Z, J, U, Q]); (0, s.useIsoLayoutEffect)(() => { if (!B && eP)
            return F(eP, el), () => { queueMicrotask(W); }; }, [B, eP, el]); let eA = !B && (!K || !ei) && (eL || K); return (0, x.jsxs)(t.Fragment, { children: [eA && (0, x.jsx)(g.FocusGuard, { "data-type": "inside", ref: eR, onFocus: e => { if (K) {
                        let e = eM();
                        (0, R.enqueueFocus)(e[e.length - 1]);
                    }
                    else if (ef?.portalNode)
                        if (eg.current = false, (0, h.isOutsideEvent)(e, ef.portalNode)) {
                            let e = (0, h.getNextTabbable)(Q);
                            e?.focus();
                        }
                        else
                            (0, N.resolveRef)(X ?? ef.beforeOutsideRef)?.focus(); } }), Y, eA && (0, x.jsx)(g.FocusGuard, { "data-type": "inside", ref: eT, onFocus: e => { if (K)
                        (0, R.enqueueFocus)(eM()[0]);
                    else if (ef?.portalNode)
                        if (U && (eg.current = true), (0, h.isOutsideEvent)(e, ef.portalNode)) {
                            let e = (0, h.getPreviousTabbable)(Q);
                            e?.focus();
                        }
                        else
                            (0, N.resolveRef)(V ?? ef.afterOutsideRef)?.focus(); } })] }); }], 185347);
};
