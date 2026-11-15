// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 75986
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { default: function () { return l; }, isEqualNode: function () { return i; } };
    for (var o in n)
        Object.defineProperty(r, o, { enumerable: true, get: n[o] });
    let a = e.r(410981);
    function i(e, t) { if (e instanceof HTMLElement && t instanceof HTMLElement) {
        let r = t.getAttribute("nonce");
        if (r && !e.getAttribute("nonce")) {
            let n = t.cloneNode(true);
            n.setAttribute("nonce", "");
            n.nonce = r;
            return r === e.nonce && e.isEqualNode(n);
        }
    } return e.isEqualNode(t); }
    function l() { return { mountedInstances: new Set, updateHead: e => { let t = {}; e.forEach(e => { if ("link" === e.type && e.props["data-optimized-fonts"])
            if (document.querySelector(`style[data-href="${e.props["data-href"]}"]`))
                return;
            else
                e.props.href = e.props["data-href"], e.props["data-href"] = undefined; let r = t[e.type] || []; r.push(e); t[e.type] = r; }); let r = t.title ? t.title[0] : null, n = ""; if (r) {
            let { children: e } = r.props;
            n = "string" == typeof e ? e : Array.isArray(e) ? e.join("") : "";
        } if (n !== document.title) {
            (document.title = n);
        } ["meta", "base", "link", "style", "script"].forEach(e => { !function (e, t) { let r = document.querySelector("head"); if (!r)
            return; let n = new Set(r.querySelectorAll(`${e}[data-next-head]`)); if ("meta" === e) {
            let e = r.querySelector("meta[charset]");
            if (null !== e) {
                n.add(e);
            }
        } let o = []; for (let e = 0; e < t.length; e++) {
            let r = function ({ type: e, props: t }) { let r = document.createElement(e); (0, a.setAttributesFromProps)(r, t); let { children: n, dangerouslySetInnerHTML: o } = t; o ? r.innerHTML = o.__html || "" : n && (r.textContent = "string" == typeof n ? n : Array.isArray(n) ? n.join("") : ""); return r; }(t[e]);
            r.setAttribute("data-next-head", "");
            let l = true;
            for (let e of n)
                if (i(e, r)) {
                    n.delete(e);
                    l = false;
                    break;
                }
            if (l) {
                o.push(r);
            }
        } for (let e of n)
            e.parentNode?.removeChild(e); for (let e of o)
            "meta" === e.tagName.toLowerCase() && null !== e.getAttribute("charset") && r.prepend(e), r.appendChild(e); }(e, t[e] || []); }); } }; }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
