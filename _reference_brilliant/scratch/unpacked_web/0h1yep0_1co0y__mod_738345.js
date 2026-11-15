// Chunk: 0h1yep0_1co0y.js
// Module IDs: 738345
const moduleFactory = (e, t, r) => { e.e; t.exports = function () {
    "use strict";
    function e(e) { return Number.isInteger(e) && e >= 0; }
    function t(e) { this.name = "ArgumentError"; this.message = e; }
    return function (r, n) { if (n = n || {}, "function" != typeof r)
        throw new t("fetch must be a function"); if ("object" != typeof n)
        throw new t("defaults must be an object"); if (undefined !== n.retries && !e(n.retries))
        throw new t("retries must be a positive integer"); if (undefined !== n.retryDelay && !e(n.retryDelay) && "function" != typeof n.retryDelay)
        throw new t("retryDelay must be a positive integer or a function returning a positive integer"); if (undefined !== n.retryOn && !Array.isArray(n.retryOn) && "function" != typeof n.retryOn)
        throw new t("retryOn property expects an array or function"); n = Object.assign({ retries: 3, retryDelay: 1e3, retryOn: [] }, n); return function (i, o) { var a = n.retries, s = n.retryDelay, c = n.retryOn; if (o && undefined !== o.retries)
        if (e(o.retries))
            a = o.retries;
        else
            throw new t("retries must be a positive integer"); if (o && undefined !== o.retryDelay)
        if (e(o.retryDelay) || "function" == typeof o.retryDelay)
            s = o.retryDelay;
        else
            throw new t("retryDelay must be a positive integer or a function returning a positive integer"); if (o && o.retryOn)
        if (Array.isArray(o.retryOn) || "function" == typeof o.retryOn)
            c = o.retryOn;
        else
            throw new t("retryOn property expects an array or function"); return new Promise(function (e, t) { var n = function (n) { r("u" > typeof Request && i instanceof Request ? i.clone() : i, o).then(function (r) { if (Array.isArray(c) && -1 === c.indexOf(r.status))
        e(r);
    else if ("function" == typeof c)
        try {
            return Promise.resolve(c(n, null, r)).then(function (t) { t ? u(n, null, r) : e(r); }).catch(t);
        }
        catch (e) {
            t(e);
        }
    else
        n < a ? u(n, null, r) : e(r); }).catch(function (e) { if ("function" == typeof c)
        try {
            Promise.resolve(c(n, e, null)).then(function (r) { r ? u(n, e, null) : t(e); }).catch(function (e) { t(e); });
        }
        catch (e) {
            t(e);
        }
    else
        n < a ? u(n, e, null) : t(e); }); }; function u(e, t, r) { setTimeout(function () { n(++e); }, "function" == typeof s ? s(e, t, r) : s); } n(0); }); }; };
}(); };
