// Chunk: 17auhsmdahofr.js
// Module IDs: 786075, 545988, 217916, 856128, 947015, 793989
const moduleFactory = t => {
    "use strict";
    var e = t.i(130197);
    let i = (0, e.createContext)({});
    t.s(["MotionContext", 0, i], 786075);
    var s = t.i(760290), n = t.i(568551);
    function r(t) { return Array.isArray(t) ? t.join(" ") : t; }
    t.s(["useCreateMotionContext", 0, function (t) { let { initial: a, animate: o } = function (t, e) { if ((0, s.isControllingVariants)(t)) {
            let { initial: e, animate: i } = t;
            return { initial: false === e || (0, n.isVariantLabel)(e) ? e : undefined, animate: (0, n.isVariantLabel)(i) ? i : undefined };
        } return false !== t.inherit ? e : {}; }(t, (0, e.useContext)(i)); return (0, e.useMemo)(() => ({ initial: a, animate: o }), [r(a), r(o)]); }], 545988);
    var a = t.i(809457), o = t.i(716737), l = t.i(472118);
    let u = () => ({ style: {}, transform: {}, transformOrigin: {}, vars: {} });
    function h(t, e, i) { for (let s in e)
        (0, a.isMotionValue)(e[s]) || (0, o.isForcedMotionValue)(s, i) || (t[s] = e[s]); }
    t.s(["createHtmlRenderState", 0, u], 217916);
    t.s(["copyRawValuesOnly", 0, h, "useHTMLProps", 0, function (t, i) { let s, n, r = {}, a = (s = t.style || {}, h(n = {}, s, t), Object.assign(n, function ({ transformTemplate: t }, i) { return (0, e.useMemo)(() => { let e = u(); (0, l.buildHTMLStyles)(e, i, t); return Object.assign({}, e.vars, e.style); }, [i]); }(t, i)), n); t.drag && false !== t.dragListener && (r.draggable = false, a.userSelect = a.WebkitUserSelect = a.WebkitTouchCallout = "none", a.touchAction = true === t.drag ? "none" : `pan-${"x" === t.drag ? "y" : "x"}`); undefined === t.tabIndex && (t.onTap || t.onTapStart || t.whileTap) && (r.tabIndex = 0); r.style = a; return r; }], 856128);
    var c = t.i(828319), d = t.i(527399);
    let m = () => ({ ...u(), attrs: {} });
    t.s(["createSvgRenderState", 0, m], 947015);
    t.s(["useSVGProps", 0, function (t, i, s, n) { let r = (0, e.useMemo)(() => { let e = m(); (0, c.buildSVGAttrs)(e, i, (0, d.isSVGTag)(n), t.transformTemplate, t.style); return { ...e.attrs, style: { ...e.style } }; }, [i]); if (t.style) {
            let e = {};
            h(e, t.style, t);
            r.style = { ...e, ...r.style };
        } return r; }], 793989);
};
