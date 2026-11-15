// Chunk: 13luznkw8jfga.js
// Module IDs: 873821, 951301
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    let n = { ...t }, r = 0, o = n.useId;
    function i(e, n) { if (undefined !== o) {
        let t = o();
        return e ?? (n ? `${n}-${t}` : t);
    } return function (e, n = "mui") { let [o, i] = t.useState(e), l = e || o; t.useEffect(() => { if (null == o) {
        (r += 1, i(`${n}-${r}`));
    } }, [o, n]); return l; }(e, n); }
    e.s(["useId", 0, i], 951301);
    e.s(["useBaseUiId", 0, function (e) { return i(e, "base-ui"); }], 873821);
};
