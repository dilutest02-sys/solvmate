// Chunk: 102nl_iqz3yf4.js
// Module IDs: 750047, 401627, 729242, 270205, 334548
const moduleFactory = t => {
    "use strict";
    var e = t.i(336055), n = t.i(592933), r = t.i(348070), a = t.i(703136), i = t.i(19519), o = t.i(560623), u = t.i(484223);
    function s(t, e) { (0, i.default)(1, arguments); var n, r, s, l, d, c, f, h, m = (0, u.getDefaultOptions)(), g = (0, o.default)(null != (n = null != (r = null != (s = null != (l = null == e ? undefined : e.weekStartsOn) ? l : null == e || null == (d = e.locale) || null == (c = d.options) ? undefined : c.weekStartsOn) ? s : m.weekStartsOn) ? r : null == (f = m.locale) || null == (h = f.options) ? undefined : h.weekStartsOn) ? n : 0); if (!(g >= 0 && g <= 6))
        throw RangeError("weekStartsOn must be between 0 and 6 inclusively"); var w = (0, a.default)(t), b = w.getUTCDay(); w.setUTCDate(w.getUTCDate() - (7 * (b < g) + b - g)); w.setUTCHours(0, 0, 0, 0); return w; }
    function l(t, e) { (0, i.default)(1, arguments); var n, r, l, d, c, f, h, m, g = (0, a.default)(t), w = g.getUTCFullYear(), b = (0, u.getDefaultOptions)(), v = (0, o.default)(null != (n = null != (r = null != (l = null != (d = null == e ? undefined : e.firstWeekContainsDate) ? d : null == e || null == (c = e.locale) || null == (f = c.options) ? undefined : f.firstWeekContainsDate) ? l : b.firstWeekContainsDate) ? r : null == (h = b.locale) || null == (m = h.options) ? undefined : m.firstWeekContainsDate) ? n : 1); if (!(v >= 1 && v <= 7))
        throw RangeError("firstWeekContainsDate must be between 1 and 7 inclusively"); var y = new Date(0); y.setUTCFullYear(w + 1, 0, v); y.setUTCHours(0, 0, 0, 0); var p = s(y, e), T = new Date(0); T.setUTCFullYear(w, 0, v); T.setUTCHours(0, 0, 0, 0); var C = s(T, e); return g.getTime() >= p.getTime() ? w + 1 : g.getTime() >= C.getTime() ? w : w - 1; }
    function d(t, e) { (0, i.default)(1, arguments); var n = (0, a.default)(t); return Math.round((s(n, e).getTime() - (function (t, e) { (0, i.default)(1, arguments); var n, r, a, d, c, f, h, m, g = (0, u.getDefaultOptions)(), w = (0, o.default)(null != (n = null != (r = null != (a = null != (d = null == e ? undefined : e.firstWeekContainsDate) ? d : null == e || null == (c = e.locale) || null == (f = c.options) ? undefined : f.firstWeekContainsDate) ? a : g.firstWeekContainsDate) ? r : null == (h = g.locale) || null == (m = h.options) ? undefined : m.firstWeekContainsDate) ? n : 1), b = l(t, e), v = new Date(0); v.setUTCFullYear(b, 0, w); v.setUTCHours(0, 0, 0, 0); return s(v, e); })(n, e).getTime()) / 6048e5) + 1; }
    function c(t, e) { for (var n = Math.abs(t).toString(); n.length < e;)
        n = "0" + n; return (t < 0 ? "-" : "") + n; }
    t.s(["default", 0, s], 401627);
    t.s(["default", 0, l], 729242);
    t.s(["default", 0, d], 270205);
    let f = function (t, e) { var n = t.getUTCFullYear(), r = n > 0 ? n : 1 - n; return c("yy" === e ? r % 100 : r, e.length); }, h = function (t, e) { var n = t.getUTCMonth(); return "M" === e ? String(n + 1) : c(n + 1, 2); }, m = function (t, e) { var n = e.length; return c(Math.floor(t.getUTCMilliseconds() * Math.pow(10, n - 3)), e.length); };
    function g(t, e) { var n = t > 0 ? "-" : "+", r = Math.abs(t), a = Math.floor(r / 60), i = r % 60; return 0 === i ? n + String(a) : n + String(a) + (e || "") + c(i, 2); }
    function w(t, e) { return t % 60 == 0 ? (t > 0 ? "-" : "+") + c(Math.abs(t) / 60, 2) : b(t, e); }
    function b(t, e) { var n = Math.abs(t); return (t > 0 ? "-" : "+") + c(Math.floor(n / 60), 2) + (e || "") + c(n % 60, 2); }
    t.s(["default", 0, { G: function (t, e, n) { var r = +(t.getUTCFullYear() > 0); switch (e) {
                case "G":
                case "GG":
                case "GGG": return n.era(r, { width: "abbreviated" });
                case "GGGGG": return n.era(r, { width: "narrow" });
                default: return n.era(r, { width: "wide" });
            } }, y: function (t, e, n) { if ("yo" === e) {
                var r = t.getUTCFullYear();
                return n.ordinalNumber(r > 0 ? r : 1 - r, { unit: "year" });
            } return f(t, e); }, Y: function (t, e, n, r) { var a = l(t, r), i = a > 0 ? a : 1 - a; return "YY" === e ? c(i % 100, 2) : "Yo" === e ? n.ordinalNumber(i, { unit: "year" }) : c(i, e.length); }, R: function (t, e) { return c((0, r.default)(t), e.length); }, u: function (t, e) { return c(t.getUTCFullYear(), e.length); }, Q: function (t, e, n) { var r = Math.ceil((t.getUTCMonth() + 1) / 3); switch (e) {
                case "Q": return String(r);
                case "QQ": return c(r, 2);
                case "Qo": return n.ordinalNumber(r, { unit: "quarter" });
                case "QQQ": return n.quarter(r, { width: "abbreviated", context: "formatting" });
                case "QQQQQ": return n.quarter(r, { width: "narrow", context: "formatting" });
                default: return n.quarter(r, { width: "wide", context: "formatting" });
            } }, q: function (t, e, n) { var r = Math.ceil((t.getUTCMonth() + 1) / 3); switch (e) {
                case "q": return String(r);
                case "qq": return c(r, 2);
                case "qo": return n.ordinalNumber(r, { unit: "quarter" });
                case "qqq": return n.quarter(r, { width: "abbreviated", context: "standalone" });
                case "qqqqq": return n.quarter(r, { width: "narrow", context: "standalone" });
                default: return n.quarter(r, { width: "wide", context: "standalone" });
            } }, M: function (t, e, n) { var r = t.getUTCMonth(); switch (e) {
                case "M":
                case "MM": return h(t, e);
                case "Mo": return n.ordinalNumber(r + 1, { unit: "month" });
                case "MMM": return n.month(r, { width: "abbreviated", context: "formatting" });
                case "MMMMM": return n.month(r, { width: "narrow", context: "formatting" });
                default: return n.month(r, { width: "wide", context: "formatting" });
            } }, L: function (t, e, n) { var r = t.getUTCMonth(); switch (e) {
                case "L": return String(r + 1);
                case "LL": return c(r + 1, 2);
                case "Lo": return n.ordinalNumber(r + 1, { unit: "month" });
                case "LLL": return n.month(r, { width: "abbreviated", context: "standalone" });
                case "LLLLL": return n.month(r, { width: "narrow", context: "standalone" });
                default: return n.month(r, { width: "wide", context: "standalone" });
            } }, w: function (t, e, n, r) { var a = d(t, r); return "wo" === e ? n.ordinalNumber(a, { unit: "week" }) : c(a, e.length); }, I: function (t, e, r) { var a = (0, n.default)(t); return "Io" === e ? r.ordinalNumber(a, { unit: "week" }) : c(a, e.length); }, d: function (t, e, n) { var r, a; return "do" === e ? n.ordinalNumber(t.getUTCDate(), { unit: "date" }) : (r = t, a = e, c(r.getUTCDate(), a.length)); }, D: function (t, n, r) { var a = (0, e.default)(t); return "Do" === n ? r.ordinalNumber(a, { unit: "dayOfYear" }) : c(a, n.length); }, E: function (t, e, n) { var r = t.getUTCDay(); switch (e) {
                case "E":
                case "EE":
                case "EEE": return n.day(r, { width: "abbreviated", context: "formatting" });
                case "EEEEE": return n.day(r, { width: "narrow", context: "formatting" });
                case "EEEEEE": return n.day(r, { width: "short", context: "formatting" });
                default: return n.day(r, { width: "wide", context: "formatting" });
            } }, e: function (t, e, n, r) { var a = t.getUTCDay(), i = (a - r.weekStartsOn + 8) % 7 || 7; switch (e) {
                case "e": return String(i);
                case "ee": return c(i, 2);
                case "eo": return n.ordinalNumber(i, { unit: "day" });
                case "eee": return n.day(a, { width: "abbreviated", context: "formatting" });
                case "eeeee": return n.day(a, { width: "narrow", context: "formatting" });
                case "eeeeee": return n.day(a, { width: "short", context: "formatting" });
                default: return n.day(a, { width: "wide", context: "formatting" });
            } }, c: function (t, e, n, r) { var a = t.getUTCDay(), i = (a - r.weekStartsOn + 8) % 7 || 7; switch (e) {
                case "c": return String(i);
                case "cc": return c(i, e.length);
                case "co": return n.ordinalNumber(i, { unit: "day" });
                case "ccc": return n.day(a, { width: "abbreviated", context: "standalone" });
                case "ccccc": return n.day(a, { width: "narrow", context: "standalone" });
                case "cccccc": return n.day(a, { width: "short", context: "standalone" });
                default: return n.day(a, { width: "wide", context: "standalone" });
            } }, i: function (t, e, n) { var r = t.getUTCDay(), a = 0 === r ? 7 : r; switch (e) {
                case "i": return String(a);
                case "ii": return c(a, e.length);
                case "io": return n.ordinalNumber(a, { unit: "day" });
                case "iii": return n.day(r, { width: "abbreviated", context: "formatting" });
                case "iiiii": return n.day(r, { width: "narrow", context: "formatting" });
                case "iiiiii": return n.day(r, { width: "short", context: "formatting" });
                default: return n.day(r, { width: "wide", context: "formatting" });
            } }, a: function (t, e, n) { var r = t.getUTCHours() / 12 >= 1 ? "pm" : "am"; switch (e) {
                case "a":
                case "aa": return n.dayPeriod(r, { width: "abbreviated", context: "formatting" });
                case "aaa": return n.dayPeriod(r, { width: "abbreviated", context: "formatting" }).toLowerCase();
                case "aaaaa": return n.dayPeriod(r, { width: "narrow", context: "formatting" });
                default: return n.dayPeriod(r, { width: "wide", context: "formatting" });
            } }, b: function (t, e, n) { var r, a = t.getUTCHours(); switch (r = 12 === a ? "noon" : 0 === a ? "midnight" : a / 12 >= 1 ? "pm" : "am", e) {
                case "b":
                case "bb": return n.dayPeriod(r, { width: "abbreviated", context: "formatting" });
                case "bbb": return n.dayPeriod(r, { width: "abbreviated", context: "formatting" }).toLowerCase();
                case "bbbbb": return n.dayPeriod(r, { width: "narrow", context: "formatting" });
                default: return n.dayPeriod(r, { width: "wide", context: "formatting" });
            } }, B: function (t, e, n) { var r, a = t.getUTCHours(); switch (r = a >= 17 ? "evening" : a >= 12 ? "afternoon" : a >= 4 ? "morning" : "night", e) {
                case "B":
                case "BB":
                case "BBB": return n.dayPeriod(r, { width: "abbreviated", context: "formatting" });
                case "BBBBB": return n.dayPeriod(r, { width: "narrow", context: "formatting" });
                default: return n.dayPeriod(r, { width: "wide", context: "formatting" });
            } }, h: function (t, e, n) { if ("ho" === e) {
                var r, a, i = t.getUTCHours() % 12;
                0 === i && (i = 12);
                return n.ordinalNumber(i, { unit: "hour" });
            } r = t; a = e; return c(r.getUTCHours() % 12 || 12, a.length); }, H: function (t, e, n) { var r, a; return "Ho" === e ? n.ordinalNumber(t.getUTCHours(), { unit: "hour" }) : (r = t, a = e, c(r.getUTCHours(), a.length)); }, K: function (t, e, n) { var r = t.getUTCHours() % 12; return "Ko" === e ? n.ordinalNumber(r, { unit: "hour" }) : c(r, e.length); }, k: function (t, e, n) { var r = t.getUTCHours(); return (0 === r && (r = 24), "ko" === e) ? n.ordinalNumber(r, { unit: "hour" }) : c(r, e.length); }, m: function (t, e, n) { var r, a; return "mo" === e ? n.ordinalNumber(t.getUTCMinutes(), { unit: "minute" }) : (r = t, a = e, c(r.getUTCMinutes(), a.length)); }, s: function (t, e, n) { var r, a; return "so" === e ? n.ordinalNumber(t.getUTCSeconds(), { unit: "second" }) : (r = t, a = e, c(r.getUTCSeconds(), a.length)); }, S: function (t, e) { return m(t, e); }, X: function (t, e, n, r) { var a = (r._originalDate || t).getTimezoneOffset(); if (0 === a)
                return "Z"; switch (e) {
                case "X": return w(a);
                case "XXXX":
                case "XX": return b(a);
                default: return b(a, ":");
            } }, x: function (t, e, n, r) { var a = (r._originalDate || t).getTimezoneOffset(); switch (e) {
                case "x": return w(a);
                case "xxxx":
                case "xx": return b(a);
                default: return b(a, ":");
            } }, O: function (t, e, n, r) { var a = (r._originalDate || t).getTimezoneOffset(); switch (e) {
                case "O":
                case "OO":
                case "OOO": return "GMT" + g(a, ":");
                default: return "GMT" + b(a, ":");
            } }, z: function (t, e, n, r) { var a = (r._originalDate || t).getTimezoneOffset(); switch (e) {
                case "z":
                case "zz":
                case "zzz": return "GMT" + g(a, ":");
                default: return "GMT" + b(a, ":");
            } }, t: function (t, e, n, r) { return c(Math.floor((r._originalDate || t).getTime() / 1e3), e.length); }, T: function (t, e, n, r) { return c((r._originalDate || t).getTime(), e.length); } }], 750047);
    var v = function (t, e) { switch (t) {
        case "P": return e.date({ width: "short" });
        case "PP": return e.date({ width: "medium" });
        case "PPP": return e.date({ width: "long" });
        default: return e.date({ width: "full" });
    } }, y = function (t, e) { switch (t) {
        case "p": return e.time({ width: "short" });
        case "pp": return e.time({ width: "medium" });
        case "ppp": return e.time({ width: "long" });
        default: return e.time({ width: "full" });
    } };
    t.s(["default", 0, { p: y, P: function (t, e) { var n, r = t.match(/(P+)(p+)?/) || [], a = r[1], i = r[2]; if (!i)
                return v(t, e); switch (a) {
                case "P":
                    n = e.dateTime({ width: "short" });
                    break;
                case "PP":
                    n = e.dateTime({ width: "medium" });
                    break;
                case "PPP":
                    n = e.dateTime({ width: "long" });
                    break;
                default: n = e.dateTime({ width: "full" });
            } return n.replace("{{date}}", v(a, e)).replace("{{time}}", y(i, e)); } }], 334548);
};
