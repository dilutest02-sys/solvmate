// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 750081
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "parseLoaderTree", { enumerable: true, get: function () { return a; } });
    let n = e.r(671592);
    function a(e) { let [t, r, a, o] = e, { layout: i, template: u } = a, { page: c } = a; c = t === n.DEFAULT_SEGMENT_KEY ? a.defaultPage : c; let s = i?.[1] || u?.[1] || c?.[1]; return { page: c, segment: t, modules: a, conventionPath: s, parallelRoutes: r, staticSiblings: o }; }
};
