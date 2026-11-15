// Chunk: 0fr06-mqas8-j.js
// Module IDs: 758001
const moduleFactory = e => {
    "use strict";
    var r = e.i(21555), o = e.i(155641), a = e.i(185322);
    e.i(622015);
    var s = e.i(252333), l = e.i(320585), n = e.i(813172);
    e.s(["debugBgColor", 0, function ({ color: e, debugMode: r }) { return "off" === r ? {} : { backgroundColor: l.token.var(`colors.${e}`) }; }, "debugInsetShadow", 0, function ({ color: e, debugMode: r, width: o = 2 }) { if ("off" === r)
            return { style: undefined, styles: {} }; let a = l.token.var(`colors.${e}`), s = `${o / 2}px`; return { style: { boxShadow: `inset 0 0 0 ${s} ${a}, 0 0 0 ${s} ${a}` }, styles: {} }; }, "debugOutline", 0, function ({ color: e, debugMode: r }) { return "off" === r ? { style: undefined, styles: {} } : { style: (0, n.styleWithCssVars)({ "--debug-outline-color": l.token.var(`colors.${e}`) }), styles: s.css.raw({ outlineColor: "var(--debug-outline-color)", outlineStyle: "solid", outlineWidth: "1px" }) }; }, "useDebugMode", 0, function () { let e = (0, a.useRouter)(); switch ((0, o.default)((0, r.default)(e.query.debugMode))) {
            case "placeholder": return "placeholder";
            case "outline": return "outline";
            default: return "off";
        } }]);
};
