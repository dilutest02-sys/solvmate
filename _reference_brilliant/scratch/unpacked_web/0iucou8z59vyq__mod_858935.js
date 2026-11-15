// Chunk: 0iucou8z59vyq.js
// Module IDs: 858935
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "getPathMatch", { enumerable: true, get: function () { return n; } });
    let a = e.r(427778);
    function n(e, t) { let r = [], n = (0, a.pathToRegexp)(e, r, { delimiter: "/", sensitive: "boolean" == typeof t?.sensitive && t.sensitive, strict: t?.strict }), o = (0, a.regexpToFunction)(t?.regexModifier ? new RegExp(t.regexModifier(n.source), n.flags) : n, r); return (e, a) => { if ("string" != typeof e)
        return false; let n = o(e); if (!n)
        return false; if (t?.removeUnnamedParams)
        for (let e of r)
            "number" == typeof e.name && delete n.params[e.name]; return { ...a, ...n.params }; }; }
};
