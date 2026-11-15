// Chunk: 2k1mn_j301-i2.js
// Module IDs: 217608
const moduleFactory = e => {
    "use strict";
    var t = e.i(62424), a = e.i(119651);
    e.s(["fetchCsrfToken", 0, function () { return new Promise(e => { let s = () => e((0, t.getCsrfToken)() || ""), r = (0, t.getCsrfToken)(); r ? e(r) : (0, a.fetchClassicCookies)().then(s).catch(s); }); }, "useCsrf", 0, function () { (0, a.useFetchClassicCookies)(() => !(0, t.getCsrfToken)()); return { csrfToken: (0, t.getCsrfToken)() }; }]);
};
