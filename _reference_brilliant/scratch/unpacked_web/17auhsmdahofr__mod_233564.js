// Chunk: 17auhsmdahofr.js
// Module IDs: 233564, 484791, 716737, 956101, 91867, 258890, 536228, 591569, 815759, 408586
const moduleFactory = t => {
    "use strict";
    var e = t.i(706985), i = t.i(26202), s = t.i(102180), n = t.i(32671), r = t.i(557384), a = t.i(828319), o = t.i(652963), l = t.i(527399), u = t.i(410159), h = t.i(809457), c = t.i(526270), d = t.i(878768), m = t.i(227604), p = t.i(672244);
    let f = { borderRadius: { ...d.correctBorderRadius, applyTo: ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomLeftRadius", "borderBottomRightRadius"] }, borderTopLeftRadius: d.correctBorderRadius, borderTopRightRadius: d.correctBorderRadius, borderBottomLeftRadius: d.correctBorderRadius, borderBottomRightRadius: d.correctBorderRadius, boxShadow: { correct: (t, { treeScale: e, projectionDelta: i }) => { let s = m.complex.parse(t); if (s.length > 5)
                return t; let n = m.complex.createTransformer(t), r = +("number" != typeof s[0]), a = i.x.scale * e.x, o = i.y.scale * e.y; s[0 + r] /= a; s[1 + r] /= o; let l = (0, p.mixNumber)(a, o, .5); "number" == typeof s[2 + r] && (s[2 + r] /= l); "number" == typeof s[3 + r] && (s[3 + r] /= l); return n(s); } } };
    function g(t, { layout: i, layoutId: s }) { return e.transformProps.has(t) || t.startsWith("origin") || (i || undefined !== s) && (!!f[t] || "opacity" === t); }
    function y(t, e, i) { let s = t.style, n = e?.style, r = {}; if (!s)
        return r; for (let e in s)
        ((0, h.isMotionValue)(s[e]) || n && (0, h.isMotionValue)(n[e]) || g(e, t) || i?.getValue(e)?.liveStyle !== undefined) && (r[e] = s[e]); return r; }
    function v(t, i, s) { let n = y(t, i, s); for (let s in t)
        ((0, h.isMotionValue)(t[s]) || (0, h.isMotionValue)(i[s])) && (n[-1 !== e.transformPropOrder.indexOf(s) ? "attr" + s.charAt(0).toUpperCase() + s.substring(1) : s] = t[s]); return n; }
    t.s(["scaleCorrectors", 0, f], 484791);
    t.s(["isForcedMotionValue", 0, g], 716737);
    t.s(["scrapeMotionValuesFromProps", 0, y], 956101);
    t.s(["scrapeMotionValuesFromProps", 0, v], 91867);
    class x extends n.DOMVisualElement {
        constructor() { super(...arguments); this.type = "svg"; this.isSVGTag = false; this.measureInstanceViewportBox = s.createBox; }
        getBaseTargetFromProps(t, e) { return t[e]; }
        readValueFromInstance(t, s) { if (e.transformProps.has(s)) {
            let t = (0, i.getDefaultValueType)(s);
            return t && t.default || 0;
        } s = o.camelCaseAttributes.has(s) ? s : (0, r.camelToDash)(s); return t.getAttribute(s); }
        scrapeMotionValuesFromProps(t, e, i) { return v(t, e, i); }
        build(t, e, i) { (0, a.buildSVGAttrs)(t, e, this.isSVGTag, i.transformTemplate, i.style); }
        renderInstance(t, e, i, s) { (0, u.renderSVG)(t, e, i, s); }
        mount(t) { this.isSVGTag = (0, l.isSVGTag)(t.tagName); super.mount(t); }
    }
    t.s(["SVGVisualElement", 0, x], 233564);
    var T = t.i(643490);
    function b({ top: t, left: e, right: i, bottom: s }) { return { x: { min: e, max: i }, y: { min: t, max: s } }; }
    function S(t, e) { if (!e)
        return t; let i = e({ x: t.left, y: t.top }), s = e({ x: t.right, y: t.bottom }); return { top: i.y, left: i.x, bottom: s.y, right: s.x }; }
    function w(t) { return undefined === t || 1 === t; }
    function P({ scale: t, scaleX: e, scaleY: i }) { return !w(t) || !w(e) || !w(i); }
    function V(t) { return P(t) || M(t) || t.z || t.rotate || t.rotateX || t.rotateY || t.skewX || t.skewY; }
    function M(t) { var e, i; return (e = t.x) && "0%" !== e || (i = t.y) && "0%" !== i; }
    t.s(["convertBoundingBoxToBox", 0, b, "convertBoxToBoundingBox", 0, function ({ x: t, y: e }) { return { top: e.min, right: t.max, bottom: e.max, left: t.min }; }, "transformBoxPoints", 0, S], 258890);
    function A(t, e, i) { return i + e * (t - i); }
    function E(t, e, i, s, n) { undefined !== n && (t = A(t, n, s)); return A(t, i, s) + e; }
    function C(t, e = 0, i = 1, s, n) { t.min = E(t.min, e, i, s, n); t.max = E(t.max, e, i, s, n); }
    function D(t, { x: e, y: i }) { C(t.x, e.translate, e.scale, e.originPoint); C(t.y, i.translate, i.scale, i.originPoint); }
    function k(t, e) { t.min += e; t.max += e; }
    function R(t, e, i, s, n = .5) { let r = (0, p.mixNumber)(t.min, t.max, n); C(t, e, i, r, s); }
    function L(t, e) { return "string" == typeof t ? parseFloat(t) / 100 * (e.max - e.min) : t; }
    function B(t, e, i) { let s = i ?? t; R(t.x, L(e.x, s.x), e.scaleX, e.scale, e.originX); R(t.y, L(e.y, s.y), e.scaleY, e.scale, e.originY); }
    function F(t, e) { return b(S(t.getBoundingClientRect(), e)); }
    t.s(["has2DTranslate", 0, M, "hasScale", 0, P, "hasTransform", 0, V], 536228);
    t.s(["applyBoxDelta", 0, D, "applyTreeDeltas", 0, function (t, e, i, s = false) { let n, r, a = i.length; if (a) {
            e.x = e.y = 1;
            for (let o = 0; o < a; o++) {
                r = (n = i[o]).projectionDelta;
                let { visualElement: a } = n.options;
                if ((!a || !a.props.style || "contents" !== a.props.style.display)) {
                    (s && n.options.layoutScroll && n.scroll && n !== n.root && (k(t.x, -n.scroll.offset.x), k(t.y, -n.scroll.offset.y)), r && (e.x *= r.x.scale, e.y *= r.y.scale, D(t, r)), s && V(n.latestValues) && B(t, n.latestValues, n.layout?.layoutBox));
                }
            }
            if (e.x < 1.0000000000001 && e.x > .999999999999) {
                (e.x = 1);
            }
            if (e.y < 1.0000000000001 && e.y > .999999999999) {
                (e.y = 1);
            }
        } }, "scalePoint", 0, A, "transformBox", 0, B, "translateAxis", 0, k], 591569);
    t.s(["measurePageBox", 0, function (t, e, i) { let s = F(t, i), { scroll: n } = e; n && (k(s.x, n.offset.x), k(s.y, n.offset.y)); return s; }, "measureViewportBox", 0, F], 815759);
    var O = n, I = t.i(472118), j = t.i(328316);
    class N extends O.DOMVisualElement {
        constructor() { super(...arguments); this.type = "html"; this.renderInstance = j.renderHTML; }
        readValueFromInstance(t, i) { if (e.transformProps.has(i))
            return this.projection?.isProjecting ? (0, T.defaultTransformValue)(i) : (0, T.readTransformValue)(t, i); {
            let e = window.getComputedStyle(t), s = ((0, c.isCSSVariableName)(i) ? e.getPropertyValue(i) : e[i]) || 0;
            return "string" == typeof s ? s.trim() : s;
        } }
        measureInstanceViewportBox(t, { transformPagePoint: e }) { return F(t, e); }
        build(t, e, i) { (0, I.buildHTMLStyles)(t, e, i.transformTemplate); }
        scrapeMotionValuesFromProps(t, e, i) { return y(t, e, i); }
    }
    t.s(["HTMLVisualElement", 0, N], 408586);
};
