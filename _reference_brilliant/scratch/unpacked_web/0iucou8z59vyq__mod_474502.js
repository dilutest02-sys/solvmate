// Chunk: 0iucou8z59vyq.js
// Module IDs: 474502
const moduleFactory = (e, t, r) => {
    "use strict";
    function a(e, t) { let r = Object.keys(e); if (r.length !== Object.keys(t).length)
        return false; for (let a = r.length; a--;) {
        let n = r[a];
        if ("query" === n) {
            let r = Object.keys(e.query);
            if (r.length !== Object.keys(t.query).length)
                return false;
            for (let a = r.length; a--;) {
                let n = r[a];
                if (!t.query.hasOwnProperty(n) || e.query[n] !== t.query[n])
                    return false;
            }
        }
        else if (!t.hasOwnProperty(n) || e[n] !== t[n])
            return false;
    } return true; }
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "compareRouterStates", { enumerable: true, get: function () { return a; } });
};
