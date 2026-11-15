// Chunk: 0e76f5cmot_jh.js
// Module IDs: 291696, 11611, 171041, 711223
const moduleFactory = e => {
    "use strict";
    var t = e.i(901628), r = e.i(833570), a = e.i(903180);
    function n(e) { let n, { name: i, className: l, variantMap: s, variantKeys: u, defaults: c, compounds: d } = (n = e.variantMap ?? {}, { name: e.name, className: e.className ?? e.name, slots: e.slots ?? [], variantMap: n, variantKeys: Object.keys(n), defaults: e.defaultVariants ?? {}, compounds: e.compoundVariants ?? [] }), f = "panda", m = (0, t.createSerializeCss)({ hash: false, conditions: { shift: r.sortConditions, finalize: r.finalizeConditions, breakpoints: { keys: r.breakpointKeys } }, utility: { prefix: f, toHash: (e, t) => t(e.join(":")), transform: (e, r) => ({ className: "__ignore__" === r ? l : `${l}--${e}_${(0, t.withoutSpace)(r)}` }) } }), p = e => `${f}-${e}`; function g(e = {}) { return { [l]: "__ignore__", ...(0, t.withDefaults)(c, e) }; } function v(e) { return (0, t.getCompoundVariantClassNames)(d, g(e), p); } let b = o((0, t.memo)(function (e = {}, t = true) { if (0 !== d.length)
        for (let t of u) {
            let r = e[t];
            if (null != r && "object" == typeof r)
                throw Error(`[recipe:${l}:${t}] Conditions are not supported when using compound variants.`);
        } let r = m(g(e)); if (!t)
        return r; let n = v(e); return (0, a.cx)(r, n); }), i, u, s, g); b.__recipe__ = true; b.__getCompoundVariantClasses__ = v; b.merge = function (e) { var r = b, a = e; if (r && !a)
        return r; if (!r && a)
        return a; function n(...e) { let t = r(...e), o = a(...e); return t && o ? `${t} ${o}` : t || o; } let i = (0, t.uniq)(r.variantKeys, a.variantKeys), l = {}; for (let e of i)
        l[e] = (0, t.uniq)(r.variantMap[e], a.variantMap[e]); o(n, `${r.__name__} ${a.__name__}`, i, l, function (e) { return e; }); n.__recipe__ = true; return n; }; return b; }
    function o(e, r, a, n, o) { e.__name__ = r; e.raw = function (e) { return e; }; e.variantKeys = a; e.variantMap = n; e.splitVariantProps = function (e) { return (0, t.splitProps)(e, a); }; e.getVariantProps = o; return e; }
    let i = n({ name: "badge", defaultVariants: { colorPalette: "gray", variant: "solid" }, compoundVariants: [{ colorPalette: "yellow", variant: "solid", className: "badge--compound__colorPalette_yellow__variant_solid" }, { colorPalette: "primary", variant: "solid", className: "badge--compound__colorPalette_primary__variant_solid" }, { colorPalette: "premium", variant: "solid", className: "badge--compound__colorPalette_premium__variant_solid" }, { colorPalette: "primary", variant: "subtle", className: "badge--compound__colorPalette_primary__variant_subtle" }, { colorPalette: "primary", variant: "minimal", className: "badge--compound__colorPalette_primary__variant_minimal" }, { colorPalette: "primary", variant: "outline", className: "badge--compound__colorPalette_primary__variant_outline" }], variantMap: { colorPalette: ["blue", "cyan", "gray", "green", "mint", "oat", "orange", "papaya", "pear", "pink", "premium", "primary", "purple", "red", "teal", "yellow"], variant: ["minimal", "outline", "solid", "subtle"] } });
    e.s(["badge", 0, i], 11611);
    let l = n({ name: "lessonContent", defaultVariants: { removeBottomMargin: false }, variantMap: { removeBottomMargin: ["true"] } });
    e.s(["lessonContent", 0, l], 171041);
    let s = n({ name: "progress", defaultVariants: { size: "default" }, variantMap: { size: ["default", "lg", "sm"] } });
    e.s(["progress", 0, s], 711223);
    e.s([], 291696);
};
