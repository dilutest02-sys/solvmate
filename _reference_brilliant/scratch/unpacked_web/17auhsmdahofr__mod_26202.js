// Chunk: 17auhsmdahofr.js
// Module IDs: 26202, 222909, 621429, 699165, 102180
const moduleFactory = t => {
    "use strict";
    var e = t.i(15030), i = t.i(227604), s = t.i(991128);
    let n = new Set(["brightness", "contrast", "saturate", "opacity"]);
    function r(t) { let [e, i] = t.slice(0, -1).split("("); if ("drop-shadow" === e)
        return t; let [r] = i.match(s.floatRegex) || []; if (!r)
        return t; let a = i.replace(r, ""), o = +!!n.has(e); r !== i && (o *= 100); return e + "(" + o + a + ")"; }
    let a = /\b([a-z-]*)\(.*?\)/gu, o = { ...i.complex, getAnimatableNone: t => { let e = t.match(a); return e ? e.map(r).join(" ") : t; } };
    t.s(["filter", 0, o], 222909);
    let l = { ...i.complex, getAnimatableNone: t => { let e = i.complex.parse(t); return i.complex.createTransformer(t)(e.map(t => "number" == typeof t ? 0 : "object" == typeof t ? { ...t, alpha: 1 } : t)); } };
    t.s(["mask", 0, l], 621429);
    var u = t.i(324019);
    let h = { ...u.number, transform: Math.round };
    var c = t.i(880916);
    let d = { rotate: c.degrees, rotateX: c.degrees, rotateY: c.degrees, rotateZ: c.degrees, scale: u.scale, scaleX: u.scale, scaleY: u.scale, scaleZ: u.scale, skew: c.degrees, skewX: c.degrees, skewY: c.degrees, distance: c.px, translateX: c.px, translateY: c.px, translateZ: c.px, x: c.px, y: c.px, z: c.px, perspective: c.px, transformPerspective: c.px, opacity: u.alpha, originX: c.progressPercentage, originY: c.progressPercentage, originZ: c.px }, m = { borderWidth: c.px, borderTopWidth: c.px, borderRightWidth: c.px, borderBottomWidth: c.px, borderLeftWidth: c.px, borderRadius: c.px, borderTopLeftRadius: c.px, borderTopRightRadius: c.px, borderBottomRightRadius: c.px, borderBottomLeftRadius: c.px, width: c.px, maxWidth: c.px, height: c.px, maxHeight: c.px, top: c.px, right: c.px, bottom: c.px, left: c.px, inset: c.px, insetBlock: c.px, insetBlockStart: c.px, insetBlockEnd: c.px, insetInline: c.px, insetInlineStart: c.px, insetInlineEnd: c.px, padding: c.px, paddingTop: c.px, paddingRight: c.px, paddingBottom: c.px, paddingLeft: c.px, paddingBlock: c.px, paddingBlockStart: c.px, paddingBlockEnd: c.px, paddingInline: c.px, paddingInlineStart: c.px, paddingInlineEnd: c.px, margin: c.px, marginTop: c.px, marginRight: c.px, marginBottom: c.px, marginLeft: c.px, marginBlock: c.px, marginBlockStart: c.px, marginBlockEnd: c.px, marginInline: c.px, marginInlineStart: c.px, marginInlineEnd: c.px, fontSize: c.px, backgroundPositionX: c.px, backgroundPositionY: c.px, ...d, zIndex: h, fillOpacity: u.alpha, strokeOpacity: u.alpha, numOctaves: h };
    t.s(["numberValueTypes", 0, m], 699165);
    let p = { ...m, color: e.color, backgroundColor: e.color, outlineColor: e.color, fill: e.color, stroke: e.color, borderColor: e.color, borderTopColor: e.color, borderRightColor: e.color, borderBottomColor: e.color, borderLeftColor: e.color, filter: o, WebkitFilter: o, mask: l, WebkitMask: l };
    t.s(["getDefaultValueType", 0, t => p[t]], 26202);
    let f = () => ({ translate: 0, scale: 1, origin: 0, originPoint: 0 }), g = () => ({ min: 0, max: 0 });
    t.s(["createBox", 0, () => ({ x: g(), y: g() }), "createDelta", 0, () => ({ x: f(), y: f() })], 102180);
};
