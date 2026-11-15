// Chunk: 29qnnd350byv1.js
// Module IDs: 955181, 363149
const moduleFactory = e => {
    "use strict";
    function t(e) { let t = e.split(";")[0] ?? "", r = t.indexOf("="); if (r <= 0)
        return null; let n = t.slice(0, r).trim(), i = t.slice(r + 1).trim(); return n ? [n, i] : null; }
    e.s(["appendResponseCookies", 0, function (e, r) { var n; let i, a, o = e.getHeader("set-cookie"), s = []; Array.isArray(o) ? s = o.map(e => `${e}`) : "string" == typeof o && (s = [o]); e.setHeader("set-cookie", (n = s, i = new Map, a = e => { let r = t(e); r ? i.set(r[0], e) : i.set(e, e); }, n.forEach(a), r.forEach(a), Array.from(i.values()))); }, "mergeRequestCookies", 0, function (e, r) { let n = new Map; e.split(";").forEach(e => { let r = t(e.trim()); if (r) {
            n.set(r[0], r[1]);
        } }); r.forEach(e => { let r = t(e); if (r) {
            n.set(r[0], r[1]);
        } }); return Array.from(n.entries()).map(([e, t]) => `${e}=${t}`).join("; "); }, "parseCookiePair", 0, t], 955181);
    e.s(["splitCookiesString", 0, function (e) { let t, r, n, i, a; if (!e)
            return []; let o = [], s = 0; function c() { for (; s < e.length && /\s/.test(e.charAt(s));)
            s += 1; return s < e.length; } for (; s < e.length;) {
            for (t = s, a = false; c();)
                if ("," === (r = e.charAt(s))) {
                    for (n = s, s += 1, c(), i = s; s < e.length && "=" !== (r = e.charAt(s)) && ";" !== r && "," !== r;)
                        s += 1;
                    s < e.length && "=" === e.charAt(s) ? (a = true, s = i, o.push(e.substring(t, n)), t = s) : s = n + 1;
                }
                else
                    s += 1;
            if ((!a || s >= e.length)) {
                o.push(e.substring(t, e.length));
            }
        } return o; }], 363149);
};
