// Chunk: 0asi7x--2kwp6.js
// Module IDs: 960176, 971617
const moduleFactory = t => {
    "use strict";
    var r = t.i(566806), e = t.i(130197);
    t.i(622015);
    var o = t.i(252333);
    let s = o.css.raw({ alignItems: "center", display: "flex", justifyContent: "center" }), i = o.css.raw({ alignItems: "center", display: "inline-flex", justifyContent: "center" }), a = (0, e.forwardRef)(({ inline: t = false, styles: e, ...a }, n) => (0, r.jsx)("div", { "data-slot": "center", ref: n, className: (0, o.css)(t ? i : s, e), ...a }));
    a.displayName = "Center";
    t.s(["Center", 0, a], 960176);
    let n = (0, t.i(175864).cva)({ compoundVariants: [{ css: { borderBlockEndWidth: "0.5px" }, orientation: "horizontal", thickness: "thin" }, { css: { borderBlockEndWidth: "1px" }, orientation: "horizontal", thickness: "normal" }, { css: { borderBlockEndWidth: "2px" }, orientation: "horizontal", thickness: "thick" }, { css: { borderInlineEndWidth: "0.5px" }, orientation: "vertical", thickness: "thin" }, { css: { borderInlineEndWidth: "1px" }, orientation: "vertical", thickness: "normal" }, { css: { borderInlineEndWidth: "2px" }, orientation: "vertical", thickness: "thick" }], defaultVariants: { orientation: "horizontal", thickness: "normal" }, variants: { orientation: { horizontal: { width: "100%" }, vertical: { height: "100%" } }, thickness: { normal: {}, thick: {}, thin: {} } } });
    t.s(["Divider", 0, function ({ orientation: t, styles: e, thickness: s, ...i }) { return (0, r.jsx)("div", { "data-slot": "divider", className: (0, o.css)(n.raw({ orientation: t, thickness: s }), e), ...i }); }], 971617);
};
