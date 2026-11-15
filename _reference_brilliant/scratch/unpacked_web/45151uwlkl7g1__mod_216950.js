// Chunk: 45151uwlkl7g1.js
// Module IDs: 216950
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), r = e.i(506583);
    e.i(622015);
    var i = e.i(252333), o = e.i(175864), a = e.i(903180);
    let s = (0, o.cva)({ base: { animation: "spin 600ms linear infinite", borderBottomColor: "[color-mix(in srgb, currentColor 25%, transparent)]", borderLeftColor: "[color-mix(in srgb, currentColor 25%, transparent)]", borderRadius: "circle", borderRightColor: "[color-mix(in srgb, currentColor 25%, transparent)]", borderStyle: "solid", borderTopColor: "currentColor", display: "inline-block", flexShrink: 0 }, defaultVariants: { size: "base" }, variants: { size: { base: { borderWidth: "2px", height: "16px", width: "16px" }, xs: { borderWidth: "1.5px", height: "12px", width: "12px" }, md: { borderWidth: "3px", height: "24px", width: "24px" }, lg: { borderWidth: "4px", height: "32px", width: "32px" }, xl: { borderWidth: "5px", height: "48px", width: "48px" } } } });
    e.s(["Spinner", 0, function ({ className: e, size: o = "base", styles: n, ...l }) { let d = (0, r.useIntl)(); return (0, t.jsx)("span", { "data-slot": "spinner", role: "status", "aria-label": d.formatMessage({ defaultMessage: "Loading", id: "iFsDVR" }), ...l, className: (0, a.cx)((0, i.css)(s.raw({ size: o }), n), e) }); }]);
};
