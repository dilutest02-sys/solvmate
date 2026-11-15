// Chunk: 2nhr9b7bzdw-n.js
// Module IDs: 119651
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    function r(e) { return fetch("/account/get-data/", { credentials: "same-origin", method: "GET", signal: e }).catch(() => { }); }
    e.s(["fetchClassicCookies", 0, r, "useFetchClassicCookies", 0, function (e = () => true) { (0, t.useEffect)(() => { let t = new AbortController; e() && r(t.signal); return () => t.abort(); }, []); }]);
};
