// Chunk: 0iucou8z59vyq.js
// Module IDs: 848718
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var a = { compileNonPath: function () { return d; }, matchHas: function () { return h; }, parseDestination: function () { return f; }, prepareDestination: function () { return p; } };
    for (var n in a)
        Object.defineProperty(r, n, { enumerable: true, get: a[n] });
    let o = e.r(10788), i = e.r(855760), s = e.r(663457), l = e.r(849779), u = e.r(567720);
    function c(e) { return e.replace(/__ESC_COLON_/gi, ":"); }
    function h(e, t, r = [], a = []) { let n = {}, o = r => { let a, o = r.key; switch (r.type) {
        case "header":
            o = o.toLowerCase(), a = e.headers[o];
            break;
        case "cookie":
            a = "cookies" in e ? e.cookies[r.key] : (0, l.getCookieParser)(e.headers)()[r.key];
            break;
        case "query":
            a = t[o];
            break;
        case "host": {
            let { host: t } = e?.headers || {};
            a = t?.split(":", 1)[0].toLowerCase();
        }
    } if (!r.value && a)
        return n[function (e) { let t = ""; for (let r = 0; r < e.length; r++) {
            let a = e.charCodeAt(r);
            if ((a > 64 && a < 91 || a > 96 && a < 123)) {
                (t += e[r]);
            }
        } return t; }(o)] = a, true; if (a) {
        let e = RegExp(`^${r.value}$`), t = Array.isArray(a) ? a.slice(-1)[0].match(e) : a.match(e);
        if (t)
            return Array.isArray(t) && (t.groups ? Object.keys(t.groups).forEach(e => { n[e] = t.groups[e]; }) : "host" === r.type && t[0] && (n.host = t[0])), true;
    } return false; }; return !(!r.every(e => o(e)) || a.some(e => o(e))) && n; }
    function d(e, t) { if (!e.includes(":"))
        return e; for (let r of Object.keys(t))
        e.includes(`:${r}`) && (e = e.replace(RegExp(`:${r}\\*`, "g"), `:${r}--ESCAPED_PARAM_ASTERISKS`).replace(RegExp(`:${r}\\?`, "g"), `:${r}--ESCAPED_PARAM_QUESTION`).replace(RegExp(`:${r}\\+`, "g"), `:${r}--ESCAPED_PARAM_PLUS`).replace(RegExp(`:${r}(?!\\w)`, "g"), `--ESCAPED_PARAM_COLON${r}`)); e = e.replace(/(:|\*|\?|\+|\(|\)|\{|\})/g, "\\$1").replace(/--ESCAPED_PARAM_PLUS/g, "+").replace(/--ESCAPED_PARAM_COLON/g, ":").replace(/--ESCAPED_PARAM_QUESTION/g, "?").replace(/--ESCAPED_PARAM_ASTERISKS/g, "*"); return (0, u.safeCompile)(`/${e}`, { validate: false })(t).slice(1); }
    function f(e) { let t = e.destination; for (let r of Object.keys({ ...e.params, ...e.query }))
        r && (t = t.replace(RegExp(`:${(0, o.escapeStringRegexp)(r)}`, "g"), `__ESC_COLON_${r}`)); let r = (0, i.parseUrl)(t), a = r.pathname; if (a) {
        (a = c(a));
    } let n = r.href; if (n) {
        (n = c(n));
    } let s = r.hostname; if (s) {
        (s = c(s));
    } let l = r.hash; if (l) {
        (l = c(l));
    } let u = r.search; if (u) {
        (u = c(u));
    } let h = r.origin; h && (h = c(h)); return { ...r, pathname: a, hostname: s, href: n, hash: l, search: u, origin: h }; }
    function p(e) { let t, r, a = f(e), { hostname: n, query: o, search: i } = a, l = a.pathname; if (a.hash) {
        (l = `${l}${a.hash}`);
    } let h = [], p = []; for (let e of ((0, u.safePathToRegexp)(l, p), p))
        h.push(e.name); if (n) {
        let e = [];
        for (let t of ((0, u.safePathToRegexp)(n, e), e))
            h.push(t.name);
    } let m = (0, u.safeCompile)(l, { validate: false }); for (let [r, a] of (n && (t = (0, u.safeCompile)(n, { validate: false, encode: encodeURIComponent })), Object.entries(o)))
        Array.isArray(a) ? o[r] = a.map(t => d(c(t), e.params)) : "string" == typeof a && (o[r] = d(c(a), e.params)); let _ = Object.keys(e.params).filter(e => "nextInternalLocale" !== e); if (e.appendParamsToQuery && !_.some(e => h.includes(e)))
        for (let t of _)
            t in o || (o[t] = e.params[t]); if ((0, s.isInterceptionRouteAppPath)(l))
        for (let t of l.split("/")) {
            let r = s.INTERCEPTION_ROUTE_MARKERS.find(e => t.startsWith(e));
            if (r) {
                "(..)(..)" === r ? (e.params["0"] = "(..)", e.params["1"] = "(..)") : e.params["0"] = r;
                break;
            }
        } try {
        let [n, o] = (r = m(e.params)).split("#", 2);
        if (t) {
            (a.hostname = t(e.params));
        }
        a.pathname = n;
        a.hash = `${o ? "#" : ""}${o || ""}`;
        a.search = i ? d(i, e.params) : "";
    }
    catch (e) {
        if (e.message.match(/Expected .*? to not repeat, but got an array/))
            throw Object.defineProperty(Error("To use a multi-match in the destination you must add `*` at the end of the param name to signify it should repeat. https://nextjs.org/docs/messages/invalid-multi-match"), "__NEXT_ERROR_CODE", { value: "E329", enumerable: false, configurable: true });
        throw e;
    } a.query = { ...e.query, ...a.query }; return { newUrl: r, destQuery: o, parsedDestination: a }; }
};
