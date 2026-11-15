// Chunk: 0xl4_q3xpb6i6.js
// Module IDs: 757649, 166917
const moduleFactory = e => {
    "use strict";
    var t = e.i(703136), s = e.i(817030), a = e.i(283331), r = e.i(19519);
    function i(e, t) { (0, r.default)(2, arguments); var i = (0, a.default)(e), n = (0, a.default)(t); return Math.round((i.getTime() - (0, s.default)(i) - (n.getTime() - (0, s.default)(n))) / 864e5); }
    function n(e, t) { var s = e.getFullYear() - t.getFullYear() || e.getMonth() - t.getMonth() || e.getDate() - t.getDate() || e.getHours() - t.getHours() || e.getMinutes() - t.getMinutes() || e.getSeconds() - t.getSeconds() || e.getMilliseconds() - t.getMilliseconds(); return s < 0 ? -1 : s > 0 ? 1 : s; }
    e.s(["default", 0, i], 166917);
    e.s(["default", 0, function (e, s) { (0, r.default)(2, arguments); var a = (0, t.default)(e), o = (0, t.default)(s), l = n(a, o), d = Math.abs(i(a, o)); a.setDate(a.getDate() - l * d); var c = Number(n(a, o) === -l), u = l * (d - c); return 0 === u ? 0 : u; }], 757649);
};
