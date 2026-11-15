// Chunk: 3vj3oo1t-cw8j.js
// Module IDs: 616115
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    let r = e => { let t = e.replace(/^([A-Z])|[\s-_]+(\w)/g, (e, t, r) => r ? r.toUpperCase() : t.toLowerCase()); return t.charAt(0).toUpperCase() + t.slice(1); }, a = (...e) => e.filter((e, t, r) => !!e && "" !== e.trim() && r.indexOf(e) === t).join(" ").trim();
    var n = { xmlns: "http://www.w3.org/2000/svg", width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
    let i = (0, t.forwardRef)(({ color: e = "currentColor", size: r = 24, strokeWidth: i = 2, absoluteStrokeWidth: l, className: s = "", children: o, iconNode: u, ...d }, c) => (0, t.createElement)("svg", { ref: c, ...n, width: r, height: r, stroke: e, strokeWidth: l ? 24 * Number(i) / Number(r) : i, className: a("lucide", s), ...d }, [...u.map(([e, r]) => (0, t.createElement)(e, r)), ...Array.isArray(o) ? o : [o]]));
    e.s(["default", 0, (e, n) => { let l = (0, t.forwardRef)(({ className: l, ...s }, o) => (0, t.createElement)(i, { ref: o, iconNode: n, className: a(`lucide-${r(e).replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}`, `lucide-${e}`, l), ...s })); l.displayName = r(e); return l; }], 616115);
};
