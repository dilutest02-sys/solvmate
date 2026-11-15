// Chunk: 0iucou8z59vyq.js
// Module IDs: 364415
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var a = { DYNAMIC_FILTER_PLACEHOLDER: function () { return o; }, hasDynamicFilterCandidate: function () { return i; } };
    for (var n in a)
        Object.defineProperty(r, n, { enumerable: true, get: a[n] });
    let o = "[]";
    function i(e, t, r) { let a = e.split("/"), n = t.split("/"), i = a[a.length - 1] ?? ""; if (!(i.startsWith("[...") || i.startsWith("[[...")) && a.length !== n.length)
        return false; let s = []; for (let e = 1; e < n.length; e++) {
        if ("" === n[e])
            continue;
        let t = a[e];
        if ((undefined === t || t.startsWith("["))) {
            s.push(e);
        }
    } if (0 === s.length || s.length > 8)
        return false; let l = (1 << s.length) - 1; for (let e = 0; e < l; e++) {
        let t = n.slice();
        for (let r = 0; r < s.length; r++)
            (e & 1 << r) == 0 && (t[s[r]] = o);
        if (r(t.join("/")))
            return true;
    } return false; }
};
