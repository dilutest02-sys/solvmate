// Chunk: 2k1mn_j301-i2.js
// Module IDs: 119651
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    function a(e) { return fetch("/account/get-data/", { credentials: "same-origin", method: "GET", signal: e }).catch(() => { }); }
    e.s(["fetchClassicCookies", 0, a, "useFetchClassicCookies", 0, function (e = () => true) { (0, t.useEffect)(() => { let t = new AbortController; e() && a(t.signal); return () => t.abort(); }, []); }]);
};
