// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 811170
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "Portal", { enumerable: true, get: function () { return a; } });
    let n = e.r(130197), o = e.r(473832), a = ({ children: e, type: t }) => { let [r, a] = (0, n.useState)(null); (0, n.useEffect)(() => { let e = document.createElement(t); document.body.appendChild(e); a(e); return () => { document.body.removeChild(e); }; }, [t]); return r ? (0, o.createPortal)(e, r) : null; };
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
