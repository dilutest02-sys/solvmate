// Chunk: 0iucou8z59vyq.js
// Module IDs: 93304
const moduleFactory = (e, t, r) => { (() => {
    "use strict";
    if ("u" > typeof __nccwpck_require__) {
        (__nccwpck_require__.ab = "/ROOT/srv/next/node_modules/.pnpm/next@16.3.0_@babel+core@7.28.3_supports-color@8.1.1__@opentelemetry+api@1.9.1_@types+no_63b7e2f972a6949b59575dabdd329ff9/node_modules/next/dist/compiled/cookie/");
    }
    var e, r, a, n, o = {};
    o.parse = function (t, r) { if ("string" != typeof t)
        throw TypeError("argument str must be a string"); for (var n = {}, o = t.split(a), i = (r || {}).decode || e, s = 0; s < o.length; s++) {
        var l = o[s], u = l.indexOf("=");
        if (!(u < 0)) {
            var c = l.substr(0, u).trim(), h = l.substr(++u, l.length).trim();
            if ('"' == h[0]) {
                (h = h.slice(1, -1));
            }
            if (undefined == n[c]) {
                (n[c] = function (e, t) { try {
                    return t(e);
                }
                catch (t) {
                    return e;
                } }(h, i));
            }
        }
    } return n; };
    o.serialize = function (e, t, a) { var o = a || {}, i = o.encode || r; if ("function" != typeof i)
        throw TypeError("option encode is invalid"); if (!n.test(e))
        throw TypeError("argument name is invalid"); var s = i(t); if (s && !n.test(s))
        throw TypeError("argument val is invalid"); var l = e + "=" + s; if (null != o.maxAge) {
        var u = o.maxAge - 0;
        if (isNaN(u) || !isFinite(u))
            throw TypeError("option maxAge is invalid");
        l += "; Max-Age=" + Math.floor(u);
    } if (o.domain) {
        if (!n.test(o.domain))
            throw TypeError("option domain is invalid");
        l += "; Domain=" + o.domain;
    } if (o.path) {
        if (!n.test(o.path))
            throw TypeError("option path is invalid");
        l += "; Path=" + o.path;
    } if (o.expires) {
        if ("function" != typeof o.expires.toUTCString)
            throw TypeError("option expires is invalid");
        l += "; Expires=" + o.expires.toUTCString();
    } if (o.httpOnly && (l += "; HttpOnly"), o.secure && (l += "; Secure"), o.sameSite)
        switch ("string" == typeof o.sameSite ? o.sameSite.toLowerCase() : o.sameSite) {
            case true:
            case "strict":
                l += "; SameSite=Strict";
                break;
            case "lax":
                l += "; SameSite=Lax";
                break;
            case "none":
                l += "; SameSite=None";
                break;
            default: throw TypeError("option sameSite is invalid");
        } return l; };
    e = decodeURIComponent;
    r = encodeURIComponent;
    a = /; */;
    n = /^[\u0009\u0020-\u007e\u0080-\u00ff]+$/;
    t.exports = o;
})(); };
