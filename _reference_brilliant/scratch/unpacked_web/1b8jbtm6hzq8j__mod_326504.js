// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 326504
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { getParamProperties: function () { return c; }, getSegmentParam: function () { return i; }, isCatchAll: function () { return u; } };
    for (var a in n)
        Object.defineProperty(r, a, { enumerable: true, get: n[a] });
    let o = e.r(663457);
    function i(e) { let t = o.INTERCEPTION_ROUTE_MARKERS.find(t => e.startsWith(t)); return (t && (e = e.slice(t.length)), e.startsWith("[[...") && e.endsWith("]]")) ? { paramType: "optional-catchall", paramName: e.slice(5, -2) } : e.startsWith("[...") && e.endsWith("]") ? { paramType: t ? `catchall-intercepted-${t}` : "catchall", paramName: e.slice(4, -1) } : e.startsWith("[") && e.endsWith("]") ? { paramType: t ? `dynamic-intercepted-${t}` : "dynamic", paramName: e.slice(1, -1) } : null; }
    function u(e) { return "catchall" === e || "catchall-intercepted-(..)(..)" === e || "catchall-intercepted-(.)" === e || "catchall-intercepted-(..)" === e || "catchall-intercepted-(...)" === e || "optional-catchall" === e; }
    function c(e) { let t = false, r = false; switch (e) {
        case "catchall":
        case "catchall-intercepted-(..)(..)":
        case "catchall-intercepted-(.)":
        case "catchall-intercepted-(..)":
        case "catchall-intercepted-(...)":
            t = true;
            break;
        case "optional-catchall": t = true, r = true;
    } return { repeat: t, optional: r }; }
};
