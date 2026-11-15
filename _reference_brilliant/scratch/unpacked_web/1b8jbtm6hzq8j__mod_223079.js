// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 223079
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { formatUrl: function () { return u; }, formatWithValidation: function () { return s; }, urlObjectKeys: function () { return c; } };
    for (var a in n)
        Object.defineProperty(r, a, { enumerable: true, get: n[a] });
    let o = e.r(127851)._(e.r(719161)), i = /https?|ftp|gopher|file/;
    function u(e) { let { auth: t, hostname: r } = e, n = e.protocol || "", a = e.pathname || "", u = e.hash || "", c = e.query || "", s = false; t = t ? encodeURIComponent(t).replace(/%3A/i, ":") + "@" : ""; e.host ? s = t + e.host : r && (s = t + (~r.indexOf(":") ? `[${r}]` : r), e.port && (s += ":" + e.port)); if (c && "object" == typeof c) {
        (c = String(o.urlQueryToSearchParams(c)));
    } let l = e.search || c && `?${c}` || ""; n && !n.endsWith(":") && (n += ":"); e.slashes || (!n || i.test(n)) && false !== s ? (s = "//" + (s || ""), a && "/" !== a[0] && (a = "/" + a)) : s || (s = ""); u && "#" !== u[0] && (u = "#" + u); l && "?" !== l[0] && (l = "?" + l); a = a.replace(/[?#]/g, encodeURIComponent); l = l.replace("#", "%23"); return `${n}${s}${a}${l}${u}`; }
    let c = ["auth", "hash", "host", "hostname", "href", "path", "pathname", "port", "protocol", "query", "search", "slashes"];
    function s(e) { return u(e); }
};
