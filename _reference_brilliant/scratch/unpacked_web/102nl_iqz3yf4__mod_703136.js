// Chunk: 102nl_iqz3yf4.js
// Module IDs: 703136
const moduleFactory = t => {
    "use strict";
    var e = t.i(562115), n = t.i(19519);
    t.s(["default", 0, function (t) { (0, n.default)(1, arguments); var r = Object.prototype.toString.call(t); return t instanceof Date || "object" === (0, e.default)(t) && "[object Date]" === r ? new Date(t.getTime()) : "number" == typeof t || "[object Number]" === r ? new Date(t) : (("string" == typeof t || "[object String]" === r) && "u" > typeof console && (console.warn("Starting with v2.0.0-beta.1 date-fns doesn't accept strings as date arguments. Please use `parseISO` to parse strings. See: https://github.com/date-fns/date-fns/blob/master/docs/upgradeGuide.md#string-arguments"), console.warn(Error().stack)), new Date(NaN)); }]);
};
