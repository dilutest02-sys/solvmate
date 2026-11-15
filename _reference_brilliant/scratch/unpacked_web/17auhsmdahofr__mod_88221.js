// Chunk: 17auhsmdahofr.js
// Module IDs: 88221, 799239
const moduleFactory = t => {
    "use strict";
    var e = t.i(566806), i = t.i(130197), s = t.i(834248), n = t.i(124096), r = t.i(739454), a = t.i(786075), o = t.i(545988), l = t.i(769205), u = t.i(742910), h = t.i(916363), c = t.i(757928), d = t.i(426723), m = t.i(699085), p = t.i(113652), f = t.i(58171), g = t.i(187592), y = t.i(601667), v = t.i(365987), x = t.i(856779), T = t.i(934254);
    function b(t, { forwardMotionProps: S = false, type: w } = {}, P, V) { if (P) {
        (0, m.loadFeatures)(P);
    } let M = w ? "svg" === w : (0, u.isSVGComponent)(t), A = M ? c.useSVGVisualState : h.useHTMLVisualState; function E(u, h) { let c, m = { ...(0, i.useContext)(r.MotionConfigContext), ...u, layoutId: function ({ layoutId: t }) { let e = (0, i.useContext)(s.LayoutGroupContext).id; return e && undefined !== t ? e + "-" + t : t; }(u) }, { isStatic: p } = m, b = (0, o.useCreateMotionContext)(u), w = A(u, p); if (!p && "u" > typeof window) {
        (0, i.useContext)(n.LazyContext).strict;
        let e = function (t) { let { drag: e, layout: i } = (0, d.getInitializedFeatureDefinitions)(); if (!e && !i)
            return {}; let s = { ...e, ...i }; return { MeasureLayout: e?.isEnabled(t) || i?.isEnabled(t) ? s.MeasureLayout : undefined, ProjectionNode: s.ProjectionNode }; }(m);
        c = e.MeasureLayout;
        b.visualElement = function (t, e, s, o, l, u) { let { visualElement: h } = (0, i.useContext)(a.MotionContext), c = (0, i.useContext)(n.LazyContext), d = (0, i.useContext)(y.PresenceContext), m = (0, i.useContext)(r.MotionConfigContext), p = m.reducedMotion, f = m.skipAnimations, b = (0, i.useRef)(null), S = (0, i.useRef)(false); o = o || c.renderer; if (!b.current && o) {
            (b.current = o(t, { visualState: e, parent: h, props: s, presenceContext: d, blockInitialAnimation: !!d && false === d.initial, reducedMotionConfig: p, skipAnimations: f, isSVG: u }), S.current && b.current && (b.current.manuallyAnimateOnMount = true));
        } let w = b.current, P = (0, i.useContext)(v.SwitchLayoutGroupContext); if (w && !w.projection && l && ("html" === w.type || "svg" === w.type)) {
            (function (t, e, i, s) { let { layoutId: n, layout: r, drag: a, dragConstraints: o, layoutScroll: l, layoutRoot: u, layoutAnchor: h, layoutCrossfade: c } = e; t.projection = new i(t.latestValues, e["data-framer-portal-id"] ? undefined : function t(e) { if (e)
                return false !== e.options.allowProjection ? e.projection : t(e.parent); }(t.parent)); t.projection.setOptions({ layoutId: n, layout: r, alwaysMeasureLayout: !!a || o && (0, x.isRefObject)(o), visualElement: t, animationType: "string" == typeof r ? r : "both", initialPromotionConfig: s, crossfade: c, layoutScroll: l, layoutRoot: u, layoutAnchor: h }); })(b.current, s, l, P);
        } let V = (0, i.useRef)(false); (0, i.useInsertionEffect)(() => { if (w && V.current) {
            w.update(s, d);
        } }); let M = s[g.optimizedAppearDataAttribute], A = (0, i.useRef)(!!M && "u" > typeof window && !window.MotionHandoffIsComplete?.(M) && window.MotionHasOptimisedAnimation?.(M)); (0, T.useIsomorphicLayoutEffect)(() => { S.current = true; if (w) {
            (V.current = true, window.MotionIsMounted = true, w.updateFeatures(), w.scheduleRenderMicrotask(), A.current && w.animationState && w.animationState.animateChanges());
        } }); (0, i.useEffect)(() => { if (w) {
            (!A.current && w.animationState && w.animationState.animateChanges(), A.current && (queueMicrotask(() => { window.MotionHandoffMarkAsComplete?.(M); }), A.current = false), w.enteringChildren = undefined);
        } }); return w; }(t, w, m, V, e.ProjectionNode, M);
    } return (0, e.jsxs)(a.MotionContext.Provider, { value: b, children: [c && b.visualElement ? (0, e.jsx)(c, { visualElement: b.visualElement, ...m }) : null, (0, l.useRender)(t, u, (0, f.useMotionRef)(w, b.visualElement, h), w, p, S, M)] }); } E.displayName = `motion.${"string" == typeof t ? t : `create(${t.displayName ?? t.name ?? ""})`}`; let C = (0, i.forwardRef)(E); C[p.motionComponentSymbol] = t; return C; }
    t.s(["createMotionProxy", 0, function (t, e) { if ("u" < typeof Proxy)
            return b; let i = new Map, s = (i, s) => b(i, s, t, e); return new Proxy((t, e) => s(t, e), { get: (n, r) => "create" === r ? s : (i.has(r) || i.set(r, b(r, undefined, t, e)), i.get(r)) }); }], 88221);
    t.s(["Feature", 0, class {
            constructor(t) { this.isMounted = false; this.node = t; }
            update() { }
        }], 799239);
};
