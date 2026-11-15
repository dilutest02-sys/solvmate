// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 609887
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "interpolateAs", { enumerable: true, get: function () { return o; } });
    let n = e.r(426282), a = e.r(436932);
    function o(e, t, r) { let o = "", i = (0, a.getRouteRegex)(e), u = i.groups, c = (t !== e ? (0, n.getRouteMatcher)(i)(t) : "") || r; o = e; let s = Object.keys(u); s.every(e => { let t = c[e] || "", { repeat: r, optional: n } = u[e], a = `[${r ? "..." : ""}${e}]`; n && (a = `${!t ? "/" : ""}[${a}]`); r && !Array.isArray(t) && (t = [t]); return (n || e in c) && (o = o.replace(a, r ? t.map(e => encodeURIComponent(e)).join("/") : encodeURIComponent(t)) || "/"); }) || (o = ""); return { params: s, result: o }; }
};
