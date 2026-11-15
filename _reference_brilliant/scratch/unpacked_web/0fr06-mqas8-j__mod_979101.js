// Chunk: 0fr06-mqas8-j.js
// Module IDs: 979101
const moduleFactory = e => {
    "use strict";
    var r = e.i(165807), o = e.i(130197), a = e.i(597413), s = e.i(999540);
    function l(e) { var r = (0, s.default)(), a = r.formatMessage, l = r.textComponent, n = undefined === l ? o.Fragment : l, t = e.id, c = e.description, i = e.defaultMessage, p = e.values, d = e.children, g = e.tagName, u = undefined === g ? n : g, b = a({ id: t, description: c, defaultMessage: i }, p, { ignoreTag: e.ignoreTag }); return "function" == typeof d ? d(Array.isArray(b) ? b : [b]) : u ? o.createElement(u, null, o.Children.toArray(b)) : o.createElement(o.Fragment, null, b); }
    l.displayName = "FormattedMessage";
    var n = o.memo(l, function (e, o) { var s = e.values, l = (0, r.__rest)(e, ["values"]), n = o.values, t = (0, r.__rest)(o, ["values"]); return (0, a.shallowEqual)(n, s) && (0, a.shallowEqual)(l, t); });
    n.displayName = "MemoizedFormattedMessage";
    e.s(["default", 0, n]);
};
