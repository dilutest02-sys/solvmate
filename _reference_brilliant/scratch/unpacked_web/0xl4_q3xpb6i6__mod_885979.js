// Chunk: 0xl4_q3xpb6i6.js
// Module IDs: 885979
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), s = e.i(483778);
    e.i(622015);
    var a = e.i(252333), r = e.i(903180);
    let i = (0, a.css)({ isolation: "isolate", zIndex: "popover" }), n = a.css.raw({ bg: "bg.elevated", borderRadius: "md", boxShadow: "elevation.base", color: "text.primary", opacity: 1, padding: "4", transform: "scale(1)", transformOrigin: "var(--transform-origin)", transition: "opacity 150ms ease-in-out, transform 150ms ease-in-out", zIndex: "popover", "&[data-starting-style], &[data-ending-style]": { opacity: 0, transform: "scale(0.95)" } }), o = (0, a.css)({ color: "bg.elevated", _sideBottom: { top: "-2" }, _sideLeft: { right: "[-13px]", rotate: "90deg" }, _sideRight: { left: "[-13px]", rotate: "-90deg" }, _sideTop: { bottom: "-2", rotate: "180deg" } });
    (0, a.css)({ alignItems: "center", borderRadius: "sm", color: "text.secondary", cursor: "pointer", display: "inline-flex", justifyContent: "center", _hover: { color: "text.primary" } });
    let l = (0, t.jsx)("svg", { width: "20", height: "10", viewBox: "0 0 20 10", fill: "none", children: (0, t.jsx)("path", { d: "M9.66437 2.60207L4.80758 6.97318C4.07308 7.63423 3.11989 8 2.13172 8H0V10H20V8H17.8683C16.8801 8 15.9269 7.63423 15.1924 6.97318L10.3356 2.60207C10.0708 2.3636 9.92918 2.3636 9.66437 2.60207Z", fill: "currentColor" }) });
    e.s(["Popover", 0, function ({ ...e }) { return (0, t.jsx)(s.Popover.Root, { "data-slot": "popover", ...e }); }, "PopoverArrow", 0, function ({ className: e, ...a }) { return (0, t.jsx)(s.Popover.Arrow, { "data-slot": "popover-arrow", className: (0, r.cx)(o, e), ...a, children: l }); }, "PopoverContent", 0, function ({ align: e = "center", alignOffset: o = 0, anchor: l, children: d, className: c, side: u = "bottom", sideOffset: g = 4, styles: p, ...h }) { return (0, t.jsx)(s.Popover.Portal, { children: (0, t.jsx)(s.Popover.Positioner, { align: e, alignOffset: o, anchor: l, side: u, sideOffset: g, className: i, children: (0, t.jsx)(s.Popover.Popup, { "data-slot": "popover-content", className: (0, r.cx)((0, a.css)(n, p), c), ...h, children: d }) }) }); }, "PopoverTrigger", 0, function ({ ...e }) { return (0, t.jsx)(s.Popover.Trigger, { "data-slot": "popover-trigger", ...e }); }]);
};
