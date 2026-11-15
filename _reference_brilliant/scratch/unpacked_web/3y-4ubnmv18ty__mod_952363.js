// Chunk: 3y-4ubnmv18ty.js
// Module IDs: 952363
const moduleFactory = e => {
    "use strict";
    var t = e.i(489342), r = e.i(19519), s = e.i(560623), i = /[T ]/, a = /[Z ]/i, n = /([Z+-].*)$/, l = /^-?(?:(\d{3})|(\d{2})(?:-?(\d{2}))?|W(\d{2})(?:-?(\d{1}))?|)$/, o = /^(\d{2}(?:[.,]\d*)?)(?::?(\d{2}(?:[.,]\d*)?))?(?::?(\d{2}(?:[.,]\d*)?))?$/, u = /^([+-])(\d{2})(?::?(\d{2}))?$/;
    function c(e) { return e ? parseInt(e) : 1; }
    function d(e) { return e && parseFloat(e.replace(",", ".")) || 0; }
    var p = [31, null, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    function h(e) { return e % 400 == 0 || e % 4 == 0 && e % 100 != 0; }
    e.s(["parseISO", 0, function (e, C) { (0, r.default)(1, arguments); var m, f, g, v = (0, s.default)(null != (m = null == C ? undefined : C.additionalDigits) ? m : 2); if (2 !== v && 1 !== v && 0 !== v)
            throw RangeError("additionalDigits must be 0, 1 or 2"); if ("string" != typeof e && "[object String]" !== Object.prototype.toString.call(e))
            return new Date(NaN); var x = function (e) { var t, r = {}, s = e.split(i); if (s.length > 2)
            return r; if (/:/.test(s[0]) ? t = s[0] : (r.date = s[0], t = s[1], a.test(r.date) && (r.date = e.split(a)[0], t = e.substr(r.date.length, e.length))), t) {
            var l = n.exec(t);
            l ? (r.time = t.replace(l[1], ""), r.timezone = l[1]) : r.time = t;
        } return r; }(e); if (x.date) {
            var j = function (e, t) { var r = RegExp("^(?:(\\d{4}|[+-]\\d{" + (4 + t) + "})|(\\d{2}|[+-]\\d{" + (2 + t) + "})$)"), s = e.match(r); if (!s)
                return { year: NaN, restDateString: "" }; var i = s[1] ? parseInt(s[1]) : null, a = s[2] ? parseInt(s[2]) : null; return { year: null === a ? i : 100 * a, restDateString: e.slice((s[1] || s[2]).length) }; }(x.date, v);
            f = function (e, t) { if (null === t)
                return new Date(NaN); var r, s, i, a, n, o, u, d, C, m, f, g, v = e.match(l); if (!v)
                return new Date(NaN); var x = !!v[4], j = c(v[1]), y = c(v[2]) - 1, k = c(v[3]), w = c(v[4]), M = c(v[5]) - 1; if (x) {
                return (r = w, s = M, r >= 1 && r <= 53 && s >= 0 && s <= 6) ? (i = t, a = w, n = M, (o = new Date(0)).setUTCFullYear(i, 0, 4), u = o.getUTCDay() || 7, o.setUTCDate(o.getUTCDate() + ((a - 1) * 7 + n + 1 - u)), o) : new Date(NaN);
            } var S = new Date(0); return (d = t, C = y, m = k, C >= 0 && C <= 11 && m >= 1 && m <= (p[C] || (h(d) ? 29 : 28)) && (f = t, (g = j) >= 1 && g <= (h(f) ? 366 : 365))) ? (S.setUTCFullYear(t, y, Math.max(j, k)), S) : new Date(NaN); }(j.restDateString, j.year);
        } if (!f || isNaN(f.getTime()))
            return new Date(NaN); var y = f.getTime(), k = 0; if (x.time && isNaN(k = function (e) { var r, s, i, a = e.match(o); if (!a)
            return NaN; var n = d(a[1]), l = d(a[2]), u = d(a[3]); return (r = n, s = l, i = u, 24 === r ? 0 === s && 0 === i : i >= 0 && i < 60 && s >= 0 && s < 60 && r >= 0 && r < 25) ? n * t.millisecondsInHour + l * t.millisecondsInMinute + 1e3 * u : NaN; }(x.time)))
            return new Date(NaN); if (x.timezone) {
            if (isNaN(g = function (e) { if ("Z" === e)
                return 0; var r, s = e.match(u); if (!s)
                return 0; var i = "+" === s[1] ? -1 : 1, a = parseInt(s[2]), n = s[3] && parseInt(s[3]) || 0; return (r = n) >= 0 && r <= 59 ? i * (a * t.millisecondsInHour + n * t.millisecondsInMinute) : NaN; }(x.timezone)))
                return new Date(NaN);
        }
        else {
            var w = new Date(y + k), M = new Date(0);
            M.setFullYear(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate());
            M.setHours(w.getUTCHours(), w.getUTCMinutes(), w.getUTCSeconds(), w.getUTCMilliseconds());
            return M;
        } return new Date(y + k + g); }], 952363);
};
