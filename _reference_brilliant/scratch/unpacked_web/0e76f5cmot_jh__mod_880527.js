// Chunk: 0e76f5cmot_jh.js
// Module IDs: 880527
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "useIntersection", { enumerable: true, get: function () { return s; } });
    let a = e.r(130197), n = e.r(994962), o = "function" == typeof IntersectionObserver, i = new Map, l = [];
    function s({ rootRef: e, rootMargin: t, disabled: r }) { let u = r || !o, [c, d] = (0, a.useState)(false), f = (0, a.useRef)(null), m = (0, a.useCallback)(e => { f.current = e; }, []); (0, a.useEffect)(() => { if (o) {
        if (u || c)
            return;
        let r = f.current;
        if (r && r.tagName)
            return function (e, t, r) { let { id: a, observer: n, elements: o } = function (e) { let t, r = { root: e.root || null, margin: e.rootMargin || "" }, a = l.find(e => e.root === r.root && e.margin === r.margin); if (a && (t = i.get(a)))
                return t; let n = new Map; t = { id: r, observer: new IntersectionObserver(e => { e.forEach(e => { let t = n.get(e.target), r = e.isIntersecting || e.intersectionRatio > 0; if (t && r) {
                    t(r);
                } }); }, e), elements: n }; l.push(r); i.set(r, t); return t; }(r); o.set(e, t); n.observe(e); return function () { if (o.delete(e), n.unobserve(e), 0 === o.size) {
                n.disconnect();
                i.delete(a);
                let e = l.findIndex(e => e.root === a.root && e.margin === a.margin);
                if (e > -1) {
                    l.splice(e, 1);
                }
            } }; }(r, e => e && d(e), { root: e?.current, rootMargin: t });
    }
    else if (!c) {
        let e = (0, n.requestIdleCallback)(() => d(true));
        return () => (0, n.cancelIdleCallback)(e);
    } }, [u, t, e, c, f.current]); return [m, c, (0, a.useCallback)(() => { d(false); }, [])]; }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
