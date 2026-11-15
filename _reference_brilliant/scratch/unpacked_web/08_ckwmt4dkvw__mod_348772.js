// Chunk: 08_ckwmt4dkvw.js
// Module IDs: 348772
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), a = e.i(738619);
    e.s(["useHydratedMediaQuery", 0, function (e) { let [r, n] = (0, t.useState)(false), i = (0, a.useMediaQuery)(e, { initializeWithValue: false }); return ((0, a.useIsomorphicLayoutEffect)(() => { n(true); }, []), r) ? { isLoading: false, matches: i } : { isLoading: true, matches: null }; }]);
};
