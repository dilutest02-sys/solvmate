// Chunk: 17auhsmdahofr.js
// Module IDs: 531287, 742910
const moduleFactory = t => {
    "use strict";
    var e = t.i(233564), i = t.i(408586), s = t.i(130197);
    let n = ["animate", "circle", "defs", "desc", "ellipse", "g", "image", "line", "filter", "marker", "mask", "metadata", "path", "pattern", "polygon", "polyline", "rect", "stop", "switch", "symbol", "svg", "text", "tspan", "use", "view"];
    function r(t) { if ("string" != typeof t || t.includes("-"))
        ;
    else if (n.indexOf(t) > -1 || /[A-Z]/u.test(t))
        return true; return false; }
    t.s(["isSVGComponent", 0, r], 742910);
    t.s(["createDomVisualElement", 0, (t, n) => n.isSVG ?? r(t) ? new e.SVGVisualElement(n) : new i.HTMLVisualElement(n, { allowProjection: t !== s.Fragment })], 531287);
};
