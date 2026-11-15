// Chunk: 0iucou8z59vyq.js
// Module IDs: 828911
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var a = { default: function () { return i; }, getProperError: function () { return s; } };
    for (var n in a)
        Object.defineProperty(r, n, { enumerable: true, get: a[n] });
    let o = e.r(996557);
    function i(e) { return "object" == typeof e && null !== e && "name" in e && "message" in e; }
    function s(e) { let t; return i(e) ? e : Object.defineProperty(Error((0, o.isPlainObject)(e) ? (t = new WeakSet, JSON.stringify(e, (e, r) => { if ("object" == typeof r && null !== r) {
        if (t.has(r))
            return "[Circular]";
        t.add(r);
    } return r; })) : e + ""), "__NEXT_ERROR_CODE", { value: "E394", enumerable: false, configurable: true }); }
};
