// Chunk: 0rpe0cfk82d3p.js
// Module IDs: 600265
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), i = e.i(130197);
    let a = (0, i.createContext)(null);
    function s() { let e = null; return { observe(t) { (e ??= new IntersectionObserver((e, t) => { e.forEach(e => { if (e.isIntersecting) {
            (e.target.setAttribute("data-revealed", ""), t.unobserve(e.target));
        } }); }, { rootMargin: "0px 0px -10% 0px", threshold: 0 })).observe(t); }, unobserve(t) { e?.unobserve(t); } }; }
    e.s(["RevealObserverProvider", 0, function ({ children: e }) { let [o] = (0, i.useState)(s); return (0, t.jsx)(a.Provider, { value: o, children: e }); }, "useRevealObserver", 0, function () { let e = (0, i.useContext)(a); if (!e)
            throw Error("useRevealObserver must be called inside a RevealObserverProvider."); return e; }]);
};
