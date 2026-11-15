// Chunk: 17auhsmdahofr.js
// Module IDs: 824342, 847949, 783782, 639997
const moduleFactory = t => {
    "use strict";
    function e(t) { let e; return () => (undefined === e && (e = t()), e); }
    t.s(["setStyle", 0, function (t, e, i) { e.startsWith("--") ? t.style.setProperty(e, i) : t.style[e] = i; }], 824342);
    t.s(["memo", 0, e], 847949);
    let i = {};
    function s(t, s) { let n = e(t); return () => i[s] ?? n(); }
    t.s(["memoSupports", 0, s], 783782);
    let n = s(() => undefined !== window.ScrollTimeline, "scrollTimeline");
    t.s(["supportsScrollTimeline", 0, n], 639997);
};
