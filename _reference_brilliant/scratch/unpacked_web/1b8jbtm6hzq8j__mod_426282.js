// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 426282
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "getRouteMatcher", { enumerable: true, get: function () { return o; } });
    let n = e.r(636942), a = e.r(567720);
    function o({ re: e, groups: t }) { return (0, a.safeRouteMatcher)(r => { let a = e.exec(r); if (!a)
        return false; let o = e => { try {
        return decodeURIComponent(e);
    }
    catch {
        throw Object.defineProperty(new n.DecodeError("failed to decode param"), "__NEXT_ERROR_CODE", { value: "E528", enumerable: false, configurable: true });
    } }, i = {}; for (let [e, r] of Object.entries(t)) {
        let t = a[r.pos];
        if (undefined !== t) {
            (r.repeat ? i[e] = t.split("/").map(e => o(e)) : i[e] = o(t));
        }
    } return i; }); }
};
