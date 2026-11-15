// Chunk: 18k8b6n_872i0.js
// Module IDs: 485729
const moduleFactory = e => {
    "use strict";
    e.i(961604);
    var t = e.i(568512), r = e.i(995683), n = e.i(282472), i = false, s = r.useSyncExternalStore || function (e, s, a) { var u = s(); false === globalThis.__DEV__ || i || u === s() || (i = true, false !== globalThis.__DEV__ && t.invariant.error(68)); var c = r.useState({ inst: { value: u, getSnapshot: s } }), l = c[0].inst, h = c[1]; n.canUseLayoutEffect ? r.useLayoutEffect(function () { Object.assign(l, { value: u, getSnapshot: s }); if (o(l)) {
        h({ inst: l });
    } }, [e, u, s]) : Object.assign(l, { value: u, getSnapshot: s }); r.useEffect(function () { o(l) && h({ inst: l }); return e(function () { if (o(l)) {
        h({ inst: l });
    } }); }, [e]); return u; };
    function o(e) { var t = e.value, r = e.getSnapshot; try {
        return t !== r();
    }
    catch (e) {
        return true;
    } }
    e.s(["useSyncExternalStore", 0, s]);
};
