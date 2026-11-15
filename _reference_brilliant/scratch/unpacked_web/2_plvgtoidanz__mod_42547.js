// Chunk: 2_plvgtoidanz.js
// Module IDs: 42547
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), i = e.i(911451);
    e.s(["useCarousel", 0, function ({ initialSlideIndex: e = 0, slideCount: s, slideInterval: r }) { let a = s - 1, [n, o] = (0, t.useState)(e), [l, c] = (0, t.useState)(false), u = (0, i.useSwipeable)({ onSwipedLeft: () => o(n === a ? 0 : n + 1), onSwipedRight: () => o(0 === n ? a : n - 1) }); (0, t.useEffect)(() => { if (!r)
            return; let e = setInterval(() => { l || o(n >= a ? 0 : n + 1); }, r); return () => clearInterval(e); }, [l, n, r, a]); return { setHasUserInteraction: c, setSlideIndex: o, slideIndex: n, swipeHandlers: u }; }]);
};
