// Chunk: 3vj3oo1t-cw8j.js
// Module IDs: 548225
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), r = e.i(425594);
    let a = { countryCode: "us", postalCode: "98101" }, n = null;
    e.s(["useCloudflareGeo", 0, function ({ skip: e = false } = {}) { let [i, l] = (0, t.useState)(n); (0, t.useEffect)(() => { e || n || fetch("/api/cf/", { cache: "no-store" }).then(e => e.ok ? e.json() : a).catch(() => (r.captureMessage("Failed to fetch Cloudflare location headers in useCloudflareGeo, falling back to defaults"), a)).then(e => { n = e; l(e); }); }, [e]); return e ? null : i; }]);
};
