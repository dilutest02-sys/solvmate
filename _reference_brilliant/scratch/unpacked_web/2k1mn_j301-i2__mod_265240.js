// Chunk: 2k1mn_j301-i2.js
// Module IDs: 265240
const moduleFactory = (e, t, a) => {
    "use strict";
    var s = Object.defineProperty, r = Object.getOwnPropertyDescriptor, i = Object.getOwnPropertyNames, o = Object.prototype.hasOwnProperty, l = {}, n = { RequestCookies: () => h, ResponseCookies: () => f, parseCookie: () => g, parseSetCookie: () => u, stringifyCookie: () => c };
    for (var d in n)
        s(l, d, { get: n[d], enumerable: true });
    function c(e) { var t; let a = ["path" in e && e.path && `Path=${e.path}`, "expires" in e && (e.expires || 0 === e.expires) && `Expires=${("number" == typeof e.expires ? new Date(e.expires) : e.expires).toUTCString()}`, "maxAge" in e && "number" == typeof e.maxAge && `Max-Age=${e.maxAge}`, "domain" in e && e.domain && `Domain=${e.domain}`, "secure" in e && e.secure && "Secure", "httpOnly" in e && e.httpOnly && "HttpOnly", "sameSite" in e && e.sameSite && `SameSite=${e.sameSite}`, "partitioned" in e && e.partitioned && "Partitioned", "priority" in e && e.priority && `Priority=${e.priority}`].filter(Boolean), s = `${e.name}=${encodeURIComponent(null != (t = e.value) ? t : "")}`; return 0 === a.length ? s : `${s}; ${a.join("; ")}`; }
    function g(e) { let t = new Map; for (let a of e.split(/; */)) {
        if (!a)
            continue;
        let e = a.indexOf("=");
        if (-1 === e) {
            t.set(a, "true");
            continue;
        }
        let [s, r] = [a.slice(0, e), a.slice(e + 1)];
        try {
            t.set(s, decodeURIComponent(null != r ? r : "true"));
        }
        catch { }
    } return t; }
    function u(e) { if (!e)
        return; let [[t, a], ...s] = g(e), { domain: r, expires: i, httponly: o, maxage: l, path: n, samesite: d, secure: c, partitioned: u, priority: h } = Object.fromEntries(s.map(([e, t]) => [e.toLowerCase().replace(/-/g, ""), t])); {
        var f, m, x = { name: t, value: decodeURIComponent(a), domain: r, ...i && { expires: new Date(i) }, ...o && { httpOnly: true }, ..."string" == typeof l && { maxAge: Number(l) }, path: n, ...d && { sameSite: p.includes(f = (f = d).toLowerCase()) ? f : undefined }, ...c && { secure: true }, ...h && { priority: b.includes(m = (m = h).toLowerCase()) ? m : undefined }, ...u && { partitioned: true } };
        let e = {};
        for (let t in x)
            x[t] && (e[t] = x[t]);
        return e;
    } }
    t.exports = ((e, t, a) => { if (t && "object" == typeof t || "function" == typeof t)
        for (let l of i(t))
            o.call(e, l) || undefined === l || s(e, l, { get: () => t[l], enumerable: !(a = r(t, l)) || a.enumerable }); return e; })(s({}, "__esModule", { value: true }), l);
    var p = ["strict", "lax", "none"], b = ["low", "medium", "high"], h = class {
        constructor(e) { this._parsed = new Map; this._headers = e; const t = e.get("cookie"); if (t)
            for (const [e, a] of g(t))
                this._parsed.set(e, { name: e, value: a }); }
        [Symbol.iterator]() { return this._parsed[Symbol.iterator](); }
        get size() { return this._parsed.size; }
        get(...e) { let t = "string" == typeof e[0] ? e[0] : e[0].name; return this._parsed.get(t); }
        getAll(...e) { var t; let a = Array.from(this._parsed); if (!e.length)
            return a.map(([e, t]) => t); let s = "string" == typeof e[0] ? e[0] : null == (t = e[0]) ? undefined : t.name; return a.filter(([e]) => e === s).map(([e, t]) => t); }
        has(e) { return this._parsed.has(e); }
        set(...e) { let [t, a] = 1 === e.length ? [e[0].name, e[0].value] : e, s = this._parsed; s.set(t, { name: t, value: a }); this._headers.set("cookie", Array.from(s).map(([e, t]) => c(t)).join("; ")); return this; }
        delete(e) { let t = this._parsed, a = Array.isArray(e) ? e.map(e => t.delete(e)) : t.delete(e); this._headers.set("cookie", Array.from(t).map(([e, t]) => c(t)).join("; ")); return a; }
        clear() { this.delete(Array.from(this._parsed.keys())); return this; }
        [Symbol.for("edge-runtime.inspect.custom")]() { return `RequestCookies ${JSON.stringify(Object.fromEntries(this._parsed))}`; }
        toString() { return [...this._parsed.values()].map(e => `${e.name}=${encodeURIComponent(e.value)}`).join("; "); }
    }, f = class {
        constructor(e) { var t, a, s; this._parsed = new Map; this._headers = e; const r = null != (s = null != (a = null == (t = e.getSetCookie) ? undefined : t.call(e)) ? a : e.get("set-cookie")) ? s : []; for (const e of Array.isArray(r) ? r : function (e) { if (!e)
            return []; var t, a, s, r, i, o = [], l = 0; function n() { for (; l < e.length && /\s/.test(e.charAt(l));)
            l += 1; return l < e.length; } for (; l < e.length;) {
            for (t = l, i = false; n();)
                if ("," === (a = e.charAt(l))) {
                    for (s = l, l += 1, n(), r = l; l < e.length && "=" !== (a = e.charAt(l)) && ";" !== a && "," !== a;)
                        l += 1;
                    l < e.length && "=" === e.charAt(l) ? (i = true, l = r, o.push(e.substring(t, s)), t = l) : l = s + 1;
                }
                else
                    l += 1;
            if ((!i || l >= e.length)) {
                o.push(e.substring(t, e.length));
            }
        } return o; }(r)) {
            const t = u(e);
            if (t) {
                this._parsed.set(t.name, t);
            }
        } }
        get(...e) { let t = "string" == typeof e[0] ? e[0] : e[0].name; return this._parsed.get(t); }
        getAll(...e) { var t; let a = Array.from(this._parsed.values()); if (!e.length)
            return a; let s = "string" == typeof e[0] ? e[0] : null == (t = e[0]) ? undefined : t.name; return a.filter(e => e.name === s); }
        has(e) { return this._parsed.has(e); }
        set(...e) { let [t, a, s] = 1 === e.length ? [e[0].name, e[0].value, e[0]] : e, r = this._parsed; r.set(t, function (e = { name: "", value: "" }) { "number" == typeof e.expires && (e.expires = new Date(e.expires)); e.maxAge && (e.expires = new Date(Date.now() + 1e3 * e.maxAge)); (null === e.path || undefined === e.path) && (e.path = "/"); return e; }({ name: t, value: a, ...s })); (function (e, t) { for (let [, a] of (t.delete("set-cookie"), e)) {
            let e = c(a);
            t.append("set-cookie", e);
        } })(r, this._headers); return this; }
        delete(...e) { let [t, a] = "string" == typeof e[0] ? [e[0]] : [e[0].name, e[0]]; return this.set({ ...a, name: t, value: "", expires: new Date(0) }); }
        [Symbol.for("edge-runtime.inspect.custom")]() { return `ResponseCookies ${JSON.stringify(Object.fromEntries(this._parsed))}`; }
        toString() { return [...this._parsed.values()].map(c).join("; "); }
    };
};
