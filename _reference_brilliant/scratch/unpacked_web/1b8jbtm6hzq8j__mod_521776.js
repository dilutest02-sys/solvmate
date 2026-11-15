// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 521776
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { compareAppPaths: function () { return c; }, normalizeAppPath: function () { return u; }, normalizeRscURL: function () { return s; } };
    for (var a in n)
        Object.defineProperty(r, a, { enumerable: true, get: n[a] });
    let o = e.r(7594), i = e.r(671592);
    function u(e) { return (0, o.ensureLeadingSlash)(e.split("/").reduce((e, t, r, n) => !t || (0, i.isGroupSegment)(t) || "@" === t[0] || ("page" === t || "route" === t) && r === n.length - 1 ? e : `${e}/${t}`, "")); }
    function c(e, t) { let r = e.includes("/@"), n = t.includes("/@"); return r && !n ? -1 : !r && n ? 1 : e.localeCompare(t); }
    function s(e) { return e.replace(/\.rsc($|\?)/, "$1"); }
};
