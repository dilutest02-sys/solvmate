// Chunk: 3vj3oo1t-cw8j.js
// Module IDs: 905125
const moduleFactory = e => {
    "use strict";
    e.i(130197);
    var t = e.i(407471);
    let r = "bits-color-mode", a = e => ["light", "dark", "system"].includes(e), n = new Set;
    e.s(["getColorMode", 0, function () { let e = (0, t.safeStorage)("localStorage")?.getItem(r); return e && a(e) ? e : "system"; }, "getServerColorMode", 0, function () { return "system"; }, "restoreColorMode", 0, function (e) { document.documentElement.dataset.theme = e; document.documentElement.style.colorScheme = e; }, "setColorMode", 0, function (e) { let i = a(e) ? e : "system"; (0, t.safeStorage)("localStorage")?.setItem(r, i); n.forEach(e => e()); return i; }, "splitRouteUrl", 0, function (e, t) { let r = new URL(e, t); return { pathname: r.pathname, search: r.search }; }, "subscribe", 0, function (e) { n.add(e); return () => { n.delete(e); }; }]);
};
