// Chunk: 0a_ljp4ajq8em.js
// Module IDs: 147065
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), r = e.i(130197), n = e.i(834248), i = e.i(688493), a = e.i(934254), o = e.i(601667), g = e.i(722869), s = r, A = e.i(739454);
    function C(e, t) { if ("function" == typeof e)
        return e(t); if (null != e) {
        (e.current = t);
    } }
    class I extends s.Component {
        getSnapshotBeforeUpdate(e) { let t = this.props.childRef.current; if ((0, g.isHTMLElement)(t) && e.isPresent && !this.props.isPresent && false !== this.props.pop) {
            let e = t.offsetParent, r = (0, g.isHTMLElement)(e) && e.offsetWidth || 0, n = (0, g.isHTMLElement)(e) && e.offsetHeight || 0, i = getComputedStyle(t), a = this.props.sizeRef.current;
            a.height = parseFloat(i.height);
            a.width = parseFloat(i.width);
            a.top = t.offsetTop;
            a.left = t.offsetLeft;
            a.right = r - a.width - a.left;
            a.bottom = n - a.height - a.top;
        } return null; }
        componentDidUpdate() { }
        render() { return this.props.children; }
    }
    function c({ children: e, isPresent: n, anchorX: i, anchorY: a, root: o, pop: g }) {
        let l = (0, s.useId)(), u = (0, s.useRef)(null), d = (0, s.useRef)({ width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0 }), { nonce: f } = (0, s.useContext)(A.MotionConfigContext), p = function (...e) { return r.useCallback(function (...e) { return t => { let r = false, n = e.map(e => { let n = C(e, t); r || "function" != typeof n || (r = true); return n; }); if (r)
            return () => { for (let t = 0; t < n.length; t++) {
                let r = n[t];
                "function" == typeof r ? r() : C(e[t], null);
            } }; }; }(...e), e); }(u, e.props?.ref ?? e?.ref);
        (0, s.useInsertionEffect)(() => {
            let { width: e, height: t, top: r, left: s, right: A, bottom: C } = d.current;
            if (n || false === g || !u.current || !e || !t)
                return;
            let I = "left" === i ? `left: ${s}` : `right: ${A}`, c = "bottom" === a ? `bottom: ${C}` : `top: ${r}`;
            u.current.dataset.motionPopId = l;
            let p = document.createElement("style");
            if (f) {
                (p.nonce = f);
            }
            let v = o ?? document.head;
            v.appendChild(p);
            p.sheet && p.sheet.insertRule(`
          [data-motion-pop-id="${l}"] {
            position: absolute !important;
            width: ${e}px !important;
            height: ${t}px !important;
            ${I}px !important;
            ${c}px !important;
          }
        `);
            return () => { u.current?.removeAttribute("data-motion-pop-id"); if (v.contains(p)) {
                v.removeChild(p);
            } };
        }, [n]);
        return (0, t.jsx)(I, { isPresent: n, childRef: u, sizeRef: d, pop: g, children: false === g ? e : s.cloneElement(e, { ref: p }) });
    }
    let l = ({ children: e, initial: n, isPresent: a, onExitComplete: g, custom: s, presenceAffectsLayout: A, mode: C, anchorX: I, anchorY: l, root: d }) => { let f = (0, i.useConstant)(u), p = (0, r.useId)(), v = true, m = (0, r.useMemo)(() => (v = false, { id: p, initial: n, isPresent: a, custom: s, onExitComplete: e => { for (let t of (f.set(e, true), f.values()))
            if (!t)
                return; if (g) {
            g();
        } }, register: e => (f.set(e, false), () => f.delete(e)) }), [a, f, g]); A && v && (m = { ...m }); (0, r.useMemo)(() => { f.forEach((e, t) => f.set(t, false)); }, [a]); r.useEffect(() => { a || f.size || !g || g(); }, [a]); e = (0, t.jsx)(c, { pop: "popLayout" === C, isPresent: a, anchorX: I, anchorY: l, root: d, children: e }); return (0, t.jsx)(o.PresenceContext.Provider, { value: m, children: e }); };
    function u() { return new Map; }
    var d = e.i(357095);
    let f = e => e.key || "";
    function p(e) { let t = []; r.Children.forEach(e, e => { if ((0, r.isValidElement)(e)) {
        t.push(e);
    } }); return t; }
    e.s(["AnimatePresence", 0, ({ children: e, custom: o, initial: g = true, onExitComplete: s, presenceAffectsLayout: A = true, mode: C = "sync", propagate: I = false, anchorX: c = "left", anchorY: u = "top", root: v }) => { let [m, h] = (0, d.usePresence)(I), w = (0, r.useMemo)(() => p(e), [e]), b = I && !m ? [] : w.map(f), y = (0, r.useRef)(true), E = (0, r.useRef)(w), R = (0, i.useConstant)(() => new Map), k = (0, r.useRef)(new Set), [P, S] = (0, r.useState)(w), [x, H] = (0, r.useState)(w); (0, a.useIsomorphicLayoutEffect)(() => { y.current = false; E.current = w; for (let e = 0; e < x.length; e++) {
            let t = f(x[e]);
            b.includes(t) ? (R.delete(t), k.current.delete(t)) : true !== R.get(t) && R.set(t, false);
        } }, [x, b.length, b.join("-")]); let M = []; if (w !== P) {
            let e = [...w];
            for (let t = 0; t < x.length; t++) {
                let r = x[t], n = f(r);
                b.includes(n) || (e.splice(t, 0, r), M.push(r));
            }
            "wait" === C && M.length && (e = M);
            H(p(e));
            S(w);
            return null;
        } let { forceRender: B } = (0, r.useContext)(n.LayoutGroupContext); return (0, t.jsx)(t.Fragment, { children: x.map(e => { let r = f(e), n = (!I || !!m) && (w === x || b.includes(r)); return (0, t.jsx)(l, { isPresent: n, initial: (!y.current || !!g) && undefined, custom: o, presenceAffectsLayout: A, mode: C, root: v, onExitComplete: n ? undefined : () => { if (k.current.has(r) || !R.has(r))
                    return; k.current.add(r); R.set(r, true); let e = true; R.forEach(t => { t || (e = false); }); if (e) {
                    (B?.(), H(E.current), I && h?.(), s && s());
                } }, anchorX: c, anchorY: u, children: e }, r); }) }); }], 147065);
};
