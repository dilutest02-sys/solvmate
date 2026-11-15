// Chunk: 3ed_ci9jz6yw0.js
// Module IDs: 552833
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(951301), o = e.i(338124), r = e.i(399294), a = e.i(387592);
    let i = new Map([["select", "listbox"], ["combobox", "listbox"], ["label", false]]);
    e.s(["useRole", 0, function (e, s = {}) { let l = "rootStore" in e ? e.rootStore : e, u = l.useState("open"), p = l.useState("floatingId"), d = l.useState("domReferenceElement"), c = l.useState("floatingElement"), { role: g = "dialog" } = s, m = (0, n.useId)(), f = d?.id || m, S = t.useMemo(() => (0, o.getFloatingFocusElement)(c)?.id || p, [c, p]), v = i.get(g) ?? g, x = null != (0, r.useFloatingParentNodeId)(), C = t.useMemo(() => "tooltip" === v || "label" === g ? a.EMPTY_OBJECT : { "aria-haspopup": "alertdialog" === v ? "dialog" : v, "aria-expanded": "false", ..."listbox" === v && { role: "combobox" }, ..."menu" === v && x && { role: "menuitem" }, ..."select" === g && { "aria-autocomplete": "none" }, ..."combobox" === g && { "aria-autocomplete": "list" } }, [v, x, g]), E = t.useMemo(() => "tooltip" === v || "label" === g ? { [`aria-${"label" === g ? "labelledby" : "describedby"}`]: u ? S : undefined } : { ...C, "aria-expanded": u ? "true" : "false", "aria-controls": u ? S : undefined, ..."menu" === v && { id: f } }, [v, S, u, f, g, C]), h = t.useMemo(() => { let e = { id: S, ...v && { role: v } }; return "tooltip" === v || "label" === g ? e : { ...e, ..."menu" === v && { "aria-labelledby": f } }; }, [v, S, f, g]), b = t.useCallback(({ active: e, selected: t }) => { let n = { role: "option", ...e && { id: `${S}-fui-option` } }; switch (g) {
            case "select":
            case "combobox": return { ...n, "aria-selected": t };
        } return {}; }, [S, g]); return t.useMemo(() => ({ reference: E, floating: h, item: b, trigger: C }), [E, h, C, b]); }]);
};
