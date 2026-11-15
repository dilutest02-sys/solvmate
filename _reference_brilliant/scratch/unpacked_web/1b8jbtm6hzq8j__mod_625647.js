// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 625647
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "resolveParamValue", { enumerable: true, get: function () { return o; } });
    let n = e.r(439219), a = e.r(100384);
    function o(e, t, r, o, i) { switch (t) {
        case "catchall":
        case "optional-catchall":
        case "catchall-intercepted-(..)(..)":
        case "catchall-intercepted-(.)":
        case "catchall-intercepted-(..)":
        case "catchall-intercepted-(...)":
            let u = [];
            for (let e = r; e < o.segments.length; e++) {
                let n = o.segments[e];
                if ("static" === n.type) {
                    let o = n.name, i = (0, a.interceptionPrefixFromParamType)(t);
                    if (i && e === r && i === n.interceptionMarker) {
                        (o = o.replace(n.interceptionMarker, ""));
                    }
                    u.push(o);
                }
                else {
                    if (!i.hasOwnProperty(n.param.paramName)) {
                        if ("optional-catchall" === n.param.paramType)
                            break;
                        return;
                    }
                    let e = i[n.param.paramName];
                    Array.isArray(e) ? u.push(...e) : u.push(e);
                }
            }
            if (u.length > 0)
                return u;
            if ("optional-catchall" === t)
                return;
            throw Object.defineProperty(new n.InvariantError(`Unexpected empty path segments match for a route "${o.pathname}" with param "${e}" of type "${t}"`), "__NEXT_ERROR_CODE", { value: "E931", enumerable: false, configurable: true });
        case "dynamic":
        case "dynamic-intercepted-(..)(..)":
        case "dynamic-intercepted-(.)":
        case "dynamic-intercepted-(..)":
        case "dynamic-intercepted-(...)":
            if (r < o.segments.length) {
                let e = o.segments[r];
                if ("dynamic" === e.type && !i.hasOwnProperty(e.param.paramName))
                    return;
                return "dynamic" === e.type ? i[e.param.paramName] : (0, a.interceptionPrefixFromParamType)(t) === e.interceptionMarker ? e.name.replace(e.interceptionMarker, "") : e.name;
            }
            return;
    } }
};
