// Chunk: 13luznkw8jfga.js
// Module IDs: 566030
const moduleFactory = e => {
    "use strict";
    e.s(["default", 0, function (e, ...t) { let n = new URL("https://base-ui.com/production-error"); n.searchParams.set("code", e.toString()); t.forEach(e => n.searchParams.append("args[]", e)); return `Base UI error #${e}; visit ${n} for the full message.`; }]);
};
