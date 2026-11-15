// Chunk: 0iucou8z59vyq.js
// Module IDs: 259947
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var a = { ESCAPE_REGEX: function () { return i; }, htmlEscapeAttributeString: function () { return c; }, htmlEscapeJsonString: function () { return u; } };
    for (var n in a)
        Object.defineProperty(r, n, { enumerable: true, get: a[n] });
    let o = { "&": "\\u0026", ">": "\\u003e", "<": "\\u003c", "\u2028": "\\u2028", "\u2029": "\\u2029" }, i = /[&><\u2028\u2029]/g, s = { "&": "&amp;", '"': "&quot;", "'": "&#39;", "<": "&lt;", ">": "&gt;" }, l = /[&"'<>]/g;
    function u(e) { return e.replace(i, e => o[e]); }
    function c(e) { return e.replace(l, e => s[e]); }
};
