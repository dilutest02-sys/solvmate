// Chunk: 0iucou8z59vyq.js
// Module IDs: 730485
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var a = { HTML_LIMITED_BOT_UA_RE: function () { return o.HTML_LIMITED_BOT_UA_RE; }, HTML_LIMITED_BOT_UA_RE_STRING: function () { return s; }, getBotType: function () { return c; }, isBot: function () { return u; } };
    for (var n in a)
        Object.defineProperty(r, n, { enumerable: true, get: a[n] });
    let o = e.r(977481), i = /Googlebot(?!-)|Googlebot$/i, s = o.HTML_LIMITED_BOT_UA_RE.source;
    function l(e) { return o.HTML_LIMITED_BOT_UA_RE.test(e); }
    function u(e) { return i.test(e) || l(e); }
    function c(e) { return i.test(e) ? "dom" : l(e) ? "html" : undefined; }
};
