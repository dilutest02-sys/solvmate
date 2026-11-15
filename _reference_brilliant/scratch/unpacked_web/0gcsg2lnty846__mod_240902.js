// Chunk: 0gcsg2lnty846.js
// Module IDs: 240902
const moduleFactory = e => {
    "use strict";
    e.s(["getPseudoElementBounds", 0, function (e) { let t = e.getBoundingClientRect(), n = window.getComputedStyle(e, "::before"), r = window.getComputedStyle(e, "::after"); if ("none" === n.content && "none" === r.content)
            return t; let o = parseFloat(n.width) || 0, i = parseFloat(n.height) || 0, a = parseFloat(r.width) || 0, s = parseFloat(r.height) || 0, u = Math.max(t.width, o, a), l = Math.max(t.height, i, s), c = u - t.width, d = l - t.height; return { left: t.left - c / 2, right: t.right + c / 2, top: t.top - d / 2, bottom: t.bottom + d / 2 }; }]);
};
