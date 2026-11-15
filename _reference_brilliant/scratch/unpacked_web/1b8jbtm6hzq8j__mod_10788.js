// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 10788
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "escapeStringRegexp", { enumerable: true, get: function () { return o; } });
    let n = /[|\\{}()[\]^$+*?.-]/, a = /[|\\{}()[\]^$+*?.-]/g;
    function o(e) { return n.test(e) ? e.replace(a, "\\$&") : e; }
};
