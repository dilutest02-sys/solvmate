// Chunk: 102nl_iqz3yf4.js
// Module IDs: 921175
const moduleFactory = t => {
    "use strict";
    var e = ["D", "DD"], n = ["YY", "YYYY"];
    t.s(["isProtectedDayOfYearToken", 0, function (t) { return -1 !== e.indexOf(t); }, "isProtectedWeekYearToken", 0, function (t) { return -1 !== n.indexOf(t); }, "throwProtectedError", 0, function (t, e, n) { if ("YYYY" === t)
            throw RangeError("Use `yyyy` instead of `YYYY` (in `".concat(e, "`) for formatting years to the input `").concat(n, "`; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md")); if ("YY" === t)
            throw RangeError("Use `yy` instead of `YY` (in `".concat(e, "`) for formatting years to the input `").concat(n, "`; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md")); if ("D" === t)
            throw RangeError("Use `d` instead of `D` (in `".concat(e, "`) for formatting days of the month to the input `").concat(n, "`; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md")); if ("DD" === t)
            throw RangeError("Use `dd` instead of `DD` (in `".concat(e, "`) for formatting days of the month to the input `").concat(n, "`; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md")); }]);
};
