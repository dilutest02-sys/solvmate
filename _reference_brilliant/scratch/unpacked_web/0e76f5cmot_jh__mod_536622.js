// Chunk: 0e76f5cmot_jh.js
// Module IDs: 536622, 298885
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    let r = (0, t.createContext)(null);
    e.s(["ColorModeScopeContext", 0, r], 298885);
    let a = new Set, n = null;
    function o() { return "dark" === document.documentElement.dataset.theme ? "dark" : "light"; }
    function i() { return "light"; }
    function l(e) { a.add(e); n || (n = new MutationObserver(() => a.forEach(e => e()))).observe(document.documentElement, { attributeFilter: ["data-theme"] }); return () => { a.delete(e); if (0 === a.size && n) {
        (n.disconnect(), n = null);
    } }; }
    e.s(["useResolvedColorMode", 0, function () { let e = (0, t.useContext)(r), a = (0, t.useSyncExternalStore)(l, o, i); return e ?? a; }], 536622);
};
