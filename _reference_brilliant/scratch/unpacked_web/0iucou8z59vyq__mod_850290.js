// Chunk: 0iucou8z59vyq.js
// Module IDs: 850290
const moduleFactory = (e, t, r) => {
    "use strict";
    let a;
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { getAssetToken: function () { return l; }, getAssetTokenQuery: function () { return u; }, getDeploymentId: function () { return i; }, getDeploymentIdQuery: function () { return s; } };
    for (var o in n)
        Object.defineProperty(r, o, { enumerable: true, get: n[o] });
    function i() { return a; }
    function s(e = false) { let t = a; return t ? `${e ? "&" : "?"}dpl=${t}` : ""; }
    function l() { return false; }
    function u(e = false) { return ""; }
    "u" > typeof window ? (a = document.documentElement.dataset.dplId, delete document.documentElement.dataset.dplId) : a = undefined;
};
