// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 627132
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "isDynamicRoute", { enumerable: true, get: function () { return i; } });
    let n = e.r(663457), a = /\/[^/]*\[[^/]+\][^/]*(?=\/|$)/, o = /\/\[[^/]+\](?=\/|$)/;
    function i(e, t = true) { return ((0, n.isInterceptionRouteAppPath)(e) && (e = (0, n.extractInterceptionRouteInformation)(e).interceptedRoute), t) ? o.test(e) : a.test(e); }
};
