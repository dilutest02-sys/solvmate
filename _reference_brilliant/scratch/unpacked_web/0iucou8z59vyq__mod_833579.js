// Chunk: 0iucou8z59vyq.js
// Module IDs: 833579
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var a = { default: function () { return b; }, handleClientScriptLoad: function () { return g; }, initScriptLoader: function () { return y; } };
    for (var n in a)
        Object.defineProperty(r, n, { enumerable: true, get: a[n] });
    let o = e.r(840769), i = e.r(127851), s = e.r(566806), l = o._(e.r(473832)), u = i._(e.r(130197)), c = e.r(881574), h = e.r(410981), d = e.r(994962), f = e.r(259947), p = new Map, m = new Set, _ = e => { let { src: t, id: r, onLoad: a = () => { }, onReady: n = null, dangerouslySetInnerHTML: o, children: i = "", strategy: s = "afterInteractive", onError: u, stylesheets: c } = e, d = r || t; if (d && m.has(d))
        return; if (p.has(t)) {
        m.add(d);
        p.get(t).then(a, u);
        return;
    } let f = () => { if (n) {
        n();
    } m.add(d); }, _ = document.createElement("script"), g = new Promise((e, t) => { _.addEventListener("load", function (t) { e(); if (a) {
        a.call(this, t);
    } f(); }); _.addEventListener("error", function (e) { t(e); }); }).catch(function (e) { if (u) {
        u(e);
    } }); o ? (_.innerHTML = o.__html || "", f()) : i ? (_.textContent = "string" == typeof i ? i : Array.isArray(i) ? i.join("") : "", f()) : t && (_.src = t, p.set(t, g)); (0, h.setAttributesFromProps)(_, e); if ("worker" === s) {
        _.setAttribute("type", "text/partytown");
    } _.setAttribute("data-nscript", s); if (c) {
        (e => { if (l.default.preinit)
            return e.forEach(e => { l.default.preinit(e, { as: "style" }); }); if ("u" > typeof window) {
            let t = document.head;
            e.forEach(e => { let r = document.createElement("link"); r.type = "text/css"; r.rel = "stylesheet"; r.href = e; t.appendChild(r); });
        } })(c);
    } document.body.appendChild(_); };
    function g(e) { let { strategy: t = "afterInteractive" } = e; "lazyOnload" === t ? window.addEventListener("load", () => { (0, d.requestIdleCallback)(() => _(e)); }) : _(e); }
    function y(e) { e.forEach(g); [...document.querySelectorAll('[data-nscript="beforeInteractive"]'), ...document.querySelectorAll('[data-nscript="beforePageRender"]')].forEach(e => { let t = e.id || e.getAttribute("src"); m.add(t); }); }
    function P(e) { let { id: t, src: r = "", onLoad: a = () => { }, onReady: n = null, strategy: o = "afterInteractive", onError: i, stylesheets: h, ...p } = e, { updateScripts: g, scripts: y, getIsSsr: P, appDir: b, nonce: v } = (0, u.useContext)(c.HeadManagerContext); v = p.nonce || v; let E = (0, u.useRef)(false); (0, u.useEffect)(() => { let e = t || r; E.current || (n && e && m.has(e) && n(), E.current = true); }, [n, t, r]); let O = (0, u.useRef)(false); if ((0, u.useEffect)(() => { if (!O.current) {
        if ("afterInteractive" === o)
            _(e);
        else
            "lazyOnload" === o && ("complete" === document.readyState ? (0, d.requestIdleCallback)(() => _(e)) : window.addEventListener("load", () => { (0, d.requestIdleCallback)(() => _(e)); }));
        O.current = true;
    } }, [e, o]), ("beforeInteractive" === o || "worker" === o) && (g ? (y[o] = (y[o] || []).concat([{ id: t, src: r, onLoad: a, onReady: n, onError: i, ...p, nonce: v }]), g(y)) : P && P() ? m.add(t || r) : P && !P() && _({ ...e, nonce: v })), b) {
        if (h && h.forEach(e => { l.default.preinit(e, { as: "style" }); }), "beforeInteractive" === o)
            if (!r)
                return p.dangerouslySetInnerHTML && (p.children = p.dangerouslySetInnerHTML.__html, delete p.dangerouslySetInnerHTML), (0, s.jsx)("script", { nonce: v, dangerouslySetInnerHTML: { __html: `(self.__next_s=self.__next_s||[]).push(${(0, f.htmlEscapeJsonString)(JSON.stringify([0, { ...p, id: t }]))})` } });
            else
                return l.default.preload(r, p.integrity ? { as: "script", integrity: p.integrity, nonce: v, crossOrigin: p.crossOrigin } : { as: "script", nonce: v, crossOrigin: p.crossOrigin }), (0, s.jsx)("script", { nonce: v, dangerouslySetInnerHTML: { __html: `(self.__next_s=self.__next_s||[]).push(${(0, f.htmlEscapeJsonString)(JSON.stringify([r, { ...p, id: t }]))})` } });
        if ("afterInteractive" === o && r) {
            l.default.preload(r, p.integrity ? { as: "script", integrity: p.integrity, nonce: v, crossOrigin: p.crossOrigin } : { as: "script", nonce: v, crossOrigin: p.crossOrigin });
        }
    } return null; }
    Object.defineProperty(P, "__nextScript", { value: true });
    let b = P;
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
