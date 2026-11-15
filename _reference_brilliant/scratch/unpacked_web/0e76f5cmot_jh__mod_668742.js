// Chunk: 0e76f5cmot_jh.js
// Module IDs: 668742, 63440
const moduleFactory = e => {
    "use strict";
    var t = e.i(165807), r = e.i(361409), a = e.i(130197), n = e.i(597413), o = e.i(4186), i = e.i(288973), l = ["style", "currency", "unit", "unitDisplay", "useGrouping", "minimumIntegerDigits", "minimumFractionDigits", "maximumFractionDigits", "minimumSignificantDigits", "maximumSignificantDigits", "compactDisplay", "currencyDisplay", "currencySign", "notation", "signDisplay", "unit", "unitDisplay", "numberingSystem", "trailingZeroDisplay", "roundingPriority", "roundingIncrement", "roundingMode"];
    function s(e, t, a) { var n = e.locale, o = e.formats, i = e.onError; if (undefined === a) {
        (a = {});
    } var s = a.format, u = s && (0, r.getNamedFormat)(o, "number", s, i) || {}; return t(n, (0, r.filterProps)(a, l, u)); }
    function u(e, t, r, a) { if (undefined === a) {
        (a = {});
    } try {
        return s(e, t, a).format(r);
    }
    catch (t) {
        e.onError(new i.IntlFormatError("Error formatting number.", e.locale, t));
    } return String(r); }
    function c(e, t, r, a) { if (undefined === a) {
        (a = {});
    } try {
        return s(e, t, a).formatToParts(r);
    }
    catch (t) {
        e.onError(new i.IntlFormatError("Error formatting number.", e.locale, t));
    } return []; }
    var d = e.i(624408), f = ["numeric", "style"];
    function m(e, t, a, n, o) { if (undefined === o) {
        (o = {});
    } n || (n = "second"); Intl.RelativeTimeFormat || e.onError(new d.FormatError('Intl.RelativeTimeFormat is not available in this environment.\nTry polyfilling it using "@formatjs/intl-relativetimeformat"\n', d.ErrorCode.MISSING_INTL_API)); try {
        var l, s, u, c, m, p;
        return (l = o, s = e.locale, u = e.formats, c = e.onError, undefined === l && (l = {}), p = !!(m = l.format) && (0, r.getNamedFormat)(u, "relative", m, c) || {}, t(s, (0, r.filterProps)(l, f, p))).format(a, n);
    }
    catch (t) {
        e.onError(new i.IntlFormatError("Error formatting relative time.", e.locale, t));
    } return String(a); }
    var p = ["formatMatcher", "timeZone", "hour12", "weekday", "era", "year", "month", "day", "hour", "minute", "second", "timeZoneName", "hourCycle", "dateStyle", "timeStyle", "calendar", "numberingSystem", "fractionalSecondDigits"];
    function g(e, a, n, o) { var i = e.locale, l = e.formats, s = e.onError, u = e.timeZone; if (undefined === o) {
        (o = {});
    } var c = o.format, d = (0, t.__assign)((0, t.__assign)({}, u && { timeZone: u }), c && (0, r.getNamedFormat)(l, a, c, s)), f = (0, r.filterProps)(o, p, d); "time" !== a || f.hour || f.minute || f.second || f.timeStyle || f.dateStyle || (f = (0, t.__assign)((0, t.__assign)({}, f), { hour: "numeric", minute: "numeric" })); return n(i, f); }
    function v(e, t) { for (var r = [], a = 2; a < arguments.length; a++)
        r[a - 2] = arguments[a]; var n = r[0], o = r[1], l = "string" == typeof n ? new Date(n || 0) : n; try {
        return g(e, "date", t, undefined === o ? {} : o).format(l);
    }
    catch (t) {
        e.onError(new i.IntlFormatError("Error formatting date.", e.locale, t));
    } return String(l); }
    function b(e, t) { for (var r = [], a = 2; a < arguments.length; a++)
        r[a - 2] = arguments[a]; var n = r[0], o = r[1], l = "string" == typeof n ? new Date(n || 0) : n; try {
        return g(e, "time", t, undefined === o ? {} : o).format(l);
    }
    catch (t) {
        e.onError(new i.IntlFormatError("Error formatting time.", e.locale, t));
    } return String(l); }
    function y(e, t) { for (var a = [], n = 2; n < arguments.length; n++)
        a[n - 2] = arguments[n]; var o = a[0], l = a[1], s = a[2], u = e.timeZone, c = e.locale, d = e.onError, f = (0, r.filterProps)(undefined === s ? {} : s, p, u ? { timeZone: u } : {}); try {
        return t(c, f).formatRange(o, l);
    }
    catch (t) {
        d(new i.IntlFormatError("Error formatting date time range.", e.locale, t));
    } return String(o); }
    function _(e, t) { for (var r = [], a = 2; a < arguments.length; a++)
        r[a - 2] = arguments[a]; var n = r[0], o = r[1], l = "string" == typeof n ? new Date(n || 0) : n; try {
        return g(e, "date", t, undefined === o ? {} : o).formatToParts(l);
    }
    catch (t) {
        e.onError(new i.IntlFormatError("Error formatting date.", e.locale, t));
    } return []; }
    function h(e, t) { for (var r = [], a = 2; a < arguments.length; a++)
        r[a - 2] = arguments[a]; var n = r[0], o = r[1], l = "string" == typeof n ? new Date(n || 0) : n; try {
        return g(e, "time", t, undefined === o ? {} : o).formatToParts(l);
    }
    catch (t) {
        e.onError(new i.IntlFormatError("Error formatting time.", e.locale, t));
    } return []; }
    var E = ["type"];
    function x(e, t, a, n) { var o = e.locale, l = e.onError; if (undefined === n) {
        (n = {});
    } Intl.PluralRules || l(new d.FormatError('Intl.PluralRules is not available in this environment.\nTry polyfilling it using "@formatjs/intl-pluralrules"\n', d.ErrorCode.MISSING_INTL_API)); var s = (0, r.filterProps)(n, E); try {
        return t(o, s).select(a);
    }
    catch (e) {
        l(new i.IntlFormatError("Error formatting plural.", o, e));
    } return "other"; }
    var P = e.i(292450), C = e.i(652714);
    e.i(344155);
    var F = e.i(853107);
    function w(e, r) { return Object.keys(e).reduce(function (a, n) { a[n] = (0, t.__assign)({ timeZone: r }, e[n]); return a; }, {}); }
    function T(e, r) { return Object.keys((0, t.__assign)((0, t.__assign)({}, e), r)).reduce(function (a, n) { a[n] = (0, t.__assign)((0, t.__assign)({}, e[n] || {}), r[n] || {}); return a; }, {}); }
    function D(e, r) { if (!r)
        return e; var a = C.IntlMessageFormat.formats; return (0, t.__assign)((0, t.__assign)((0, t.__assign)({}, a), e), { date: T(w(a.date, r), w(e.date || {}, r)), time: T(w(a.time, r), w(e.time || {}, r)) }); }
    var I = function (e, r, a, n, o) { var l = e.locale, s = e.formats, u = e.messages, c = e.defaultLocale, d = e.defaultFormats, f = e.fallbackOnEmptyString, m = e.onError, p = e.timeZone, g = e.defaultRichTextElements; if (undefined === a) {
        (a = { id: "" });
    } var v = a.id, b = a.defaultMessage; (0, P.invariant)(!!v, "[@formatjs/intl] An `id` must be provided to format a message. You can either:\n1. Configure your build toolchain with [babel-plugin-formatjs](https://formatjs.io/docs/tooling/babel-plugin)\nor [@formatjs/ts-transformer](https://formatjs.io/docs/tooling/ts-transformer) OR\n2. Configure your `eslint` config to include [eslint-plugin-formatjs](https://formatjs.io/docs/tooling/linter#enforce-id)\nto autofix this issue"); var y = String(v), _ = u && Object.prototype.hasOwnProperty.call(u, y) && u[y]; if (Array.isArray(_) && 1 === _.length && _[0].type === F.TYPE.literal)
        return _[0].value; if (!n && _ && "string" == typeof _ && !g)
        return _.replace(/'\{(.*?)\}'/gi, "{$1}"); if (n = (0, t.__assign)((0, t.__assign)({}, g), n || {}), s = D(s, p), d = D(d, p), !_) {
        if (false === f && "" === _)
            return _;
        if ((!b || l && l.toLowerCase() !== c.toLowerCase()) && m(new i.MissingTranslationError(a, l)), b)
            try {
                var h = r.getMessageFormat(b, c, d, o);
                return h.format(n);
            }
            catch (e) {
                m(new i.MessageFormatError('Error formatting default message for: "'.concat(y, '", rendering default message verbatim'), l, a, e));
                return "string" == typeof b ? b : y;
            }
        return y;
    } try {
        var h = r.getMessageFormat(_, l, s, (0, t.__assign)({ formatters: r }, o || {}));
        return h.format(n);
    }
    catch (e) {
        m(new i.MessageFormatError('Error formatting message: "'.concat(y, '", using ').concat(b ? "default message" : "id", " as fallback."), l, a, e));
    } if (b)
        try {
            var h = r.getMessageFormat(b, c, d, o);
            return h.format(n);
        }
        catch (e) {
            m(new i.MessageFormatError('Error formatting the default message for: "'.concat(y, '", rendering message verbatim'), l, a, e));
        } return "string" == typeof _ ? _ : "string" == typeof b ? b : y; }, S = ["type", "style"], k = Date.now();
    function M(e, t, r, a) { if (undefined === a) {
        (a = {});
    } var n = N(e, t, r, a).reduce(function (e, t) { var r = t.value; "string" != typeof r ? e.push(r) : "string" == typeof e[e.length - 1] ? e[e.length - 1] += r : e.push(r); return e; }, []); return 1 === n.length ? n[0] : 0 === n.length ? "" : n; }
    function N(e, a, n, o) { var l = e.locale, s = e.onError; if (undefined === o) {
        (o = {});
    } Intl.ListFormat || s(new d.FormatError('Intl.ListFormat is not available in this environment.\nTry polyfilling it using "@formatjs/intl-listformat"\n', d.ErrorCode.MISSING_INTL_API)); var u = (0, r.filterProps)(o, S); try {
        var c = {}, f = n.map(function (e, t) { if ("object" == typeof e) {
            var r = "".concat(k, "_").concat(t, "_").concat(k);
            c[r] = e;
            return r;
        } return String(e); });
        return a(l, u).formatToParts(f).map(function (e) { return "literal" === e.type ? e : (0, t.__assign)((0, t.__assign)({}, e), { value: c[e.value] || e.value }); });
    }
    catch (e) {
        s(new i.IntlFormatError("Error formatting list.", l, e));
    } return n; }
    var j = ["style", "type", "fallback", "languageDisplay"];
    function L(e, t, a, n) { var o = e.locale, l = e.onError; Intl.DisplayNames || l(new d.FormatError('Intl.DisplayNames is not available in this environment.\nTry polyfilling it using "@formatjs/intl-displaynames"\n', d.ErrorCode.MISSING_INTL_API)); var s = (0, r.filterProps)(n, j); try {
        return t(o, s).of(a);
    }
    catch (e) {
        l(new i.IntlFormatError("Error formatting display name.", o, e));
    } }
    var O = e.i(965503);
    function A(e) { return e ? Object.keys(e).reduce(function (t, r) { var a = e[r]; t[r] = (0, O.isFormatXMLElementFn)(a) ? (0, n.assignUniqueKeysToParts)(a) : a; return t; }, {}) : e; }
    var R = function (e, r, n, o) { for (var i = [], l = 4; l < arguments.length; l++)
        i[l - 4] = arguments[l]; var s = A(o), u = I.apply(undefined, (0, t.__spreadArray)([e, r, n, s], i, false)); return Array.isArray(u) ? a.Children.toArray(u) : u; }, U = function (e, a) { var o, l, s, d, f, p, g, E = e.defaultRichTextElements, P = (0, t.__rest)(e, ["defaultRichTextElements"]), C = A(E), F = (o = (0, t.__assign)((0, t.__assign)((0, t.__assign)({}, n.DEFAULT_INTL_CONFIG), P), { defaultRichTextElements: C }), l = (0, r.createFormatters)(a), d = (s = (0, t.__assign)((0, t.__assign)({}, r.DEFAULT_INTL_CONFIG), o)).locale, f = s.defaultLocale, p = s.onError, d ? !Intl.NumberFormat.supportedLocalesOf(d).length && p ? p(new i.MissingDataError('Missing locale data for locale: "'.concat(d, '" in Intl.NumberFormat. Using default locale: "').concat(f, '" as fallback. See https://formatjs.io/docs/react-intl#runtime-requirements for more details'))) : !Intl.DateTimeFormat.supportedLocalesOf(d).length && p && p(new i.MissingDataError('Missing locale data for locale: "'.concat(d, '" in Intl.DateTimeFormat. Using default locale: "').concat(f, '" as fallback. See https://formatjs.io/docs/react-intl#runtime-requirements for more details'))) : (p && p(new i.InvalidConfigError('"locale" was not configured, using "'.concat(f, '" as fallback. See https://formatjs.io/docs/react-intl/api#intlshape for more details'))), s.locale = s.defaultLocale || "en"), s.onWarn && s.defaultRichTextElements && "string" == typeof (g = s.messages || {})[Object.keys(g)[0]] && s.onWarn('[@formatjs/intl] "defaultRichTextElements" was specified but "message" was not pre-compiled. \nPlease consider using "@formatjs/cli" to pre-compile your messages for performance.\nFor more details see https://formatjs.io/docs/getting-started/message-distribution'), (0, t.__assign)((0, t.__assign)({}, s), { formatters: l, formatNumber: u.bind(null, s, l.getNumberFormat), formatNumberToParts: c.bind(null, s, l.getNumberFormat), formatRelativeTime: m.bind(null, s, l.getRelativeTimeFormat), formatDate: v.bind(null, s, l.getDateTimeFormat), formatDateToParts: _.bind(null, s, l.getDateTimeFormat), formatTime: b.bind(null, s, l.getDateTimeFormat), formatDateTimeRange: y.bind(null, s, l.getDateTimeFormat), formatTimeToParts: h.bind(null, s, l.getDateTimeFormat), formatPlural: x.bind(null, s, l.getPluralRules), formatMessage: I.bind(null, s, l), $t: I.bind(null, s, l), formatList: M.bind(null, s, l.getListFormat), formatListToParts: N.bind(null, s, l.getListFormat), formatDisplayName: L.bind(null, s, l.getDisplayNames) })), w = { locale: F.locale, timeZone: F.timeZone, fallbackOnEmptyString: F.fallbackOnEmptyString, formats: F.formats, defaultLocale: F.defaultLocale, defaultFormats: F.defaultFormats, messages: F.messages, onError: F.onError, defaultRichTextElements: C }; return (0, t.__assign)((0, t.__assign)({}, F), { formatMessage: R.bind(null, w, F.formatters), $t: R.bind(null, w, F.formatters) }); };
    function V(e) { return { locale: e.locale, timeZone: e.timeZone, fallbackOnEmptyString: e.fallbackOnEmptyString, formats: e.formats, textComponent: e.textComponent, messages: e.messages, defaultLocale: e.defaultLocale, defaultFormats: e.defaultFormats, onError: e.onError, onWarn: e.onWarn, wrapRichTextChunksInFragment: e.wrapRichTextChunksInFragment, defaultRichTextElements: e.defaultRichTextElements }; }
    e.s(["createIntl", 0, U], 63440);
    var $ = function (e) { function i() { var t = null !== e && e.apply(this, arguments) || this; t.cache = (0, r.createIntlCache)(); t.state = { cache: t.cache, intl: U(V(t.props), t.cache), prevConfig: V(t.props) }; return t; } (0, t.__extends)(i, e); i.getDerivedStateFromProps = function (e, t) { var r = t.prevConfig, a = t.cache, o = V(e); return (0, n.shallowEqual)(r, o) ? null : { intl: U(o, a), prevConfig: o }; }; i.prototype.render = function () { (0, n.invariantIntlContext)(this.state.intl); return a.createElement(o.Provider, { value: this.state.intl }, this.props.children); }; i.displayName = "IntlProvider"; i.defaultProps = n.DEFAULT_INTL_CONFIG; return i; }(a.PureComponent);
    e.s(["default", 0, $], 668742);
};
