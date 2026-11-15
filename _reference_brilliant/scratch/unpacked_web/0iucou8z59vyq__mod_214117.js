// Chunk: 0iucou8z59vyq.js
// Module IDs: 214117
const moduleFactory = (e, t, r) => {
    "use strict";
    function a(e, t = {}) { if (t.onlyHashChange)
        return void e(); let r = document.documentElement; if ("smooth" !== r.dataset.scrollBehavior)
        return void e(); let n = r.style.scrollBehavior; r.style.scrollBehavior = "auto"; t.dontForceLayout || r.getClientRects(); e(); r.style.scrollBehavior = n; }
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "disableSmoothScrollDuringRouteTransition", { enumerable: true, get: function () { return a; } });
};
