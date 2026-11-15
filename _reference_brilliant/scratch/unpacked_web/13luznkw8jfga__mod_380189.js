// Chunk: 13luznkw8jfga.js
// Module IDs: 380189
const moduleFactory = e => {
    "use strict";
    let t = 0;
    e.s(["enqueueFocus", 0, function (e, n = {}) { let { preventScroll: r = false, cancelPrevious: o = true, sync: i = false } = n; if (o) {
            cancelAnimationFrame(t);
        } let l = () => e?.focus({ preventScroll: r }); i ? l() : t = requestAnimationFrame(l); }]);
};
