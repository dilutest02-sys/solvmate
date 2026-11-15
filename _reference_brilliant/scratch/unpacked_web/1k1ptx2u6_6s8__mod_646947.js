// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 646947
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { RouteAnnouncer: function () { return c; }, default: function () { return d; } };
    for (var o in n)
        Object.defineProperty(r, o, { enumerable: true, get: n[o] });
    let a = e.r(840769), i = e.r(566806), l = a._(e.r(130197)), s = e.r(647820), u = { border: 0, clip: "rect(0 0 0 0)", height: "1px", margin: "-1px", overflow: "hidden", padding: 0, position: "absolute", top: 0, width: "1px", whiteSpace: "nowrap", wordWrap: "normal" }, c = () => { let { asPath: e } = (0, s.useRouter)(), [t, r] = l.default.useState(""), n = l.default.useRef(e); l.default.useEffect(() => { if (n.current !== e)
        if (n.current = e, document.title)
            r(document.title);
        else {
            let t = document.querySelector("h1");
            r((t?.innerText ?? t?.textContent) || e);
        } }, [e]); return (0, i.jsx)("p", { "aria-live": "assertive", id: "__next-route-announcer__", role: "alert", style: u, children: t }); }, d = c;
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
