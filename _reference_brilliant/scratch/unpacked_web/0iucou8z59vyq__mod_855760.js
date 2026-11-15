// Chunk: 0iucou8z59vyq.js
// Module IDs: 855760
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "parseUrl", { enumerable: true, get: function () { return o; } });
    let a = e.r(719161), n = e.r(525234);
    function o(e) { if (e.startsWith("/"))
        return (0, n.parseRelativeUrl)(e); let t = new URL(e), r = t.username, o = t.password, i = r ? o ? `${r}:${o}` : r : null, s = t.pathname, l = t.search; return { auth: i, hash: t.hash, hostname: t.hostname, href: t.href, pathname: s, port: t.port, protocol: t.protocol, query: (0, a.searchParamsToUrlQuery)(t.searchParams), search: l, origin: t.origin, slashes: "//" === t.href.slice(t.protocol.length, t.protocol.length + 2) }; }
};
