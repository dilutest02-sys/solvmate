// Chunk: 04eumcijw9z_l.js
// Module IDs: 646605
const moduleFactory = e => {
    "use strict";
    e.s(["getNodeAncestors", 0, function (e, t) { let n = [], r = e.find(e => e.id === t)?.parentId; for (; r;) {
            let t = e.find(e => e.id === r);
            r = t?.parentId;
            if (t) {
                (n = n.concat(t));
            }
        } return n; }, "getNodeChildren", 0, function e(t, n, r = true) { return t.filter(e => e.parentId === n && (!r || e.context?.open)).flatMap(n => [n, ...e(t, n.id, r)]); }]);
};
