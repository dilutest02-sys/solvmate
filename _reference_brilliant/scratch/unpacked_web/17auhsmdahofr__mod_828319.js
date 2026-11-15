// Chunk: 17auhsmdahofr.js
// Module IDs: 828319, 472118, 652963, 527399, 328316, 410159, 878768
const moduleFactory = t => {
    "use strict";
    let e = (t, e) => e && "number" == typeof t ? e.transform(t) : t;
    var i = t.i(699165), s = t.i(706985), n = t.i(526270);
    let r = { x: "translateX", y: "translateY", z: "translateZ", transformPerspective: "perspective" }, a = s.transformPropOrder.length;
    function o(t, o, l) { let { style: u, vars: h, transformOrigin: c } = t, d = false, m = false; for (let t in o) {
        let r = o[t];
        if (s.transformProps.has(t)) {
            d = true;
            continue;
        }
        if ((0, n.isCSSVariableName)(t)) {
            h[t] = r;
            continue;
        }
        {
            let s = e(r, i.numberValueTypes[t]);
            t.startsWith("origin") ? (m = true, c[t] = s) : u[t] = s;
        }
    } if (!o.transform && (d || l ? u.transform = function (t, n, o) { let l = "", u = true; for (let h = 0; h < a; h++) {
        let a = s.transformPropOrder[h], c = t[a];
        if (undefined === c)
            continue;
        let d = true;
        if ("number" == typeof c)
            d = c === +!!a.startsWith("scale");
        else {
            let t = parseFloat(c);
            d = a.startsWith("scale") ? 1 === t : 0 === t;
        }
        if (!d || o) {
            let t = e(c, i.numberValueTypes[a]);
            if (!d) {
                u = false;
                let e = r[a] || a;
                l += `${e}(${t}) `;
            }
            if (o) {
                (n[a] = t);
            }
        }
    } l = l.trim(); o ? l = o(n, u ? "" : l) : u && (l = "none"); return l; }(o, t.transform, l) : u.transform && (u.transform = "none")), m) {
        let { originX: t = "50%", originY: e = "50%", originZ: i = 0 } = c;
        u.transformOrigin = `${t} ${e} ${i}`;
    } }
    t.s(["buildHTMLStyles", 0, o], 472118);
    let l = { offset: "stroke-dashoffset", array: "stroke-dasharray" }, u = { offset: "strokeDashoffset", array: "strokeDasharray" }, h = ["offsetDistance", "offsetPath", "offsetRotate", "offsetAnchor"];
    t.s(["buildSVGAttrs", 0, function (t, { attrX: e, attrY: i, attrScale: s, pathLength: n, pathSpacing: r = 1, pathOffset: a = 0, ...c }, d, m, p) { if (o(t, c, m), d) {
            if (t.style.viewBox) {
                (t.attrs.viewBox = t.style.viewBox);
            }
            return;
        } t.attrs = t.style; t.style = {}; let { attrs: f, style: g } = t; for (let t of (f.transform && (g.transform = f.transform, delete f.transform), (g.transform || f.transformOrigin) && (g.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), g.transform && (g.transformBox = p?.transformBox ?? "fill-box", delete f.transformBox), h))
            undefined !== f[t] && (g[t] = f[t], delete f[t]); if (undefined !== e) {
            (f.x = e);
        } if (undefined !== i) {
            (f.y = i);
        } if (undefined !== s) {
            (f.scale = s);
        } if (undefined !== n) {
            (function (t, e, i = 1, s = 0, n = true) { t.pathLength = 1; let r = n ? l : u; t[r.offset] = `${-s}`; t[r.array] = `${e} ${i}`; })(f, n, r, a, false);
        } }], 828319);
    let c = new Set(["baseFrequency", "diffuseConstant", "kernelMatrix", "kernelUnitLength", "keySplines", "keyTimes", "limitingConeAngle", "markerHeight", "markerWidth", "numOctaves", "targetX", "targetY", "surfaceScale", "specularConstant", "specularExponent", "stdDeviation", "tableValues", "viewBox", "gradientTransform", "pathLength", "startOffset", "textLength", "lengthAdjust"]);
    t.s(["camelCaseAttributes", 0, c], 652963);
    t.s(["isSVGTag", 0, t => "string" == typeof t && "svg" === t.toLowerCase()], 527399);
    var d = t.i(557384);
    function m(t, { style: e, vars: i }, s, n) { let r, a = t.style; for (r in e)
        a[r] = e[r]; for (r in n?.applyProjectionStyles(a, s), i)
        a.setProperty(r, i[r]); }
    t.s(["renderHTML", 0, m], 328316);
    t.s(["renderSVG", 0, function (t, e, i, s) { for (let i in m(t, e, undefined, s), e.attrs)
            t.setAttribute(c.has(i) ? i : (0, d.camelToDash)(i), e.attrs[i]); }], 410159);
    var p = t.i(880916);
    function f(t, e) { return e.max === e.min ? 0 : t / (e.max - e.min) * 100; }
    let g = { correct: (t, e) => { if (!e.target)
            return t; if ("string" == typeof t)
            if (!p.px.test(t))
                return t;
            else
                t = parseFloat(t); let i = f(t, e.target.x), s = f(t, e.target.y); return `${i}% ${s}%`; } };
    t.s(["correctBorderRadius", 0, g], 878768);
};
