// Chunk: 0fr06-mqas8-j.js
// Module IDs: 46310
const moduleFactory = e => {
    "use strict";
    var r = e.i(130197);
    e.s(["useElementOverlap", 0, function (e, o) { let [a, s] = (0, r.useState)(false); (0, r.useEffect)(() => { function r() { if (e.current && o.current) {
            var r, a;
            let l, n;
            s((r = e.current.getBoundingClientRect(), a = o.current.getBoundingClientRect(), l = r.right - a.left > 1 && a.right - r.left > 1, n = r.bottom - a.top > 1 && a.bottom - r.top > 1, l && n));
        } } let a = null, l = () => { if (null === a) {
            (a = requestAnimationFrame(() => { r(); a = null; }));
        } }, n = null; "u" > typeof ResizeObserver && (n = new ResizeObserver(l), e.current && n.observe(e.current), o.current && n.observe(o.current)); r(); window.addEventListener("scroll", l, { passive: true }); window.addEventListener("resize", l); return () => { if (null !== a) {
            cancelAnimationFrame(a);
        } if (n) {
            n.disconnect();
        } window.removeEventListener("scroll", l); window.removeEventListener("resize", l); }; }, [e, o]); return a; }]);
};
