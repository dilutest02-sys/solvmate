// Chunk: 3vj3oo1t-cw8j.js
// Module IDs: 989768
const moduleFactory = e => {
    "use strict";
    var t = e.i(977091), r = e.i(665399);
    e.s(["getCssDimensions", 0, function (e) { let a = (0, r.getComputedStyle)(e), n = parseFloat(a.width) || 0, i = parseFloat(a.height) || 0, l = (0, r.isHTMLElement)(e), s = l ? e.offsetWidth : n, o = l ? e.offsetHeight : i; ((0, t.round)(n) !== s || (0, t.round)(i) !== o) && (n = s, i = o); return { width: n, height: i }; }]);
};
