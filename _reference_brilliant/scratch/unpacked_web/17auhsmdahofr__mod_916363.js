// Chunk: 17auhsmdahofr.js
// Module IDs: 916363, 757928, 426723, 699085, 113652, 58171
const moduleFactory = t => {
    "use strict";
    var e = t.i(114148), i = t.i(953145), s = t.i(760290), n = t.i(922598), r = t.i(762638), a = t.i(130197), o = t.i(786075), l = t.i(601667), u = t.i(688493);
    let h = t => (e, h) => { let c = (0, a.useContext)(o.MotionContext), d = (0, a.useContext)(l.PresenceContext), m = () => (function ({ scrapeMotionValuesFromProps: t, createRenderState: e }, a, o, l) { return { latestValues: function (t, e, a, o) { let l = {}, u = o(t, {}); for (let t in u)
            l[t] = (0, i.resolveMotionValue)(u[t]); let { initial: h, animate: c } = t, d = (0, s.isControllingVariants)(t), m = (0, s.isVariantNode)(t); if (e && m && !d && false !== t.inherit) {
            (undefined === h && (h = e.initial), undefined === c && (c = e.animate));
        } let p = !!a && false === a.initial, f = (p = p || false === h) ? c : h; if (f && "boolean" != typeof f && !(0, n.isAnimationControls)(f)) {
            let e = Array.isArray(f) ? f : [f];
            for (let i = 0; i < e.length; i++) {
                let s = (0, r.resolveVariantFromProps)(t, e[i]);
                if (s) {
                    let { transitionEnd: t, transition: e, ...i } = s;
                    for (let t in i) {
                        let e = i[t];
                        if (Array.isArray(e)) {
                            let t = p ? e.length - 1 : 0;
                            e = e[t];
                        }
                        if (null !== e) {
                            (l[t] = e);
                        }
                    }
                    for (let e in t)
                        l[e] = t[e];
                }
            }
        } return l; }(a, o, l, t), renderState: e() }; })(t, e, c, d); return h ? m() : (0, u.useConstant)(m); };
    var c = t.i(217916);
    let d = h({ scrapeMotionValuesFromProps: e.scrapeHTMLMotionValuesFromProps, createRenderState: c.createHtmlRenderState });
    t.s(["useHTMLVisualState", 0, d], 916363);
    var m = t.i(91867), m = m, p = t.i(947015);
    let f = h({ scrapeMotionValuesFromProps: m.scrapeMotionValuesFromProps, createRenderState: p.createSvgRenderState });
    t.s(["useSVGVisualState", 0, f], 757928);
    var g = t.i(255639);
    let y = { animation: ["animate", "variants", "whileHover", "whileTap", "exit", "whileInView", "whileFocus", "whileDrag"], exit: ["exit"], drag: ["drag", "dragControls"], focus: ["whileFocus"], hover: ["whileHover", "onHoverStart", "onHoverEnd"], tap: ["whileTap", "onTap", "onTapStart", "onTapCancel"], pan: ["onPan", "onPanStart", "onPanSessionStart", "onPanEnd"], inView: ["whileInView", "onViewportEnter", "onViewportLeave"], layout: ["layout", "layoutId"] }, v = false;
    function x() { !function () { if (v)
        return; let t = {}; for (let e in y)
        t[e] = { isEnabled: t => y[e].some(e => !!t[e]) }; (0, g.setFeatureDefinitions)(t); v = true; }(); return (0, g.getFeatureDefinitions)(); }
    t.s(["getInitializedFeatureDefinitions", 0, x], 426723);
    t.s(["loadFeatures", 0, function (t) { let e = x(); for (let i in t)
            e[i] = { ...e[i], ...t[i] }; (0, g.setFeatureDefinitions)(e); }], 699085);
    let T = Symbol.for("motionComponentSymbol");
    t.s(["motionComponentSymbol", 0, T], 113652);
    t.s(["useMotionRef", 0, function (t, e, i) { let s = (0, a.useRef)(i); (0, a.useInsertionEffect)(() => { s.current = i; }); let n = (0, a.useRef)(null); return (0, a.useCallback)(i => { if (i) {
            t.onMount?.(i);
        } let r = s.current; if ("function" == typeof r)
            if (i) {
                let t = r(i);
                if ("function" == typeof t) {
                    (n.current = t);
                }
            }
            else
                n.current ? (n.current(), n.current = null) : r(i);
        else
            r && (r.current = i); if (e) {
            (i ? e.mount(i) : e.unmount());
        } }, [e]); }], 58171);
};
