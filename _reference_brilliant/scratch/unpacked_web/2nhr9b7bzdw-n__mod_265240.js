// Chunk: 2nhr9b7bzdw-n.js
// Module IDs: 265240
const moduleFactory = (e, t, r) => {
    "use strict";
    var n = Object.defineProperty, i = Object.getOwnPropertyDescriptor, a = Object.getOwnPropertyNames, s = Object.prototype.hasOwnProperty, o = {}, l = { RequestCookies: () => m, ResponseCookies: () => h, parseCookie: () => d, parseSetCookie: () => p, stringifyCookie: () => c };
    for (var u in l)
        n(o, u, { get: l[u], enumerable: true });
    function c(e) { var t; let r = ["path" in e && e.path && `Path=${e.path}`, "expires" in e && (e.expires || 0 === e.expires) && `Expires=${("number" == typeof e.expires ? new Date(e.expires) : e.expires).toUTCString()}`, "maxAge" in e && "number" == typeof e.maxAge && `Max-Age=${e.maxAge}`, "domain" in e && e.domain && `Domain=${e.domain}`, "secure" in e && e.secure && "Secure", "httpOnly" in e && e.httpOnly && "HttpOnly", "sameSite" in e && e.sameSite && `SameSite=${e.sameSite}`, "partitioned" in e && e.partitioned && "Partitioned", "priority" in e && e.priority && `Priority=${e.priority}`].filter(Boolean), n = `${e.name}=${encodeURIComponent(null != (t = e.value) ? t : "")}`; return 0 === r.length ? n : `${n}; ${r.join("; ")}`; }
    function d(e) { let t = new Map; for (let r of e.split(/; */)) {
        if (!r)
            continue;
        let e = r.indexOf("=");
        if (-1 === e) {
            t.set(r, "true");
            continue;
        }
        let [n, i] = [r.slice(0, e), r.slice(e + 1)];
        try {
            t.set(n, decodeURIComponent(null != i ? i : "true"));
        }
        catch { }
    } return t; }
    function p(e) { if (!e)
        return; let [[t, r], ...n] = d(e), { domain: i, expires: a, httponly: s, maxage: o, path: l, samesite: u, secure: c, partitioned: p, priority: m } = Object.fromEntries(n.map(([e, t]) => [e.toLowerCase().replace(/-/g, ""), t])); {
        var h, y, v = { name: t, value: decodeURIComponent(r), domain: i, ...a && { expires: new Date(a) }, ...s && { httpOnly: true }, ..."string" == typeof o && { maxAge: Number(o) }, path: l, ...u && { sameSite: g.includes(h = (h = u).toLowerCase()) ? h : undefined }, ...c && { secure: true }, ...m && { priority: f.includes(y = (y = m).toLowerCase()) ? y : undefined }, ...p && { partitioned: true } };
        let e = {};
        for (let t in v)
            v[t] && (e[t] = v[t]);
        return e;
    } }
    t.exports = ((e, t, r) => { if (t && "object" == typeof t || "function" == typeof t)
        for (let o of a(t))
            s.call(e, o) || undefined === o || n(e, o, { get: () => t[o], enumerable: !(r = i(t, o)) || r.enumerable }); return e; })(n({}, "__esModule", { value: true }), o);
    var g = ["strict", "lax", "none"], f = ["low", "medium", "high"], m = class {
        constructor(e) { this._parsed = new Map; this._headers = e; const t = e.get("cookie"); if (t)
            for (const [e, r] of d(t))
                this._parsed.set(e, { name: e, value: r }); }
        [Symbol.iterator]() { return this._parsed[Symbol.iterator](); }
        get size() { return this._parsed.size; }
        get(...e) { let t = "string" == typeof e[0] ? e[0] : e[0].name; return this._parsed.get(t); }
        getAll(...e) { var t; let r = Array.from(this._parsed); if (!e.length)
            return r.map(([e, t]) => t); let n = "string" == typeof e[0] ? e[0] : null == (t = e[0]) ? undefined : t.name; return r.filter(([e]) => e === n).map(([e, t]) => t); }
        has(e) { return this._parsed.has(e); }
        set(...e) { let [t, r] = 1 === e.length ? [e[0].name, e[0].value] : e, n = this._parsed; n.set(t, { name: t, value: r }); this._headers.set("cookie", Array.from(n).map(([e, t]) => c(t)).join("; ")); return this; }
        delete(e) { let t = this._parsed, r = Array.isArray(e) ? e.map(e => t.delete(e)) : t.delete(e); this._headers.set("cookie", Array.from(t).map(([e, t]) => c(t)).join("; ")); return r; }
        clear() { this.delete(Array.from(this._parsed.keys())); return this; }
        [Symbol.for("edge-runtime.inspect.custom")]() { return `RequestCookies ${JSON.stringify(Object.fromEntries(this._parsed))}`; }
        toString() { return [...this._parsed.values()].map(e => `${e.name}=${encodeURIComponent(e.value)}`).join("; "); }
    }, h = class {
        constructor(e) { var t, r, n; this._parsed = new Map; this._headers = e; const i = null != (n = null != (r = null == (t = e.getSetCookie) ? undefined : t.call(e)) ? r : e.get("set-cookie")) ? n : []; for (const e of Array.isArray(i) ? i : function (e) { if (!e)
            return []; var t, r, n, i, a, s = [], o = 0; function l() { for (; o < e.length && /\s/.test(e.charAt(o));)
            o += 1; return o < e.length; } for (; o < e.length;) {
            for (t = o, a = false; l();)
                if ("," === (r = e.charAt(o))) {
                    for (n = o, o += 1, l(), i = o; o < e.length && "=" !== (r = e.charAt(o)) && ";" !== r && "," !== r;)
                        o += 1;
                    o < e.length && "=" === e.charAt(o) ? (a = true, o = i, s.push(e.substring(t, n)), t = o) : o = n + 1;
                }
                else
                    o += 1;
            if ((!a || o >= e.length)) {
                s.push(e.substring(t, e.length));
            }
        } return s; }(i)) {
            const t = p(e);
            if (t) {
                this._parsed.set(t.name, t);
            }
        } }
        get(...e) { let t = "string" == typeof e[0] ? e[0] : e[0].name; return this._parsed.get(t); }
        getAll(...e) { var t; let r = Array.from(this._parsed.values()); if (!e.length)
            return r; let n = "string" == typeof e[0] ? e[0] : null == (t = e[0]) ? undefined : t.name; return r.filter(e => e.name === n); }
        has(e) { return this._parsed.has(e); }
        set(...e) { let [t, r, n] = 1 === e.length ? [e[0].name, e[0].value, e[0]] : e, i = this._parsed; i.set(t, function (e = { name: "", value: "" }) { "number" == typeof e.expires && (e.expires = new Date(e.expires)); e.maxAge && (e.expires = new Date(Date.now() + 1e3 * e.maxAge)); (null === e.path || undefined === e.path) && (e.path = "/"); return e; }({ name: t, value: r, ...n })); (function (e, t) { for (let [, r] of (t.delete("set-cookie"), e)) {
            let e = c(r);
            t.append("set-cookie", e);
        } })(i, this._headers); return this; }
        delete(...e) { let [t, r] = "string" == typeof e[0] ? [e[0]] : [e[0].name, e[0]]; return this.set({ ...r, name: t, value: "", expires: new Date(0) }); }
        [Symbol.for("edge-runtime.inspect.custom")]() { return `ResponseCookies ${JSON.stringify(Object.fromEntries(this._parsed))}`; }
        toString() { return [...this._parsed.values()].map(c).join("; "); }
    };
};
