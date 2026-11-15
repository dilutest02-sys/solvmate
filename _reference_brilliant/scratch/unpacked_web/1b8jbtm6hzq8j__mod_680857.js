// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 680857
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { isInterceptionAppRoute: function () { return l; }, isNormalizedAppRoute: function () { return s; }, parseAppRouteSegment: function () { return c; }, parseAppRouteWithSlots: function () { return d; }, parseNormalizedAppRoute: function () { return p; } };
    for (var a in n)
        Object.defineProperty(r, a, { enumerable: true, get: n[a] });
    let o = e.r(439219), i = e.r(326504), u = e.r(663457);
    function c(e) { if ("" === e)
        return null; let t = u.INTERCEPTION_ROUTE_MARKERS.find(t => e.startsWith(t)), r = (0, i.getSegmentParam)(e); return r ? { type: "dynamic", name: e, param: r, interceptionMarker: t } : e.startsWith("(") && e.endsWith(")") ? { type: "route-group", name: e, interceptionMarker: t } : e.startsWith("@") ? { type: "parallel-route", name: e, interceptionMarker: t } : { type: "static", name: e, interceptionMarker: t }; }
    function s(e) { return e.normalized; }
    function l(e) { return undefined !== e.interceptionMarker && undefined !== e.interceptingRoute && undefined !== e.interceptedRoute; }
    function f(e, t) { let r, n, a, u = e.split("/").filter(Boolean), s = []; for (let l of u) {
        let u = c(function (e) { if (!/%5b|%5d/i.test(e))
            return e; try {
            let t = decodeURIComponent(e);
            return (0, i.getSegmentParam)(t) ? t : e;
        }
        catch {
            return e;
        } }(l));
        if (u) {
            if ("route-group" === u.type && !(2 & t))
                throw Object.defineProperty(new o.InvariantError(`${e} is being parsed as a normalized route, but it has a route group segment.`), "__NEXT_ERROR_CODE", { value: "E1151", enumerable: false, configurable: true });
            if ("parallel-route" === u.type && !(1 & t))
                throw Object.defineProperty(new o.InvariantError(`${e} is being parsed as a normalized route, but it has a parallel route segment.`), "__NEXT_ERROR_CODE", { value: "E1152", enumerable: false, configurable: true });
            if (s.push(u), u.interceptionMarker) {
                let o = e.split(u.interceptionMarker);
                if (2 !== o.length)
                    throw Object.defineProperty(Error(`Invalid interception route: ${e}`), "__NEXT_ERROR_CODE", { value: "E924", enumerable: false, configurable: true });
                n = f(o[0], t);
                a = f(o[1], t);
                r = u.interceptionMarker;
            }
        }
    } let l = s.filter(e => "dynamic" === e.type); return { normalized: 0 === t, pathname: e, segments: s, dynamicSegments: l, interceptionMarker: r, interceptingRoute: n, interceptedRoute: a }; }
    function p(e) { return f(e, 0); }
    function d(e) { return f(e, 1); }
};
