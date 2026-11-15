// Chunk: 0iucou8z59vyq.js
// Module IDs: 525234
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "parseRelativeUrl", { enumerable: true, get: function () { return o; } });
    let a = e.r(636942), n = e.r(719161);
    function o(e, t, r = true) { let i = new URL("u" < typeof window ? "http://n" : (0, a.getLocationOrigin)()), s = t ? new URL(t, i) : e.startsWith(".") ? new URL("u" < typeof window ? "http://n" : window.location.href) : i, { pathname: l, searchParams: u, search: c, hash: h, href: d, origin: f } = e.startsWith("/") ? new URL(`${s.protocol}//${s.host}${e}`) : new URL(e, s); if (f !== i.origin)
        throw Object.defineProperty(Error(`invariant: invalid relative URL, router received ${e}`), "__NEXT_ERROR_CODE", { value: "E159", enumerable: false, configurable: true }); return { auth: null, host: null, hostname: null, pathname: l, port: null, protocol: null, query: r ? (0, n.searchParamsToUrlQuery)(u) : undefined, search: c, hash: h, href: d.slice(f.length), slashes: null }; }
};
