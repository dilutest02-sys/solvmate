// Chunk: 102nl_iqz3yf4.js
// Module IDs: 602512, 28467, 841296, 336055, 245432, 348070, 592933
const moduleFactory = t => {
    "use strict";
    var e = t.i(562115), n = t.i(19519), r = t.i(703136);
    t.s(["default", 0, function (t) { (0, n.default)(1, arguments); return (!!function (t) { (0, n.default)(1, arguments); return t instanceof Date || "object" === (0, e.default)(t) && "[object Date]" === Object.prototype.toString.call(t); }(t) || "number" == typeof t) && !isNaN(Number((0, r.default)(t))); }], 602512);
    var a = t.i(560623);
    function i(t, e) { (0, n.default)(2, arguments); return new Date((0, r.default)(t).getTime() + (0, a.default)(e)); }
    function o(t) { (0, n.default)(1, arguments); var e = (0, r.default)(t), a = e.getUTCDay(); e.setUTCDate(e.getUTCDate() - (7 * (a < 1) + a - 1)); e.setUTCHours(0, 0, 0, 0); return e; }
    function u(t) { (0, n.default)(1, arguments); var e = (0, r.default)(t), a = e.getUTCFullYear(), i = new Date(0); i.setUTCFullYear(a + 1, 0, 4); i.setUTCHours(0, 0, 0, 0); var u = o(i), s = new Date(0); s.setUTCFullYear(a, 0, 4); s.setUTCHours(0, 0, 0, 0); var l = o(s); return e.getTime() >= u.getTime() ? a + 1 : e.getTime() >= l.getTime() ? a : a - 1; }
    t.s(["default", 0, i], 28467);
    t.s(["default", 0, function (t, e) { (0, n.default)(2, arguments); return i(t, -(0, a.default)(e)); }], 841296);
    t.s(["default", 0, function (t) { (0, n.default)(1, arguments); var e = (0, r.default)(t), a = e.getTime(); e.setUTCMonth(0, 1); e.setUTCHours(0, 0, 0, 0); return Math.floor((a - e.getTime()) / 864e5) + 1; }], 336055);
    t.s(["default", 0, o], 245432);
    t.s(["default", 0, u], 348070);
    t.s(["default", 0, function (t) { (0, n.default)(1, arguments); var e = (0, r.default)(t); return Math.round((o(e).getTime() - (function (t) { (0, n.default)(1, arguments); var e = u(t), r = new Date(0); r.setUTCFullYear(e, 0, 4); r.setUTCHours(0, 0, 0, 0); return o(r); })(e).getTime()) / 6048e5) + 1; }], 592933);
};
