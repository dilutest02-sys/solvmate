// Chunk: 0e76f5cmot_jh.js
// Module IDs: 31388
const moduleFactory = e => {
    "use strict";
    var t, r, a, n, o = e.i(165807), i = e.i(130197), l = e.i(999540);
    (t = a || (a = {})).formatDate = "FormattedDate";
    t.formatTime = "FormattedTime";
    t.formatNumber = "FormattedNumber";
    t.formatList = "FormattedList";
    t.formatDisplayName = "FormattedDisplayName";
    (r = n || (n = {})).formatDate = "FormattedDateParts";
    r.formatTime = "FormattedTimeParts";
    r.formatNumber = "FormattedNumberParts";
    r.formatList = "FormattedListParts";
    var s = function (e) { var t = (0, l.default)(), r = e.value, a = e.children, n = (0, o.__rest)(e, ["value", "children"]); return a(t.formatNumberToParts(r, n)); };
    s.displayName = "FormattedNumberParts";
    s.displayName = "FormattedNumberParts";
    e.s(["createFormattedComponent", 0, function (e) { var t = function (t) { var r = (0, l.default)(), a = t.value, n = t.children, s = (0, o.__rest)(t, ["value", "children"]), u = r[e](a, s); if ("function" == typeof n)
            return n(u); var c = r.textComponent || i.Fragment; return i.createElement(c, null, u); }; t.displayName = a[e]; return t; }, "createFormattedDateTimePartsComponent", 0, function (e) { var t = function (t) { var r = (0, l.default)(), a = t.value, n = t.children, i = (0, o.__rest)(t, ["value", "children"]), s = "string" == typeof a ? new Date(a || 0) : a; return n("formatDate" === e ? r.formatDateToParts(s, i) : r.formatTimeToParts(s, i)); }; t.displayName = n[e]; return t; }]);
};
