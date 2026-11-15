// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 976939
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "isLocalURL", { enumerable: true, get: function () { return o; } });
    let n = e.r(636942), a = e.r(354356);
    function o(e) { if (!(0, n.isAbsoluteUrl)(e))
        return true; try {
        let t = (0, n.getLocationOrigin)(), r = new URL(e, t);
        return r.origin === t && (0, a.hasBasePath)(r.pathname);
    }
    catch (e) {
        return false;
    } }
};
