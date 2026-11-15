// Chunk: 0iucou8z59vyq.js
// Module IDs: 267091
const moduleFactory = (e, t, r) => {
    "use strict";
    function a() { let e = Object.create(null); return { on(t, r) { (e[t] || (e[t] = [])).push(r); }, off(t, r) { if (e[t]) {
            e[t].splice(e[t].indexOf(r) >>> 0, 1);
        } }, emit(t, ...r) { (e[t] || []).slice().map(e => { e(...r); }); } }; }
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "default", { enumerable: true, get: function () { return a; } });
};
