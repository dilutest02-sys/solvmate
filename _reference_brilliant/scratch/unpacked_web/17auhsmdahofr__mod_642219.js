// Chunk: 17auhsmdahofr.js
// Module IDs: 642219
const moduleFactory = t => {
    "use strict";
    t.s(["resolveElements", 0, function (t, e, i) { if (null == t)
            return []; if (t instanceof EventTarget)
            return [t]; if ("string" == typeof t) {
            let s = document;
            if (e) {
                (s = e.current);
            }
            let n = i?.[t] ?? s.querySelectorAll(t);
            return n ? Array.from(n) : [];
        } return Array.from(t).filter(t => null != t); }]);
};
