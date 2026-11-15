// Chunk: 0iucou8z59vyq.js
// Module IDs: 410981
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "setAttributesFromProps", { enumerable: true, get: function () { return i; } });
    let a = { acceptCharset: "accept-charset", className: "class", htmlFor: "for", httpEquiv: "http-equiv", noModule: "noModule" }, n = ["onLoad", "onReady", "dangerouslySetInnerHTML", "children", "onError", "strategy", "stylesheets"];
    function o(e) { return ["async", "defer", "noModule"].includes(e); }
    function i(e, t) { for (let [r, i] of Object.entries(t)) {
        if (!t.hasOwnProperty(r) || n.includes(r) || undefined === i)
            continue;
        let s = a[r] || r.toLowerCase();
        "SCRIPT" === e.tagName && o(s) ? e[s] = !!i : e.setAttribute(s, String(i));
        if ((false === i || "SCRIPT" === e.tagName && o(s) && (!i || "false" === i))) {
            (e.setAttribute(s, ""), e.removeAttribute(s));
        }
    } }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
