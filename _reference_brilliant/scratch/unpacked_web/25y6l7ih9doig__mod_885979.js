// Chunk: 25y6l7ih9doig.js
// Module IDs: 885979
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), n = e.i(483778);
    e.i(622015);
    var r = e.i(252333), i = e.i(903180);
    let o = (0, r.css)({ isolation: "isolate", zIndex: "popover" }), s = r.css.raw({ bg: "bg.elevated", borderRadius: "md", boxShadow: "elevation.base", color: "text.primary", opacity: 1, padding: "4", transform: "scale(1)", transformOrigin: "var(--transform-origin)", transition: "opacity 150ms ease-in-out, transform 150ms ease-in-out", zIndex: "popover", "&[data-starting-style], &[data-ending-style]": { opacity: 0, transform: "scale(0.95)" } }), a = (0, r.css)({ color: "bg.elevated", _sideBottom: { top: "-2" }, _sideLeft: { right: "[-13px]", rotate: "90deg" }, _sideRight: { left: "[-13px]", rotate: "-90deg" }, _sideTop: { bottom: "-2", rotate: "180deg" } });
    (0, r.css)({ alignItems: "center", borderRadius: "sm", color: "text.secondary", cursor: "pointer", display: "inline-flex", justifyContent: "center", _hover: { color: "text.primary" } });
    let u = (0, t.jsx)("svg", { width: "20", height: "10", viewBox: "0 0 20 10", fill: "none", children: (0, t.jsx)("path", { d: "M9.66437 2.60207L4.80758 6.97318C4.07308 7.63423 3.11989 8 2.13172 8H0V10H20V8H17.8683C16.8801 8 15.9269 7.63423 15.1924 6.97318L10.3356 2.60207C10.0708 2.3636 9.92918 2.3636 9.66437 2.60207Z", fill: "currentColor" }) });
    e.s(["Popover", 0, function ({ ...e }) { return (0, t.jsx)(n.Popover.Root, { "data-slot": "popover", ...e }); }, "PopoverArrow", 0, function ({ className: e, ...r }) { return (0, t.jsx)(n.Popover.Arrow, { "data-slot": "popover-arrow", className: (0, i.cx)(a, e), ...r, children: u }); }, "PopoverContent", 0, function ({ align: e = "center", alignOffset: a = 0, anchor: u, children: c, className: _, side: E = "bottom", sideOffset: l = 4, styles: f, ...p }) { return (0, t.jsx)(n.Popover.Portal, { children: (0, t.jsx)(n.Popover.Positioner, { align: e, alignOffset: a, anchor: u, side: E, sideOffset: l, className: o, children: (0, t.jsx)(n.Popover.Popup, { "data-slot": "popover-content", className: (0, i.cx)((0, r.css)(s, f), _), ...p, children: c }) }) }); }, "PopoverTrigger", 0, function ({ ...e }) { return (0, t.jsx)(n.Popover.Trigger, { "data-slot": "popover-trigger", ...e }); }]);
};
