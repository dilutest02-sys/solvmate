// Chunk: 102nl_iqz3yf4.js
// Module IDs: 112909
const moduleFactory = t => {
    "use strict";
    var e = t.i(602512), n = t.i(841296), r = t.i(703136), a = t.i(750047), i = t.i(334548), o = t.i(817030), u = t.i(921175), s = t.i(560623), l = t.i(19519), d = t.i(484223), c = t.i(317776), f = /[yYQqMLwIdDecihHKkms]o|(\w)\1*|''|'(''|[^'])+('|$)|./g, h = /P+p+|P+|p+|''|'(''|[^'])+('|$)|./g, m = /^'([^]*?)'?$/, g = /''/g, w = /[a-zA-Z]/;
    t.s(["format", 0, function (t, b, v) { (0, l.default)(2, arguments); var y, p, T, C, M, D, k, P, S, U, x, W, Y, O, E, N, q, F, j = String(b), H = (0, d.getDefaultOptions)(), z = null != (y = null != (p = null == v ? undefined : v.locale) ? p : H.locale) ? y : c.default, L = (0, s.default)(null != (T = null != (C = null != (M = null != (D = null == v ? undefined : v.firstWeekContainsDate) ? D : null == v || null == (k = v.locale) || null == (P = k.options) ? undefined : P.firstWeekContainsDate) ? M : H.firstWeekContainsDate) ? C : null == (S = H.locale) || null == (U = S.options) ? undefined : U.firstWeekContainsDate) ? T : 1); if (!(L >= 1 && L <= 7))
            throw RangeError("firstWeekContainsDate must be between 1 and 7 inclusively"); var A = (0, s.default)(null != (x = null != (W = null != (Y = null != (O = null == v ? undefined : v.weekStartsOn) ? O : null == v || null == (E = v.locale) || null == (N = E.options) ? undefined : N.weekStartsOn) ? Y : H.weekStartsOn) ? W : null == (q = H.locale) || null == (F = q.options) ? undefined : F.weekStartsOn) ? x : 0); if (!(A >= 0 && A <= 6))
            throw RangeError("weekStartsOn must be between 0 and 6 inclusively"); if (!z.localize)
            throw RangeError("locale must contain localize property"); if (!z.formatLong)
            throw RangeError("locale must contain formatLong property"); var Q = (0, r.default)(t); if (!(0, e.default)(Q))
            throw RangeError("Invalid time value"); var B = (0, o.default)(Q), G = (0, n.default)(Q, B), R = { firstWeekContainsDate: L, weekStartsOn: A, locale: z, _originalDate: Q }; return j.match(h).map(function (t) { var e = t[0]; return "p" === e || "P" === e ? (0, i.default[e])(t, z.formatLong) : t; }).join("").match(f).map(function (e) { if ("''" === e)
            return "'"; var n, r, i = e[0]; if ("'" === i) {
            return (r = (n = e).match(m)) ? r[1].replace(g, "'") : n;
        } var o = a.default[i]; if (o)
            return !(null != v && v.useAdditionalWeekYearTokens) && (0, u.isProtectedWeekYearToken)(e) && (0, u.throwProtectedError)(e, b, String(t)), !(null != v && v.useAdditionalDayOfYearTokens) && (0, u.isProtectedDayOfYearToken)(e) && (0, u.throwProtectedError)(e, b, String(t)), o(G, e, z.localize, R); if (i.match(w))
            throw RangeError("Format string contains an unescaped latin alphabet character `" + i + "`"); return e; }).join(""); }], 112909);
};
