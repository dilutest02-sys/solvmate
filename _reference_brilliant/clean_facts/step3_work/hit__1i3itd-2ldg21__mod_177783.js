// Chunk: 1i3itd-2ldg21.js
// Module IDs: 177783
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), r = e.i(425594), s = e.i(740728), a = e.i(910269), i = e.i(506583), n = e.i(26641), o = e.i(358317), l = e.i(924418), c = e.i(511452);
    let d = ({ courseDescription: e, courseImageUrl: r, courseSlug: s, courseTitle: a }) => { let d, u, p, h = (u = (0, i.useIntl)(), undefined !== (p = (0, o.useIsAuthenticated)()) && null !== a && (d = p ? a : u.formatMessage({ defaultMessage: "Practice {courseTitle}", id: "B5fUP4" }, { courseTitle: a })), d), f = function ({ courseDescription: e, courseImageUrl: t, courseTitle: r }) { let s = (0, i.useIntl)(), a = [{ content: "website", property: "og:type" }, { content: "https://brilliant.org/site_media/version-1a4dfc4f1b/images/open-graph/default.png", property: "og:image:alt" }, { content: "@brilliantorg", name: "twitter:site" }, { content: "summary_large_image", name: "twitter:card" }]; null !== r && a.push({ content: s.formatMessage({ defaultMessage: "Learn {courseTitle} on Brilliant", id: "Uh8dIh" }, { courseTitle: r }), property: "og:title" }); (null !== e || null !== r) && a.push({ content: e ?? s.formatMessage({ defaultMessage: "Brilliant - Dive into {courseTitle} with the best way for anyone to learn math, data science, and computer science interactively.", id: "YhAQat" }, { courseTitle: r }), property: "og:description" }); null !== t && a.push({ content: t, property: "og:image" }); return a; }({ courseDescription: e, courseImageUrl: r, courseSlug: s, courseTitle: a }); return (0, t.jsxs)(n.PageMetadata, { pageTitle: h, children: [(0, l.renderMetatags)(f), null !== s && (0, t.jsx)("link", { rel: "canonical", href: `https://brilliant.org${(0, c.buildCourseUrl)({ courseSlug: s, learningPathSlug: null })}` }, "canonical"), null !== s && (0, t.jsx)("meta", { property: "og:url", content: `https://brilliant.org${(0, c.buildCourseUrl)({ courseSlug: s, learningPathSlug: null })}` }, "og:url")] }); };
    var u = e.i(21555), p = e.i(155641), h = e.i(185322);
    function f() { let e = (0, h.useRouter)(), t = (0, p.default)((0, u.default)(e.query.chapterSlug)), r = (0, p.default)((0, u.default)(e.query.courseSlug)), s = (0, p.default)((0, u.default)(e.query.lesson)), a = (0, p.default)((0, u.default)(e.query.version_name)), i = (0, p.default)((0, u.default)(e.query.from_llp)); return [e.isReady, { chapterSlug: t, courseSlug: r, learningPathSlug: i, lessonSlug: s, versionName: a }]; }
    var m = e.i(130197), x = e.i(891668), C = e.i(750852);
    e.i(135548);
    var g = e.i(77511), y = e.i(882237), v = e.i(822333), L = e.i(508940);
    e.i(305826);
    var j = e.i(430815);
    function w(e, t) {
        return e.filter(e => e.status === j.LearnerAssignmentStatus.Active && !e.completed && e.courseSlug === t.courseSlug && e.target === t.target && (t.target === j.LearnerAssignmentTarget.Course || e.levelSlug === t.levelSlug)).reduce((e, t) => !e || function (e, t) {
            if (e.isRequired !== t.isRequired)
                return e.isRequired;
            let r = e.dueDate ?? null, s = t.dueDate ?? null;
            return r !== s ? null !== r && (null === s || r < s) : e.assignedAt > t.assignedAt;
        }(t, e) ? t : e, undefined);
    }
    var b = e.i(61739), k = e.i(264136);
    e.i(862996);
    var M = e.i(391505), S = e.i(463866), T = e.i(537487), P = e.i(743043), _ = e.i(971617), A = e.i(388970);
    e.i(622015);
    var N = e.i(252333);
    let U = () => (0, t.jsx)(_.Divider, { orientation: "horizontal", styles: N.css.raw({ borderColor: "border.solid" }) }), B = ({ children: e, heading: r }) => (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)(U, {}), (0, t.jsxs)(y.Flex, { styles: N.css.raw({ alignItems: "flex-start", flexDirection: { base: "column", md: "row" }, gap: { base: "8", md: "12" }, overflowX: "auto" }), children: [(0, t.jsx)(P.Heading, { as: "h3", styles: N.css.raw({ lineHeight: "base", maxW: { base: "full", md: "116px" }, minW: { md: "116px" }, textStyle: "heading.sm" }), children: r }), e] })] }), F = (0, m.forwardRef)(({ concepts: e, description: r, nextSteps: s, prereqAndNextStepNotes: a, prerequisites: n, styles: o }, l) => { let c = (0, i.useIntl)(); return (0, t.jsxs)(A.VStack, { ref: l, styles: N.css.raw({ alignItems: "stretch", gap: "8", maxW: { base: "full", md: "454px", lg: "640px" }, mx: "auto", px: { base: "8", md: "0" } }, o), children: [r && (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)(U, {}), (0, t.jsxs)(A.VStack, { styles: N.css.raw({ alignItems: "flex-start", gap: "8" }), children: [(0, t.jsx)(P.Heading, { as: "h3", styles: N.css.raw({ lineHeight: "base", textStyle: "heading.sm" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Course description", id: "43Q2tB" }) }), (0, t.jsx)(S.P, { styles: N.css.raw({ textStyle: "body.lg" }), children: r })] })] }), e && e.length > 0 && (0, t.jsx)(B, { heading: c.formatMessage({ defaultMessage: "Topics covered", id: "fAGVcM" }), children: (0, t.jsx)(T.Ul, { styles: N.css.raw({ columnCount: { base: 1, lg: 2 }, columnGap: "4", listStyle: "disc", paddingLeft: "6" }), children: e.map(e => (0, t.jsx)(M.Li, { styles: N.css.raw({ breakInside: "avoid", mb: "1" }), children: e }, e)) }) }), a && (0, t.jsx)(B, { heading: c.formatMessage({ defaultMessage: "Prerequisites and next steps", id: "/gfgzi" }), children: (0, t.jsx)(S.P, { styles: N.css.raw({ textStyle: "body.base" }), children: a }) }), n && n.length > 0 && (0, t.jsx)(B, { heading: c.formatMessage({ defaultMessage: "Prerequisites", id: "KOMCPT" }), children: (0, t.jsx)(T.Ul, { styles: N.css.raw({ listStyle: "disc", paddingLeft: "6" }), children: n.map(e => (0, t.jsx)(M.Li, { children: (0, t.jsx)(k.default, { href: e.absoluteUrl, children: e.title }) }, e.absoluteUrl)) }) }), s && s.length > 0 && (0, t.jsx)(B, { heading: c.formatMessage({ defaultMessage: "Next steps", id: "uhBRmg" }), children: (0, t.jsx)(T.Ul, { styles: N.css.raw({ listStyle: "disc", paddingLeft: "6" }), children: s.map(e => (0, t.jsx)(M.Li, { children: (0, t.jsx)(k.default, { href: e.absoluteUrl, children: e.title }) }, e.absoluteUrl)) }) })] }); });
    var O = e.i(112909), G = e.i(562115);
    function E(e, t) {
        if ((null == t || t > e.length)) {
            (t = e.length);
        }
        for (var r = 0, s = Array(t); r < t; r++)
            s[r] = e[r];
        return s;
    }
    function R(e, t) {
        var r = "u" > typeof Symbol && e[Symbol.iterator] || e["@@iterator"];
        if (!r) {
            if (Array.isArray(e) || (r = function (e) {
                if (e) {
                    if ("string" == typeof e)
                        return E(e, undefined);
                    var t = ({}).toString.call(e).slice(8, -1);
                    "Object" === t && e.constructor && (t = e.constructor.name);
                    return "Map" === t || "Set" === t ? Array.from(e) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? E(e, undefined) : undefined;
                }
            }(e)) || t && e && "number" == typeof e.length) {
                if (r) {
                    (e = r);
                }
                var s = 0, a = function () { };
                return { s: a, n: function () { return s >= e.length ? { done: true } : { done: false, value: e[s++] }; }, e: function (e) { throw e; }, f: a };
            }
            throw TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
        }
        var i, n = true, o = false;
        return { s: function () { r = r.call(e); }, n: function () { var e = r.next(); n = e.done; return e; }, e: function (e) { o = true; i = e; }, f: function () {
                try {
                    n || null == r.return || r.return();
                }
                finally {
                    if (o)
                        throw i;
                }
            } };
    }
    var Z = e.i(317776), $ = e.i(841296), I = e.i(703136), V = e.i(933723), D = e.i(334548), H = e.i(817030), q = e.i(921175), z = e.i(560623), K = e.i(19519);
    function W(e) {
        if (undefined === e)
            throw ReferenceError("this hasn't been initialised - super() hasn't been called");
        return e;
    }
    function J(e, t) { return (J = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (e, t) { e.__proto__ = t; return e; })(e, t); }
    function Q(e, t) {
        if ("function" != typeof t && null !== t)
            throw TypeError("Super expression must either be null or a function");
        e.prototype = Object.create(t && t.prototype, { constructor: { value: e, writable: true, configurable: true } });
        Object.defineProperty(e, "prototype", { writable: false });
        if (t) {
            J(e, t);
        }
    }
    function Y(e) { return (Y = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (e) { return e.__proto__ || Object.getPrototypeOf(e); })(e); }
    function X() {
        try {
            var e = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () { }));
        }
        catch (e) { }
        return (X = function () { return !!e; })();
    }
    function ee(e) {
        var t = X();
        return function () {
            var r, s = Y(e);
            r = t ? Reflect.construct(s, arguments, Y(this).constructor) : s.apply(this, arguments);
            if (r && ("object" == (0, G.default)(r) || "function" == typeof r))
                return r;
            if (undefined !== r)
                throw TypeError("Derived constructors may only return object or undefined");
            return W(this);
        };
    }
    function et(e, t) {
        if (!(e instanceof t))
            throw TypeError("Cannot call a class as a function");
    }
    function er(e) {
        var t = function (e, t) {
            if ("object" != (0, G.default)(e) || !e)
                return e;
            var r = e[Symbol.toPrimitive];
            if (undefined !== r) {
                var s = r.call(e, t || "default");
                if ("object" != (0, G.default)(s))
                    return s;
                throw TypeError("@@toPrimitive must return a primitive value.");
            }
            return ("string" === t ? String : Number)(e);
        }(e, "string");
        return "symbol" == (0, G.default)(t) ? t : t + "";
    }
    function es(e, t) {
        for (var r = 0; r < t.length; r++) {
            var s = t[r];
            s.enumerable = s.enumerable || false;
            s.configurable = true;
            if ("value" in s) {
                (s.writable = true);
            }
            Object.defineProperty(e, er(s.key), s);
        }
    }
    function ea(e, t, r) { t && es(e.prototype, t); r && es(e, r); Object.defineProperty(e, "prototype", { writable: false }); return e; }
    function ei(e, t, r) { (t = er(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: true, configurable: true, writable: true }) : e[t] = r; return e; }
    var en = function () { function e() { et(this, e); ei(this, "priority", undefined); ei(this, "subPriority", 0); } ea(e, [{ key: "validate", value: function (e, t) { return true; } }]); return e; }(), eo = function (e) { Q(r, e); var t = ee(r); function r(e, s, a, i, n) { var o; et(this, r); (o = t.call(this)).value = e; o.validateValue = s; o.setValue = a; o.priority = i; n && (o.subPriority = n); return o; } ea(r, [{ key: "validate", value: function (e, t) { return this.validateValue(e, this.value, t); } }, { key: "set", value: function (e, t, r) { return this.setValue(e, t, this.value, r); } }]); return r; }(en), el = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 10);
            ei(W(e), "subPriority", -1);
            return e;
        }
        ea(r, [{ key: "set", value: function (e, t) {
                    if (t.timestampIsSet)
                        return e;
                    var r = new Date(0);
                    r.setFullYear(e.getUTCFullYear(), e.getUTCMonth(), e.getUTCDate());
                    r.setHours(e.getUTCHours(), e.getUTCMinutes(), e.getUTCSeconds(), e.getUTCMilliseconds());
                    return r;
                } }]);
        return r;
    }(en), ec = function () { function e() { et(this, e); ei(this, "incompatibleTokens", undefined); ei(this, "priority", undefined); ei(this, "subPriority", undefined); } ea(e, [{ key: "run", value: function (e, t, r, s) { var a = this.parse(e, t, r, s); return a ? { setter: new eo(a.value, this.validate, this.set, this.priority, this.subPriority), rest: a.rest } : null; } }, { key: "validate", value: function (e, t, r) { return true; } }]); return e; }(), ed = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 140);
            ei(W(e), "incompatibleTokens", ["R", "u", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "G":
                        case "GG":
                        case "GGG": return r.era(e, { width: "abbreviated" }) || r.era(e, { width: "narrow" });
                        case "GGGGG": return r.era(e, { width: "narrow" });
                        default: return r.era(e, { width: "wide" }) || r.era(e, { width: "abbreviated" }) || r.era(e, { width: "narrow" });
                    }
                } }, { key: "set", value: function (e, t, r) { t.era = r; e.setUTCFullYear(r, 0, 1); e.setUTCHours(0, 0, 0, 0); return e; } }]);
        return r;
    }(ec), eu = e.i(489342), ep = /^(1[0-2]|0?\d)/, eh = /^(3[0-1]|[0-2]?\d)/, ef = /^(36[0-6]|3[0-5]\d|[0-2]?\d?\d)/, em = /^(5[0-3]|[0-4]?\d)/, ex = /^(2[0-3]|[0-1]?\d)/, eC = /^(2[0-4]|[0-1]?\d)/, eg = /^(1[0-1]|0?\d)/, ey = /^(1[0-2]|0?\d)/, ev = /^[0-5]?\d/, eL = /^[0-5]?\d/, ej = /^\d/, ew = /^\d{1,2}/, eb = /^\d{1,3}/, ek = /^\d{1,4}/, eM = /^-?\d+/, eS = /^-?\d/, eT = /^-?\d{1,2}/, eP = /^-?\d{1,3}/, e_ = /^-?\d{1,4}/, eA = /^([+-])(\d{2})(\d{2})?|Z/, eN = /^([+-])(\d{2})(\d{2})|Z/, eU = /^([+-])(\d{2})(\d{2})((\d{2}))?|Z/, eB = /^([+-])(\d{2}):(\d{2})|Z/, eF = /^([+-])(\d{2}):(\d{2})(:(\d{2}))?|Z/;
    function eO(e, t) { return e ? { value: t(e.value), rest: e.rest } : e; }
    function eG(e, t) { var r = t.match(e); return r ? { value: parseInt(r[0], 10), rest: t.slice(r[0].length) } : null; }
    function eE(e, t) {
        var r = t.match(e);
        if (!r)
            return null;
        if ("Z" === r[0])
            return { value: 0, rest: t.slice(1) };
        var s = "+" === r[1] ? 1 : -1, a = r[2] ? parseInt(r[2], 10) : 0, i = r[3] ? parseInt(r[3], 10) : 0, n = r[5] ? parseInt(r[5], 10) : 0;
        return { value: s * (a * eu.millisecondsInHour + i * eu.millisecondsInMinute + n * eu.millisecondsInSecond), rest: t.slice(r[0].length) };
    }
    function eR(e, t) {
        switch (e) {
            case 1: return eG(ej, t);
            case 2: return eG(ew, t);
            case 3: return eG(eb, t);
            case 4: return eG(ek, t);
            default: return eG(RegExp("^\\d{1," + e + "}"), t);
        }
    }
    function eZ(e, t) {
        switch (e) {
            case 1: return eG(eS, t);
            case 2: return eG(eT, t);
            case 3: return eG(eP, t);
            case 4: return eG(e_, t);
            default: return eG(RegExp("^-?\\d{1," + e + "}"), t);
        }
    }
    function e$(e) {
        switch (e) {
            case "morning": return 4;
            case "evening": return 17;
            case "pm":
            case "noon":
            case "afternoon": return 12;
            default: return 0;
        }
    }
    function eI(e, t) {
        var r, s = t > 0, a = s ? t : 1 - t;
        if (a <= 50)
            r = e || 100;
        else {
            var i = a + 50;
            r = e + 100 * Math.floor(i / 100) - 100 * (e >= i % 100);
        }
        return s ? r : 1 - r;
    }
    function eV(e) { return e % 400 == 0 || e % 4 == 0 && e % 100 != 0; }
    var eD = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 130);
            ei(W(e), "incompatibleTokens", ["Y", "R", "u", "w", "I", "i", "e", "c", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    var s = function (e) { return { year: e, isTwoDigitYear: "yy" === t }; };
                    switch (t) {
                        case "y": return eO(eR(4, e), s);
                        case "yo": return eO(r.ordinalNumber(e, { unit: "year" }), s);
                        default: return eO(eR(t.length, e), s);
                    }
                } }, { key: "validate", value: function (e, t) { return t.isTwoDigitYear || t.year > 0; } }, { key: "set", value: function (e, t, r) {
                    var s = e.getUTCFullYear();
                    if (r.isTwoDigitYear) {
                        var a = eI(r.year, s);
                        e.setUTCFullYear(a, 0, 1);
                        e.setUTCHours(0, 0, 0, 0);
                        return e;
                    }
                    var i = "era" in t && 1 !== t.era ? 1 - r.year : r.year;
                    e.setUTCFullYear(i, 0, 1);
                    e.setUTCHours(0, 0, 0, 0);
                    return e;
                } }]);
        return r;
    }(ec), eH = e.i(729242), eq = e.i(401627), ez = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 130);
            ei(W(e), "incompatibleTokens", ["y", "R", "u", "Q", "q", "M", "L", "I", "d", "D", "i", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    var s = function (e) { return { year: e, isTwoDigitYear: "YY" === t }; };
                    switch (t) {
                        case "Y": return eO(eR(4, e), s);
                        case "Yo": return eO(r.ordinalNumber(e, { unit: "year" }), s);
                        default: return eO(eR(t.length, e), s);
                    }
                } }, { key: "validate", value: function (e, t) { return t.isTwoDigitYear || t.year > 0; } }, { key: "set", value: function (e, t, r, s) {
                    var a = (0, eH.default)(e, s);
                    if (r.isTwoDigitYear) {
                        var i = eI(r.year, a);
                        e.setUTCFullYear(i, 0, s.firstWeekContainsDate);
                        e.setUTCHours(0, 0, 0, 0);
                        return (0, eq.default)(e, s);
                    }
                    var n = "era" in t && 1 !== t.era ? 1 - r.year : r.year;
                    e.setUTCFullYear(n, 0, s.firstWeekContainsDate);
                    e.setUTCHours(0, 0, 0, 0);
                    return (0, eq.default)(e, s);
                } }]);
        return r;
    }(ec), eK = e.i(245432), eW = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 130);
            ei(W(e), "incompatibleTokens", ["G", "y", "Y", "u", "Q", "q", "M", "L", "w", "d", "D", "e", "c", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t) { return "R" === t ? eZ(4, e) : eZ(t.length, e); } }, { key: "set", value: function (e, t, r) { var s = new Date(0); s.setUTCFullYear(r, 0, 4); s.setUTCHours(0, 0, 0, 0); return (0, eK.default)(s); } }]);
        return r;
    }(ec), eJ = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 130);
            ei(W(e), "incompatibleTokens", ["G", "y", "Y", "R", "w", "I", "i", "e", "c", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t) { return "u" === t ? eZ(4, e) : eZ(t.length, e); } }, { key: "set", value: function (e, t, r) { e.setUTCFullYear(r, 0, 1); e.setUTCHours(0, 0, 0, 0); return e; } }]);
        return r;
    }(ec), eQ = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 120);
            ei(W(e), "incompatibleTokens", ["Y", "R", "q", "M", "L", "w", "I", "d", "D", "i", "e", "c", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "Q":
                        case "QQ": return eR(t.length, e);
                        case "Qo": return r.ordinalNumber(e, { unit: "quarter" });
                        case "QQQ": return r.quarter(e, { width: "abbreviated", context: "formatting" }) || r.quarter(e, { width: "narrow", context: "formatting" });
                        case "QQQQQ": return r.quarter(e, { width: "narrow", context: "formatting" });
                        default: return r.quarter(e, { width: "wide", context: "formatting" }) || r.quarter(e, { width: "abbreviated", context: "formatting" }) || r.quarter(e, { width: "narrow", context: "formatting" });
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 1 && t <= 4; } }, { key: "set", value: function (e, t, r) { e.setUTCMonth((r - 1) * 3, 1); e.setUTCHours(0, 0, 0, 0); return e; } }]);
        return r;
    }(ec), eY = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 120);
            ei(W(e), "incompatibleTokens", ["Y", "R", "Q", "M", "L", "w", "I", "d", "D", "i", "e", "c", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "q":
                        case "qq": return eR(t.length, e);
                        case "qo": return r.ordinalNumber(e, { unit: "quarter" });
                        case "qqq": return r.quarter(e, { width: "abbreviated", context: "standalone" }) || r.quarter(e, { width: "narrow", context: "standalone" });
                        case "qqqqq": return r.quarter(e, { width: "narrow", context: "standalone" });
                        default: return r.quarter(e, { width: "wide", context: "standalone" }) || r.quarter(e, { width: "abbreviated", context: "standalone" }) || r.quarter(e, { width: "narrow", context: "standalone" });
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 1 && t <= 4; } }, { key: "set", value: function (e, t, r) { e.setUTCMonth((r - 1) * 3, 1); e.setUTCHours(0, 0, 0, 0); return e; } }]);
        return r;
    }(ec), eX = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "incompatibleTokens", ["Y", "R", "q", "Q", "L", "w", "I", "D", "i", "e", "c", "t", "T"]);
            ei(W(e), "priority", 110);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    var s = function (e) { return e - 1; };
                    switch (t) {
                        case "M": return eO(eG(ep, e), s);
                        case "MM": return eO(eR(2, e), s);
                        case "Mo": return eO(r.ordinalNumber(e, { unit: "month" }), s);
                        case "MMM": return r.month(e, { width: "abbreviated", context: "formatting" }) || r.month(e, { width: "narrow", context: "formatting" });
                        case "MMMMM": return r.month(e, { width: "narrow", context: "formatting" });
                        default: return r.month(e, { width: "wide", context: "formatting" }) || r.month(e, { width: "abbreviated", context: "formatting" }) || r.month(e, { width: "narrow", context: "formatting" });
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 0 && t <= 11; } }, { key: "set", value: function (e, t, r) { e.setUTCMonth(r, 1); e.setUTCHours(0, 0, 0, 0); return e; } }]);
        return r;
    }(ec), e1 = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 110);
            ei(W(e), "incompatibleTokens", ["Y", "R", "q", "Q", "M", "w", "I", "D", "i", "e", "c", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    var s = function (e) { return e - 1; };
                    switch (t) {
                        case "L": return eO(eG(ep, e), s);
                        case "LL": return eO(eR(2, e), s);
                        case "Lo": return eO(r.ordinalNumber(e, { unit: "month" }), s);
                        case "LLL": return r.month(e, { width: "abbreviated", context: "standalone" }) || r.month(e, { width: "narrow", context: "standalone" });
                        case "LLLLL": return r.month(e, { width: "narrow", context: "standalone" });
                        default: return r.month(e, { width: "wide", context: "standalone" }) || r.month(e, { width: "abbreviated", context: "standalone" }) || r.month(e, { width: "narrow", context: "standalone" });
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 0 && t <= 11; } }, { key: "set", value: function (e, t, r) { e.setUTCMonth(r, 1); e.setUTCHours(0, 0, 0, 0); return e; } }]);
        return r;
    }(ec), e0 = e.i(270205), e2 = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 100);
            ei(W(e), "incompatibleTokens", ["y", "R", "u", "q", "Q", "M", "L", "I", "d", "D", "i", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "w": return eG(em, e);
                        case "wo": return r.ordinalNumber(e, { unit: "week" });
                        default: return eR(t.length, e);
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 1 && t <= 53; } }, { key: "set", value: function (e, t, r, s) { return (0, eq.default)(function (e, t, r) { (0, K.default)(2, arguments); var s = (0, I.default)(e), a = (0, z.default)(t), i = (0, e0.default)(s, r) - a; s.setUTCDate(s.getUTCDate() - 7 * i); return s; }(e, r, s), s); } }]);
        return r;
    }(ec), e9 = e.i(592933), e3 = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 100);
            ei(W(e), "incompatibleTokens", ["y", "Y", "u", "q", "Q", "M", "L", "w", "d", "D", "e", "c", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "I": return eG(em, e);
                        case "Io": return r.ordinalNumber(e, { unit: "week" });
                        default: return eR(t.length, e);
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 1 && t <= 53; } }, { key: "set", value: function (e, t, r) { return (0, eK.default)(function (e, t) { (0, K.default)(2, arguments); var r = (0, I.default)(e), s = (0, z.default)(t), a = (0, e9.default)(r) - s; r.setUTCDate(r.getUTCDate() - 7 * a); return r; }(e, r)); } }]);
        return r;
    }(ec), e5 = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], e4 = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], e8 = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 90);
            ei(W(e), "subPriority", 1);
            ei(W(e), "incompatibleTokens", ["Y", "R", "q", "Q", "w", "I", "D", "i", "e", "c", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "d": return eG(eh, e);
                        case "do": return r.ordinalNumber(e, { unit: "date" });
                        default: return eR(t.length, e);
                    }
                } }, { key: "validate", value: function (e, t) { var r = eV(e.getUTCFullYear()), s = e.getUTCMonth(); return r ? t >= 1 && t <= e4[s] : t >= 1 && t <= e5[s]; } }, { key: "set", value: function (e, t, r) { e.setUTCDate(r); e.setUTCHours(0, 0, 0, 0); return e; } }]);
        return r;
    }(ec), e6 = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 90);
            ei(W(e), "subpriority", 1);
            ei(W(e), "incompatibleTokens", ["Y", "R", "q", "Q", "M", "L", "w", "I", "d", "E", "i", "e", "c", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "D":
                        case "DD": return eG(ef, e);
                        case "Do": return r.ordinalNumber(e, { unit: "date" });
                        default: return eR(t.length, e);
                    }
                } }, { key: "validate", value: function (e, t) { return eV(e.getUTCFullYear()) ? t >= 1 && t <= 366 : t >= 1 && t <= 365; } }, { key: "set", value: function (e, t, r) { e.setUTCMonth(0, r); e.setUTCHours(0, 0, 0, 0); return e; } }]);
        return r;
    }(ec), e7 = e.i(484223);
    function te(e, t, r) {
        (0, K.default)(2, arguments);
        var s, a, i, n, o, l, c, d, u = (0, e7.getDefaultOptions)(), p = (0, z.default)(null != (s = null != (a = null != (i = null != (n = null == r ? undefined : r.weekStartsOn) ? n : null == r || null == (o = r.locale) || null == (l = o.options) ? undefined : l.weekStartsOn) ? i : u.weekStartsOn) ? a : null == (c = u.locale) || null == (d = c.options) ? undefined : d.weekStartsOn) ? s : 0);
        if (!(p >= 0 && p <= 6))
            throw RangeError("weekStartsOn must be between 0 and 6 inclusively");
        var h = (0, I.default)(e), f = (0, z.default)(t), m = 7 * ((f % 7 + 7) % 7 < p) + f - h.getUTCDay();
        h.setUTCDate(h.getUTCDate() + m);
        return h;
    }
    var tt = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 90);
            ei(W(e), "incompatibleTokens", ["D", "i", "e", "c", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "E":
                        case "EE":
                        case "EEE": return r.day(e, { width: "abbreviated", context: "formatting" }) || r.day(e, { width: "short", context: "formatting" }) || r.day(e, { width: "narrow", context: "formatting" });
                        case "EEEEE": return r.day(e, { width: "narrow", context: "formatting" });
                        case "EEEEEE": return r.day(e, { width: "short", context: "formatting" }) || r.day(e, { width: "narrow", context: "formatting" });
                        default: return r.day(e, { width: "wide", context: "formatting" }) || r.day(e, { width: "abbreviated", context: "formatting" }) || r.day(e, { width: "short", context: "formatting" }) || r.day(e, { width: "narrow", context: "formatting" });
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 0 && t <= 6; } }, { key: "set", value: function (e, t, r, s) { (e = te(e, r, s)).setUTCHours(0, 0, 0, 0); return e; } }]);
        return r;
    }(ec), tr = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 90);
            ei(W(e), "incompatibleTokens", ["y", "R", "u", "q", "Q", "M", "L", "I", "d", "D", "E", "i", "c", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r, s) {
                    var a = function (e) { var t = 7 * Math.floor((e - 1) / 7); return (e + s.weekStartsOn + 6) % 7 + t; };
                    switch (t) {
                        case "e":
                        case "ee": return eO(eR(t.length, e), a);
                        case "eo": return eO(r.ordinalNumber(e, { unit: "day" }), a);
                        case "eee": return r.day(e, { width: "abbreviated", context: "formatting" }) || r.day(e, { width: "short", context: "formatting" }) || r.day(e, { width: "narrow", context: "formatting" });
                        case "eeeee": return r.day(e, { width: "narrow", context: "formatting" });
                        case "eeeeee": return r.day(e, { width: "short", context: "formatting" }) || r.day(e, { width: "narrow", context: "formatting" });
                        default: return r.day(e, { width: "wide", context: "formatting" }) || r.day(e, { width: "abbreviated", context: "formatting" }) || r.day(e, { width: "short", context: "formatting" }) || r.day(e, { width: "narrow", context: "formatting" });
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 0 && t <= 6; } }, { key: "set", value: function (e, t, r, s) { (e = te(e, r, s)).setUTCHours(0, 0, 0, 0); return e; } }]);
        return r;
    }(ec), ts = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 90);
            ei(W(e), "incompatibleTokens", ["y", "R", "u", "q", "Q", "M", "L", "I", "d", "D", "E", "i", "e", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r, s) {
                    var a = function (e) { var t = 7 * Math.floor((e - 1) / 7); return (e + s.weekStartsOn + 6) % 7 + t; };
                    switch (t) {
                        case "c":
                        case "cc": return eO(eR(t.length, e), a);
                        case "co": return eO(r.ordinalNumber(e, { unit: "day" }), a);
                        case "ccc": return r.day(e, { width: "abbreviated", context: "standalone" }) || r.day(e, { width: "short", context: "standalone" }) || r.day(e, { width: "narrow", context: "standalone" });
                        case "ccccc": return r.day(e, { width: "narrow", context: "standalone" });
                        case "cccccc": return r.day(e, { width: "short", context: "standalone" }) || r.day(e, { width: "narrow", context: "standalone" });
                        default: return r.day(e, { width: "wide", context: "standalone" }) || r.day(e, { width: "abbreviated", context: "standalone" }) || r.day(e, { width: "short", context: "standalone" }) || r.day(e, { width: "narrow", context: "standalone" });
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 0 && t <= 6; } }, { key: "set", value: function (e, t, r, s) { (e = te(e, r, s)).setUTCHours(0, 0, 0, 0); return e; } }]);
        return r;
    }(ec), ta = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 90);
            ei(W(e), "incompatibleTokens", ["y", "Y", "u", "q", "Q", "M", "L", "w", "d", "D", "E", "e", "c", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    var s = function (e) { return 0 === e ? 7 : e; };
                    switch (t) {
                        case "i":
                        case "ii": return eR(t.length, e);
                        case "io": return r.ordinalNumber(e, { unit: "day" });
                        case "iii": return eO(r.day(e, { width: "abbreviated", context: "formatting" }) || r.day(e, { width: "short", context: "formatting" }) || r.day(e, { width: "narrow", context: "formatting" }), s);
                        case "iiiii": return eO(r.day(e, { width: "narrow", context: "formatting" }), s);
                        case "iiiiii": return eO(r.day(e, { width: "short", context: "formatting" }) || r.day(e, { width: "narrow", context: "formatting" }), s);
                        default: return eO(r.day(e, { width: "wide", context: "formatting" }) || r.day(e, { width: "abbreviated", context: "formatting" }) || r.day(e, { width: "short", context: "formatting" }) || r.day(e, { width: "narrow", context: "formatting" }), s);
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 1 && t <= 7; } }, { key: "set", value: function (e, t, r) {
                    (e = function (e, t) {
                        (0, K.default)(2, arguments);
                        var r = (0, z.default)(t);
                        if (r % 7 == 0) {
                            (r -= 7);
                        }
                        var s = (0, I.default)(e), a = 7 * ((r % 7 + 7) % 7 < 1) + r - s.getUTCDay();
                        s.setUTCDate(s.getUTCDate() + a);
                        return s;
                    }(e, r)).setUTCHours(0, 0, 0, 0);
                    return e;
                } }]);
        return r;
    }(ec), ti = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 80);
            ei(W(e), "incompatibleTokens", ["b", "B", "H", "k", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "a":
                        case "aa":
                        case "aaa": return r.dayPeriod(e, { width: "abbreviated", context: "formatting" }) || r.dayPeriod(e, { width: "narrow", context: "formatting" });
                        case "aaaaa": return r.dayPeriod(e, { width: "narrow", context: "formatting" });
                        default: return r.dayPeriod(e, { width: "wide", context: "formatting" }) || r.dayPeriod(e, { width: "abbreviated", context: "formatting" }) || r.dayPeriod(e, { width: "narrow", context: "formatting" });
                    }
                } }, { key: "set", value: function (e, t, r) { e.setUTCHours(e$(r), 0, 0, 0); return e; } }]);
        return r;
    }(ec), tn = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 80);
            ei(W(e), "incompatibleTokens", ["a", "B", "H", "k", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "b":
                        case "bb":
                        case "bbb": return r.dayPeriod(e, { width: "abbreviated", context: "formatting" }) || r.dayPeriod(e, { width: "narrow", context: "formatting" });
                        case "bbbbb": return r.dayPeriod(e, { width: "narrow", context: "formatting" });
                        default: return r.dayPeriod(e, { width: "wide", context: "formatting" }) || r.dayPeriod(e, { width: "abbreviated", context: "formatting" }) || r.dayPeriod(e, { width: "narrow", context: "formatting" });
                    }
                } }, { key: "set", value: function (e, t, r) { e.setUTCHours(e$(r), 0, 0, 0); return e; } }]);
        return r;
    }(ec), to = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 80);
            ei(W(e), "incompatibleTokens", ["a", "b", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "B":
                        case "BB":
                        case "BBB": return r.dayPeriod(e, { width: "abbreviated", context: "formatting" }) || r.dayPeriod(e, { width: "narrow", context: "formatting" });
                        case "BBBBB": return r.dayPeriod(e, { width: "narrow", context: "formatting" });
                        default: return r.dayPeriod(e, { width: "wide", context: "formatting" }) || r.dayPeriod(e, { width: "abbreviated", context: "formatting" }) || r.dayPeriod(e, { width: "narrow", context: "formatting" });
                    }
                } }, { key: "set", value: function (e, t, r) { e.setUTCHours(e$(r), 0, 0, 0); return e; } }]);
        return r;
    }(ec), tl = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 70);
            ei(W(e), "incompatibleTokens", ["H", "K", "k", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "h": return eG(ey, e);
                        case "ho": return r.ordinalNumber(e, { unit: "hour" });
                        default: return eR(t.length, e);
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 1 && t <= 12; } }, { key: "set", value: function (e, t, r) { var s = e.getUTCHours() >= 12; s && r < 12 ? e.setUTCHours(r + 12, 0, 0, 0) : s || 12 !== r ? e.setUTCHours(r, 0, 0, 0) : e.setUTCHours(0, 0, 0, 0); return e; } }]);
        return r;
    }(ec), tc = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 70);
            ei(W(e), "incompatibleTokens", ["a", "b", "h", "K", "k", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "H": return eG(ex, e);
                        case "Ho": return r.ordinalNumber(e, { unit: "hour" });
                        default: return eR(t.length, e);
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 0 && t <= 23; } }, { key: "set", value: function (e, t, r) { e.setUTCHours(r, 0, 0, 0); return e; } }]);
        return r;
    }(ec), td = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 70);
            ei(W(e), "incompatibleTokens", ["h", "H", "k", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "K": return eG(eg, e);
                        case "Ko": return r.ordinalNumber(e, { unit: "hour" });
                        default: return eR(t.length, e);
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 0 && t <= 11; } }, { key: "set", value: function (e, t, r) { e.getUTCHours() >= 12 && r < 12 ? e.setUTCHours(r + 12, 0, 0, 0) : e.setUTCHours(r, 0, 0, 0); return e; } }]);
        return r;
    }(ec), tu = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 70);
            ei(W(e), "incompatibleTokens", ["a", "b", "h", "H", "K", "t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "k": return eG(eC, e);
                        case "ko": return r.ordinalNumber(e, { unit: "hour" });
                        default: return eR(t.length, e);
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 1 && t <= 24; } }, { key: "set", value: function (e, t, r) { e.setUTCHours(r <= 24 ? r % 24 : r, 0, 0, 0); return e; } }]);
        return r;
    }(ec), tp = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 60);
            ei(W(e), "incompatibleTokens", ["t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "m": return eG(ev, e);
                        case "mo": return r.ordinalNumber(e, { unit: "minute" });
                        default: return eR(t.length, e);
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 0 && t <= 59; } }, { key: "set", value: function (e, t, r) { e.setUTCMinutes(r, 0, 0); return e; } }]);
        return r;
    }(ec), th = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 50);
            ei(W(e), "incompatibleTokens", ["t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t, r) {
                    switch (t) {
                        case "s": return eG(eL, e);
                        case "so": return r.ordinalNumber(e, { unit: "second" });
                        default: return eR(t.length, e);
                    }
                } }, { key: "validate", value: function (e, t) { return t >= 0 && t <= 59; } }, { key: "set", value: function (e, t, r) { e.setUTCSeconds(r, 0); return e; } }]);
        return r;
    }(ec), tf = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 30);
            ei(W(e), "incompatibleTokens", ["t", "T"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t) { return eO(eR(t.length, e), function (e) { return Math.floor(e * Math.pow(10, -t.length + 3)); }); } }, { key: "set", value: function (e, t, r) { e.setUTCMilliseconds(r); return e; } }]);
        return r;
    }(ec), tm = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 10);
            ei(W(e), "incompatibleTokens", ["t", "T", "x"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t) {
                    switch (t) {
                        case "X": return eE(eA, e);
                        case "XX": return eE(eN, e);
                        case "XXXX": return eE(eU, e);
                        case "XXXXX": return eE(eF, e);
                        default: return eE(eB, e);
                    }
                } }, { key: "set", value: function (e, t, r) { return t.timestampIsSet ? e : new Date(e.getTime() - r); } }]);
        return r;
    }(ec), tx = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 10);
            ei(W(e), "incompatibleTokens", ["t", "T", "X"]);
            return e;
        }
        ea(r, [{ key: "parse", value: function (e, t) {
                    switch (t) {
                        case "x": return eE(eA, e);
                        case "xx": return eE(eN, e);
                        case "xxxx": return eE(eU, e);
                        case "xxxxx": return eE(eF, e);
                        default: return eE(eB, e);
                    }
                } }, { key: "set", value: function (e, t, r) { return t.timestampIsSet ? e : new Date(e.getTime() - r); } }]);
        return r;
    }(ec), tC = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 40);
            ei(W(e), "incompatibleTokens", "*");
            return e;
        }
        ea(r, [{ key: "parse", value: function (e) { return eG(eM, e); } }, { key: "set", value: function (e, t, r) { return [new Date(1e3 * r), { timestampIsSet: true }]; } }]);
        return r;
    }(ec), tg = function (e) {
        Q(r, e);
        var t = ee(r);
        function r() {
            var e;
            et(this, r);
            for (var s = arguments.length, a = Array(s), i = 0; i < s; i++)
                a[i] = arguments[i];
            ei(W(e = t.call.apply(t, [this].concat(a))), "priority", 20);
            ei(W(e), "incompatibleTokens", "*");
            return e;
        }
        ea(r, [{ key: "parse", value: function (e) { return eG(eM, e); } }, { key: "set", value: function (e, t, r) { return [new Date(r), { timestampIsSet: true }]; } }]);
        return r;
    }(ec), ty = { G: new ed, y: new eD, Y: new ez, R: new eW, u: new eJ, Q: new eQ, q: new eY, M: new eX, L: new e1, w: new e2, I: new e3, d: new e8, D: new e6, E: new tt, e: new tr, c: new ts, i: new ta, a: new ti, b: new tn, B: new to, h: new tl, H: new tc, K: new td, k: new tu, m: new tp, s: new th, S: new tf, X: new tm, x: new tx, t: new tC, T: new tg }, tv = /[yYQqMLwIdDecihHKkms]o|(\w)\1*|''|'(''|[^'])+('|$)|./g, tL = /P+p+|P+|p+|''|'(''|[^'])+('|$)|./g, tj = /^'([^]*?)'?$/, tw = /''/g, tb = /\S/, tk = /[a-zA-Z]/, tM = e.i(135255), tS = e.i(744735);
    let tT = ({ styles: e, ...r }) => (0, t.jsx)(tS.Icon, { viewBox: "0 0 12 12", size: 12, fill: "none", styles: N.css.raw({ color: "black" }, e), ...r, children: (0, t.jsx)("path", { d: "M12 3.00002L10.5882 1.58826L4.58824 7.58826L1.41176 4.41178L0 5.82354L4.58827 10.4117L12 3.00002Z", fill: "currentColor" }) }), tP = N.css.raw({ alignItems: "center", height: "21px", py: "0", zIndex: "relativeFront2" });
    function t_({ children: e, styles: r, ...s }) { return (0, t.jsx)(tM.Badge, { styles: N.css.raw(tP, r), ...s, children: e }); }
    function tA() { return (0, t.jsxs)(t_, { colorPalette: "green", styles: N.css.raw({ position: { base: "relative", xl: "absolute" }, right: { xl: "8" }, top: { xl: "8" } }), children: [(0, t.jsx)(tT, { styles: N.css.raw({ color: "icon.onColor.primary" }) }), (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Complete", id: "U78NhE" })] }); }
    function tN({ retiringOn: e }) {
        let r = function (e, t, r, s) {
            (0, K.default)(3, arguments);
            var a = String(e), i = String(t), n = (0, e7.getDefaultOptions)(), o = null != (d = null != (u = null == s ? undefined : s.locale) ? u : n.locale) ? d : Z.default;
            if (!o.match)
                throw RangeError("locale must contain match property");
            var l = (0, z.default)(null != (p = null != (h = null != (f = null != (m = null == s ? undefined : s.firstWeekContainsDate) ? m : null == s || null == (x = s.locale) || null == (C = x.options) ? undefined : C.firstWeekContainsDate) ? f : n.firstWeekContainsDate) ? h : null == (g = n.locale) || null == (y = g.options) ? undefined : y.firstWeekContainsDate) ? p : 1);
            if (!(l >= 1 && l <= 7))
                throw RangeError("firstWeekContainsDate must be between 1 and 7 inclusively");
            var c = (0, z.default)(null != (v = null != (L = null != (j = null != (w = null == s ? undefined : s.weekStartsOn) ? w : null == s || null == (b = s.locale) || null == (k = b.options) ? undefined : k.weekStartsOn) ? j : n.weekStartsOn) ? L : null == (M = n.locale) || null == (S = M.options) ? undefined : S.weekStartsOn) ? v : 0);
            if (!(c >= 0 && c <= 6))
                throw RangeError("weekStartsOn must be between 0 and 6 inclusively");
            if ("" === i)
                if ("" === a)
                    return (0, I.default)(r);
                else
                    return new Date(NaN);
            var d, u, p, h, f, m, x, C, g, y, v, L, j, w, b, k, M, S, T, P = { firstWeekContainsDate: l, weekStartsOn: c, locale: o }, _ = [new el], A = i.match(tL).map(function (e) { var t = e[0]; return t in D.default ? (0, D.default[t])(e, o.formatLong) : e; }).join("").match(tv), N = [], U = R(A);
            try {
                for (U.s(); !(T = U.n()).done;) {
                    var B = function () {
                        var t = T.value;
                        if (!(null != s && s.useAdditionalWeekYearTokens) && (0, q.isProtectedWeekYearToken)(t)) {
                            (0, q.throwProtectedError)(t, i, e);
                        }
                        if (!(null != s && s.useAdditionalDayOfYearTokens) && (0, q.isProtectedDayOfYearToken)(t)) {
                            (0, q.throwProtectedError)(t, i, e);
                        }
                        var r = t[0], n = ty[r];
                        if (n) {
                            var l = n.incompatibleTokens;
                            if (Array.isArray(l)) {
                                var c = N.find(function (e) { return l.includes(e.token) || e.token === r; });
                                if (c)
                                    throw RangeError("The format string mustn't contain `".concat(c.fullToken, "` and `").concat(t, "` at the same time"));
                            }
                            else if ("*" === n.incompatibleTokens && N.length > 0)
                                throw RangeError("The format string mustn't contain `".concat(t, "` and any other token at the same time"));
                            N.push({ token: r, fullToken: t });
                            var d = n.run(a, t, o.match, P);
                            if (!d)
                                return { v: new Date(NaN) };
                            _.push(d.setter);
                            a = d.rest;
                        }
                        else {
                            if (r.match(tk))
                                throw RangeError("Format string contains an unescaped latin alphabet character `" + r + "`");
                            if ("''" === t ? t = "'" : "'" === r && (t = t.match(tj)[1].replace(tw, "'")), 0 !== a.indexOf(t))
                                return { v: new Date(NaN) };
                            a = a.slice(t.length);
                        }
                    }();
                    if ("object" === (0, G.default)(B))
                        return B.v;
                }
            }
            catch (e) {
                U.e(e);
            }
            finally {
                U.f();
            }
            if (a.length > 0 && tb.test(a))
                return new Date(NaN);
            var F = _.map(function (e) { return e.priority; }).sort(function (e, t) { return t - e; }).filter(function (e, t, r) { return r.indexOf(e) === t; }).map(function (e) { return _.filter(function (t) { return t.priority === e; }).sort(function (e, t) { return t.subPriority - e.subPriority; }); }).map(function (e) { return e[0]; }), O = (0, I.default)(r);
            if (isNaN(O.getTime()))
                return new Date(NaN);
            var E, W = (0, $.default)(O, (0, H.default)(O)), J = {}, Q = R(F);
            try {
                for (Q.s(); !(E = Q.n()).done;) {
                    var Y = E.value;
                    if (!Y.validate(W, P))
                        return new Date(NaN);
                    var X = Y.set(W, J, P);
                    Array.isArray(X) ? (W = X[0], (0, V.default)(J, X[1])) : W = X;
                }
            }
            catch (e) {
                Q.e(e);
            }
            finally {
                Q.f();
            }
            return W;
        }(e, "yyyy-MM-dd", new Date);
        return (0, t.jsx)(t_, { colorPalette: "yellow", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Retiring on {date}", id: "f3pg94", values: { date: (0, O.format)(r, "LLLL d, yyyy") } }) });
    }
    function tU() { return (0, t.jsx)(t_, { styles: N.css.raw({ bgGradient: "iridescentSecondary", color: "text.iridescent.secondary" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Premium Course", id: "aYgt4z" }) }); }
    var tB = e.i(198833), tF = e.i(528075);
    let tO = { name: "course_collaborator_clicked", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { collaboratorName: { name: "collaborator_name", type: "string", required: true }, courseSlug: { name: "course_slug", type: "string", required: true } } };
    var tG = e.i(74357);
    let tE = N.css.raw({ height: "4", width: "4" }), tR = N.css.raw({ color: "text.primary", _hover: { textDecoration: "underline" } });
    function tZ({ collaborators: e, courseSlug: r }) { return (0, t.jsxs)(A.VStack, { styles: N.css.raw({ alignItems: { base: "center", xl: "flex-start" }, gap: "1" }), children: [(0, t.jsx)(S.P, { styles: N.css.raw({ color: "text.secondary", textStyle: "body.sm" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Made in collaboration with", id: "/rP1Ae" }) }), e.map(e => (0, t.jsxs)(tF.HStack, { styles: N.css.raw({ gap: "2" }), children: [(0, t.jsx)(tB.Img, { src: e.image, alt: "", styles: tE, width: 16, height: 16 }), (0, t.jsx)(k.default, { href: e.link, className: (0, N.css)(tR), target: "_blank", onClick: () => { (0, tG.track)(tO, { collaboratorName: e.name, courseSlug: r }); }, children: e.name })] }, `${e.name}-${e.link}`))] }); }
    var t$ = e.i(513257);
    function tI(e) { return (0, t.jsx)(tS.Icon, { viewBox: "0 0 16 16", size: 16, fill: "none", ...e, children: (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M12.7954 10.4265C11.5238 11.359 9.82479 11.9 7.99805 11.9C6.1713 11.9 4.47227 11.359 3.20071 10.4265C1.93614 9.49917 0.998047 8.09725 0.998047 6.4C0.998047 6.14793 1.01874 5.90238 1.05812 5.66392C0.74523 6.14347 0.488251 6.65679 0.305557 7.19115C-0.208199 8.69384 -0.135885 10.4099 1.0007 11.8447C2.33495 13.5289 4.52453 14.9 7.99997 14.9C11.4754 14.9 13.665 13.5289 14.9993 11.8446C16.1359 10.4099 16.2082 8.69384 15.6945 7.19115C15.5107 6.6538 15.2519 6.13772 14.9366 5.65587C14.9769 5.89685 14.998 6.14509 14.998 6.4C14.998 8.09725 14.06 9.49917 12.7954 10.4265ZM7.99805 10.8C11.3118 10.8 13.998 8.83005 13.998 6.4C13.998 3.96995 11.3118 2 7.99805 2C4.68434 2 1.99805 3.96995 1.99805 6.4C1.99805 8.83005 4.68434 10.8 7.99805 10.8ZM7.99805 8.9C10.2072 8.9 11.998 7.78071 11.998 6.4C11.998 5.01929 10.2072 3.9 7.99805 3.9C5.78891 3.9 3.99805 5.01929 3.99805 6.4C3.99805 7.78071 5.78891 8.9 7.99805 8.9Z", fill: "currentColor" }) }); }
    var tV = e.i(131628);
    let tD = N.css.raw({ alignItems: "center", color: "text.primary", display: "inline-flex", gap: "2" });
    function tH({ numExercises: e = 0, numLessons: r }) { return (0, t.jsxs)(tF.HStack, { styles: N.css.raw({ flexWrap: "wrap", gap: "4" }), children: [(0, t.jsxs)(t$.Span, { styles: tD, children: [(0, t.jsx)(tI, { styles: N.css.raw({ boxSize: "4" }) }), (0, t.jsx)(t$.Span, { styles: N.css.raw({ textStyle: "body.sm" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "{numLessons, plural, one {1 Lesson} other {# Lessons}}", values: { numLessons: r }, id: "LlX8XS" }) })] }), e > 0 && (0, t.jsxs)(t$.Span, { styles: tD, children: [(0, t.jsx)(tV.PracticeIcon, { styles: N.css.raw({ boxSize: "4" }) }), (0, t.jsx)(t$.Span, { styles: N.css.raw({ textStyle: "body.sm" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "{numExercises} Exercises", values: { numExercises: e }, id: "nEk9DS" }) })] })] }); }
    var tq = e.i(9627), tz = e.i(343124);
    function tK({ count: e }) { return (0, t.jsxs)(tF.HStack, { styles: N.css.raw({ gap: "2" }), children: [(0, t.jsx)(tq.default, { src: tz.default, alt: "", width: 16, height: 16 }), (0, t.jsx)(t$.Span, { styles: N.css.raw({ textStyle: "body.sm" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "{count, plural, one {# Practice test} other {# Practice tests}}", id: "STiD8+", values: { count: e } }) })] }); }
    var tW = e.i(952363), tJ = e.i(737468);
    function tQ({ dueDate: e, id: r }) { let s = (0, i.useIntl)(), a = e ? s.formatMessage({ defaultMessage: "Assigned · Due {date}", id: "8H6rjE" }, { date: s.formatDate((0, tW.parseISO)(e), { day: "numeric", month: "long", weekday: "long" }) }) : s.formatMessage({ defaultMessage: "Assigned", id: "iZDRGO" }); return (0, t.jsxs)(tM.Badge, { id: r, colorPalette: "purple", variant: "subtle", children: [(0, t.jsx)(tJ.AssignmentsIcon, {}), a] }); }
    let tY = N.css.raw({ background: { base: "[linear-gradient(to bottom, rgb(from token(colors.green.500) r g b / 0.2), token(colors.whiteAlpha.200))]", xl: "[radial-gradient(75% 85% at top right, rgb(from token(colors.green.500) r g b / 0.2), token(colors.whiteAlpha.200))]" } }), tX = (0, m.forwardRef)((e, r) => { let { assignmentDueDate: s, course: a, practiceTestCount: i } = e, n = (0, m.useRef)(null), o = "100px", l = { base: "center", xl: "flex-start" }, c = 100 === a.percentComplete; return (0, t.jsxs)(y.Flex, { ref: r, styles: N.css.raw({ alignItems: l, backgroundColor: "bg.primary", borderColor: { xl: "border.primary" }, borderRadius: { base: "none", xl: "2xl" }, borderStyle: { base: "none", xl: "solid" }, borderWidth: { base: "0", xl: "2px" }, display: "flex", flexDirection: "column", gap: "4", maxW: { base: "590px", xl: "487px" }, pb: "8", position: "relative", pt: { base: "[52px]", xl: "8" }, px: "8", width: "full", zIndex: "relativeFront2" }, c ? tY : undefined), children: [(0, t.jsx)(y.Flex, { styles: N.css.raw({ alignItems: l, display: "flex", flexDirection: "column", p: "0" }), children: (0, t.jsxs)(y.Flex, { styles: N.css.raw({ alignItems: l, flexDirection: "column", gap: { base: "8", xl: "6" } }), children: [a.imageUrl && (0, t.jsx)(g.Box, { styles: N.css.raw({ minHeight: "100px" }), children: (0, t.jsx)(tB.Img, { loading: "lazy", src: a.imageUrl, width: o, height: o, alt: "", styles: N.css.raw({ position: "relative", zIndex: "relativeFront" }) }) }), (0, t.jsxs)(A.VStack, { styles: N.css.raw({ alignItems: l }), children: [undefined !== s && (0, t.jsx)(tQ, { dueDate: s }), a.retiringOn && (0, t.jsx)(tN, { retiringOn: a.retiringOn }), a.premiumOnly && (0, t.jsx)(tU, {}), (0, t.jsx)(g.Box, { ref: n, styles: N.css.raw({ minH: "30px" }), children: (0, t.jsx)(P.Heading, { as: "h2", styles: N.css.raw({ color: "text.primary", minW: "full", textAlign: { base: "center", xl: "left" }, textStyle: "heading.lg", zIndex: "relativeFront" }), children: a.title }) })] })] }) }), (0, t.jsxs)(y.Flex, { styles: N.css.raw({ alignItems: l, display: "flex", flexDirection: "column", gap: "6", p: "0", textAlign: { base: "center", xl: "left" } }), children: [(0, t.jsxs)(A.VStack, { styles: N.css.raw({ alignItems: l, gap: "4" }), children: [(0, t.jsx)(S.P, { styles: N.css.raw({ color: "text.secondary", textStyle: "body.base" }), children: a.introText }), a.collaborators.length > 0 && (0, t.jsx)(tZ, { collaborators: a.collaborators, courseSlug: a.slug })] }), c && (0, t.jsx)(tA, {}), null != i ? (0, t.jsx)(tK, { count: i }) : (0, t.jsx)(tH, { numLessons: a.lessonCount, numExercises: a.exerciseCount })] })] }); });
    var t1 = e.i(383681), t0 = e.i(960176);
    let t2 = { name: "clicked_up_next_visit_course", queue: "ui", flag: "is_ui_event", destinations: ["amplitude", "kinesis"], props: { action: { name: "action", type: "enum", required: false, values: ["click", "modal"] }, eventCategory: { name: "event_category", type: "enum", required: false, values: ["ui"] }, upNextCourseSlug: { name: "up_next_course_slug", type: "string", required: true } } }, t9 = (0, m.forwardRef)(({ colorScheme: e, courseDescription: r, courseSlug: s, courseTitle: a, isPremiumCourse: i, isPreviousCourseCompleted: n, learningPathSlug: o }, l) => { let d = (0, c.buildCourseUrl)({ courseSlug: s, learningPathSlug: o ?? null }), u = () => { (0, tG.track)(t2, { action: "click", eventCategory: "ui", upNextCourseSlug: s }); }; return (0, t.jsxs)(A.VStack, { ref: l, styles: N.css.raw({ gap: i ? "8" : "16", maxW: "590px", px: "5", textAlign: "center" }), children: [(0, t.jsx)(g.Box, { styles: N.css.raw({ px: "5", width: "full" }), children: (0, t.jsx)(t0.Center, { styles: N.css.raw({ borderBottomStyle: "solid", borderBottomWidth: "2px", borderColor: "border.solid", height: "30px" }), children: (0, t.jsx)(S.P, { styles: N.css.raw({ color: "text.secondary", fontWeight: "bold", textStyle: "body.xs", textTransform: "uppercase" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Up next", id: "nC+1Um" }) }) }) }), (0, t.jsxs)(A.VStack, { styles: N.css.raw({ gap: "6" }), children: [(0, t.jsxs)(A.VStack, { styles: N.css.raw({ gap: i ? "9" : "4" }), children: [(0, t.jsxs)(A.VStack, { styles: N.css.raw({ gap: "2" }), children: [i && (0, t.jsx)(tU, {}), (0, t.jsx)(P.Heading, { as: "h3", styles: N.css.raw({ textStyle: "heading.lg" }), children: a })] }), (0, t.jsx)(S.P, { styles: N.css.raw({ color: "text.secondary" }), children: r })] }), n ? (0, t.jsx)(t1.Button3D, { colorPalette: e, href: d, onClick: u, shimmer: "animated", styles: N.css.raw({ width: "full" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Continue", id: "acrOoz" }) }) : (0, t.jsx)(t1.Button3D, { href: d, onClick: u, styles: N.css.raw({ width: "full" }), variant: "secondary", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Jump ahead", id: "Uc1Uht" }) })] })] }); });
    var t3 = e.i(147065), t5 = e.i(749737), t4 = e.i(738619);
    let t8 = N.css.raw({ maxW: "392px", position: "relative", px: "0", scrollSnapAlign: "center", width: "full" }), t6 = [N.css.raw({ justifyContent: "center" }), N.css.raw({ justifyContent: "flex-start" }), N.css.raw({ justifyContent: "center" }), N.css.raw({ justifyContent: "flex-end" })], t7 = (0, m.forwardRef)(({ children: e, index: r, styles: s, ...a }, i) => (0, t.jsxs)(y.Flex, { styles: N.css.raw(t8, t6[r % t6.length], s), ...a, children: [(0, t.jsx)(g.Box, { ref: i, styles: N.css.raw({ bottom: "0", height: "76px", left: "0", pointerEvents: "none", position: "absolute", visibility: "hidden", width: "full", zIndex: "relativeBack" }) }), e] })), re = e => "GameboardLessonNode" === e.__typename || "GameboardLevelReviewNode" === e.__typename || "GameboardLevelCheckNode" === e.__typename || "GameboardPracticeTestNode" === e.__typename;
    var rt = e.i(524779), rr = e.i(755226), rs = e.i(655870);
    let ra = (e, t) => {
        let [r, s, a] = (0, t4.useIntersectionObserver)(t);
        (0, m.useEffect)(() => {
            if (e) {
                r(e);
            }
        }, [e, r]);
        return [s, a];
    };
    function ri(e, t) {
        if (!t)
            return null;
        let r = e.find(e => e.nodesV2.some(e => "GameboardLessonNode" === e.__typename && e.lessonSlug === t)), s = r?.nodesV2.find(e => "GameboardLessonNode" === e.__typename && e.lessonSlug === t);
        return s?.nodeKey ?? null;
    }
    let rn = () => ({ actionData: { action: j.GameboardNodeAction.TooFarToJump, type: "GameboardNode" }, contentSlug: "", contentType: "lesson", nodeKey: "", practiceSetFlavor: undefined, title: "", tooltipAction: j.GameboardNodeAction.TooFarToJump, versionName: null });
    function ro(e) { return { isInsertion: e?.insertion != null, number: e?.displayNumber ?? null, slug: e?.slug ?? "", title: e?.name ?? "" }; }
    function rl(e, t, r) {
        if (!e)
            return rn();
        if ("GameboardPracticeTestNode" === e.__typename)
            return { actionData: { action: e.practiceTestNodeAction, assessmentType: e.assessmentType, composite: e.latestResults?.composite ?? null, contentSlug: e.selectedPracticeSlug ?? e.nodeKey, specSlug: e.specSlug, type: "GameboardPracticeTestNode" }, contentSlug: e.selectedPracticeSlug ?? e.nodeKey, contentType: "practice", nodeKey: e.nodeKey, practiceSetFlavor: j.PracticeSetFlavor.PracticeTest, title: e.title, tooltipAction: e.practiceTestNodeAction, versionName: null };
        if ("GameboardLevelCheckNode" === e.__typename) {
            let s = t.findIndex(t => t.nodesV2?.some(t => t.nodeKey === e.nodeKey)), a = t[s], i = s > 0 ? t[s - 1] : undefined;
            return { actionData: { action: e.levelCheckNodeAction, contentUrl: e.contentUrl, courseSlug: r, gatingLevel: i ? ro(i) : undefined, level: ro(a), practiceSlug: e.practiceSlug, type: "GameboardLevelCheckNode" }, contentSlug: e.practiceSlug, contentType: "practice", nodeKey: e.nodeKey, practiceSetFlavor: undefined, title: e.title, tooltipAction: e.levelCheckNodeAction, versionName: null };
        }
        if ("GameboardLessonNode" === e.__typename) {
            let s, a, i, n = e.lessonNodeAction === j.GameboardNodeAction.Practice || e.lessonNodeAction === j.GameboardNodeAction.ContinuePractice, o = (e.lessonNodeAction === j.GameboardNodeAction.LevelCheckRequired || e.lessonNodeAction === j.GameboardNodeAction.TooFarToJump) && t && r ? (a = (s = t.findIndex(t => t.nodesV2.some(t => t.nodeKey === e.nodeKey))) > 0 ? t[s - 1] : undefined, i = e.gatingLevelCheck, { courseSlug: r, gatingLevel: a ? ro(a) : undefined, levelCheckContentUrl: i?.contentUrl, levelCheckPracticeSlug: i?.practiceSlug }) : undefined;
            return { actionData: { action: e.lessonNodeAction, type: "GameboardNode", ...o }, contentSlug: e.lessonSlug, contentType: "lesson", nodeKey: e.nodeKey, practiceSetFlavor: n ? j.PracticeSetFlavor.LessonNode : undefined, title: e.title, tooltipAction: e.lessonNodeAction, versionName: e.lessonVersionName ?? null };
        }
        return "GameboardLevelReviewNode" === e.__typename ? { actionData: { action: e.levelReviewNodeAction, type: "GameboardLevelReviewNode" }, contentSlug: e.practiceSlug, contentType: "practice", nodeKey: e.nodeKey, practiceSetFlavor: j.PracticeSetFlavor.LevelReviewNode, title: e.title, tooltipAction: e.levelReviewNodeAction, versionName: null } : ((0, rr.unreachableFallback)({ destination: "axiom", message: "Unhandled gameboard node type in getNodeNavigationInfo", unreachableValue: e }), rn());
    }
    var rc = e.i(270985), rd = e.i(270002), ru = e.i(665430);
    let rp = () => (0, t.jsxs)(A.VStack, { styles: N.css.raw({ gap: "4", maxW: "590px", textAlign: "center", width: "full" }), children: [(0, t.jsx)(P.Heading, { as: "h2", styles: N.css.raw({ textAlign: "center", textStyle: "heading.md" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Desktop only", id: "hG0uP4" }) }), (0, t.jsx)(S.P, { styles: N.css.raw({ color: "text.secondary", textAlign: "center", textStyle: "body.sm" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "This course is designed for desktop only. Try a different course or open this one on desktop.", id: "ebEU2b" }) }), (0, t.jsx)(ru.Button, { disabled: true, variant: "primary", styles: N.css.raw({ minW: "fit-content", width: "full" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Start", id: "mOFG3K" }) })] });
    var rh = e.i(476783), rf = e.i(747161);
    let rm = N.css.raw({ bg: "bg.primary", borderColor: "border.primary", color: "text.primary", height: "12", padding: "0", width: "12", _active: { bg: "bg.alpha", borderColor: "border.hover" }, _focusVisible: { bg: "bg.primary", borderColor: "border.primary" }, _hover: { borderColor: "border.hover" } }), rx = ({ direction: e, styles: r, ...s }) => (0, t.jsx)(rh.IconButton, { round: true, variant: "tertiary", styles: N.css.raw(rm, r), ...s, children: (0, t.jsx)(rf.CaretIcon, { direction: e }) });
    var rC = e.i(320585);
    let rg = N.css.raw({ bg: "bg.elevated", borderColor: "border.solid", borderRadius: "[40px]", borderStyle: "solid", borderWidth: "2px", display: "flex", flexDirection: "column", gap: "4", pb: "4", position: "relative", pt: "6", px: "4", zIndex: "relativeFront" }), ry = ({ colorScheme: e, startAnimation: r = false, styles: s }) => (0, t.jsx)(g.Box, { styles: N.css.raw({ aspectRatio: "618/297", left: "[50%]", pointerEvents: "none", position: "absolute", transform: "translate(-50%)", width: "[176%]" }, s), style: { backgroundColor: rC.token.var(`colors.${e}.500`), maskImage: `radial-gradient(
        46.7% 49.2% at center 52.9%,
        rgba(0, 0, 0, 0.85) 0%,
        transparent 100%
      )`, opacity: r ? .6 : .4, top: "calc(-1 * 48px)", transition: r ? "opacity 0.05s ease-out" : "opacity 0.3s ease-in-out", WebkitMaskImage: `radial-gradient(
        46.7% 49.2% at center 52.9%,
        rgba(0, 0, 0, 0.85) 0%,
        transparent 100%
      )` } }), rv = (0, m.forwardRef)(({ backgroundStyles: e, cardStyles: r, children: s, colorScheme: a, containerStyles: i }, n) => { let [o, l] = (0, m.useState)(false), c = (0, m.useRef)(null), d = () => { l(true); setTimeout(() => l(false), 250); }; (0, m.useImperativeHandle)(n, () => ({ bounce: d, getElement: () => c.current })); return (0, t.jsx)(g.Box, { styles: N.css.raw({ maxW: "590px", minW: "fit-content", w: "full" }), children: (0, t.jsxs)(rd.MotionBox, { styles: N.css.raw({ position: "relative", width: "full" }, i), animate: o ? { y: [-8, 0] } : { y: 0 }, transition: { bounce: .7, duration: 1.8, type: "spring" }, children: [(0, t.jsx)(ry, { colorScheme: a, startAnimation: o, styles: e }), (0, t.jsx)(y.Flex, { ref: c, "data-testid": "icp-fixed-footer-card", styles: N.css.raw(rg, r), children: s })] }) }); });
    var rL = e.i(792862);
    let rj = "M10.5035 0.130861C10.818 -0.0436205 11.2003 -0.0436201 11.5149 0.130861L21.4815 5.65911C21.8128 5.84289 22.0183 6.19195 22.0183 6.57083V17.223C22.0183 17.6019 21.8128 17.9509 21.4815 18.1347L11.5149 23.6629C11.2003 23.8374 10.818 23.8374 10.5035 23.6629L0.536868 18.1347C0.205544 17.9509 0 17.6019 0 17.223V6.57083C0 6.19195 0.205544 5.84289 0.536867 5.65911L10.5035 0.130861Z", rw = ({ colorScheme: e = "blue", levelNumber: r, ...s }) => { let a = (0, m.useId)(), i = (0, m.useId)(), n = "oat" === e ? rC.token.var(`colors.${e}.200`) : rC.token.var(`colors.${e}.500`); return (0, t.jsxs)(tS.Icon, { viewBox: "0 0 24 24", fill: "none", ...s, children: [(0, t.jsxs)("defs", { children: [(0, t.jsx)("clipPath", { id: i, children: (0, t.jsx)("path", { d: rj, transform: "translate(0.991 0.103)" }) }), (0, t.jsxs)("filter", { id: a, x: "0", y: "0", width: "36", height: "36", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: [(0, t.jsx)("feFlood", { floodOpacity: "0", result: "bg" }), (0, t.jsx)("feBlend", { in: "SourceGraphic", in2: "bg", result: "shape" }), (0, t.jsx)("feGaussianBlur", { stdDeviation: "3.85", result: "blur" })] })] }), (0, t.jsxs)("g", { clipPath: `url(#${i})`, children: [(0, t.jsx)("path", { d: rj, fill: "#808080", transform: "translate(0.991 0.103)" }), (0, t.jsx)("path", { d: "M10.623 0.05C10.866 -0.092 11.172 0.084 11.172 0.365V4.873C11.172 4.964 11.138 5.052 11.077 5.119L7.618 8.915C7.522 9.021 7.373 9.061 7.237 9.017L0.255 6.8C-0.047 6.704 -0.092 6.296 0.181 6.137L10.623 0.05Z", fill: "#CCCCCC", transform: "translate(11.981 -0.337)" }), (0, t.jsx)("path", { d: "M10.5 0.052C10.743 -0.093 11.052 0.082 11.052 0.365V6.305C11.052 6.453 10.963 6.586 10.826 6.642L5.088 9.019C4.993 9.059 4.886 9.056 4.793 9.012L0.209 6.842C-0.055 6.717 -0.073 6.348 0.178 6.199L10.5 0.052Z", fill: "#4C4C4C", transform: "translate(0.521 15.733)" }), (0, t.jsx)("path", { d: "M9.41 0.038C9.653 -0.081 9.936 0.095 9.936 0.365V11.085C9.936 11.333 9.693 11.509 9.457 11.431L2.297 9.073C2.208 9.043 2.134 8.981 2.089 8.898L0.043 5.066C-0.054 4.884 0.019 4.658 0.204 4.567L9.41 0.038Z", fill: "#4C4C4C", transform: "translate(13.291 6.463)" }), (0, t.jsx)("path", { d: "M6.453 0.136C6.785 -0.045 7.187 -0.045 7.52 0.136L13.389 3.328C13.749 3.523 13.973 3.9 13.973 4.309V11.213C13.973 11.632 13.738 12.016 13.365 12.207L7.496 15.217C7.176 15.381 6.797 15.381 6.477 15.217L0.607 12.207C0.235 12.016 0 11.632 0 11.213V4.309C0 3.9 0.224 3.523 0.583 3.328L6.453 0.136Z", fill: "#999999", transform: "translate(4.888 4.063)" }), (0, t.jsx)("path", { d: rj, fill: n, transform: "translate(0.991 0.103)", style: { mixBlendMode: "color" } }), (0, t.jsx)("g", { style: { mixBlendMode: "screen" }, filter: `url(#${a})`, children: (0, t.jsx)("circle", { cx: "11", cy: "6.2", r: "10", fill: "white", opacity: "0.7" }) }), (0, t.jsx)("text", { x: "12", y: "12.4", textAnchor: "middle", dominantBaseline: "central", fill: "white", fontSize: "8", fontWeight: "700", fontFamily: "var(--panda-fonts-brilliant)", children: r })] })] }); };
    function rb(e) { }
    var rk = e.i(349118);
    let rM = { name: "clicked_lesson_tooltip", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { chapterSlug: { name: "chapter_slug", type: "string", required: false }, contentSlug: { name: "content_slug", type: "string", required: true }, contentType: { name: "content_type", type: "enum", required: true, values: ["lesson", "practice", "review"] }, courseSlug: { name: "course_slug", type: "string", required: true }, practiceSetFlavor: { name: "practice_set_flavor", type: "enum", required: false, values: ["ad_hoc", "lesson_node", "level_check_node", "level_review_node", "personalized", "practice_test", "warm_up", "warmup_level_check"] }, tooltipContext: { name: "tooltip_context", type: "enum", required: true, values: ["all problems seen", "continue", "desktop only", "go premium", "jump ahead", "jump ahead with premium", "jump here", "level mastered", "logged out", "practice", "retake", "review", "start", "start level check", "too far to jump", "unlock all lessons now"] } } };
    var rS = e.i(186775);
    let rT = (0, rL.defineMessage)({ defaultMessage: "Start level check", id: "Io9Rbj" }), rP = (0, rL.defineMessage)({ defaultMessage: "Jump here with Premium", id: "kvFFj8" }), r_ = { blackAlpha: "default", blue: "blue", cyan: "blue", gray: "default", green: "green", mint: "green", oat: "default", orange: "orange", papaya: "papaya", pear: "pear", pink: "pink", purple: "purple", red: "red", teal: "teal", whiteAlpha: "default", yellow: "yellow" }, rA = N.css.raw({ width: "full" }), rN = N.css.raw({ mb: "-1", mt: "1" }), rU = N.css.raw({ height: "5", width: "5" }), rB = e => N.css.raw(rA, e ? rN : undefined), rF = ({ children: e, colorScheme: r, level: s }) => (0, t.jsxs)(tF.HStack, { styles: N.css.raw({ gap: "2" }), children: [s && !s.isInsertion && null != s.number ? (0, t.jsx)(rw, { colorScheme: r, levelNumber: s.number, styles: rU }) : null, e] }), rO = ({ actionData: e, colorScheme: s, contentTitle: a, courseSlug: i, isLoading: n, nextUrl: o, onCTAButtonClick: l, onCTALinkClick: c, onCTAPaywallClick: d, onDailyLessonPlan: u }) => {
        let p = r_[s], f = { isLoading: n, shimmer: "animated", styles: rB(n) }, m = (t, r) => { let s = r ? (0, rk.convertPracticeSetFlavorToAnalytics)(r) : undefined; (0, tG.track)(rM, { contentSlug: "GameboardPracticeTestNode" === e.type ? e.contentSlug : a, contentType: "GameboardPracticeTestNode" === e.type ? "practice" : "lesson", courseSlug: i, practiceSetFlavor: s, tooltipContext: t }); }, x = (e, t) => ({ href: o, isLoading: n, styles: rB(n), onClick: r => { m(e, t); r.ctrlKey || r.metaKey || r.shiftKey || (r.preventDefault(), c()); }, onMouseDown: () => h.default.prefetch(o) }), C = (e, t) => ({ ...x(e, t), shimmer: "animated" }), g = (e, t) => ({ ...f, onClick: () => { m(e, t); l(); } }), y = (e, t) => ({ ...f, onClick: () => { m(e, t); d(); } }), v = () => ({ disabled: true, isLoading: n, styles: rB(n) });
        if ("GameboardPracticeTestNode" === e.type) {
            if (e.action === j.GameboardPracticeTestNodeAction.OutOfKeys || e.action === j.GameboardPracticeTestNodeAction.JumpAheadLocked) {
                let r = e.action === j.GameboardPracticeTestNodeAction.OutOfKeys;
                return (0, t.jsx)(t1.Button3D, { ...y(r ? rS.TooltipContext.UNLOCK_ALL_LESSONS_NOW : rS.TooltipContext.JUMP_AHEAD_WITH_PREMIUM, j.PracticeSetFlavor.PracticeTest), colorPalette: "iridescent", children: r ? (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Unlock all lessons now", id: "JBpHcH" }) : (0, t.jsx)(b.FormattedMessage, { ...rP }) });
            }
            if (e.action === j.GameboardPracticeTestNodeAction.Mastered || e.action === j.GameboardPracticeTestNodeAction.SectionComplete)
                return (0, t.jsx)(t1.Button3D, { ...v(), variant: "secondary", colorPalette: "outline", children: e.action === j.GameboardPracticeTestNodeAction.Mastered ? (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Progress check mastered", id: "p5PfpD" }) : (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Section complete", id: "AzbK2j" }) });
            if (e.action === j.GameboardPracticeTestNodeAction.Unavailable)
                return (0, t.jsx)(t1.Button3D, { ...v(), variant: "secondary", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Currently unavailable", id: "m0F6OH" }) });
            if (e.action === j.GameboardPracticeTestNodeAction.LoggedOut)
                return (0, t.jsx)(t1.Button3D, { ...g(rS.TooltipContext.START, j.PracticeSetFlavor.PracticeTest), colorPalette: p, children: e.assessmentType === j.PracticeTestAssessmentType.ProgressCheck ? (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Start progress check", id: "zFBQUD" }) : (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Start", id: "mOFG3K" }) });
            let r = e.assessmentType === j.PracticeTestAssessmentType.ProgressCheck, s = r && e.action === j.GameboardPracticeTestNodeAction.JumpAhead, a = r ? (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Start progress check", id: "zFBQUD" }) : (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Start", id: "mOFG3K" });
            return (0, t.jsx)(t1.Button3D, { ...(s ? x : C)(s ? rS.TooltipContext.JUMP_AHEAD : rS.TooltipContext.START, j.PracticeSetFlavor.PracticeTest), variant: s ? "secondary" : "primary", colorPalette: s ? "outline" : p, children: a });
        }
        if ("GameboardLevelReviewNode" === e.type)
            switch (e.action) {
                case j.GameboardLevelReviewNodeAction.OutOfKeys: return (0, t.jsx)(t1.Button3D, { ...y(rS.TooltipContext.UNLOCK_ALL_LESSONS_NOW), colorPalette: "iridescent", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Unlock all lessons now", id: "JBpHcH" }) });
                case j.GameboardLevelReviewNodeAction.JumpHere: return (0, t.jsx)(t1.Button3D, { ...x(rS.TooltipContext.JUMP_HERE, undefined), variant: "secondary", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Jump here", id: "WCgZJl" }) });
                case j.GameboardLevelReviewNodeAction.JumpHereLocked: return (0, t.jsx)(t1.Button3D, { ...v(), variant: "secondary", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Jump here", id: "WCgZJl" }) });
                case j.GameboardLevelReviewNodeAction.JumpAheadLocked: return (0, t.jsx)(t1.Button3D, { ...v(), variant: "secondary", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Jump ahead", id: "Uc1Uht" }) });
                case j.GameboardLevelReviewNodeAction.LoggedOut: return (0, t.jsx)(t1.Button3D, { ...g(rS.TooltipContext.START, undefined), colorPalette: p, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Start", id: "mOFG3K" }) });
                case j.GameboardLevelReviewNodeAction.Start: return (0, t.jsx)(t1.Button3D, { ...C(rS.TooltipContext.START, j.PracticeSetFlavor.LevelReviewNode), colorPalette: p, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Start", id: "mOFG3K" }) });
                default: return r.captureMessage("Unhandled level review action", { extra: { exhaustiveCheck: e } }), (0, t.jsx)(t1.Button3D, { ...C(rS.TooltipContext.START, j.PracticeSetFlavor.LevelReviewNode), colorPalette: p, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Start", id: "mOFG3K" }) });
            }
        if ("GameboardLevelCheckNode" === e.type) {
            let a = () => (0, t.jsx)(rF, { colorScheme: s, level: e.level, children: (0, t.jsx)(b.FormattedMessage, { ...rT }) });
            switch (e.action) {
                case j.GameboardLevelCheckNodeAction.Start: return (0, t.jsx)(t1.Button3D, { ...C(rS.TooltipContext.START), colorPalette: p, onClick: t => { rb({ action: e.action, courseSlug: e.courseSlug, nodeKey: e.practiceSlug }); C(rS.TooltipContext.START).onClick(t); }, children: a() });
                case j.GameboardLevelCheckNodeAction.JumpHere:
                case j.GameboardLevelCheckNodeAction.LevelCheckRequired: return (0, t.jsx)(t1.Button3D, { ...x(rS.TooltipContext.JUMP_HERE), variant: "secondary", colorPalette: "outline", onClick: t => { rb({ action: e.action, courseSlug: e.courseSlug, nodeKey: e.practiceSlug }); x(rS.TooltipContext.JUMP_HERE).onClick(t); }, children: a() });
                case j.GameboardLevelCheckNodeAction.OutOfKeys:
                    if (u)
                        return (0, t.jsx)(t1.Button3D, { ...y(rS.TooltipContext.UNLOCK_ALL_LESSONS_NOW), colorPalette: "iridescent", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Unlock all lessons now", id: "JBpHcH" }) });
                    return (0, t.jsx)(t1.Button3D, { ...C(rS.TooltipContext.JUMP_AHEAD_WITH_PREMIUM), colorPalette: "iridescent", onClick: t => { rb({ courseSlug: e.courseSlug, practiceSlug: e.practiceSlug }); C(rS.TooltipContext.JUMP_AHEAD_WITH_PREMIUM).onClick(t); }, children: (0, t.jsx)(b.FormattedMessage, { ...rP }) });
                case j.GameboardLevelCheckNodeAction.TooFarToJump: return (0, t.jsx)(t1.Button3D, { ...v(), variant: "secondary", colorPalette: "outline", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Too far to jump", id: "/BkjDz" }) });
                case j.GameboardLevelCheckNodeAction.JumpAheadLocked: return (0, t.jsx)(t1.Button3D, { ...C(rS.TooltipContext.JUMP_AHEAD_WITH_PREMIUM), colorPalette: "iridescent", onClick: t => { rb({ courseSlug: e.courseSlug, practiceSlug: e.practiceSlug }); C(rS.TooltipContext.JUMP_AHEAD_WITH_PREMIUM).onClick(t); }, children: (0, t.jsx)(b.FormattedMessage, { ...rP }) });
                case j.GameboardLevelCheckNodeAction.JumpHereLocked:
                case j.GameboardLevelCheckNodeAction.RetryLocked: return (0, t.jsx)(t1.Button3D, { ...v(), variant: "secondary", colorPalette: "outline", children: a() });
                case j.GameboardLevelCheckNodeAction.LoggedOut: return (0, t.jsx)(t1.Button3D, { ...C(rS.TooltipContext.START), colorPalette: p, onClick: t => { rb({ action: e.action, courseSlug: e.courseSlug, nodeKey: e.practiceSlug }); C(rS.TooltipContext.START).onClick(t); }, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Sign up", id: "8HJxXG" }) });
                case j.GameboardLevelCheckNodeAction.Retake: return (0, t.jsx)(t1.Button3D, { ...C(rS.TooltipContext.START), colorPalette: p, onClick: t => { rb({ action: e.action, courseSlug: e.courseSlug, nodeKey: e.practiceSlug }); C(rS.TooltipContext.START).onClick(t); }, children: a() });
                case j.GameboardLevelCheckNodeAction.LevelMastered:
                case j.GameboardLevelCheckNodeAction.AllProblemsSeen: return (0, t.jsx)(t1.Button3D, { ...v(), variant: "secondary", colorPalette: "outline", children: (0, t.jsx)(rF, { colorScheme: s, level: e.level, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Level mastered", id: "bWimFb" }) }) });
                default: return r.captureMessage("Unhandled GameboardLevelCheckNodeAction", { extra: { exhaustiveCheck: e } }), null;
            }
        }
        switch (e.action) {
            case j.GameboardNodeAction.OutOfKeys: return (0, t.jsx)(t1.Button3D, { ...y(rS.TooltipContext.UNLOCK_ALL_LESSONS_NOW), colorPalette: "iridescent", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Unlock all lessons now", id: "JBpHcH" }) });
            case j.GameboardNodeAction.Practice: return (0, t.jsx)(t1.Button3D, { ...C(rS.TooltipContext.PRACTICE, j.PracticeSetFlavor.LessonNode), colorPalette: p, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Practice", id: "KV+O0y" }) });
            case j.GameboardNodeAction.Continue:
            case j.GameboardNodeAction.ContinuePractice: return (0, t.jsx)(t1.Button3D, { ...C(rS.TooltipContext.CONTINUE, j.PracticeSetFlavor.LessonNode), colorPalette: p, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Continue", id: "acrOoz" }) });
            case j.GameboardNodeAction.JumpHere: return (0, t.jsx)(t1.Button3D, { ...x(rS.TooltipContext.JUMP_HERE, undefined), variant: "secondary", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Jump here", id: "WCgZJl" }) });
            case j.GameboardNodeAction.JumpAhead: return (0, t.jsx)(t1.Button3D, { ...x(rS.TooltipContext.JUMP_AHEAD, undefined), variant: "secondary", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Jump here", id: "WCgZJl" }) });
            case j.GameboardNodeAction.JumpAheadLocked: return (0, t.jsx)(t1.Button3D, { ...y(rS.TooltipContext.JUMP_AHEAD_WITH_PREMIUM), colorPalette: "iridescent", children: (0, t.jsx)(b.FormattedMessage, { ...rP }) });
            case j.GameboardNodeAction.LevelCheckRequired: return (0, t.jsx)(t1.Button3D, { ...x(rS.TooltipContext.JUMP_HERE, undefined), variant: "secondary", children: (0, t.jsx)(rF, { colorScheme: s, level: e.gatingLevel, children: (0, t.jsx)(b.FormattedMessage, { ...rT }) }) });
            case j.GameboardNodeAction.TooFarToJump: return (0, t.jsx)(t1.Button3D, { ...v(), variant: "secondary", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Too far to jump", id: "/BkjDz" }) });
            case j.GameboardNodeAction.LoggedOut: return (0, t.jsx)(t1.Button3D, { ...g(rS.TooltipContext.START, undefined), colorPalette: p, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Start", id: "mOFG3K" }) });
            case j.GameboardNodeAction.Start: return (0, t.jsx)(t1.Button3D, { ...C(rS.TooltipContext.START, undefined), colorPalette: p, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Start", id: "mOFG3K" }) });
            case j.GameboardNodeAction.Review: return (0, t.jsx)(t1.Button3D, { ...x(rS.TooltipContext.REVIEW, undefined), variant: "secondary", children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Review", id: "R+J5ox" }) });
            default: return r.captureMessage("Unhandled lesson action", { extra: { exhaustiveCheck: e } }), (0, t.jsx)(t1.Button3D, { ...C(rS.TooltipContext.START), colorPalette: p, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Start", id: "mOFG3K" }) });
        }
    };
    var rG = e.i(257139), rE = e.i(395283), rR = e.i(706006), rZ = e.i(154395), r$ = e.i(97693);
    let rI = N.css.raw({ color: "text.secondary", textStyle: "body.sm" }), rV = N.css.raw({ textStyle: "heading.md" }), rD = N.css.raw({ lineHeight: "[44px]" }), rH = (0, t.jsxs)(tF.HStack, { styles: N.css.raw({ gap: "2" }), children: [(0, t.jsx)(g.Box, { styles: N.css.raw({ color: "text.tertiary", display: "flex" }), children: (0, t.jsx)(rG.Lock, { size: 14, "data-testid": "lock-icon" }) }), (0, t.jsx)(S.P, { styles: rI, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Keep making progress to access this Level", id: "Hl4Iq3" }) })] }), rq = ({ level: e }) => e.isInsertion ? (0, t.jsx)(S.P, { styles: rI, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Complete all nodes in {title} to try again", id: "E29WyO", values: { title: e.title } }) }) : (0, t.jsx)(S.P, { styles: rI, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Complete all nodes in Level {levelNumber} to try again", id: "iRPibE", values: { levelNumber: e.number } }) }), rz = ({ level: e }) => (0, t.jsx)(S.P, { styles: rI, children: e.isInsertion ? (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Complete the level check in {title} to jump here", id: "p7p2IU", values: { title: e.title } }) : (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Complete Level {levelNumber} check to jump here", id: "nh9YAQ", values: { levelNumber: e.number } }) }), rK = ({ level: e }) => (0, t.jsx)(S.P, { styles: rI, children: e.isInsertion ? (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Pass the level check in {title} to jump here", id: "2+kT0M", values: { title: e.title } }) : (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Pass Level {levelNumber} to jump here", id: "W5OI0e", values: { levelNumber: e.number } }) });
    function rW({ actionData: e, colorScheme: r, contentTitle: s, courseSlug: a, currentUserLevel: n, isLoading: o = false, isResettingLevelCheck: l = false, isResettingPracticeTest: c = false, isStaff: d = false, nextUrl: u, onCTAButtonClick: p, onCTALinkClick: h, onCTAPaywallClick: f, onResetLevelCheck: x, onResetPracticeTest: C, redoUrl: y, versionName: v }) {
        let L, w = (0, i.useIntl)(), { data: M } = (0, r$.useGetCommonDataQuery)(), T = !!M?.learningAccess, [_, U] = (0, m.useState)(false);
        "GameboardLevelCheckNode" === e.type ? L = x : "GameboardPracticeTestNode" === e.type && (L = C);
        let B = "GameboardPracticeTestNode" === e.type ? "Reset progress" : "Reset", F = "GameboardLevelCheckNode" === e.type ? l : c, O = (() => {
            if ("GameboardPracticeTestNode" === e.type)
                return null;
            if ("GameboardLevelReviewNode" === e.type && e.action === j.GameboardLevelReviewNodeAction.JumpHereLocked)
                return (0, t.jsx)(S.P, { styles: rI, children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Complete all lessons in Level to start review", id: "NMwYoU" }) });
            if ("GameboardNode" === e.type && e.action === j.GameboardNodeAction.OutOfKeys || "GameboardLevelReviewNode" === e.type && e.action === j.GameboardLevelReviewNodeAction.OutOfKeys || T && "GameboardLevelCheckNode" === e.type && e.action === j.GameboardLevelCheckNodeAction.OutOfKeys)
                return (0, t.jsxs)(tF.HStack, { styles: N.css.raw({ gap: "2" }), children: [(0, t.jsx)(rR.TimerIcon, {}), (0, t.jsx)(S.P, { styles: rI, children: T ? (0, t.jsx)(b.FormattedMessage, { defaultMessage: "You’ve completed today’s lesson", id: "nAy6j0" }) : (0, t.jsx)(b.FormattedMessage, { defaultMessage: "You’re out of keys for today", id: "P8Rym1" }) })] });
            if ("GameboardNode" === e.type && e.action === j.GameboardNodeAction.LevelCheckRequired)
                return e.gatingLevel ? (0, t.jsx)(rz, { level: e.gatingLevel }) : null;
            if ("GameboardNode" === e.type && e.action === j.GameboardNodeAction.TooFarToJump)
                return rH;
            if ("GameboardLevelCheckNode" === e.type)
                switch (e.action) {
                    case j.GameboardLevelCheckNodeAction.JumpHere: break;
                    case j.GameboardLevelCheckNodeAction.LevelCheckRequired:
                        if (n.slug === e.level.slug)
                            break;
                        return e.gatingLevel ? (0, t.jsx)(rK, { level: e.gatingLevel }) : null;
                    case j.GameboardLevelCheckNodeAction.JumpAheadLocked: break;
                    case j.GameboardLevelCheckNodeAction.TooFarToJump: return rH;
                    case j.GameboardLevelCheckNodeAction.JumpHereLocked:
                    case j.GameboardLevelCheckNodeAction.RetryLocked: return (0, t.jsx)(rq, { level: n });
                    case j.GameboardLevelCheckNodeAction.LevelMastered:
                    case j.GameboardLevelCheckNodeAction.AllProblemsSeen:
                }
            return null;
        })(), G = "GameboardNode" === e.type && e.action === j.GameboardNodeAction.Practice && y && (0, t.jsx)(k.default, { href: y, children: (0, t.jsx)(ru.Button, { "aria-label": w.formatMessage({ defaultMessage: "Re-do lesson", id: "tKzp4u" }), isLoading: _, variant: "secondaryOutline", styles: N.css.raw({ flexShrink: 0, height: "52px", width: "52px" }), onClick: () => { U(true); (0, tG.track)(rM, { contentSlug: s, contentType: "lesson", courseSlug: a, practiceSetFlavor: undefined, tooltipContext: rS.TooltipContext.REVIEW }); }, children: (0, t.jsx)(rE.ResetIcon, {}) }) });
        return (0, t.jsxs)(A.VStack, { styles: N.css.raw({ gap: "4", maxW: "590px", paddingTop: d && L ? "6" : undefined, position: "relative", textAlign: "center", w: "full" }), children: [d && L && (0, t.jsx)(ru.Button, { type: "button", variant: "tertiary", disabled: F, onClick: L, styles: N.css.raw({ background: "none", border: "none", color: "text.danger.secondary", cursor: "pointer", fontWeight: "semibold", padding: "0", position: "absolute", right: "0", textStyle: "body.xs", top: "0", zIndex: "relativeFront", _disabled: { opacity: .5, pointerEvents: "none" }, _hover: { textDecoration: "underline" } }), children: (0, t.jsx)(rZ.UntranslatedText, { text: F ? "Resetting…" : B }) }), (0, t.jsx)(P.Heading, { as: "h3", styles: N.css.raw(rV, O ? undefined : rD), children: s }), O, v && (0, t.jsx)(S.P, { styles: N.css.raw({ color: "text.tertiary", textAlign: "center", textStyle: "body.xs" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "This draft lesson will be published when this course version is published", id: "CpcQyT" }) }), (0, t.jsxs)(tF.HStack, { styles: N.css.raw({ gap: "2", w: "full" }), children: [(0, t.jsx)(g.Box, { styles: N.css.raw({ flex: "1", minW: "0", w: "full" }), children: (0, t.jsx)(rO, { actionData: e, colorScheme: r, contentTitle: s, courseSlug: a, isLoading: o, nextUrl: u, onDailyLessonPlan: T, onCTAButtonClick: p, onCTALinkClick: h, onCTAPaywallClick: f }) }), G] })] });
    }
    var rJ = e.i(72118);
    let rQ = { name: "clicked_level_header", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { chapterSlug: { name: "chapter_slug", type: "string", required: true }, courseSlug: { name: "course_slug", type: "string", required: true } } }, rY = { name: "viewed_level_header", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { chapterSlug: { name: "chapter_slug", type: "string", required: true }, courseSlug: { name: "course_slug", type: "string", required: true } } };
    var rX = e.i(536622), r1 = e.i(782209), r0 = e.i(266579), r2 = e.i(813172);
    function r9({ isInsertion: e, isWelcomeBonus: r, number: s }) { return e ? (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Made for you", id: "NoMnOl" }) : r ? (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Level {number} <gradient>· Welcome bonus</gradient>", id: "HDTcuy", values: { number: s, gradient: e => (0, rJ.FormattedGradient)(e, "iridescentPremiumCopy") } }) : (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Level {number}", id: "WPuWys", values: { number: s } }); }
    let r3 = N.css.raw({ backgroundColor: "bg.primary", pointerEvents: "auto", position: "relative", px: "4", width: "full", _after: { background: "[linear-gradient(180deg, light-dark(rgba(255, 255, 255, 1), rgba(20, 20, 20, 1)) 0%, light-dark(rgba(255, 255, 255, 0.7), rgba(20, 20, 20, 0.7)) 50%, light-dark(rgba(255, 255, 255, 0), rgba(20, 20, 20, 0)) 100%)]", content: '""', height: "64px", left: "4", pointerEvents: "none", position: "absolute", top: "16", width: "[calc(100% - 32px)]", zIndex: "relativeBack" }, _before: { background: "[linear-gradient(0deg, light-dark(rgba(255, 255, 255, 0.85), rgba(20, 20, 20, 0.85)) 0%, light-dark(#FFFFFF, #141414) 100%)]", bottom: "16", content: '""', minHeight: "64px", minWidth: "[calc(100% - 32px)]", pointerEvents: "none", position: "absolute", zIndex: "relativeBack" } }), r5 = N.css.raw({ alignItems: "center", appearance: "none", backgroundColor: "bg.primary", border: "none", borderRadius: "[18px]", boxShadow: "none", color: "text.primary", cursor: "pointer", display: "flex", height: "16", justifyContent: "center", opacity: 1, position: "relative", transform: "none", width: "full", zIndex: "relativeFront", '&:active + [data-slot="level-header-shadow"]': { height: "68px", top: "0.5" }, '&:hover + [data-slot="level-header-shadow"]': { opacity: .8 }, _active: { transform: "translateY(4px)" }, _hover: { opacity: 1 } }), r4 = N.css.raw({ background: "var(--level-header-shadow-background)", borderRadius: "2xl", height: "72px", left: "[50%]", pointerEvents: "none", position: "absolute", top: "-0.5", transform: "translateX(-50%)", width: "[calc(100% - 28px)]", zIndex: "base" }), r8 = N.css.raw({ alignItems: "center", display: "inline-flex", flexDirection: "column", gap: "1", justifyContent: "center" }), r6 = N.css.raw({ textStyle: "ui.actions.sm" }), r7 = N.css.raw({ fontWeight: "medium", lineHeight: "1.4", textStyle: "body.base" }), se = (0, m.forwardRef)(({ afterHeader: e, assignmentDueDate: s, containerProps: a = {}, courseSlug: n, headingTag: o = "h3", hideNumber: l = false, hideTitle: c = false, isActive: d, isDisabled: u = false, isInitialLevel: p, isInsertion: h = false, isWelcomeBonus: f = false, levelSlug: x, llpColorScheme: C, mainContainerRef: y, number: v, onClick: L, stickyTop: j, title: w }, b) => {
        let k, M = !(0, t4.useMediaQuery)("(min-width: 80em)", { defaultValue: true, initializeWithValue: false }), S = (0, m.useId)(), T = (0, m.useRef)(null), [_, A] = (0, m.useState)(1), U = (0, m.useCallback)(e => { requestAnimationFrame(() => A(e)); }, []);
        (0, m.useEffect)(() => {
            let e = y?.current;
            function t() {
                if (T.current && e && 1 !== v) {
                    let t = T.current.getBoundingClientRect();
                    U(Math.max(0, Math.min(1, (e.clientHeight - t.top) / (e.clientHeight - 230))));
                }
            }
            e?.addEventListener("scroll", t);
            return () => { e?.removeEventListener("scroll", t); };
        }, [y, T, v, M]);
        (function ({ courseSlug: e, isInitialLevel: t, levelSlug: r }) { let s = (0, m.useRef)(new Set); (0, m.useEffect)(() => { !t || s.current.has(r) || (s.current.add(r), (0, tG.track)(rY, { chapterSlug: r, courseSlug: e })); }, [e, r, t]); })({ courseSlug: n, isInitialLevel: p, levelSlug: x });
        let B = function ({ hideTitle: e, isDisabled: t, isInsertion: r, isWelcomeBonus: s, number: a, title: n }) { let o = (0, i.useIntl)(), l = function ({ hideTitle: e, intl: t, isInsertion: r, number: s, title: a }) { return r ? e ? t.formatMessage({ defaultMessage: "made for you", id: "8heo23" }) : t.formatMessage({ defaultMessage: "made for you, {title}", id: "6cmHsN" }, { title: a }) : null != s || e ? e ? t.formatMessage({ defaultMessage: "level {number}", id: "OOOGhZ" }, { number: s }) : t.formatMessage({ defaultMessage: "level {number}, {title}", id: "XKR8dd" }, { number: s, title: a }) : a; }({ hideTitle: e, intl: o, isInsertion: r, number: a, title: n }), c = s ? o.formatMessage({ defaultMessage: "{label}, welcome bonus", id: "uTU4ck" }, { label: l }) : l; return t ? c : o.formatMessage({ defaultMessage: "view details for {levelHeader}", id: "5oKWs+" }, { levelHeader: c }); }({ hideTitle: c, isDisabled: u, isInsertion: h, isWelcomeBonus: f, number: l ? null : v, title: w }), F = (0, rX.useResolvedColorMode)(), O = function ({ isActive: e, llpColorScheme: t }) { let s = e ? "active" : "inactive"; return "inactive" === s ? "gray" : ("active" === s || r.captureException(new r1.UnreachableCaseError(`Unexpected case: ${JSON.stringify(s)}`)), (0, r0.learningPathColorSchemeToColorName)(t)); }({ isActive: d, llpColorScheme: C });
        return (0, t.jsxs)(g.Box, { ref: b, styles: N.css.raw(r3, a), style: { opacity: _, top: j }, children: [(0, t.jsx)("button", { ref: T, type: "button", "aria-describedby": undefined !== s ? S : undefined, "aria-label": B, className: (0, N.css)(r5), disabled: u, style: u ? { pointerEvents: "none" } : undefined, onClick: () => { (0, tG.track)(rQ, { chapterSlug: x, courseSlug: n }); L(); }, children: (0, t.jsxs)(P.Heading, { as: o, styles: r8, children: [undefined !== s && (0, t.jsx)(tQ, { dueDate: s, id: S }), (h || !l && null != v) && (0, t.jsx)(t$.Span, { style: { color: h ? rC.token.var("colors.teal.700") : "gray" === O ? rC.token.var("colors.text.secondary") : rC.token.var(`colors.${O}.700`) }, styles: r6, children: (0, t.jsx)(r9, { isInsertion: h, isWelcomeBonus: f, number: v }) }), !c && (0, t.jsx)(t$.Span, { styles: r7, children: w })] }) }), (0, t.jsx)(g.Box, { "data-slot": "level-header-shadow", style: (0, r2.styleWithCssVars)({ "--level-header-shadow-background": h ? (k = (0, r0.learningPathColorSchemeToColorName)(C), `linear-gradient(90deg, ${rC.token.var("colors.teal.400")} 0%, ${rC.token.var(`colors.${k}.400`)} 100%)`) : "gray" === O ? rC.token.var("colors.border.solid") : rC.token.var(`colors.${O}.${"dark" === F ? "700" : "400"}`) }), styles: r4 }), e && (0, t.jsx)(g.Box, { styles: N.css.raw({ display: "flex", insetInline: "0", justifyContent: "center", pointerEvents: "none", position: "absolute", pt: "3", px: "4", top: "[100%]", width: "full" }), children: e })] });
    }), st = ({ hasCheckmark: e, isIridescent: r }) => { let s = (0, m.useId)(), a = "dark" === (0, rX.useResolvedColorMode)(), i = rC.token.var(a ? "colors.gray.700" : "colors.gray.300"), n = (0, t.jsx)("path", { d: "m67.191 53.46-1.987-1.483-8.348 6.267-3.578-2.611-1.988 1.336 5.566 4.094z", fill: "#fff" }), o = (0, t.jsx)("g", { opacity: ".5", filter: `url(#${s}-aa)`, children: (0, t.jsx)("path", { d: "M82.869 81.515c-13.307 7.81-34.881 7.81-48.188 0-13.307-7.811-13.307-20.474 0-28.285 13.307-7.81 34.881-7.81 48.188 0s13.307 20.474 0 28.285", fill: a ? "#000" : "#CCC" }) }), l = (0, t.jsx)("g", { opacity: ".5", filter: `url(#${s}-a)`, children: (0, t.jsx)("path", { d: "M82.745 80.755c-13.306 7.81-34.881 7.81-48.188 0-13.307-7.811-13.307-20.474 0-28.285 13.307-7.81 34.882-7.81 48.188 0s13.307 20.474 0 28.284", fill: `url(#${s}-b)` }) }), c = (0, t.jsxs)("g", { transform: e ? undefined : "translate(0, 6)", children: [(0, t.jsx)("path", { d: "M61.76 7.796c2.825-2.822 9.119-1.107 14.059 3.832 4.94 4.94 6.654 11.236 3.83 14.06q-.073.07-.15.137l-5.366 5.364q-.05.057-.101.112c-2.276 2.274-6.803 1.603-11.06-1.328l-2.422 2.42c2.934 4.26 3.609 8.791 1.332 11.068q-.074.07-.15.137l-5.384 5.384q-.04.046-.083.09c-2.825 2.823-9.118 1.108-14.058-3.832-4.938-4.938-6.653-11.227-3.835-14.054l-.002-.001 5.619-5.62.004.004c2.255-2.252 6.717-1.613 10.938 1.246l2.461-2.46c-2.864-4.223-3.504-8.69-1.249-10.945 2.824-2.823 9.118-1.109 14.058 3.83H70.2c-4.94-4.94-11.234-6.655-14.059-3.831l-.004.003 5.619-5.62z", fill: `url(#${s}-f)` }), (0, t.jsx)("path", { d: "M61.76 7.796c2.825-2.822 9.119-1.107 14.059 3.832 4.94 4.94 6.654 11.236 3.83 14.06q-.073.07-.15.137l-5.366 5.364q-.05.057-.101.112c-2.276 2.274-6.803 1.603-11.06-1.328l-2.422 2.42c2.934 4.26 3.609 8.791 1.332 11.068q-.074.07-.15.137l-5.384 5.384q-.04.046-.083.09c-2.825 2.823-9.118 1.108-14.058-3.832-4.938-4.938-6.653-11.227-3.835-14.054l-.002-.001 5.619-5.62.004.004c2.255-2.252 6.717-1.613 10.938 1.246l2.461-2.46c-2.864-4.223-3.504-8.69-1.249-10.945 2.824-2.823 9.118-1.109 14.058 3.83H70.2c-4.94-4.94-11.234-6.655-14.059-3.831l-.004.003 5.619-5.62z", fill: "#fff", fillOpacity: ".3" }), (0, t.jsx)("path", { d: "M62.14 19.625c.883-.881 2.849-.346 4.393 1.198s2.08 3.512 1.198 4.395l-.003.002.005.006-7.171 7.169a21.5 21.5 0 0 0-2.5-2.995 21.4 21.4 0 0 0-3.116-2.583z", fill: `url(#${s}-g)`, style: { mixBlendMode: "overlay" } }), (0, t.jsx)("path", { d: "M61.766 7.796c2.825-2.822 9.119-1.107 14.058 3.832 4.94 4.94 6.655 11.236 3.831 14.06q-.073.07-.15.137l-5.406 5.405c2.733-2.855 1.008-9.089-3.893-13.99-4.94-4.94-11.235-6.655-14.059-3.831l-.004.003 5.619-5.62z", fill: `url(#${s}-h)`, style: { mixBlendMode: "overlay" } }), (0, t.jsx)("path", { d: "M44 25.569c2.824-2.823 9.118-1.107 14.057 3.832 4.94 4.94 6.655 11.236 3.831 14.06q-.074.07-.15.137l-5.384 5.384c2.702-2.866.974-9.078-3.915-13.967-4.94-4.94-11.234-6.656-14.059-3.832l-.003.003-.001-.001 5.619-5.62z", fill: `url(#${s}-i)`, style: { mixBlendMode: "overlay" } }), (0, t.jsx)("path", { d: "M44.547 37.212c.883-.883 2.85-.346 4.394 1.198s2.08 3.512 1.198 4.395l-1.946 1.946c.838-.898.3-2.834-1.227-4.36-1.545-1.545-3.512-2.081-4.395-1.199l-.01.008v-.002z", fill: `url(#${s}-j)`, style: { mixBlendMode: "overlay" } })] }), d = (0, t.jsxs)("g", { children: [(0, t.jsx)("path", { d: "M61.827 12.453c2.825-2.825 9.12-1.109 14.06 3.832s6.657 11.236 3.833 14.06a4 4 0 0 1-.148.139l-5.343 5.343q-.062.068-.128.134c-2.276 2.276-6.802 1.604-11.059-1.326l-2.42 2.42c2.931 4.258 3.605 8.787 1.33 11.063a4 4 0 0 1-.148.138l-5.336 5.335a4 4 0 0 1-.136.144c-2.825 2.824-9.119 1.108-14.06-3.832-4.94-4.94-6.656-11.236-3.832-14.06l-.003.002 5.62-5.62v.001h.002c2.255-2.256 6.722-1.615 10.946 1.25l2.456-2.457c-2.81-4.143-3.482-8.519-1.38-10.814l.128-.135-.004.003 5.62-5.621zM52.5 39.674l.112.116-.111-.116q-.161-.16-.324-.314.162.155.323.314m18.304-17.216q.18.193.357.388-.175-.195-.357-.389M56.932 17.49", fill: "#CCC" }), (0, t.jsx)("path", { d: "M61.794 12.455c2.827-2.827 9.127-1.11 14.071 3.834s6.66 11.244 3.834 14.071q-.076.076-.156.148l-5.338 5.338c2.643-2.888.903-9.068-3.964-13.935-4.945-4.945-11.245-6.662-14.071-3.835l-.003.003-.001-.001 5.624-5.624z", fill: `url(#${s}-ee)`, style: { mixBlendMode: "overlay" } }), (0, t.jsx)("path", { d: "M62.161 24.294c.884-.884 2.854-.346 4.4 1.2 1.545 1.546 2.082 3.515 1.199 4.4l-.003.001.005.005-7.176 7.176a21.5 21.5 0 0 0-2.505-3 21.4 21.4 0 0 0-3.117-2.585l7.182-7.18z", fill: `url(#${s}-ff)`, style: { mixBlendMode: "overlay" } }), (0, t.jsx)("path", { d: "M44.01 30.24c2.827-2.826 9.128-1.109 14.073 3.836 4.944 4.944 6.66 11.244 3.834 14.071a4 4 0 0 1-.148.14l-5.346 5.346c2.642-2.888.903-9.068-3.964-13.935-4.945-4.945-11.245-6.662-14.072-3.835l-.003.003v-.001l5.623-5.624z", fill: `url(#${s}-gg)`, style: { mixBlendMode: "overlay" } }), (0, t.jsx)("path", { d: "M44.65 41.819c.92-.771 2.817-.22 4.314 1.277 1.546 1.546 2.083 3.516 1.2 4.4l-.015.013-1.91 1.91c.806-.91.26-2.828-1.253-4.342-1.546-1.546-3.517-2.083-4.4-1.199l-.008.008-.002-.001 1.989-1.988z", fill: `url(#${s}-hh)`, style: { mixBlendMode: "overlay" } }), (0, t.jsx)("path", { d: "M61.827 12.453c2.825-2.825 9.12-1.109 14.06 3.832s6.657 11.236 3.833 14.06a4 4 0 0 1-.148.139l-5.343 5.343q-.062.068-.128.134c-2.276 2.276-6.802 1.604-11.059-1.326l-2.42 2.42c2.931 4.258 3.605 8.787 1.33 11.063a4 4 0 0 1-.148.138l-5.336 5.335a4 4 0 0 1-.136.144c-2.825 2.824-9.119 1.108-14.06-3.832-4.94-4.94-6.656-11.236-3.832-14.06l-.003.002 5.62-5.62v.001h.002c2.255-2.256 6.722-1.615 10.946 1.25l2.456-2.457c-2.81-4.143-3.482-8.519-1.38-10.814l.128-.135-.004.003 5.62-5.621zM52.5 39.674l.112.116-.111-.116q-.161-.16-.324-.314.162.155.323.314m18.304-17.216q.18.193.357.388-.175-.195-.357-.389M56.932 17.49", fill: "#fff", fillOpacity: ".3" })] }); return (0, t.jsxs)("svg", { width: "117", height: "111", viewBox: "0 0 117 111", fill: "none", xmlns: "http://www.w3.org/2000/svg", children: [(0, t.jsxs)("g", { opacity: "1", children: [r ? l : o, (0, t.jsx)("path", { d: "M82.745 74.829c-13.306 7.81-34.881 7.81-48.188 0s-13.307-20.474 0-28.285c13.307-7.81 34.882-7.81 48.188 0s13.307 20.474 0 28.285", fill: i }), (0, t.jsx)("path", { d: "M82.745 74.829c-13.306 7.81-34.881 7.81-48.188 0s-13.307-20.474 0-28.285c13.307-7.81 34.882-7.81 48.188 0s13.307 20.474 0 28.285", fill: `url(#${s}-c)` }), (0, t.jsx)("path", { d: "M39.268 67.765c10.704 6.364 28.057 6.364 38.76 0s10.703-16.682 0-23.046-28.056-6.364-38.76 0-10.703 16.682 0 23.046", fill: `url(#${s}-d)` }), e && n, (0, t.jsx)("g", { opacity: ".2", filter: `url(#${s}-e)`, children: (0, t.jsx)("path", { d: "M46.444 62.646c6.943 3.471 18.2 3.471 25.142 0s6.943-9.1 0-12.57c-6.943-3.472-18.199-3.472-25.142 0-6.942 3.47-6.942 9.099 0 12.57", fill: a ? "#fff" : "#000" }) }), r ? c : d] }), (0, t.jsxs)("defs", { children: [(0, t.jsxs)("linearGradient", { id: `${s}-ee`, x1: "68.613", y1: "35.846", x2: "68.613", y2: "11.093", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", {}), (0, t.jsx)("stop", { offset: "1", stopOpacity: ".025" })] }), (0, t.jsxs)("linearGradient", { id: `${s}-ff`, x1: "62.389", y1: "35.275", x2: "56.785", y2: "29.671", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", {}), (0, t.jsx)("stop", { offset: "1", stopOpacity: ".025" })] }), (0, t.jsxs)("linearGradient", { id: `${s}-gg`, x1: "50.831", y1: "53.626", x2: "50.831", y2: "28.879", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", {}), (0, t.jsx)("stop", { offset: "1", stopOpacity: ".025" })] }), (0, t.jsxs)("linearGradient", { id: `${s}-hh`, x1: "46.583", y1: "49.434", x2: "46.583", y2: "41.471", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", {}), (0, t.jsx)("stop", { offset: "1", stopOpacity: ".025" })] }), (0, t.jsxs)("linearGradient", { id: `${s}-b`, x1: "13.144", y1: "38.398", x2: "92.339", y2: "28.553", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#7491FF" }), (0, t.jsx)("stop", { offset: ".475", stopColor: "#FF90E0" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#F7C325" })] }), (0, t.jsxs)("linearGradient", { id: `${s}-c`, x1: "58.651", y1: "80.686", x2: "58.651", y2: "40.687", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopOpacity: ".7" }), (0, t.jsx)("stop", { offset: "1", stopOpacity: ".025" })] }), (0, t.jsxs)("linearGradient", { id: `${s}-d`, x1: "58.648", y1: "72.538", x2: "58.648", y2: "39.946", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopOpacity: ".025" }), (0, t.jsx)("stop", { offset: "1", stopOpacity: ".7" })] }), (0, t.jsxs)("linearGradient", { id: `${s}-f`, x1: "29.635", y1: "-2.598", x2: "81.275", y2: "-6.366", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#7491FF" }), (0, t.jsx)("stop", { offset: ".475", stopColor: "#FF90E0" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#F7C325" })] }), (0, t.jsxs)("linearGradient", { id: `${s}-g`, x1: "61.551", y1: "30.523", x2: "56.086", y2: "23.834", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", {}), (0, t.jsx)("stop", { offset: "1", stopOpacity: ".025" })] }), (0, t.jsxs)("linearGradient", { id: `${s}-h`, x1: "73.484", y1: "43.669", x2: "48.652", y2: "14.203", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", {}), (0, t.jsx)("stop", { offset: "1", stopOpacity: ".025" })] }), (0, t.jsxs)("linearGradient", { id: `${s}-i`, x1: "73.484", y1: "43.669", x2: "48.652", y2: "14.203", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", {}), (0, t.jsx)("stop", { offset: "1", stopOpacity: ".025" })] }), (0, t.jsxs)("linearGradient", { id: `${s}-j`, x1: "46.562", y1: "44.751", x2: "46.562", y2: "36.787", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", {}), (0, t.jsx)("stop", { offset: "1", stopOpacity: ".025" })] }), (0, t.jsxs)("filter", { id: `${s}-a`, x: ".577", y: "22.612", width: "116.148", height: "88", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: [(0, t.jsx)("feFlood", { floodOpacity: "0", result: "BackgroundImageFix" }), (0, t.jsx)("feBlend", { in: "SourceGraphic", in2: "BackgroundImageFix", result: "shape" }), (0, t.jsx)("feGaussianBlur", { stdDeviation: "12", result: "effect1_foregroundBlur_15970_1832642" })] }), (0, t.jsxs)("filter", { id: `${s}-aa`, x: ".701", y: "23.372", width: "116.148", height: "88", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: [(0, t.jsx)("feFlood", { floodOpacity: "0", result: "BackgroundImageFix" }), (0, t.jsx)("feBlend", { in: "SourceGraphic", in2: "BackgroundImageFix", result: "shape" }), (0, t.jsx)("feGaussianBlur", { stdDeviation: "12", result: "effect1_foregroundBlur_15253_1602758" })] }), (0, t.jsxs)("filter", { id: `${s}-e`, x: "33.83", y: "40.064", width: "50.37", height: "32.593", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: [(0, t.jsx)("feFlood", { floodOpacity: "0", result: "BackgroundImageFix" }), (0, t.jsx)("feBlend", { in: "SourceGraphic", in2: "BackgroundImageFix", result: "shape" }), (0, t.jsx)("feGaussianBlur", { stdDeviation: "3.704", result: "effect1_foregroundBlur_15970_1832642" })] })] })] }); };
    var sr = e.i(733373), ss = e.i(180462), sa = e.i(776636), si = e.i(639874);
    let sn = { name: "personalized_practice_drawer_clicked", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { ctaClicked: { name: "cta_clicked", type: "enum", required: true, values: ["accept", "closed", "continue_lesson", "course_card", "course_card_item", "decline", "free", "keep_solving_on_brilliant", "main_cta", "practice_again", "premium", "review_lesson", "settings", "start_lesson"] }, personalizedPracticeFabType: { name: "personalized_practice_fab_type", type: "enum", required: true, values: ["authored", "available", "complete", "not_available", "premium_upsell"] } } }, so = { name: "personalized_practice_drawer_viewed", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { personalizedPracticeFabType: { name: "personalized_practice_fab_type", type: "enum", required: true, values: ["authored", "available", "complete", "not_available", "premium_upsell"] } } };
    var sl = e.i(479651);
    let sc = N.css.raw({ maxWidth: "590px", paddingBlock: "9", paddingInline: "14", width: "100%" }), sd = N.css.raw({ paddingBlock: "5" }), su = N.css.raw({ marginInline: "auto", maxWidth: "440px", textAlign: "center" }), sp = { drawerBodyStyles: su, drawerContentStyles: sd, modalBodyStyles: su, modalContentStyles: sc }, sh = N.css.raw({ height: { base: "320px", md: "350px" }, width: { base: "320px", md: "350px" } }), sf = N.css.raw({ backgroundColor: "transparent", backgroundGradient: "paywall.upsellBg" }), sm = ({ isOpen: e, onClose: s }) => {
        let { RiveComponent: a } = (() => {
            let e = "personalized-practice-nudge", { rive: t, RiveComponent: s } = (0, sa.useRiveObservable)({ artboard: "MAIN_personalized-practice-nudge", autoplay: true, src: ss.personalizedPracticeNudgeRiveHref, stateMachines: e, onLoadError: () => { r.captureMessage("Failed to load ICP personalized practice Rive animation"); } }, { fitCanvasToArtboardHeight: false }), a = (0, sr.useStateMachineInput)(t, e, "play-animation");
            (0, m.useEffect)(() => {
                if (t && a) {
                    let e = setTimeout(() => { a.fire(); }, 150);
                    return () => { clearTimeout(e); };
                }
            }, [t, a]);
            return { RiveComponent: s };
        })(), { openPaywall: i } = (0, sl.usePaywallModal)();
        (0, m.useEffect)(() => {
            if (e) {
                (0, tG.track)(so, { personalizedPracticeFabType: "premium_upsell" });
            }
        }, [e]);
        return (0, t.jsx)(si.ResponsiveModal, { isOpen: e, onClose: s, ...sp, modalContentStyles: [sp.modalContentStyles, sf], drawerContentStyles: [sp.drawerContentStyles, sf], children: (0, t.jsxs)(A.VStack, { styles: N.css.raw({ gap: "0" }), children: [(0, t.jsx)(g.Box, { styles: sh, children: (0, t.jsx)(a, {}) }), (0, t.jsx)(P.Heading, { as: "h2", styles: N.css.raw({ mb: "8", textStyle: "heading.lg" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Learn faster with personalized practice — only on Premium", id: "WGBCb5" }) }), (0, t.jsx)(t1.Button3D, { colorPalette: "iridescent", onClick: () => { (0, tG.track)(sn, { ctaClicked: "premium", personalizedPracticeFabType: "premium_upsell" }); i(); }, shimmer: "animated", styles: N.css.raw({ maxWidth: "350px", width: "100%" }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Unlock personalized practice", id: "KQa3wa" }) })] }) });
    }, sx = { name: "personalized_practice_fab_clicked", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { personalizedPracticeFabType: { name: "personalized_practice_fab_type", type: "enum", required: true, values: ["authored", "available", "complete", "not_available", "premium_upsell"] } } }, sC = { name: "personalized_practice_fab_viewed", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { personalizedPracticeFabType: { name: "personalized_practice_fab_type", type: "enum", required: true, values: ["authored", "available", "complete", "not_available", "premium_upsell"] } } }, sg = N.css.raw({ bg: "transparent", border: "none", cursor: "pointer", height: "111px", m: "0", p: "0", _active: { transform: "scale(.95)" }, _hover: { transform: "scale(1.05)" } }), sy = ({ canPurchasePremium: e, courseSlug: s, courseVersionName: a, hasPremium: n, learningPathSlug: o, personalizedPractice: l }) => {
        let d = (0, i.useIntl)(), [u, p] = (0, m.useState)(false), { availability: h, isCompleted: f } = l, x = l.source === j.PersonalizedPracticeSource.Authored, C = h === j.PersonalizedPracticeAvailability.Available && !f && l.practiceSetSlug, y = !n && e && (!!C || h === j.PersonalizedPracticeAvailability.PremiumRequired), v = n && C ? (({ chapterSlug: e, courseSlug: t, courseVersionName: r, isAuthored: s, learningPathSlug: a, practiceSlug: i, versionName: n }) => s ? (0, c.buildPracticeUrl)({ chapterSlug: e ?? "none", courseSlug: t, courseVersionName: r, from: rt.LearningExperience.IcpNode, learningPathSlug: a, practiceSlug: i, versionName: n }) : (0, c.buildPersonalizedPracticeUrl)({ courseSlug: t, from: rt.LearningExperience.IcpNode, practiceSlug: i }))({ chapterSlug: l.chapterSlug, courseSlug: s, courseVersionName: a, isAuthored: x, learningPathSlug: o ?? null, practiceSlug: C, versionName: l.versionName }) : undefined, L = !!v, w = h !== j.PersonalizedPracticeAvailability.CompleteMoreContent, b = d.formatMessage({ defaultMessage: "Open personalized practice", id: "otURCt" }), M = h === j.PersonalizedPracticeAvailability.Available && !l.practiceSetSlug, S = L || y, T = ((e, t) => {
            if (!(e && [j.PersonalizedPracticeAvailability.Available, j.PersonalizedPracticeAvailability.CompleteMoreContent, j.PersonalizedPracticeAvailability.PremiumRequired].includes(e)))
                return null;
            switch (e) {
                case j.PersonalizedPracticeAvailability.Available: return t ? "complete" : "available";
                case j.PersonalizedPracticeAvailability.PremiumRequired: return "premium_upsell";
                case j.PersonalizedPracticeAvailability.CompleteMoreContent: return "not_available";
            }
        })(l.availability, f);
        if (L && x) {
            (T = "authored");
        }
        if (y) {
            (T = "premium_upsell");
        }
        (0, m.useEffect)(() => {
            if (M) {
                r.captureMessage("Personalized practice is missing required practice slug", { extra: { personalizedPractice: l }, level: "error" });
            }
        }, [M]);
        (0, m.useEffect)(() => {
            if (S && T) {
                (0, tG.track)(sC, { personalizedPracticeFabType: T });
            }
        }, [T, S]);
        let P = () => {
            if (T) {
                (0, tG.track)(sx, { personalizedPracticeFabType: T });
            }
            L || p(true);
        };
        if (!S)
            return null;
        let _ = (0, t.jsx)(g.Box, { styles: N.css.raw({ marginTop: "4.5" }), children: (0, t.jsx)(st, { hasCheckmark: f, isIridescent: w }) });
        return (0, t.jsxs)(t.Fragment, { children: [v ? (0, t.jsx)(k.default, { href: v, "aria-label": b, className: (0, N.css)(sg), onClick: P, children: _ }) : (0, t.jsx)("button", { type: "button", "aria-label": b, className: (0, N.css)(sg), onClick: P, children: _ }), y && (0, t.jsx)(sm, { isOpen: u, onClose: () => {
                        p(false);
                        if (T) {
                            (0, tG.track)(sn, { ctaClicked: "decline", personalizedPracticeFabType: T });
                        }
                    } })] });
    }, sv = N.css.raw({ alignItems: "center", height: "55px", paddingBottom: "[29.5px]", width: "138px" }), sL = (0, m.memo)(({ isSelected: e = false, title: r }) => (0, t.jsx)(y.Flex, { styles: sv, children: (0, t.jsx)(S.P, { style: { WebkitBoxOrient: "vertical", WebkitLineClamp: 3 }, styles: N.css.raw({ color: e ? "text.primary" : "text.tertiary", display: "[-webkit-box]", overflow: "hidden", textStyle: "body.base", textWrap: "pretty", _groupHover: { color: e ? "text.primary" : "text.secondary" } }), children: r }) }));
    sL.displayName = "PortalNodeTitle";
    let sj = (0, m.memo)(({ colorScheme: e, isCompleted: r, isMeterLocked: s = false, isSelected: a = false, ...i }) => { let n = (0, m.useId)(), o = `${n}-mask0`, l = `${n}-filter0-f`, c = `${n}-mask1`, d = `${n}-mask2`, u = `${n}-path-outside-1`, p = `${n}-filter1-f`, h = `${n}-filter2-f`, f = `${n}-paint0-linear`, x = `${n}-paint1-linear`, C = `${n}-paint2-linear`, g = `${n}-clip0`, y = `${n}-clip1`, v = `${n}-mask-a-default`, L = `${n}-filter-b-default`, j = `${n}-mask-c-default`, w = `${n}-mask-d-default`, b = `${n}-mask-e-default`, k = `${n}-filter-f-default`, M = `${n}-gradient-g-default`, S = `${n}-gradient-h-default`, T = `${n}-clipPath-i-default`, P = rC.token.var(`colors.${e}.300`), _ = rC.token.var(`colors.${e}.400`), A = rC.token.var(`colors.${e}.500`), N = rC.token.var(`colors.${e}.600`), U = rC.token.var(`colors.${e}.800`); return a ? (0, t.jsxs)(tS.Icon, { width: "118", height: "124", viewBox: "0 0 118 124", fill: "none", ...i, children: [(0, t.jsx)("path", { d: "M92.2578 66.8965L89.0977 64.5547H59.2657H29.5L26.3369 66.8965C24.3951 68.3184 23.0307 70.3928 22.4951 72.7392L21.2901 78.0195C21.0865 78.672 20.6839 79.2989 20.1006 79.8701L15.003 84.8613C13.2125 86.6148 13.2127 88.7914 15.003 90.5449L20.1006 95.5371C20.6839 96.1083 21.0865 96.7352 21.2901 97.3877L23.3252 103.911C24.0511 106.238 27.2326 108.051 31.2725 108.439L41.9727 109.469C43.4806 109.614 44.908 109.963 46.1377 110.487L53.5742 113.657C55.2338 114.365 57.3014 114.728 59.2657 114.749V114.751C59.2761 114.751 59.2865 114.75 59.2969 114.75C59.3075 114.75 59.3185 114.751 59.3291 114.751V114.749C61.2931 114.727 63.3603 114.365 65.0196 113.657L72.4561 110.487C73.6859 109.963 75.1132 109.614 76.6211 109.469L87.3223 108.439C91.362 108.051 94.5427 106.238 95.2686 103.911L97.3037 97.3877C97.5073 96.7352 97.91 96.1082 98.4932 95.5371L103.591 90.5449C105.381 88.7914 105.381 86.6148 103.591 84.8613L98.4932 79.8701C97.91 79.2989 97.5073 78.672 97.3037 78.0195L96.0987 72.7392C95.5631 70.3929 94.1995 68.3184 92.2578 66.8965Z", fill: "#666666" }), (0, t.jsxs)("g", { opacity: "0.2", children: [(0, t.jsx)("path", { d: "M47.1689 97.9639L43.5342 109.707C43.0168 109.603 42.4834 109.524 41.9395 109.472L31.2383 108.441C29.0436 108.23 27.1036 107.597 25.6719 106.691L30.9346 95.8125L47.1689 97.9639Z", fill: "white" }), (0, t.jsx)("path", { d: "M92.9238 106.692C91.4923 107.598 89.5531 108.23 87.3594 108.441L76.6582 109.472C76.1133 109.524 75.5789 109.603 75.0605 109.707L71.4268 97.9639L87.6611 95.8125L92.9238 106.692Z", fill: "white" })] }), (0, t.jsx)("path", { d: "M89.0938 64.5533L92.4421 74.3074L100.436 81.755L92.4421 89.2026L89.0938 98.9568L72.1976 100.735L59.2969 106.082L46.3961 100.735L29.5 98.9568L26.1517 89.2026L18.1577 81.755L26.1517 74.3074L29.5 64.5533L46.3961 62.7749L59.2969 57.4281L72.1976 62.7749L89.0938 64.5533Z", fill: "#B3B3B3" }), (0, t.jsx)("mask", { id: o, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "18", y: "57", width: "83", height: "50", children: (0, t.jsx)("path", { d: "M89.0938 64.5533L92.4421 74.3074L100.436 81.755L92.4421 89.2026L89.0938 98.9568L72.1976 100.735L59.2969 106.082L46.3961 100.735L29.5 98.9568L26.1517 89.2026L18.1577 81.755L26.1517 74.3074L29.5 64.5533L46.3961 62.7749L59.2969 57.4281L72.1976 62.7749L89.0938 64.5533Z", fill: "#E5E5E5" }) }), (0, t.jsxs)("g", { mask: `url(#${o})`, children: [(0, t.jsx)("path", { d: "M33.1339 97.3103C47.5833 105.902 71.0104 105.902 85.4598 97.3103C99.9092 88.7187 99.9092 74.7891 85.4598 66.1976C71.0104 57.606 47.5833 57.606 33.1339 66.1976C18.6845 74.7891 18.6845 88.7187 33.1339 97.3103Z", fill: "#B3B3B3" }), (0, t.jsx)("g", { filter: `url(#${l})`, children: (0, t.jsx)("path", { d: "M38.0837 69.7331C49.7994 63.0942 68.7943 63.0942 80.5101 69.7331C92.2258 76.372 92.2258 87.1358 80.5101 93.7747C68.7943 100.414 49.7994 100.414 38.0837 93.7747C26.3679 87.1358 26.3679 76.372 38.0837 69.7331Z", fill: "white" }) }), (0, t.jsx)("path", { d: "M38.0837 69.7331C49.7994 63.0942 68.7943 63.0942 80.5101 69.7331C92.2258 76.372 92.2258 87.1358 80.5101 93.7747C68.7943 100.414 49.7994 100.414 38.0837 93.7747C26.3679 87.1358 26.3679 76.372 38.0837 69.7331Z", fill: "white" }), (0, t.jsx)("mask", { id: c, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "22", y: "59", width: "75", height: "45", children: (0, t.jsx)("path", { d: "M33.1339 97.3103C47.5833 105.902 71.0104 105.902 85.4598 97.3103C99.9092 88.7187 99.9092 74.7891 85.4598 66.1976C71.0104 57.606 47.5833 57.606 33.1339 66.1976C18.6845 74.7891 18.6845 88.7187 33.1339 97.3103Z", fill: "#E5E5E5" }) }), (0, t.jsx)("g", { mask: `url(#${c})`, children: (0, t.jsx)("path", { d: "M57.2969 64.793C50.299 65.0563 43.4328 66.7025 38.084 69.7334C26.3684 76.3723 26.3683 87.1355 38.084 93.7744C43.4328 96.8054 50.299 98.4515 57.2969 98.7148V94.7021C52.0939 94.447 47.015 93.1969 43.0332 90.9463C34.0514 85.8695 34.0514 77.6383 43.0332 72.5615C47.015 70.3109 52.0939 69.0599 57.2969 68.8047V64.793Z", fill: "#CCCCCC" }) }), (0, t.jsx)("mask", { id: d, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "22", y: "59", width: "75", height: "45", children: (0, t.jsx)("path", { d: "M33.1339 97.3103C47.5833 105.902 71.0104 105.902 85.4598 97.3103C99.9092 88.7187 99.9092 74.7891 85.4598 66.1976C71.0104 57.606 47.5833 57.606 33.1339 66.1976C18.6845 74.7891 18.6845 88.7187 33.1339 97.3103Z", fill: "#E5E5E5" }) }), (0, t.jsxs)("g", { mask: `url(#${d})`, children: [(0, t.jsxs)("mask", { id: u, maskUnits: "userSpaceOnUse", x: "57.2969", y: "59.793", width: "36", height: "44", fill: "black", children: [(0, t.jsx)("rect", { fill: "white", x: "57.2969", y: "59.793", width: "36", height: "44" }), (0, t.jsx)("path", { d: "M61.2969 64.793C68.2947 65.0563 75.1609 66.7025 80.5098 69.7334C92.2253 76.3723 92.2254 87.1355 80.5098 93.7744C75.1609 96.8054 68.2947 98.4515 61.2969 98.7148V94.7021C66.4999 94.447 71.5787 93.1969 75.5605 90.9463C84.5424 85.8695 84.5424 77.6383 75.5605 72.5615C71.5787 70.3109 66.4999 69.0599 61.2969 68.8047V64.793Z" })] }), (0, t.jsx)("path", { d: "M61.2969 64.793C68.2947 65.0563 75.1609 66.7025 80.5098 69.7334C92.2253 76.3723 92.2254 87.1355 80.5098 93.7744C75.1609 96.8054 68.2947 98.4515 61.2969 98.7148V94.7021C66.4999 94.447 71.5787 93.1969 75.5605 90.9463C84.5424 85.8695 84.5424 77.6383 75.5605 72.5615C71.5787 70.3109 66.4999 69.0599 61.2969 68.8047V64.793Z", fill: "#CCCCCC" }), (0, t.jsx)("path", { d: "M61.2969 64.793L61.4473 60.7958L57.2969 60.6396V64.793H61.2969ZM80.5098 69.7334L82.4818 66.2533L82.4818 66.2533L80.5098 69.7334ZM80.5098 93.7744L82.4818 97.2545L82.4818 97.2545L80.5098 93.7744ZM61.2969 98.7148H57.2969V102.868L61.4473 102.712L61.2969 98.7148ZM61.2969 94.7021L61.1009 90.707L57.2969 90.8935V94.7021H61.2969ZM75.5605 90.9463L77.5288 94.4285L77.5288 94.4285L75.5605 90.9463ZM75.5605 72.5615L77.5288 69.0793L77.5288 69.0793L75.5605 72.5615ZM61.2969 68.8047H57.2969V72.6133L61.1009 72.7999L61.2969 68.8047ZM61.2969 64.793L61.1464 68.7901C67.6742 69.0358 73.877 70.5725 78.5378 73.2135L80.5098 69.7334L82.4818 66.2533C76.4448 62.8324 68.9153 61.0769 61.4473 60.7958L61.2969 64.793ZM80.5098 69.7334L78.5377 73.2135C83.6839 76.1297 85.2965 79.3741 85.2965 81.7539C85.2965 84.1337 83.684 87.3781 78.5377 90.2943L80.5098 93.7744L82.4818 97.2545C89.0512 93.5318 93.2965 88.0751 93.2965 81.7539C93.2965 75.4327 89.0512 69.976 82.4818 66.2533L80.5098 69.7334ZM80.5098 93.7744L78.5377 90.2943C73.877 92.9354 67.6742 94.472 61.1464 94.7177L61.2969 98.7148L61.4473 102.712C68.9153 102.431 76.4448 100.675 82.4818 97.2545L80.5098 93.7744ZM61.2969 98.7148H65.2969V94.7021H61.2969H57.2969V98.7148H61.2969ZM61.2969 94.7021L61.4928 98.6973C67.1532 98.4197 72.8765 97.0581 77.5288 94.4285L75.5605 90.9463L73.5923 87.464C70.2809 89.3357 65.8465 90.4742 61.1009 90.707L61.2969 94.7021ZM75.5605 90.9463L77.5288 94.4285C82.7289 91.4893 86.2969 87.0567 86.2969 81.7539C86.2969 76.4511 82.7289 72.0186 77.5288 69.0793L75.5605 72.5615L73.5923 76.0438C77.374 78.1813 78.2969 80.4027 78.2969 81.7539C78.2969 83.1051 77.374 85.3265 73.5923 87.4641L75.5605 90.9463ZM75.5605 72.5615L77.5288 69.0793C72.8769 66.45 67.1538 65.0871 61.4928 64.8095L61.2969 68.8047L61.1009 72.7999C65.8459 73.0326 70.2805 74.1719 73.5923 76.0438L75.5605 72.5615ZM61.2969 68.8047H65.2969V64.793H61.2969H57.2969V68.8047H61.2969Z", fill: "#B3B3B3", mask: `url(#${u})` }), (0, t.jsx)("path", { d: "M75.5603 90.9463C66.5783 96.0231 52.0155 96.0231 43.0334 90.9463C34.0514 85.8695 34.0514 77.6383 43.0334 72.5615C52.0155 67.4847 66.5783 67.4847 75.5603 72.5615C84.5424 77.6383 84.5424 85.8695 75.5603 90.9463Z", fill: "#B3B3B3" })] }), (0, t.jsx)("path", { d: "M85.46 66.1973C71.0106 57.6058 47.5832 57.6058 33.1338 66.1973C18.6844 74.7888 18.6844 88.719 33.1338 97.3105C47.5832 105.902 71.0106 105.902 85.46 97.3105C99.9093 88.719 99.9093 74.7888 85.46 66.1973ZM38.084 69.7334C49.7997 63.0946 68.7941 63.0946 80.5098 69.7334C92.2255 76.3723 92.2255 87.1355 80.5098 93.7744C68.7941 100.413 49.7997 100.413 38.084 93.7744C26.3683 87.1355 26.3683 76.3723 38.084 69.7334Z", fill: "#B3B3B3" })] }), (0, t.jsx)("g", { clipPath: `url(#${g})`, children: (0, t.jsx)("path", { d: "M46.4395 54.1299C54.1231 50.9453 64.4696 50.9454 72.1533 54.1299L74.8398 55.2432C77.491 56.3419 80.5315 57.0878 83.7422 57.4258L89.3574 58.0166C98.4513 58.9738 105.545 63.1044 107.125 68.3623L108.845 74.0879C109.327 75.6939 110.34 77.2316 111.827 78.6172L114.506 81.1133C118.914 85.2201 118.914 90.4137 114.506 94.5205L111.827 97.0166C110.34 98.4021 109.327 99.9399 108.845 101.546L107.125 107.271C105.546 112.53 98.4516 116.661 89.3574 117.618L83.7422 118.209C80.5316 118.547 77.4909 119.292 74.8398 120.391L72.1533 121.504C64.4695 124.688 54.1232 124.688 46.4395 121.504L43.7539 120.391C41.1027 119.292 38.0614 118.547 34.8506 118.209L29.2354 117.618C20.1412 116.661 13.0471 112.53 11.4678 107.271L9.74805 101.546C9.26561 99.94 8.25275 98.4021 6.76562 97.0166L4.08691 94.5205C-0.321003 90.4137 -0.321135 85.2201 4.08691 81.1133L6.76562 78.6172C8.25284 77.2316 9.26564 75.6939 9.74805 74.0879L11.4678 68.3623C13.0474 63.1043 20.1414 58.9738 29.2354 58.0166L34.8506 57.4258C38.0614 57.0878 41.1027 56.342 43.7539 55.2432L46.4395 54.1299ZM65.7246 56.9346C61.8828 55.3424 56.71 55.3423 52.8682 56.9346L44.6465 60.3418C43.321 60.8911 41.8005 61.2636 40.1953 61.4326L28.3984 62.6748C23.8413 63.1546 20.2904 65.2282 19.5107 67.8643L16.8457 76.8721C16.6065 77.6809 16.0992 78.4558 15.3506 79.1533L9.75586 84.3652C7.55209 86.4186 7.55208 89.015 9.75586 91.0684L15.3867 96.3145C16.1116 96.9898 16.6113 97.738 16.8594 98.5195L19.4355 106.636C20.2618 109.238 23.7918 111.274 28.3008 111.749L40.1953 113.001C41.8005 113.17 43.321 113.542 44.6465 114.092L52.8682 117.499C56.71 119.091 61.8828 119.091 65.7246 117.499L73.9473 114.092C75.2728 113.542 76.7932 113.17 78.3984 113.001L90.292 111.749C94.801 111.274 98.3309 109.238 99.1572 106.636L101.733 98.5195C101.981 97.738 102.481 96.9898 103.206 96.3145L108.837 91.0684C111.041 89.015 111.041 86.4186 108.837 84.3652L103.243 79.1533C102.494 78.4558 101.986 77.6809 101.747 76.8721L99.083 67.8643C98.3034 65.2281 94.7516 63.1545 90.1943 62.6748L78.3984 61.4326C76.7932 61.2637 75.2728 60.8911 73.9473 60.3418L65.7246 56.9346Z", fill: `url(#${f})` }) }), (0, t.jsx)("g", { style: { mixBlendMode: "overlay" }, children: (0, t.jsx)("path", { d: "M72.1973 62.7695L89.0938 64.5479V64.5488H89.0977L92.2578 66.8906C94.1995 68.3126 95.5631 70.3871 96.0986 72.7334L97.3037 78.0137C97.5073 78.6662 97.9099 79.2931 98.4932 79.8643L100.075 81.4131L100.436 81.749L100.426 81.7568L103.591 84.8555C105.381 86.609 105.381 88.7855 103.591 90.5391L98.4932 95.5312C97.9099 96.1024 97.5073 96.7293 97.3037 97.3818L95.2686 103.905C94.5427 106.232 91.362 108.045 87.3223 108.434L76.6211 109.463C75.1132 109.608 73.6858 109.957 72.4561 110.481L65.0195 113.651C63.3602 114.359 61.293 114.722 59.3291 114.743V114.745C59.3185 114.745 59.3075 114.744 59.2969 114.744C59.2865 114.744 59.276 114.745 59.2656 114.745V114.743C57.3014 114.722 55.2338 114.359 53.5742 113.651L46.1377 110.481C44.9079 109.957 43.4806 109.608 41.9727 109.463L31.2725 108.434C27.2326 108.045 24.0511 106.232 23.3252 103.905L21.29 97.3818C21.0865 96.7293 20.6838 96.1024 20.1006 95.5312L15.0029 90.5391C13.2127 88.7856 13.2125 86.6089 15.0029 84.8555L18.167 81.7568L18.1582 81.749L18.5176 81.4131L20.1006 79.8643C20.6838 79.2931 21.0865 78.6662 21.29 78.0137L22.4951 72.7334C23.0307 70.3869 24.3951 68.3126 26.3369 66.8906L29.5 64.5488V64.5479L46.3965 62.7695L59.2969 57.4219L72.1973 62.7695Z", fill: A }) }), (0, t.jsxs)("g", { filter: `url(#${p})`, children: [(0, t.jsx)("path", { d: "M61.3008 64.7539C68.2986 65.0173 75.1648 66.6634 80.5137 69.6943C92.2292 76.3333 92.2293 87.0975 80.5137 93.7363C75.1649 96.7672 68.2986 98.4124 61.3008 98.6758V94.6631C66.5038 94.4079 71.5827 93.1578 75.5645 90.9072C84.5463 85.8304 84.5462 77.5993 75.5645 72.5225C71.5826 70.2719 66.5038 69.0208 61.3008 68.7656V64.7539Z", fill: "white" }), (0, t.jsx)("path", { d: "M57.3008 64.7539C50.3029 65.0173 43.4367 66.6634 38.0879 69.6943C26.3724 76.3333 26.3723 87.0975 38.0879 93.7363C43.4367 96.7672 50.3029 98.4124 57.3008 98.6758V94.6631C52.0978 94.4079 47.0189 93.1578 43.0371 90.9072C34.0553 85.8304 34.0553 77.5993 43.0371 72.5225C47.0189 70.2719 52.0978 69.0208 57.3008 68.7656V64.7539Z", fill: "white" })] }), (0, t.jsx)("path", { d: "M61.2969 64.7539C68.2947 65.0173 75.1609 66.6634 80.5098 69.6943C92.2253 76.3333 92.2254 87.0975 80.5098 93.7363C75.161 96.7672 68.2947 98.4124 61.2969 98.6758V94.6631C66.4999 94.4079 71.5787 93.1578 75.5605 90.9072C84.5424 85.8304 84.5423 77.5993 75.5605 72.5225C71.5787 70.2719 66.4999 69.0208 61.2969 68.7656V64.7539Z", fill: "white" }), (0, t.jsx)("path", { d: "M57.2969 64.7539C50.299 65.0173 43.4328 66.6634 38.084 69.6943C26.3685 76.3333 26.3683 87.0975 38.084 93.7363C43.4328 96.7672 50.299 98.4124 57.2969 98.6758V94.6631C52.0939 94.4079 47.015 93.1578 43.0332 90.9072C34.0514 85.8304 34.0514 77.5993 43.0332 72.5225C47.015 70.2719 52.0939 69.0208 57.2969 68.7656V64.7539Z", fill: "white" }), (0, t.jsx)("g", { opacity: "0.2", filter: `url(#${h})`, children: (0, t.jsx)("ellipse", { cx: "59.814", cy: "81.7565", rx: "15.0015", ry: "8.01426", fill: "black" }) }), (0, t.jsx)("path", { opacity: "0.8", d: "M42.7354 50.1514L10.9994 29.7006L21.9199 16.3538L53.2921 42.751L52.5931 47.4627L42.7354 50.1514Z", fill: `url(#${x})` }), (0, t.jsx)("path", { opacity: "0.8", d: "M77.3823 51.5222L111.755 35.9081L98.4075 14.4109L64.8894 37.9936L66.0314 44.4545L77.3823 51.5222Z", fill: `url(#${C})` }), (0, t.jsx)("path", { d: "M63.9112 24.1961C63.2806 23.6918 62.4358 23.5451 61.6722 23.8076L37.1173 32.2455C36.3041 32.525 35.7075 33.2249 35.5605 34.0721L31.4432 57.7949C31.2961 58.6421 31.622 59.5021 32.2934 60.0392L52.5689 76.258C53.1994 76.7624 54.0442 76.909 54.8079 76.6466L79.3628 68.2086C80.176 67.9292 80.7725 67.2292 80.9195 66.382L85.0369 42.6592C85.1839 41.812 84.8581 40.952 84.1867 40.4149L63.9112 24.1961Z", fill: N }), (0, t.jsx)("path", { d: "M63.5427 23.8974C63.1878 23.6145 62.671 23.6713 62.3861 24.0246L55.5551 32.4931C55.2596 32.8594 55.3299 33.3983 55.7094 33.6766L68.2369 42.8639C68.3902 42.9764 68.5777 43.0324 68.7677 43.0226L84.2144 42.2211C84.9729 42.1817 85.28 41.2252 84.6861 40.7517L63.5427 23.8974Z", fill: P }), (0, t.jsx)("path", { d: "M50.6854 74.4914C51.3577 75.0291 52.3009 74.3074 51.9577 73.5179L45.6966 59.1187C45.6627 59.0407 45.641 58.9578 45.6324 58.8731L44.8566 51.2408C44.7946 50.6304 44.1118 50.2988 43.5937 50.6273L31.8847 58.0522C31.4063 58.3556 31.3688 59.0397 31.8111 59.3935L50.6854 74.4914Z", fill: U }), (0, t.jsx)("path", { d: "M80.0117 67.2705C80.5084 67.5523 81.1343 67.2566 81.232 66.6939L85.3608 42.904C85.4503 42.3883 85.0433 41.9206 84.5201 41.9382L67.1595 42.5204C66.9191 42.5285 66.6941 42.6411 66.5436 42.8287L57.8857 53.6172C57.5676 54.0136 57.68 54.6005 58.1221 54.8514L80.0117 67.2705Z", fill: U }), (0, t.jsx)("path", { d: "M58.7271 30.5923C58.0542 30.0575 57.1556 29.9016 56.3418 30.1783L40.2673 35.6442C39.3922 35.9418 38.7494 36.6935 38.5913 37.6042L35.5788 54.9614C35.417 55.8939 35.7899 56.8386 36.545 57.4092L49.917 67.5141C50.568 68.006 51.4165 68.1533 52.1952 67.9095L68.1901 62.9015C69.0934 62.6188 69.7628 61.8549 69.9246 60.9224L72.9371 43.5653C73.0952 42.6546 72.7433 41.7302 72.0196 41.1551L58.7271 30.5923Z", fill: _ }), (0, t.jsx)("g", { clipPath: `url(#${y})`, children: (0, t.jsx)("path", { d: "M62.28 45.9883L60.8963 44.2788L51.4937 51.8892L48.0344 47.6154L46.3249 48.9991L51.1679 54.9825L62.28 45.9883Z", fill: "white", stroke: "white", strokeWidth: "0.892857" }) }), (0, t.jsxs)("defs", { children: [(0, t.jsxs)("filter", { id: l, x: "25.2969", y: "60.7539", width: "68", height: "42", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: [(0, t.jsx)("feFlood", { floodOpacity: "0", result: "BackgroundImageFix" }), (0, t.jsx)("feBlend", { mode: "normal", in: "SourceGraphic", in2: "BackgroundImageFix", result: "shape" }), (0, t.jsx)("feGaussianBlur", { stdDeviation: "2", result: "effect1_foregroundBlur_13308_1302979" })] }), (0, t.jsxs)("filter", { id: p, x: "25.3008", y: "60.7539", width: "68", height: "41.9219", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: [(0, t.jsx)("feFlood", { floodOpacity: "0", result: "BackgroundImageFix" }), (0, t.jsx)("feBlend", { mode: "normal", in: "SourceGraphic", in2: "BackgroundImageFix", result: "shape" }), (0, t.jsx)("feGaussianBlur", { stdDeviation: "2", result: "effect1_foregroundBlur_13308_1302979" })] }), (0, t.jsxs)("filter", { id: h, x: "34.8125", y: "63.7422", width: "50.0039", height: "36.0273", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: [(0, t.jsx)("feFlood", { floodOpacity: "0", result: "BackgroundImageFix" }), (0, t.jsx)("feBlend", { mode: "normal", in: "SourceGraphic", in2: "BackgroundImageFix", result: "shape" }), (0, t.jsx)("feGaussianBlur", { stdDeviation: "5", result: "effect1_foregroundBlur_13308_1302979" })] }), (0, t.jsxs)("linearGradient", { id: f, x1: "59.1009", y1: "123.896", x2: "59.1009", y2: "51.7461", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: A }), (0, t.jsx)("stop", { offset: "1", stopColor: A, stopOpacity: "0" })] }), (0, t.jsxs)("linearGradient", { id: x, x1: "53.5929", y1: "49.7482", x2: "17.1903", y2: "22.725", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { offset: "0.221154", stopColor: _ }), (0, t.jsx)("stop", { offset: "1", stopColor: "white", stopOpacity: "0" })] }), (0, t.jsxs)("linearGradient", { id: C, x1: "65.071", y1: "47.1099", x2: "104.232", y2: "24.5", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { offset: "0.221154", stopColor: _ }), (0, t.jsx)("stop", { offset: "1", stopColor: "white", stopOpacity: "0" })] }), (0, t.jsx)("clipPath", { id: g, children: (0, t.jsx)("rect", { width: "117", height: "72", fill: "white", transform: "translate(0.796875 51.8203)" }) }), (0, t.jsx)("clipPath", { id: y, children: (0, t.jsx)("rect", { width: "17.595", height: "17.595", fill: "white", transform: "translate(46.0898 39.5352) rotate(6.01317)" }) })] })] }) : (0, t.jsxs)(tS.Icon, { width: "112", height: "120", viewBox: "0 0 112 120", fill: "none", ...i, children: [(0, t.jsx)("path", { d: "m88.258 66.893-3.16-2.342H25.5l-3.163 2.342a10 10 0 0 0-3.842 5.842l-1.205 5.28c-.203.653-.606 1.28-1.19 1.851l-5.097 4.991c-1.79 1.754-1.79 3.93 0 5.684l5.098 4.992c.583.571.986 1.198 1.19 1.85l2.034 6.524c.726 2.327 3.908 4.14 7.948 4.529l10.7 1.029c1.508.145 2.935.494 4.165 1.018l7.436 3.17c1.66.708 3.727 1.071 5.692 1.092v.002l.03-.001.033.001v-.002c1.964-.021 4.031-.384 5.69-1.092l7.437-3.17c1.23-.524 2.657-.873 4.165-1.018l10.701-1.029c4.04-.389 7.22-2.202 7.947-4.529l2.035-6.523c.203-.653.606-1.28 1.19-1.85l5.097-4.993c1.79-1.754 1.79-3.93 0-5.684l-5.098-4.99c-.583-.572-.986-1.199-1.19-1.851l-1.204-5.28a10 10 0 0 0-3.841-5.843", fill: "#666" }), (0, t.jsx)("path", { d: "m43.169 97.96-3.635 11.743a16 16 0 0 0-1.594-.235l-10.702-1.03c-2.194-.212-4.134-.845-5.566-1.75l5.263-10.88zm45.755 8.728c-1.432.906-3.37 1.538-5.565 1.75l-10.7 1.03q-.82.079-1.599.235L67.428 97.96l16.234-2.151z", opacity: ".2", fill: "#fff" }), (0, t.jsx)("path", { d: "m85.094 64.55 3.348 9.754 7.994 7.447-7.994 7.448-3.348 9.754-16.896 1.778-12.901 5.347-12.9-5.347L25.5 98.953l-3.348-9.754-7.994-7.448 7.994-7.448L25.5 64.55l16.896-1.778 12.9-5.347 12.902 5.347z", fill: "#B3B3B3" }), (0, t.jsx)("mask", { id: v, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "14", y: "57", width: "83", height: "50", children: (0, t.jsx)("path", { d: "m85.094 64.55 3.348 9.754 7.994 7.447-7.994 7.448-3.348 9.754-16.896 1.778-12.901 5.347-12.9-5.347L25.5 98.953l-3.348-9.754-7.994-7.448 7.994-7.448L25.5 64.55l16.896-1.778 12.9-5.347 12.902 5.347z", fill: "#E5E5E5" }) }), (0, t.jsxs)("g", { mask: `url(#${v})`, children: [(0, t.jsx)("path", { d: "M29.134 97.306c14.45 8.592 37.876 8.592 52.326 0 14.45-8.591 14.45-22.52 0-31.112s-37.877-8.592-52.326 0c-14.45 8.591-14.45 22.52 0 31.112", fill: "#B3B3B3" }), (0, t.jsx)("g", { filter: `url(#${L})`, children: (0, t.jsx)("path", { d: "M34.084 69.73c11.715-6.64 30.71-6.64 42.426 0 11.716 6.638 11.716 17.402 0 24.04-11.716 6.64-30.71 6.64-42.426 0-11.716-6.638-11.716-17.402 0-24.04", fill: "#fff" }) }), (0, t.jsx)("path", { d: "M34.084 69.73c11.715-6.64 30.71-6.64 42.426 0 11.716 6.638 11.716 17.402 0 24.04-11.716 6.64-30.71 6.64-42.426 0-11.716-6.638-11.716-17.402 0-24.04", fill: "#fff" }), (0, t.jsx)("mask", { id: j, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "18", y: "59", width: "75", height: "45", children: (0, t.jsx)("path", { d: "M29.134 97.306c14.45 8.592 37.876 8.592 52.326 0 14.45-8.591 14.45-22.52 0-31.112s-37.877-8.592-52.326 0c-14.45 8.591-14.45 22.52 0 31.112", fill: "#E5E5E5" }) }), (0, t.jsx)("g", { mask: `url(#${j})`, children: (0, t.jsx)("path", { d: "M53.297 64.79c-6.998.262-13.864 1.909-19.213 4.94-11.716 6.638-11.716 17.402 0 24.04 5.349 3.032 12.215 4.678 19.213 4.94v-4.012c-5.203-.255-10.282-1.505-14.264-3.756-8.982-5.076-8.982-13.308 0-18.384 3.982-2.251 9.06-3.502 14.264-3.757z", fill: "#CCC" }) }), (0, t.jsx)("mask", { id: w, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "18", y: "59", width: "75", height: "45", children: (0, t.jsx)("path", { d: "M29.134 97.306c14.45 8.592 37.876 8.592 52.326 0 14.45-8.591 14.45-22.52 0-31.112s-37.877-8.592-52.326 0c-14.45 8.591-14.45 22.52 0 31.112", fill: "#E5E5E5" }) }), (0, t.jsxs)("g", { mask: `url(#${w})`, children: [(0, t.jsxs)("mask", { id: b, maskUnits: "userSpaceOnUse", x: "53.297", y: "59.789", width: "36", height: "44", fill: "#000", children: [(0, t.jsx)("path", { fill: "#fff", d: "M53.297 59.789h36v44h-36z" }), (0, t.jsx)("path", { d: "M57.297 64.79c6.998.262 13.864 1.909 19.213 4.94 11.715 6.638 11.715 17.402 0 24.04-5.35 3.032-12.215 4.678-19.213 4.94v-4.012c5.203-.255 10.282-1.505 14.264-3.756 8.981-5.076 8.981-13.308 0-18.384-3.982-2.251-9.061-3.502-14.264-3.757z" })] }), (0, t.jsx)("path", { d: "M57.297 64.79c6.998.262 13.864 1.909 19.213 4.94 11.715 6.638 11.715 17.402 0 24.04-5.35 3.032-12.215 4.678-19.213 4.94v-4.012c5.203-.255 10.282-1.505 14.264-3.756 8.981-5.076 8.981-13.308 0-18.384-3.982-2.251-9.061-3.502-14.264-3.757z", fill: "#CCC" }), (0, t.jsx)("path", { d: "m57.297 64.79.15-3.998-4.15-.156v4.153zm19.213 4.94 1.972-3.48zm0 24.04 1.972 3.48zm-19.213 4.94h-4v4.154l4.15-.156zm0-4.012-.196-3.995-3.804.187v3.808zm14.264-3.756 1.968 3.483zm0-18.384 1.968-3.483zM57.297 68.8h-4v3.808l3.804.187zm0-4.012-.15 3.997c6.527.246 12.73 1.783 17.39 4.424l1.973-3.48 1.972-3.48c-6.037-3.422-13.567-5.177-21.035-5.458zm19.213 4.94-1.972 3.48c5.146 2.917 6.758 6.161 6.758 8.541s-1.612 5.624-6.758 8.54l1.972 3.48 1.972 3.48c6.57-3.722 10.814-9.179 10.814-15.5s-4.245-11.778-10.814-15.5zm0 24.042-1.972-3.48c-4.661 2.64-10.864 4.177-17.392 4.423l.15 3.997.151 3.997c7.468-.281 14.998-2.036 21.035-5.457zm-19.213 4.94h4v-4.013h-8v4.013zm0-4.013.196 3.995c5.66-.277 11.383-1.639 16.036-4.268l-1.968-3.483-1.969-3.482c-3.311 1.872-7.745 3.01-12.491 3.243zm14.264-3.756 1.968 3.483c5.2-2.94 8.768-7.372 8.768-12.675s-3.568-9.735-8.768-12.675l-1.968 3.483-1.969 3.482c3.782 2.137 4.705 4.359 4.705 5.71s-.923 3.573-4.705 5.71zm0-18.384 1.968-3.483c-4.652-2.629-10.375-3.992-16.036-4.27l-.196 3.996-.196 3.995c4.745.233 9.18 1.372 12.491 3.244zM57.297 68.8h4v-4.012h-8V68.8z", fill: "#B3B3B3", mask: `url(#${b})` }), (0, t.jsx)("path", { d: "M71.56 90.942c-8.982 5.077-23.544 5.077-32.527 0-8.982-5.076-8.982-13.308 0-18.384 8.983-5.077 23.545-5.077 32.527 0 8.982 5.076 8.982 13.308 0 18.384", fill: "#B3B3B3" })] }), (0, t.jsx)("path", { d: "M81.46 66.193c-14.45-8.591-37.877-8.591-52.326 0-14.45 8.592-14.45 22.522 0 31.114 14.45 8.591 37.877 8.591 52.326 0 14.45-8.592 14.45-22.522 0-31.114M34.084 69.73c11.716-6.64 30.71-6.64 42.426 0 11.715 6.638 11.715 17.402 0 24.04-11.716 6.639-30.71 6.639-42.426 0-11.716-6.638-11.716-17.402 0-24.04", fill: "#B3B3B3" })] }), (0, t.jsx)("path", { d: "m68.197 62.77 16.897 1.778h.004l3.16 2.343a10 10 0 0 1 3.84 5.842l1.206 5.28c.203.653.606 1.28 1.19 1.851l1.581 1.55.36.335-.01.008 3.166 3.099c1.79 1.753 1.79 3.93 0 5.683l-5.098 4.992c-.583.571-.986 1.198-1.19 1.85l-2.034 6.524c-.726 2.327-3.907 4.14-7.947 4.529l-10.7 1.029c-1.509.145-2.936.494-4.166 1.018l-7.437 3.17c-1.659.708-3.726 1.071-5.69 1.092v.002l-.032-.001-.031.001v-.002c-1.965-.021-4.032-.384-5.692-1.092l-7.436-3.17c-1.23-.524-2.657-.873-4.165-1.018l-10.7-1.029c-4.04-.389-7.222-2.202-7.948-4.529l-2.035-6.523c-.203-.653-.606-1.28-1.19-1.85l-5.097-4.993c-1.79-1.753-1.79-3.93 0-5.683l3.164-3.1-.009-.007.36-.336 1.583-1.549c.583-.57.986-1.198 1.189-1.85l1.205-5.28a10 10 0 0 1 3.842-5.843l3.163-2.342v-.001l16.897-1.779 12.9-5.347z", fill: A, style: { mixBlendMode: "overlay" } }), (0, t.jsx)("g", { opacity: ".2", filter: `url(#${k})`, children: (0, t.jsx)("ellipse", { cx: "54.814", cy: "81.752", rx: "15.002", ry: "8.014", fill: "#000" }) }), (0, t.jsx)("path", { opacity: ".8", d: "M38.735 47.151 7 26.701l10.92-13.347L49.293 39.75l-.699 4.712z", fill: `url(#${M})` }), (0, t.jsx)("path", { opacity: ".8", d: "m73.382 48.522 34.373-15.614-13.347-21.497-33.519 23.583 1.142 6.46z", fill: `url(#${S})` }), (0, t.jsx)("path", { d: "M59.911 21.196a2.36 2.36 0 0 0-2.239-.388l-24.555 8.438a2.35 2.35 0 0 0-1.556 1.826l-4.118 23.723a2.36 2.36 0 0 0 .85 2.244L48.57 73.258a2.36 2.36 0 0 0 2.239.389l24.555-8.438c.813-.28 1.41-.98 1.556-1.827l4.118-23.723a2.36 2.36 0 0 0-.85-2.244z", fill: N }), (0, t.jsx)("path", { d: "M59.543 20.897a.825.825 0 0 0-1.157.128l-6.83 8.468a.825.825 0 0 0 .153 1.184l12.528 9.187a.83.83 0 0 0 .53.159l15.447-.802c.759-.04 1.066-.996.472-1.47z", fill: P }), (0, t.jsx)("path", { d: "M46.685 71.491c.673.538 1.616-.184 1.273-.973l-6.261-14.4a.8.8 0 0 1-.065-.245l-.775-7.632a.825.825 0 0 0-1.263-.614l-11.71 7.425a.825.825 0 0 0-.073 1.342zm29.327-7.221a.825.825 0 0 0 1.22-.576l4.129-23.79a.825.825 0 0 0-.84-.966l-17.361.582a.83.83 0 0 0-.616.309l-8.658 10.788a.825.825 0 0 0 .236 1.234z", fill: U }), (0, t.jsx)("path", { d: "M54.727 27.592a2.53 2.53 0 0 0-2.385-.414l-16.075 5.466a2.53 2.53 0 0 0-1.676 1.96L31.58 51.961a2.53 2.53 0 0 0 .966 2.448l13.372 10.105c.651.492 1.5.64 2.278.395l15.995-5.008a2.53 2.53 0 0 0 1.735-1.979l3.012-17.357a2.53 2.53 0 0 0-.917-2.41z", fill: _ }), (0, t.jsx)("g", { clipPath: `url(#${T})`, children: (0, t.jsx)("path", { d: "m58.28 42.988-1.384-1.71-9.402 7.611-3.46-4.274L42.324 46l4.844 5.983z", fill: "#fff", stroke: "#fff", strokeWidth: ".893" }) }), (0, t.jsxs)("defs", { children: [(0, t.jsxs)("linearGradient", { id: M, x1: "49.593", y1: "46.748", x2: "13.19", y2: "19.725", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { offset: ".221", stopColor: _ }), (0, t.jsx)("stop", { offset: "1", stopColor: "#fff", stopOpacity: "0" })] }), (0, t.jsxs)("linearGradient", { id: S, x1: "61.071", y1: "44.11", x2: "100.232", y2: "21.5", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { offset: ".221", stopColor: _ }), (0, t.jsx)("stop", { offset: "1", stopColor: "#fff", stopOpacity: "0" })] }), (0, t.jsxs)("filter", { id: L, x: "21.297", y: "60.75", width: "68", height: "42", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: [(0, t.jsx)("feFlood", { floodOpacity: "0", result: "BackgroundImageFix" }), (0, t.jsx)("feBlend", { in: "SourceGraphic", in2: "BackgroundImageFix", result: "shape" }), (0, t.jsx)("feGaussianBlur", { stdDeviation: "2", result: "effect1_foregroundBlur_13308_1302969" })] }), (0, t.jsxs)("filter", { id: k, x: "29.813", y: "63.738", width: "50.004", height: "36.027", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: [(0, t.jsx)("feFlood", { floodOpacity: "0", result: "BackgroundImageFix" }), (0, t.jsx)("feBlend", { in: "SourceGraphic", in2: "BackgroundImageFix", result: "shape" }), (0, t.jsx)("feGaussianBlur", { stdDeviation: "5", result: "effect1_foregroundBlur_13308_1302969" })] }), (0, t.jsx)("clipPath", { id: T, children: (0, t.jsx)("path", { fill: "#fff", d: "m42.089 36.534 17.498 1.843-1.843 17.498-17.498-1.843z" }) })] })] }); }), sw = (0, m.memo)(({ colorScheme: e, isCompleted: r, isMeterLocked: s = false, isSelected: a = false, ...i }) => { let n = (0, m.useId)(), o = rC.token.var(`colors.${e}.500`), l = (0, t.jsxs)("g", { children: [(0, t.jsx)("g", { filter: `url(#${n}-default-filter0)`, children: (0, t.jsx)("ellipse", { cx: "59.9766", cy: "68.5", rx: "12", ry: "6.5", fill: "black", fillOpacity: "0.1" }) }), (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M75.7801 27.2303C77.6227 20.3535 73.5421 13.2851 66.6653 11.4424C59.7884 9.59982 52.72 13.6807 50.8773 20.5576L48.7305 28.5696L55.5039 30.3845L57.6507 22.3725C58.491 19.2365 61.7143 17.3755 64.8504 18.2158C67.9865 19.0561 69.8472 22.2794 69.0072 25.4154L66.8599 33.4275L73.6335 35.2424L75.7801 27.2303Z", fill: `url(#${n}-default-paint3-linear)` }), (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M53.3438 29.806L55.5025 30.3844L57.6494 22.3724C58.3907 19.6055 60.9873 17.8311 63.7423 18.0289C63.4108 17.868 63.0594 17.7361 62.6903 17.6372C59.5543 16.7969 56.3309 18.6579 55.4906 21.7939L53.3438 29.806ZM71.4735 34.6638L73.6319 35.2423L75.7792 27.2302C77.6218 20.3534 73.5405 13.285 66.6637 11.4423C66.3002 11.3449 65.936 11.264 65.5724 11.1992C71.7969 13.4535 75.3658 20.1387 73.6201 26.6518L71.4735 34.6638Z", fill: `url(#${n}-default-paint4-linear)` }), (0, t.jsx)("path", { d: "M75.8209 27.0677L69.0522 25.2539L68.125 28.7145L74.8937 30.5281L75.8209 27.0677Z", fill: "#5A2EA3" }), (0, t.jsx)("path", { d: "M57.6922 22.2122L50.9233 20.3984L49.9961 23.859L56.765 25.6727L57.6922 22.2122Z", fill: "#5A2EA3" }), (0, t.jsx)("path", { d: "M75.8238 27.0663L73.6225 26.4766L72.6953 29.937L74.8966 30.5267L75.8238 27.0663Z", fill: "#142563" }), (0, t.jsx)("path", { d: "M57.6914 22.2073L55.5327 21.6289L54.6055 25.0895L56.7642 25.6679L57.6914 22.2073Z", fill: "#142563" }), (0, t.jsx)("path", { d: "M82.716 53.1971C83.8585 52.0289 84.3079 50.3504 83.9029 48.7679L80.2308 34.4327C79.8118 32.7969 78.5433 31.5143 76.9118 31.0773L57.2756 25.8157C55.6445 25.3786 53.9045 25.8551 52.7238 27.0622L42.376 37.6407C41.2339 38.8083 40.784 40.4874 41.1893 42.0697L44.8615 56.4045C45.2804 58.0408 46.5491 59.3232 48.1802 59.7602L67.8164 65.0221C69.4479 65.4591 71.188 64.9827 72.3686 63.7757L82.716 53.1971Z", fill: `url(#${n}-default-paint5-linear)` }), (0, t.jsx)("mask", { id: `${n}-default-mask3`, style: { maskType: "luminance" }, maskUnits: "userSpaceOnUse", x: "41", y: "25", width: "44", height: "41", children: (0, t.jsx)("path", { d: "M82.7161 53.1971C83.8586 52.0289 84.308 50.3504 83.9029 48.7679L80.2308 34.4327C79.8119 32.797 78.5433 31.5143 76.9119 31.0773L57.2757 25.8156C55.6446 25.3786 53.9045 25.8551 52.7239 27.0622L42.376 37.6408C41.2339 38.8084 40.784 40.4875 41.1893 42.0698L44.8615 56.4052C45.2804 58.0408 46.5491 59.3233 48.1802 59.7602L67.8165 65.0222C69.4479 65.4591 71.1874 64.9827 72.3687 63.7757L82.7161 53.1971Z", fill: "white" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-default-mask3)`, children: [(0, t.jsx)("path", { d: "M85.6577 33.4175L64.1563 27.6562L63.3164 30.7924L84.8177 36.5536L85.6577 33.4175Z", fill: "#FF8CFF" }), (0, t.jsx)("path", { d: "M90.3372 52.8628L68.8365 47.1016L67.1836 53.2686L88.685 59.0298L90.3372 52.8628Z", fill: "#C639C6" }), (0, t.jsx)("path", { d: "M87.0914 56.7087L58.6269 49.082L55.2578 61.6556L83.7219 69.2823L87.0914 56.7087Z", fill: `url(#${n}-default-paint6-linear)` })] }), (0, t.jsx)("path", { d: "M71.4678 50.1824C72.6103 49.0149 73.0597 47.3354 72.6546 45.7532L68.9825 31.418C68.5636 29.7823 67.295 28.4997 65.6636 28.0626L48.2833 23.4055C46.6524 22.9685 44.9123 23.445 43.7317 24.652L33.3838 35.2306C32.2417 36.3982 31.7918 38.0773 32.197 39.6595L35.8693 53.995C36.2882 55.6306 37.5569 56.913 39.1879 57.35L56.5685 62.0074C58.1995 62.4444 59.9394 61.9679 61.1203 60.761L71.4678 50.1824Z", fill: `url(#${n}-default-paint7-linear)` }), (0, t.jsx)("mask", { id: `${n}-default-mask4`, style: { maskType: "luminance" }, maskUnits: "userSpaceOnUse", x: "32", y: "23", width: "41", height: "40", children: (0, t.jsx)("path", { d: "M54.3359 35.5742C56.0663 36.9719 57.5804 38.6232 58.8232 40.4756C58.595 43.0244 57.9275 45.5152 56.8506 47.8369C54.8485 48.8195 52.7119 49.4926 50.5146 49.8379C48.7841 48.4399 47.2701 46.7881 46.0273 44.9355C46.2556 42.3881 46.923 39.8972 48 37.5752C50.002 36.5926 52.1388 35.9196 54.3359 35.5742Z", fill: "#F7C325", stroke: "#B78900", strokeWidth: "53.7268" }) }), (0, t.jsx)("g", { mask: `url(#${n}-default-mask4)`, children: (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M65.6686 18.0703L23.6719 42.3169L31.8123 56.4162L73.8084 32.1699L65.6686 18.0703ZM79.9277 37.6324L37.9312 61.8789L40.6752 66.632L82.6719 42.3852L79.9277 37.6324Z", fill: `url(#${n}-default-paint8-linear)` }) }), (0, t.jsx)("mask", { id: `${n}-default-mask5`, style: { maskType: "luminance" }, maskUnits: "userSpaceOnUse", x: "45", y: "33", width: "14", height: "19", children: (0, t.jsx)("path", { d: "M58.5265 41.3905C58.7569 41.1601 58.8469 40.8243 58.7626 40.5095L57.4836 35.7363C57.3993 35.4215 57.1534 35.1757 56.8387 35.0913L52.0654 33.8123C51.7507 33.728 51.4149 33.818 51.1844 34.0484L47.6902 37.5427C47.4597 37.7731 47.3698 38.109 47.4541 38.4237L48.7448 43.2405C48.8138 43.4983 48.7665 43.7735 48.6152 43.9934L45.6612 48.2883C45.3042 48.8074 45.5682 49.5236 46.1766 49.6863L54.0005 51.7824C54.6089 51.9458 55.1955 51.4576 55.1458 50.8296L54.7351 45.6345C54.7141 45.3684 54.8106 45.1064 54.9994 44.9177L58.5265 41.3905Z", fill: "white" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-default-mask5)`, children: [(0, t.jsx)("path", { d: "M46.9309 31.2773L55.3412 33.6203L50.3087 51.6847L41.8984 49.3421L46.9309 31.2773Z", fill: "#FF8CFF" }), (0, t.jsx)("path", { d: "M47.6455 32.1328L46.1875 37.5738L54.5222 39.8072L55.9801 34.3661L47.6455 32.1328Z", fill: "#C639C6" }), (0, t.jsx)("path", { d: "M44.8124 42.7031L43.0391 49.3215L51.3737 51.5546L53.147 44.9364L44.8124 42.7031Z", fill: "#294BC6" }), (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M61.1164 42.0858C61.3467 41.8554 61.4367 41.5196 61.3524 41.2048L60.0734 36.4316C59.9891 36.1169 59.7432 35.871 59.4284 35.7866L54.6553 34.5077C54.3405 34.4233 54.0047 34.5133 53.7743 34.7437L50.2801 38.238C50.0496 38.4684 49.9596 38.8043 50.044 39.119L51.3346 43.9358C51.4037 44.1936 51.3564 44.4688 51.2051 44.6887L48.251 48.9836C47.8941 49.5029 48.158 50.2182 48.7664 50.3816L56.5903 52.4777C57.1987 52.6411 57.7853 52.1529 57.7356 51.5249L57.3248 46.3297C57.3039 46.0637 57.4004 45.8017 57.5892 45.6129L61.1164 42.0858Z", fill: "#280B28" })] })] }); return a ? (0, t.jsxs)(tS.Icon, { width: "120", height: "117", viewBox: "0 0 120 117", fill: "none", ...i, children: [(0, t.jsx)("path", { d: "M92.961 59.1426L89.8008 56.8008H59.9688H30.2031L27.0401 59.1426C25.0982 60.5645 23.7338 62.6389 23.1983 64.9853L21.9932 70.2656C21.7896 70.9181 21.387 71.545 20.8037 72.1162L15.7061 77.1074C13.9156 78.8609 13.9158 81.0375 15.7061 82.791L20.8037 87.7832C21.387 88.3543 21.7896 88.9813 21.9932 89.6338L24.0283 96.1572C24.7542 98.4842 27.9357 100.297 31.9756 100.686L42.6758 101.715C44.1837 101.86 45.6111 102.209 46.8409 102.733L54.2774 105.903C55.9369 106.611 58.0045 106.974 59.9688 106.995V106.997C59.9792 106.997 59.9896 106.996 60 106.996C60.0106 106.996 60.0217 106.997 60.0323 106.997V106.995C61.9962 106.974 64.0634 106.611 65.7227 105.903L73.1592 102.733C74.389 102.209 75.8163 101.86 77.3242 101.715L88.0254 100.686C92.0651 100.297 95.2459 98.4841 95.9717 96.1572L98.0069 89.6338C98.2104 88.9813 98.6131 88.3543 99.1963 87.7832L104.294 82.791C106.084 81.0375 106.085 78.8609 104.294 77.1074L99.1963 72.1162C98.6131 71.545 98.2104 70.9181 98.0069 70.2656L96.8018 64.9853C96.2663 62.639 94.9026 60.5645 92.961 59.1426Z", fill: "#999999" }), (0, t.jsxs)("g", { opacity: "0.2", children: [(0, t.jsx)("path", { d: "M47.8721 90.21L44.2373 101.953C43.7199 101.849 43.1865 101.77 42.6426 101.718L31.9414 100.688C29.7467 100.476 27.8067 99.8433 26.375 98.9375L31.6377 88.0586L47.8721 90.21Z", fill: "white" }), (0, t.jsx)("path", { d: "M93.627 98.9385C92.1954 99.8436 90.2563 100.476 88.0625 100.688L77.3613 101.718C76.8164 101.77 76.282 101.849 75.7637 101.953L72.1299 90.21L88.3643 88.0586L93.627 98.9385Z", fill: "white" })] }), (0, t.jsx)("path", { d: "M89.7969 56.7994L93.1452 66.5535L101.139 74.0011L93.1452 81.4487L89.7969 91.2029L72.9008 92.9812L60 98.3281L47.0992 92.9812L30.2031 91.2029L26.8548 81.4487L18.8609 74.0011L26.8548 66.5535L30.2031 56.7994L47.0992 55.021L60 49.6742L72.9008 55.021L89.7969 56.7994Z", fill: "#E5E5E5" }), (0, t.jsx)("mask", { id: `${n}-mask0`, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "18", y: "49", width: "84", height: "50", children: (0, t.jsx)("path", { d: "M89.7969 56.7994L93.1452 66.5535L101.139 74.0011L93.1452 81.4487L89.7969 91.2029L72.9008 92.9812L60 98.3281L47.0992 92.9812L30.2031 91.2029L26.8548 81.4487L18.8609 74.0011L26.8548 66.5535L30.2031 56.7994L47.0992 55.021L60 49.6742L72.9008 55.021L89.7969 56.7994Z", fill: "#E5E5E5" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-mask0)`, children: [(0, t.jsx)("path", { d: "M33.8371 89.5563C48.2864 98.1479 71.7136 98.1479 86.163 89.5563C100.612 80.9648 100.612 67.0352 86.163 58.4437C71.7136 49.8521 48.2864 49.8521 33.8371 58.4437C19.3877 67.0352 19.3877 80.9648 33.8371 89.5563Z", fill: "#E5E5E5" }), (0, t.jsx)("path", { d: "M38.7868 61.9792C50.5025 55.3403 69.4975 55.3403 81.2132 61.9792C92.9289 68.6181 92.9289 79.3819 81.2132 86.0208C69.4975 92.6597 50.5025 92.6597 38.7868 86.0208C27.0711 79.3819 27.0711 68.6181 38.7868 61.9792Z", fill: "white" }), (0, t.jsx)("mask", { id: `${n}-mask1`, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "23", y: "52", width: "74", height: "44", children: (0, t.jsx)("path", { d: "M33.8371 89.5563C48.2864 98.1479 71.7136 98.1479 86.163 89.5563C100.612 80.9648 100.612 67.0352 86.163 58.4437C71.7136 49.8521 48.2864 49.8521 33.8371 58.4437C19.3877 67.0352 19.3877 80.9648 33.8371 89.5563Z", fill: "#E5E5E5" }) }), (0, t.jsx)("g", { mask: `url(#${n}-mask1)`, children: (0, t.jsx)("path", { d: "M58 52.0312C49.2081 52.3125 40.5527 54.4483 33.8369 58.4414C19.3876 67.0329 19.3876 80.9632 33.8369 89.5547C40.5527 93.5479 49.2081 95.6826 58 95.9639V86.9463C52.797 86.6911 47.7181 85.441 43.7363 83.1904C34.7545 78.1136 34.7545 69.8825 43.7363 64.8057C47.7182 62.5551 52.797 61.304 58 61.0488V52.0312Z", fill: "#CCCCCC" }) }), (0, t.jsx)("mask", { id: `${n}-mask2`, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "23", y: "52", width: "74", height: "44", children: (0, t.jsx)("path", { d: "M33.8371 89.5564C48.2865 98.1479 71.7136 98.1479 86.163 89.5564C100.612 80.9648 100.612 67.0352 86.163 58.4437C71.7136 49.8521 48.2865 49.8521 33.8371 58.4437C19.3877 67.0352 19.3877 80.9648 33.8371 89.5564Z", fill: "#E5E5E5" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-mask2)`, children: [(0, t.jsxs)("mask", { id: `${n}-path-outside-1`, maskUnits: "userSpaceOnUse", x: "58", y: "47.0312", width: "43", height: "54", fill: "black", children: [(0, t.jsx)("rect", { fill: "white", x: "58", y: "47.0312", width: "43", height: "54" }), (0, t.jsx)("path", { d: "M62 52.0312C70.7919 52.3125 79.4473 54.4483 86.1631 58.4414C100.612 67.0329 100.612 80.9632 86.1631 89.5547C79.4473 93.5479 70.7919 95.6826 62 95.9639V86.9463C67.203 86.6911 72.2819 85.441 76.2637 83.1904C85.2455 78.1136 85.2455 69.8825 76.2637 64.8057C72.2818 62.5551 67.203 61.304 62 61.0488V52.0312Z" })] }), (0, t.jsx)("path", { d: "M62 52.0312C70.7919 52.3125 79.4473 54.4483 86.1631 58.4414C100.612 67.0329 100.612 80.9632 86.1631 89.5547C79.4473 93.5479 70.7919 95.6826 62 95.9639V86.9463C67.203 86.6911 72.2819 85.441 76.2637 83.1904C85.2455 78.1136 85.2455 69.8825 76.2637 64.8057C72.2818 62.5551 67.203 61.304 62 61.0488V52.0312Z", fill: "#CCCCCC" }), (0, t.jsx)("path", { d: "M62 52.0312L62.1279 48.0333L58 47.9012V52.0312H62ZM86.1631 58.4414L88.2074 55.0033L88.2074 55.0033L86.1631 58.4414ZM86.1631 89.5547L88.2074 92.9928L88.2074 92.9928L86.1631 89.5547ZM62 95.9639H58V100.094L62.1279 99.9618L62 95.9639ZM62 86.9463L61.8041 82.9511L58 83.1377V86.9463H62ZM76.2637 83.1904L78.2319 86.6727L78.2319 86.6727L76.2637 83.1904ZM76.2637 64.8057L78.2319 61.3234L78.2319 61.3234L76.2637 64.8057ZM62 61.0488H58V64.8575L61.8041 65.044L62 61.0488ZM62 52.0312L61.8721 56.0292C70.1596 56.2943 78.1157 58.3102 84.1188 61.8796L86.1631 58.4414L88.2074 55.0033C80.7789 50.5864 71.4242 48.3307 62.1279 48.0333L62 52.0312ZM86.1631 58.4414L84.1188 61.8795C90.5901 65.7274 93.0001 70.2413 93.0001 73.9981C93.0001 77.7548 90.5901 82.2687 84.1188 86.1165L86.1631 89.5547L88.2074 92.9928C96.1854 88.2492 101 81.5022 101 73.9981C101 66.4939 96.1854 59.747 88.2074 55.0033L86.1631 58.4414ZM86.1631 89.5547L84.1188 86.1165C78.1159 89.6858 70.1599 91.7008 61.8721 91.9659L62 95.9639L62.1279 99.9618C71.4238 99.6644 80.7786 97.4099 88.2074 92.9928L86.1631 89.5547ZM62 95.9639H66V86.9463H62H58V95.9639H62ZM62 86.9463L62.1959 90.9415C67.8563 90.6639 73.5797 89.3022 78.2319 86.6727L76.2637 83.1904L74.2954 79.7082C70.9841 81.5798 66.5496 82.7183 61.8041 82.9511L62 86.9463ZM76.2637 83.1904L78.2319 86.6727C83.4321 83.7334 87 79.3009 87 73.998C87 68.6952 83.4321 64.2627 78.2319 61.3234L76.2637 64.8057L74.2954 68.2879C78.0771 70.4254 79 72.6469 79 73.998C79 75.3492 78.0771 77.5707 74.2954 79.7082L76.2637 83.1904ZM76.2637 64.8057L78.2319 61.3234C73.58 58.6941 67.8569 57.3313 62.1959 57.0536L62 61.0488L61.8041 65.044C66.5491 65.2767 70.9836 66.416 74.2954 68.2879L76.2637 64.8057ZM62 61.0488H66V52.0312H62H58V61.0488H62Z", fill: "#E5E5E5", mask: `url(#${n}-path-outside-1)` }), (0, t.jsx)("path", { d: "M76.2635 83.1924C67.2814 88.2692 52.7186 88.2692 43.7365 83.1924C34.7545 78.1156 34.7545 69.8844 43.7365 64.8076C52.7186 59.7308 67.2814 59.7308 76.2635 64.8076C85.2455 69.8844 85.2455 78.1156 76.2635 83.1924Z", fill: "#E5E5E5" })] }), (0, t.jsx)("path", { d: "M86.1631 58.4434C71.7137 49.8519 48.2863 49.8519 33.8369 58.4434C19.3875 67.0349 19.3875 80.9651 33.8369 89.5566C48.2863 98.1482 71.7137 98.1482 86.1631 89.5566C100.612 80.9651 100.612 67.0349 86.1631 58.4434ZM38.7871 61.9795C50.5028 55.3407 69.4972 55.3407 81.2129 61.9795C92.9286 68.6184 92.9286 79.3816 81.2129 86.0205C69.4972 92.6594 50.5028 92.6594 38.7871 86.0205C27.0714 79.3816 27.0714 68.6184 38.7871 61.9795Z", fill: "#E5E5E5" }), (0, t.jsxs)("g", { filter: `url(#${n}-filter0)`, children: [(0, t.jsx)("path", { d: "M62.0039 57C69.0018 57.2634 75.868 58.9086 81.2168 61.9395C92.9325 68.5784 92.9325 79.3425 81.2168 85.9814C75.868 89.0124 69.0019 90.6585 62.0039 90.9219V86.9092C67.2066 86.654 72.2849 85.4037 76.2666 83.1533C85.2487 78.0765 85.2487 69.8454 76.2666 64.7686C72.2849 62.5182 67.2065 61.2669 62.0039 61.0117V57Z", fill: "white" }), (0, t.jsx)("path", { d: "M58.0039 57C51.006 57.2634 44.1398 58.9086 38.791 61.9395C27.0753 68.5784 27.0753 79.3425 38.791 85.9814C44.1399 89.0124 51.0059 90.6585 58.0039 90.9219V86.9092C52.8012 86.654 47.7229 85.4037 43.7412 83.1533C34.7592 78.0765 34.7592 69.8454 43.7412 64.7686C47.7229 62.5182 52.8013 61.2669 58.0039 61.0117V57Z", fill: "white" })] }), (0, t.jsx)("path", { d: "M62 57C68.9979 57.2634 75.8641 58.9086 81.2129 61.9395C92.9286 68.5784 92.9286 79.3425 81.2129 85.9814C75.864 89.0124 68.998 90.6585 62 90.9219V86.9092C67.2027 86.654 72.281 85.4037 76.2627 83.1533C85.2448 78.0765 85.2448 69.8454 76.2627 64.7686C72.281 62.5182 67.2026 61.2669 62 61.0117V57Z", fill: "white" }), (0, t.jsx)("path", { d: "M58 57C51.0021 57.2634 44.1359 58.9086 38.7871 61.9395C27.0714 68.5784 27.0714 79.3425 38.7871 85.9814C44.136 89.0124 51.002 90.6585 58 90.9219V86.9092C52.7973 86.654 47.719 85.4037 43.7373 83.1533C34.7552 78.0765 34.7552 69.8454 43.7373 64.7686C47.719 62.5182 52.7974 61.2669 58 61.0117V57Z", fill: "white" })] }), (0, t.jsx)("g", { clipPath: `url(#${n}-clip0)`, children: (0, t.jsx)("path", { d: "M47.1436 46.377C54.8273 43.1924 65.1737 43.1924 72.8574 46.377L75.543 47.4902C78.1942 48.5891 81.2355 49.3339 84.4463 49.6719L90.0615 50.2627C99.1556 51.2199 106.25 55.3513 107.829 60.6094L109.549 66.335C110.031 67.9409 111.043 69.4788 112.53 70.8643L115.21 73.3604C119.618 77.4672 119.618 82.6608 115.21 86.7676L112.53 89.2637C111.043 90.6492 110.031 92.187 109.549 93.793L107.829 99.5186C106.25 104.776 99.1554 108.907 90.0615 109.864L84.4463 110.455C81.2355 110.793 78.1942 111.539 75.543 112.638L72.8574 113.751C65.1738 116.936 54.8273 116.935 47.1436 113.751L44.457 112.638C41.8059 111.539 38.7654 110.793 35.5547 110.455L29.9385 109.864C20.8449 108.907 13.7515 104.776 12.1719 99.5186L10.4521 93.793C9.96976 92.187 8.95687 90.6492 7.46973 89.2637L4.79102 86.7676C0.382908 82.6607 0.382903 77.4672 4.79102 73.3604L7.46973 70.8643C8.95688 69.4787 9.96972 67.9409 10.4521 66.335L12.1719 60.6094C13.7512 55.3512 20.8453 51.2199 29.9395 50.2627L35.5547 49.6719C38.7653 49.3339 41.806 48.589 44.457 47.4902L47.1436 46.377ZM66.4287 49.1807C62.5868 47.5884 57.4132 47.5884 53.5713 49.1807L45.3496 52.5879C44.024 53.1373 42.5038 53.5107 40.8984 53.6797L29.1025 54.9209C24.5452 55.4006 20.9935 57.4742 20.2139 60.1104L17.5498 69.1182C17.3106 69.927 16.8024 70.7019 16.0537 71.3994L10.46 76.6113C8.2559 78.6648 8.2559 81.262 10.46 83.3154L16.0908 88.5605C16.8157 89.2359 17.3144 89.9842 17.5625 90.7656L20.1396 98.8818C20.9659 101.485 24.4958 103.521 29.0049 103.995L40.8984 105.247C42.5037 105.416 44.0241 105.789 45.3496 106.338L53.5713 109.746C57.4131 111.338 62.5868 111.338 66.4287 109.746L74.6504 106.338C75.9759 105.789 77.4963 105.416 79.1016 105.247L90.9961 103.995C95.505 103.52 99.0351 101.484 99.8613 98.8818L102.438 90.7656C102.686 89.9841 103.185 89.2359 103.91 88.5605L109.541 83.3154C111.745 81.2621 111.745 78.6647 109.541 76.6113L103.946 71.3994C103.198 70.7019 102.689 69.927 102.45 69.1182L99.7861 60.1104C99.0065 57.4742 95.4548 55.4006 90.8975 54.9209L79.1016 53.6797C77.4963 53.5107 75.9759 53.1373 74.6504 52.5879L66.4287 49.1807Z", fill: `url(#${n}-paint0-linear)` }) }), s && l, (0, t.jsxs)("defs", { children: [(0, t.jsxs)("filter", { id: `${n}-default-filter0`, x: "45.4051", y: "59.4286", width: "29.1429", height: "18.1429", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: [(0, t.jsx)("feFlood", { floodOpacity: "0", result: "BackgroundImageFix" }), (0, t.jsx)("feBlend", { mode: "normal", in: "SourceGraphic", in2: "BackgroundImageFix", result: "shape" }), (0, t.jsx)("feGaussianBlur", { stdDeviation: "1.28571", result: "effect1_foregroundBlur" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-paint0-linear`, x1: "59.8044", y1: "116.142", x2: "59.8044", y2: "43.9922", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: o }), (0, t.jsx)("stop", { offset: "1", stopColor: o, stopOpacity: "0" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-default-paint3-linear`, x1: "47.0204", y1: "34.3644", x2: "96.434", y2: "-8.2592", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "white" }), (0, t.jsx)("stop", { offset: "0.189686", stopColor: "#456DFF" }), (0, t.jsx)("stop", { offset: "0.515881", stopColor: "#D2B7FF" }), (0, t.jsx)("stop", { offset: "0.765299", stopColor: "#F7C325" }), (0, t.jsx)("stop", { offset: "1", stopColor: "white" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-default-paint4-linear`, x1: "71.1737", y1: "15.925", x2: "62.6931", y2: "28.4291", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#B689FF" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#213C9E" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-default-paint5-linear`, x1: "79.1125", y1: "33.6306", x2: "75.8191", y2: "48.748", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#F7C325" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#FF66FF" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-default-paint6-linear`, x1: "71.9751", y1: "55.5745", x2: "69.0543", y2: "65.0944", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#9E2E9E" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#5A2EA3" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-default-paint7-linear`, x1: "12.4852", y1: "72.0182", x2: "83.6743", y2: "22.2113", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "white" }), (0, t.jsx)("stop", { offset: "0.179036", stopColor: "#456DFF" }), (0, t.jsx)("stop", { offset: "0.453009", stopColor: "#D2B7FF" }), (0, t.jsx)("stop", { offset: "0.690081", stopColor: "#F7C325" }), (0, t.jsx)("stop", { offset: "1", stopColor: "white" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-default-paint8-linear`, x1: "30.1299", y1: "58.4132", x2: "75.82", y2: "33.0495", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "white", stopOpacity: "0" }), (0, t.jsx)("stop", { offset: "1", stopColor: "white", stopOpacity: "0.4" })] }), (0, t.jsx)("clipPath", { id: `${n}-clip0`, children: (0, t.jsx)("rect", { width: "117", height: "72", fill: "white", transform: "translate(1.5 44.0664)" }) })] })] }) : (0, t.jsxs)(tS.Icon, { width: "120", height: "117", viewBox: "0 0 120 117", fill: "none", ...i, children: [(0, t.jsx)("path", { d: "M92.961 59.1426L89.8008 56.8008H59.9688H30.2031L27.0401 59.1426C25.0982 60.5645 23.7338 62.6389 23.1983 64.9853L21.9932 70.2656C21.7896 70.9181 21.387 71.545 20.8037 72.1162L15.7061 77.1074C13.9156 78.8609 13.9158 81.0375 15.7061 82.791L20.8037 87.7832C21.387 88.3543 21.7896 88.9813 21.9932 89.6338L24.0283 96.1572C24.7542 98.4842 27.9357 100.297 31.9756 100.686L42.6758 101.715C44.1837 101.86 45.6111 102.209 46.8409 102.733L54.2774 105.903C55.9369 106.611 58.0045 106.974 59.9688 106.995V106.997C59.9792 106.997 59.9896 106.996 60 106.996C60.0106 106.996 60.0217 106.997 60.0323 106.997V106.995C61.9962 106.974 64.0634 106.611 65.7227 105.903L73.1592 102.733C74.389 102.209 75.8163 101.86 77.3242 101.715L88.0254 100.686C92.0651 100.297 95.2459 98.4841 95.9717 96.1572L98.0069 89.6338C98.2104 88.9813 98.6131 88.3543 99.1963 87.7832L104.294 82.791C106.084 81.0375 106.085 78.8609 104.294 77.1074L99.1963 72.1162C98.6131 71.545 98.2104 70.9181 98.0069 70.2656L96.8018 64.9853C96.2663 62.639 94.9026 60.5645 92.961 59.1426Z", fill: "#999999" }), (0, t.jsxs)("g", { opacity: "0.2", children: [(0, t.jsx)("path", { d: "M47.8721 90.21L44.2373 101.953C43.7199 101.849 43.1865 101.77 42.6426 101.718L31.9414 100.688C29.7467 100.476 27.8067 99.8433 26.375 98.9375L31.6377 88.0586L47.8721 90.21Z", fill: "white" }), (0, t.jsx)("path", { d: "M93.627 98.9385C92.1954 99.8436 90.2563 100.476 88.0625 100.688L77.3613 101.718C76.8164 101.77 76.282 101.849 75.7637 101.953L72.1299 90.21L88.3643 88.0586L93.627 98.9385Z", fill: "white" })] }), (0, t.jsx)("path", { d: "M89.7969 56.7994L93.1452 66.5535L101.139 74.0011L93.1452 81.4487L89.7969 91.2029L72.9008 92.9812L60 98.3281L47.0992 92.9812L30.2031 91.2029L26.8548 81.4487L18.8609 74.0011L26.8548 66.5535L30.2031 56.7994L47.0992 55.021L60 49.6742L72.9008 55.021L89.7969 56.7994Z", fill: "#E5E5E5" }), (0, t.jsx)("mask", { id: `${n}-default-mask0`, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "18", y: "49", width: "84", height: "50", children: (0, t.jsx)("path", { d: "M89.7969 56.7994L93.1452 66.5535L101.139 74.0011L93.1452 81.4487L89.7969 91.2029L72.9008 92.9812L60 98.3281L47.0992 92.9812L30.2031 91.2029L26.8548 81.4487L18.8609 74.0011L26.8548 66.5535L30.2031 56.7994L47.0992 55.021L60 49.6742L72.9008 55.021L89.7969 56.7994Z", fill: "#E5E5E5" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-default-mask0)`, children: [(0, t.jsx)("path", { d: "M33.8371 89.5563C48.2864 98.1479 71.7136 98.1479 86.163 89.5563C100.612 80.9648 100.612 67.0352 86.163 58.4437C71.7136 49.8521 48.2864 49.8521 33.8371 58.4437C19.3877 67.0352 19.3877 80.9648 33.8371 89.5563Z", fill: "#E5E5E5" }), (0, t.jsx)("path", { d: "M38.7868 61.9792C50.5025 55.3403 69.4975 55.3403 81.2132 61.9792C92.9289 68.6181 92.9289 79.3819 81.2132 86.0208C69.4975 92.6597 50.5025 92.6597 38.7868 86.0208C27.0711 79.3819 27.0711 68.6181 38.7868 61.9792Z", fill: "white" }), (0, t.jsx)("mask", { id: `${n}-default-mask1`, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "23", y: "52", width: "74", height: "44", children: (0, t.jsx)("path", { d: "M33.8371 89.5563C48.2864 98.1479 71.7136 98.1479 86.163 89.5563C100.612 80.9648 100.612 67.0352 86.163 58.4437C71.7136 49.8521 48.2864 49.8521 33.8371 58.4437C19.3877 67.0352 19.3877 80.9648 33.8371 89.5563Z", fill: "#E5E5E5" }) }), (0, t.jsx)("g", { mask: `url(#${n}-default-mask1)`, children: (0, t.jsx)("path", { d: "M58 52.0312C49.2081 52.3125 40.5527 54.4483 33.8369 58.4414C19.3876 67.0329 19.3876 80.9632 33.8369 89.5547C40.5527 93.5479 49.2081 95.6826 58 95.9639V86.9463C52.797 86.6911 47.7181 85.441 43.7363 83.1904C34.7545 78.1136 34.7545 69.8825 43.7363 64.8057C47.7182 62.5551 52.797 61.304 58 61.0488V52.0312Z", fill: "#CCCCCC" }) }), (0, t.jsx)("mask", { id: `${n}-default-mask2`, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "23", y: "52", width: "74", height: "44", children: (0, t.jsx)("path", { d: "M33.8371 89.5564C48.2865 98.1479 71.7136 98.1479 86.163 89.5564C100.612 80.9648 100.612 67.0352 86.163 58.4437C71.7136 49.8521 48.2865 49.8521 33.8371 58.4437C19.3877 67.0352 19.3877 80.9648 33.8371 89.5564Z", fill: "#E5E5E5" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-default-mask2)`, children: [(0, t.jsxs)("mask", { id: `${n}-default-path-outside-1`, maskUnits: "userSpaceOnUse", x: "58", y: "47.0312", width: "43", height: "54", fill: "black", children: [(0, t.jsx)("rect", { fill: "white", x: "58", y: "47.0312", width: "43", height: "54" }), (0, t.jsx)("path", { d: "M62 52.0312C70.7919 52.3125 79.4473 54.4483 86.1631 58.4414C100.612 67.0329 100.612 80.9632 86.1631 89.5547C79.4473 93.5479 70.7919 95.6826 62 95.9639V86.9463C67.203 86.6911 72.2819 85.441 76.2637 83.1904C85.2455 78.1136 85.2455 69.8825 76.2637 64.8057C72.2818 62.5551 67.203 61.304 62 61.0488V52.0312Z" })] }), (0, t.jsx)("path", { d: "M62 52.0312C70.7919 52.3125 79.4473 54.4483 86.1631 58.4414C100.612 67.0329 100.612 80.9632 86.1631 89.5547C79.4473 93.5479 70.7919 95.6826 62 95.9639V86.9463C67.203 86.6911 72.2819 85.441 76.2637 83.1904C85.2455 78.1136 85.2455 69.8825 76.2637 64.8057C72.2818 62.5551 67.203 61.304 62 61.0488V52.0312Z", fill: "#CCCCCC" }), (0, t.jsx)("path", { d: "M62 52.0312L62.1279 48.0333L58 47.9012V52.0312H62ZM86.1631 58.4414L88.2074 55.0033L88.2074 55.0033L86.1631 58.4414ZM86.1631 89.5547L88.2074 92.9928L88.2074 92.9928L86.1631 89.5547ZM62 95.9639H58V100.094L62.1279 99.9618L62 95.9639ZM62 86.9463L61.8041 82.9511L58 83.1377V86.9463H62ZM76.2637 83.1904L78.2319 86.6727L78.2319 86.6727L76.2637 83.1904ZM76.2637 64.8057L78.2319 61.3234L78.2319 61.3234L76.2637 64.8057ZM62 61.0488H58V64.8575L61.8041 65.044L62 61.0488ZM62 52.0312L61.8721 56.0292C70.1596 56.2943 78.1157 58.3102 84.1188 61.8796L86.1631 58.4414L88.2074 55.0033C80.7789 50.5864 71.4242 48.3307 62.1279 48.0333L62 52.0312ZM86.1631 58.4414L84.1188 61.8795C90.5901 65.7274 93.0001 70.2413 93.0001 73.9981C93.0001 77.7548 90.5901 82.2687 84.1188 86.1165L86.1631 89.5547L88.2074 92.9928C96.1854 88.2492 101 81.5022 101 73.9981C101 66.4939 96.1854 59.747 88.2074 55.0033L86.1631 58.4414ZM86.1631 89.5547L84.1188 86.1165C78.1159 89.6858 70.1599 91.7008 61.8721 91.9659L62 95.9639L62.1279 99.9618C71.4238 99.6644 80.7786 97.4099 88.2074 92.9928L86.1631 89.5547ZM62 95.9639H66V86.9463H62H58V95.9639H62ZM62 86.9463L62.1959 90.9415C67.8563 90.6639 73.5797 89.3022 78.2319 86.6727L76.2637 83.1904L74.2954 79.7082C70.9841 81.5798 66.5496 82.7183 61.8041 82.9511L62 86.9463ZM76.2637 83.1904L78.2319 86.6727C83.4321 83.7334 87 79.3009 87 73.998C87 68.6952 83.4321 64.2627 78.2319 61.3234L76.2637 64.8057L74.2954 68.2879C78.0771 70.4254 79 72.6469 79 73.998C79 75.3492 78.0771 77.5707 74.2954 79.7082L76.2637 83.1904ZM76.2637 64.8057L78.2319 61.3234C73.58 58.6941 67.8569 57.3313 62.1959 57.0536L62 61.0488L61.8041 65.044C66.5491 65.2767 70.9836 66.416 74.2954 68.2879L76.2637 64.8057ZM62 61.0488H66V52.0312H62H58V61.0488H62Z", fill: "#E5E5E5", mask: `url(#${n}-default-path-outside-1)` }), (0, t.jsx)("path", { d: "M76.2635 83.1924C67.2814 88.2692 52.7186 88.2692 43.7365 83.1924C34.7545 78.1156 34.7545 69.8844 43.7365 64.8076C52.7186 59.7308 67.2814 59.7308 76.2635 64.8076C85.2455 69.8844 85.2455 78.1156 76.2635 83.1924Z", fill: "#E5E5E5" })] }), (0, t.jsx)("path", { d: "M86.1631 58.4434C71.7137 49.8519 48.2863 49.8519 33.8369 58.4434C19.3875 67.0349 19.3875 80.9651 33.8369 89.5566C48.2863 98.1482 71.7137 98.1482 86.1631 89.5566C100.612 80.9651 100.612 67.0349 86.1631 58.4434ZM38.7871 61.9795C50.5028 55.3407 69.4972 55.3407 81.2129 61.9795C92.9286 68.6184 92.9286 79.3816 81.2129 86.0205C69.4972 92.6594 50.5028 92.6594 38.7871 86.0205C27.0714 79.3816 27.0714 68.6184 38.7871 61.9795Z", fill: "#E5E5E5" })] }), s && l, (0, t.jsxs)("defs", { children: [(0, t.jsxs)("filter", { id: `${n}-default-filter0`, x: "45.4051", y: "59.4286", width: "29.1429", height: "18.1429", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: [(0, t.jsx)("feFlood", { floodOpacity: "0", result: "BackgroundImageFix" }), (0, t.jsx)("feBlend", { mode: "normal", in: "SourceGraphic", in2: "BackgroundImageFix", result: "shape" }), (0, t.jsx)("feGaussianBlur", { stdDeviation: "1.28571", result: "effect1_foregroundBlur" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-default-paint3-linear`, x1: "47.0204", y1: "34.3644", x2: "96.434", y2: "-8.2592", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "white" }), (0, t.jsx)("stop", { offset: "0.189686", stopColor: "#456DFF" }), (0, t.jsx)("stop", { offset: "0.515881", stopColor: "#D2B7FF" }), (0, t.jsx)("stop", { offset: "0.765299", stopColor: "#F7C325" }), (0, t.jsx)("stop", { offset: "1", stopColor: "white" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-default-paint4-linear`, x1: "71.1737", y1: "15.925", x2: "62.6931", y2: "28.4291", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#B689FF" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#213C9E" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-default-paint5-linear`, x1: "79.1125", y1: "33.6306", x2: "75.8191", y2: "48.748", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#F7C325" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#FF66FF" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-default-paint6-linear`, x1: "71.9751", y1: "55.5745", x2: "69.0543", y2: "65.0944", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#9E2E9E" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#5A2EA3" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-default-paint7-linear`, x1: "12.4852", y1: "72.0182", x2: "83.6743", y2: "22.2113", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "white" }), (0, t.jsx)("stop", { offset: "0.179036", stopColor: "#456DFF" }), (0, t.jsx)("stop", { offset: "0.453009", stopColor: "#D2B7FF" }), (0, t.jsx)("stop", { offset: "0.690081", stopColor: "#F7C325" }), (0, t.jsx)("stop", { offset: "1", stopColor: "white" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-default-paint8-linear`, x1: "30.1299", y1: "58.4132", x2: "75.82", y2: "33.0495", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "white", stopOpacity: "0" }), (0, t.jsx)("stop", { offset: "1", stopColor: "white", stopOpacity: "0.4" })] })] })] }); }), sb = (0, m.memo)(({ colorScheme: e, isCompleted: r = false, isMeterLocked: s = false, isSelected: a = false, ...i }) => { let n = (0, m.useId)(), o = rC.token.var(`colors.${e}.500`); return (0, t.jsxs)(tS.Icon, { width: "186px", height: "195px", viewBox: "0 0 186 195", fill: "none", ...i, children: [a && (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M158.76 179.075C122.442 201.375 63.5577 201.375 27.239 179.075C-9.07968 156.776 -9.07968 120.623 27.239 98.3243C63.5577 76.0252 122.442 76.0253 158.76 98.3243C195.08 120.623 195.08 156.776 158.76 179.075ZM150.685 103.677C118.826 84.882 67.1732 84.882 35.3148 103.677C3.45644 122.471 3.45644 152.943 35.3148 171.738C67.1732 190.534 118.826 190.534 150.685 171.738C182.543 152.943 182.543 122.471 150.685 103.677Z", fill: `url(#${n}-paint-0-linear)` }), (0, t.jsx)("mask", { id: `${n}-mask-0`, style: { maskType: "luminance" }, maskUnits: "userSpaceOnUse", x: "0", y: "81", width: "186", height: "115", children: (0, t.jsx)("path", { d: "M158.76 179.075C122.442 201.375 63.5576 201.375 27.2389 179.075C-9.07963 156.777 -9.07963 120.624 27.2389 98.3242C63.5576 76.0257 122.442 76.0257 158.76 98.3242C195.079 120.624 195.079 156.777 158.76 179.075ZM150.685 103.678C118.826 84.8825 67.1731 84.8825 35.3147 103.678C3.45641 122.472 3.45641 152.944 35.3147 171.739C67.1731 190.534 118.826 190.534 150.685 171.739C182.543 152.944 182.543 122.472 150.685 103.678Z", fill: "white" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-mask-0)`, children: [(0, t.jsx)("path", { d: "M94.7567 147.252C121.566 147.252 143.299 168.982 143.299 195.79C143.299 222.596 121.566 244.328 94.7567 244.328C67.9473 244.328 46.2142 222.596 46.2142 195.79C46.2142 168.982 67.9473 147.252 94.7567 147.252Z", fill: `url(#${n}-paint-1-radial)` }), (0, t.jsx)("g", { style: { mixBlendMode: "color" }, children: (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M158.76 179.075C122.442 201.375 63.5577 201.375 27.239 179.075C-9.07968 156.776 -9.07968 120.623 27.239 98.3243C63.5577 76.0252 122.442 76.0253 158.76 98.3243C195.08 120.623 195.08 156.776 158.76 179.075Z", fill: o }) })] }), (0, t.jsx)("path", { d: "M139.907 163.919C113.742 179.277 71.3202 179.277 45.1551 163.919C18.99 148.561 18.99 123.661 45.1551 108.304C71.3202 92.9457 113.742 92.9457 139.907 108.304C166.073 123.661 166.073 148.561 139.907 163.919Z", fill: "#666666" }), (0, t.jsx)("path", { d: "M98.3125 96.9258C94.4747 96.7323 90.6141 96.7323 86.7764 96.9258L39.418 160.071C41.1694 161.405 43.0858 162.69 45.1689 163.913C71.334 179.271 113.756 179.271 139.921 163.913C142.004 162.69 143.921 161.406 145.672 160.072L98.3125 96.9258Z", fill: "white", fillOpacity: "0.2" }), (0, t.jsx)("path", { d: "M54.4315 150.034C75.4773 162.547 109.599 162.547 130.645 150.034C151.691 137.52 151.691 117.231 130.645 104.717C109.599 92.2036 75.4773 92.2036 54.4315 104.717C33.3856 117.231 33.3856 137.52 54.4315 150.034Z", fill: "#B3B3B3" }), (0, t.jsx)("path", { d: "M61.6412 109.867C78.7054 100.198 106.372 100.198 123.436 109.867C140.5 119.537 140.5 135.215 123.436 144.884C106.372 154.554 78.7054 154.554 61.6412 144.884C44.577 135.215 44.577 119.537 61.6412 109.867Z", fill: "white" }), (0, t.jsx)("path", { d: "M61.6412 109.867C78.7054 100.198 106.372 100.198 123.436 109.867C140.5 119.537 140.5 135.215 123.436 144.884C106.372 154.554 78.7054 154.554 61.6412 144.884C44.577 135.215 44.577 119.537 61.6412 109.867Z", fill: "white" }), (0, t.jsx)("g", { style: { mixBlendMode: "color" }, children: (0, t.jsx)("path", { d: "M137.602 103.199C118.959 92.1146 90.876 90.0657 68.7422 97.0508C58.8701 99.1111 49.6039 102.459 41.7021 107.097C13.2672 123.787 13.2672 150.846 41.7021 167.536C70.1372 184.226 116.239 184.226 144.674 167.536C173.109 150.846 173.109 123.787 144.674 107.097C142.911 106.062 141.08 105.09 139.189 104.184C138.673 103.852 138.144 103.522 137.602 103.199Z", fill: o }) }), (0, t.jsx)("ellipse", { cx: "92.4783", cy: "127.467", rx: "17.4783", ry: "9.46739", fill: "black", fillOpacity: "0.1" })] }), !a && (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)("path", { d: "M139.923 163.923C113.758 179.281 71.3358 179.281 45.1707 163.923C19.0056 148.565 19.0056 123.665 45.1707 108.307C71.3358 92.9496 113.758 92.9496 139.923 108.307C166.088 123.665 166.088 148.565 139.923 163.923Z", fill: "#999999" }), (0, t.jsx)("path", { d: "M54.4354 150.038C75.4812 162.551 109.603 162.551 130.649 150.038C151.695 137.524 151.695 117.235 130.649 104.721C109.603 92.2075 75.4812 92.2075 54.4354 104.721C33.3895 117.235 33.3895 137.524 54.4354 150.038Z", fill: "#E5E5E5" }), (0, t.jsx)("path", { d: "M98.3193 96.9385C94.479 96.7447 90.6158 96.7448 86.7754 96.9385L39.418 160.082C41.1698 161.416 43.0862 162.702 45.1699 163.925C71.335 179.283 113.758 179.283 139.923 163.925C142.007 162.702 143.924 161.417 145.676 160.082L98.3193 96.9385Z", fill: "white", fillOpacity: "0.2" }), (0, t.jsx)("path", { d: "M61.649 109.867C78.7133 100.198 106.38 100.198 123.444 109.867C140.508 119.537 140.508 135.215 123.444 144.884C106.38 154.554 78.7133 154.554 61.649 144.884C44.5848 135.215 44.5848 119.537 61.649 109.867Z", fill: "white" }), (0, t.jsx)("mask", { id: `${n}-mask0_12104_1170033`, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "38", y: "95", width: "109", height: "65", children: (0, t.jsx)("path", { d: "M54.4432 150.034C75.4891 162.547 109.611 162.547 130.657 150.034C151.703 137.52 151.703 117.231 130.657 104.717C109.611 92.2036 75.4891 92.2036 54.4432 104.717C33.3973 117.231 33.3973 137.52 54.4432 150.034Z", fill: "#E5E5E5" }) }), (0, t.jsx)("g", { mask: `url(#${n}-mask0_12104_1170033)`, children: (0, t.jsx)("path", { d: "M90.0977 95.3672C77.1371 95.7173 64.3481 98.8341 54.4512 104.719C33.4057 117.232 33.4057 137.521 54.4512 150.035C64.3481 155.92 77.1371 159.036 90.0977 159.386V146.261C82.3623 145.94 74.7857 144.11 68.8711 140.767C55.7892 133.372 55.7891 121.383 68.8711 113.988C74.7857 110.645 82.3623 108.813 90.0977 108.493V95.3672Z", fill: "#CCCCCC" }) }), (0, t.jsx)("mask", { id: `${n}-mask1_12104_1170033`, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "38", y: "95", width: "109", height: "65", children: (0, t.jsx)("path", { d: "M54.4432 150.034C75.4891 162.547 109.611 162.547 130.657 150.034C151.703 137.52 151.703 117.231 130.657 104.717C109.611 92.2036 75.4891 92.2036 54.4432 104.717C33.3973 117.231 33.3973 137.52 54.4432 150.034Z", fill: "#E5E5E5" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-mask1_12104_1170033)`, children: [(0, t.jsxs)("mask", { id: `${n}-path-8-outside-1_12104_1170033`, maskUnits: "userSpaceOnUse", x: "89.9258", y: "88.3906", width: "63", height: "78", fill: "black", children: [(0, t.jsx)("rect", { fill: "white", x: "89.9258", y: "88.3906", width: "63", height: "78" }), (0, t.jsx)("path", { d: "M95.9258 95.3906C108.575 95.8586 121 98.9635 130.666 104.711C151.712 117.225 151.712 137.514 130.666 150.027C121 155.775 108.575 158.88 95.9258 159.348V146.209C103.345 145.788 110.563 143.971 116.246 140.759C129.328 133.364 129.328 121.376 116.246 113.981C110.563 110.769 103.345 108.953 95.9258 108.531V95.3906Z" })] }), (0, t.jsx)("path", { d: "M95.9258 95.3906C108.575 95.8586 121 98.9635 130.666 104.711C151.712 117.225 151.712 137.514 130.666 150.027C121 155.775 108.575 158.88 95.9258 159.348V146.209C103.345 145.788 110.563 143.971 116.246 140.759C129.328 133.364 129.328 121.376 116.246 113.981C110.563 110.769 103.345 108.953 95.9258 108.531V95.3906Z", fill: "#CCCCCC" }), (0, t.jsx)("path", { d: "M95.9258 95.3906L96.1412 89.5685L90.0997 89.345V95.3906H95.9258ZM130.666 104.711L133.644 99.7032L133.644 99.7032L130.666 104.711ZM130.666 150.027L133.644 155.035L133.644 155.035L130.666 150.027ZM95.9258 159.348H90.0997V165.393L96.1412 165.17L95.9258 159.348ZM95.9258 146.209L95.5955 140.392L90.0997 140.704V146.209H95.9258ZM116.246 140.759L119.113 145.831L119.113 145.831L116.246 140.759ZM116.246 113.981L119.113 108.91L119.113 108.909L116.246 113.981ZM95.9258 108.531H90.0997V114.036L95.5955 114.348L95.9258 108.531ZM95.9258 95.3906L95.7104 101.213C107.632 101.654 119.05 104.582 127.688 109.719L130.666 104.711L133.644 99.7032C122.95 93.345 109.518 90.0634 96.1412 89.5685L95.9258 95.3906ZM130.666 104.711L127.688 109.719C137.114 115.323 140.624 121.898 140.624 127.369C140.624 132.841 137.114 139.415 127.688 145.02L130.666 150.027L133.644 155.035C145.264 148.126 152.276 138.299 152.276 127.369C152.276 116.439 145.264 106.612 133.644 99.7032L130.666 104.711ZM130.666 150.027L127.688 145.02C119.05 150.156 107.632 153.085 95.7104 153.526L95.9258 159.348L96.1412 165.17C109.518 164.675 122.95 161.393 133.644 155.035L130.666 150.027ZM95.9258 159.348H101.752V146.209H95.9258H90.0997V159.348H95.9258ZM95.9258 146.209L96.2561 152.026C104.334 151.567 112.472 149.584 119.113 145.831L116.246 140.759L113.379 135.687C108.653 138.358 102.356 140.008 95.5955 140.392L95.9258 146.209ZM116.246 140.759L119.113 145.831C126.687 141.55 131.884 135.094 131.884 127.37C131.884 119.647 126.687 113.191 119.113 108.91L116.246 113.981L113.379 119.053C118.887 122.167 120.231 125.402 120.231 127.37C120.231 129.338 118.887 132.574 113.379 135.687L116.246 140.759ZM116.246 113.981L119.113 108.909C112.472 105.156 104.334 103.173 96.2561 102.715L95.9258 108.531L95.5955 114.348C102.356 114.732 108.653 116.382 113.379 119.053L116.246 113.981ZM95.9258 108.531H101.752V95.3906H95.9258H90.0997V108.531H95.9258Z", fill: "#E5E5E5", mask: `url(#${n}-path-8-outside-1_12104_1170033)` }), (0, t.jsx)("path", { d: "M116.243 140.761C103.16 148.156 81.9492 148.156 68.8666 140.761C55.784 133.367 55.784 121.378 68.8666 113.983C81.9492 106.589 103.16 106.589 116.243 113.983C129.325 121.378 129.325 133.367 116.243 140.761Z", fill: "#E5E5E5" })] }), (0, t.jsx)("path", { d: "M130.657 104.717C109.611 92.2031 75.4892 92.2032 54.4434 104.717C33.3975 117.231 33.3976 137.519 54.4434 150.033C75.4892 162.547 109.611 162.547 130.657 150.033C151.703 137.519 151.703 117.23 130.657 104.717ZM61.6514 109.865C78.7156 100.196 106.382 100.196 123.446 109.865C140.51 119.535 140.51 135.212 123.446 144.882C106.382 154.552 78.7156 154.552 61.6514 144.882C44.5875 135.212 44.5874 119.535 61.6514 109.865Z", fill: "#E5E5E5" }), (0, t.jsx)("g", { filter: `url(#${n}-filter0_f_12104_1170033)`, children: (0, t.jsx)("ellipse", { cx: "91.9626", cy: "127.186", rx: "17.4783", ry: "9.46739", fill: "black", fillOpacity: "0.1" }) })] }), (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M117.704 67.4389C120.365 57.5078 114.472 47.2999 104.541 44.6389C94.6098 41.9779 84.402 47.8714 81.7409 57.8025L78.6406 69.3729L88.4223 71.9939L91.5226 60.4235C92.7361 55.8947 97.3911 53.2071 101.92 54.4206C106.449 55.6341 109.136 60.289 107.923 64.8178L104.822 76.3884L114.604 79.0094L117.704 67.4389Z", fill: `url(#${n}-paint0_linear_12104_1170033)` }), (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M85.3008 71.1598L88.4184 71.9951L91.5187 60.4247C92.5893 56.4289 96.3392 53.8664 100.318 54.1521C99.839 53.9197 99.3315 53.7293 98.7985 53.5864C94.2697 52.3729 89.6146 55.0605 88.4011 59.5893L85.3008 71.1598ZM111.483 78.1752L114.6 79.0106L117.701 67.4401C120.362 57.509 114.468 47.3012 104.537 44.6402C104.012 44.4995 103.486 44.3827 102.961 44.2891C111.95 47.5446 117.104 57.1989 114.583 66.6048L111.483 78.1752Z", fill: `url(#${n}-paint1_linear_12104_1170033)` }), (0, t.jsx)("path", { d: "M117.762 67.2052L107.987 64.5859L106.648 69.5834L116.423 72.2026L117.762 67.2052Z", fill: "#5A2EA3" }), (0, t.jsx)("path", { d: "M91.5791 60.1896L81.8038 57.5703L80.4648 62.5678L90.24 65.1871L91.5791 60.1896Z", fill: "#5A2EA3" }), (0, t.jsx)("path", { d: "M117.764 67.2032L114.585 66.3516L113.246 71.349L116.425 72.2006L117.764 67.2032Z", fill: "#142563" }), (0, t.jsx)("path", { d: "M91.5815 60.1869L88.4641 59.3516L87.125 64.3491L90.2425 65.1844L91.5815 60.1869Z", fill: "#142563" }), (0, t.jsx)("path", { d: "M127.721 104.937C129.371 103.25 130.02 100.826 129.435 98.5404L124.132 77.8384C123.527 75.4762 121.695 73.6239 119.339 72.9928L90.9812 65.3943C88.6257 64.7631 86.1129 65.4513 84.4078 67.1944L69.4641 82.4713C67.8148 84.1575 67.165 86.5823 67.7503 88.8674L73.0535 109.569C73.6585 111.932 75.4906 113.784 77.8461 114.415L106.204 122.014C108.56 122.645 111.073 121.957 112.778 120.214L127.721 104.937Z", fill: `url(#${n}-paint2_linear_12104_1170033)` }), (0, t.jsx)("mask", { id: `${n}-mask2_12104_1170033`, style: { maskType: "luminance" }, maskUnits: "userSpaceOnUse", x: "67", y: "65", width: "63", height: "58", children: (0, t.jsx)("path", { d: "M127.721 104.937C129.371 103.25 130.02 100.826 129.435 98.5405L124.132 77.8384C123.527 75.4762 121.695 73.624 119.339 72.9928L90.9813 65.3942C88.6258 64.7631 86.1129 65.4513 84.4079 67.1945L69.4641 82.4714C67.8148 84.1576 67.165 86.5824 67.7503 88.8674L73.0535 109.57C73.6585 111.932 75.4907 113.784 77.8462 114.415L106.204 122.014C108.56 122.645 111.072 121.957 112.778 120.214L127.721 104.937Z", fill: "white" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-mask2_12104_1170033)`, children: [(0, t.jsx)("path", { d: "M131.967 76.3747L100.916 68.0547L99.7031 72.5837L130.754 80.9037L131.967 76.3747Z", fill: "#FF8CFF" }), (0, t.jsx)("path", { d: "M138.722 104.457L107.672 96.1367L105.285 105.043L136.336 113.363L138.722 104.457Z", fill: "#C639C6" }), (0, t.jsx)("path", { d: "M134.035 110.01L92.928 98.9961L88.0625 117.154L129.169 128.168L134.035 110.01Z", fill: `url(#${n}-paint3_linear_12104_1170033)` })] }), (0, t.jsx)("path", { d: "M111.474 100.583C113.124 98.8973 113.773 96.4719 113.188 94.187L107.885 73.485C107.28 71.1228 105.448 69.2705 103.092 68.6393L77.9928 61.9138C75.6375 61.2827 73.1246 61.9708 71.4196 63.714L56.4759 78.9909C54.8265 80.677 54.1768 83.1019 54.762 85.3869L60.0652 106.089C60.6702 108.451 62.5024 110.303 64.8577 110.934L89.9577 117.66C92.3131 118.291 94.8258 117.603 96.5311 115.86L111.474 100.583Z", fill: `url(#${n}-paint4_linear_12104_1170033)` }), (0, t.jsx)("mask", { id: `${n}-mask3_12104_1170033`, style: { maskType: "luminance" }, maskUnits: "userSpaceOnUse", x: "54", y: "61", width: "60", height: "57", children: (0, t.jsx)("path", { d: "M86.7354 79.4834C89.235 81.5023 91.4217 83.8896 93.2168 86.5654C92.8873 90.2462 91.9233 93.8444 90.3682 97.1973C87.4757 98.6171 84.3884 99.5912 81.2139 100.09C78.714 98.0706 76.5275 95.6829 74.7324 93.0068C75.062 89.3281 76.025 85.7301 77.5801 82.377C80.4728 80.9568 83.5605 79.9822 86.7354 79.4834Z", fill: "#F7C325", stroke: "#B78900", strokeWidth: "77.5889" }) }), (0, t.jsx)("g", { mask: `url(#${n}-mask3_12104_1170033)`, children: (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M103.098 54.207L42.4492 89.2224L54.2051 109.584L114.853 74.5687L103.098 54.207ZM123.69 82.4573L63.0416 117.473L67.0043 124.337L127.653 89.321L123.69 82.4573Z", fill: `url(#${n}-paint5_linear_12104_1170033)` }) }), (0, t.jsx)("mask", { id: `${n}-mask4_12104_1170033`, style: { maskType: "luminance" }, maskUnits: "userSpaceOnUse", x: "73", y: "76", width: "21", height: "27", children: (0, t.jsx)("path", { d: "M92.7848 87.8872C93.1175 87.5545 93.2474 87.0695 93.1257 86.6149L91.2787 79.7217C91.1569 79.2672 90.8018 78.9121 90.3473 78.7903L83.4541 76.9433C82.9995 76.8215 82.5146 76.9515 82.1818 77.2842L77.1357 82.3304C76.8028 82.6632 76.6729 83.1482 76.7947 83.6027L78.6586 90.5588C78.7583 90.9312 78.69 91.3286 78.4715 91.6462L74.2055 97.8486C73.69 98.5982 74.0712 99.6325 74.9498 99.8675L86.2486 102.895C87.1272 103.131 87.9742 102.426 87.9025 101.519L87.3093 94.0161C87.279 93.6318 87.4185 93.2535 87.6912 92.9809L92.7848 87.8872Z", fill: "white" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-mask4_12104_1170033)`, children: [(0, t.jsx)("path", { d: "M76.041 73.2812L88.1866 76.6647L80.919 102.752L68.7734 99.3692L76.041 73.2812Z", fill: "#FF8CFF" }), (0, t.jsx)("path", { d: "M77.0703 74.5195L74.9648 82.3771L87.0013 85.6023L89.1067 77.7447L77.0703 74.5195Z", fill: "#C639C6" }), (0, t.jsx)("path", { d: "M72.9789 89.7812L70.418 99.3391L82.4544 102.564L85.0153 93.0063L72.9789 89.7812Z", fill: "#294BC6" }), (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M96.523 88.8912C96.8557 88.5585 96.9856 88.0735 96.8639 87.6189L95.0168 80.7257C94.8951 80.2712 94.54 79.9161 94.0854 79.7943L87.1923 77.9473C86.7377 77.8255 86.2528 77.9555 85.92 78.2882L80.8739 83.3344C80.541 83.6672 80.4111 84.1522 80.533 84.6067L82.3968 91.5628C82.4965 91.9351 82.4282 92.3325 82.2097 92.6501L77.9437 98.8526C77.4282 99.6025 77.8094 100.635 78.688 100.871L89.9867 103.898C90.8653 104.134 91.7125 103.429 91.6407 102.522L91.0475 95.02C91.0173 94.6358 91.1567 94.2573 91.4293 93.9847L96.523 88.8912Z", fill: "#280B28" })] }), (0, t.jsxs)("defs", { children: [(0, t.jsxs)("filter", { id: `${n}-filter0_f_12104_1170033`, x: "70.739", y: "113.973", width: "42.4477", height: "26.4243", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: [(0, t.jsx)("feFlood", { floodOpacity: "0", result: "BackgroundImageFix" }), (0, t.jsx)("feBlend", { mode: "normal", in: "SourceGraphic", in2: "BackgroundImageFix", result: "shape" }), (0, t.jsx)("feGaussianBlur", { stdDeviation: "1.87267", result: "effect1_foregroundBlur_12104_1170033" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-paint0_linear_12104_1170033`, x1: "76.171", y1: "77.7414", x2: "147.531", y2: "16.1871", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "white" }), (0, t.jsx)("stop", { offset: "0.189686", stopColor: "#456DFF" }), (0, t.jsx)("stop", { offset: "0.515881", stopColor: "#D2B7FF" }), (0, t.jsx)("stop", { offset: "0.765299", stopColor: "#F7C325" }), (0, t.jsx)("stop", { offset: "1", stopColor: "white" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-paint1_linear_12104_1170033`, x1: "111.05", y1: "51.1138", x2: "98.8025", y2: "69.1714", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#B689FF" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#213C9E" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-paint2_linear_12104_1170033`, x1: "122.517", y1: "76.6801", x2: "117.761", y2: "98.5117", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#F7C325" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#FF66FF" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-paint3_linear_12104_1170033`, x1: "112.205", y1: "108.372", x2: "107.987", y2: "122.12", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#9E2E9E" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#5A2EA3" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-paint4_linear_12104_1170033`, x1: "26.2954", y1: "132.117", x2: "129.102", y2: "60.1892", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "white" }), (0, t.jsx)("stop", { offset: "0.179036", stopColor: "#456DFF" }), (0, t.jsx)("stop", { offset: "0.453009", stopColor: "#D2B7FF" }), (0, t.jsx)("stop", { offset: "0.690081", stopColor: "#F7C325" }), (0, t.jsx)("stop", { offset: "1", stopColor: "white" })] }), (0, t.jsxs)("linearGradient", { id: `${n}-paint5_linear_12104_1170033`, x1: "51.7755", y1: "112.468", x2: "117.758", y2: "75.839", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "white", stopOpacity: "0" }), (0, t.jsx)("stop", { offset: "1", stopColor: "white", stopOpacity: "0.4" })] })] })] }); }), sk = (0, m.memo)(({ colorScheme: e, isCompleted: r, isMeterLocked: s = false, isSelected: a = false, ...i }) => { let n = (0, m.useId)(), o = rC.token.var(`colors.${e}.500`); return (0, t.jsxs)(tS.Icon, { width: "186px", height: "195px", viewBox: "0 0 186 195", ...i, children: [(0, t.jsx)("path", { d: "M131.025 149.242C109.966 161.892 75.8224 161.891 54.7634 149.242C33.704 136.592 33.704 116.083 54.7634 103.434C75.8224 90.7845 109.966 90.7844 131.025 103.434C152.084 116.084 152.084 136.592 131.025 149.242ZM140.3 163.281C114.119 178.805 71.6697 178.805 45.4881 163.281C19.3065 147.757 19.3065 122.587 45.4881 107.063C71.6697 91.5383 114.119 91.5383 140.3 107.063C166.482 122.587 166.482 147.757 140.3 163.281Z", fill: "black" }), (0, t.jsx)("path", { d: "M140.3 163.281C114.119 178.805 71.6697 178.805 45.4881 163.281C19.3065 147.757 19.3065 122.587 45.4881 107.063C71.6697 91.5382 114.119 91.5382 140.3 107.063C166.482 122.587 166.482 147.757 140.3 163.281Z", fill: "#999999" }), (0, t.jsx)("path", { d: "M54.7632 149.242C75.8222 161.892 109.966 161.892 131.025 149.242C152.084 136.593 152.084 116.084 131.025 103.435C109.966 90.785 75.8222 90.7852 54.7632 103.435C33.7039 116.084 33.7039 136.593 54.7632 149.242Z", fill: "#999999" }), (0, t.jsx)("path", { d: "M54.7632 149.242C75.8222 161.892 109.966 161.892 131.025 149.242C152.084 136.593 152.084 116.084 131.025 103.435C109.966 90.785 75.8222 90.7852 54.7632 103.435C33.7039 116.084 33.7039 136.593 54.7632 149.242Z", fill: "white", fillOpacity: "0.74902" }), (0, t.jsx)("path", { d: "M140.3 163.281C114.119 178.805 71.6697 178.805 45.4881 163.281C19.3065 147.757 19.3065 122.587 45.4881 107.063C71.6697 91.5382 114.119 91.5382 140.3 107.063C166.482 122.587 166.482 147.757 140.3 163.281Z", fill: "#999999" }), (0, t.jsx)("mask", { id: `${n}-mask-0`, style: { maskType: "luminance" }, maskUnits: "userSpaceOnUse", x: "25", y: "95", width: "135", height: "80", children: (0, t.jsx)("path", { d: "M140.3 163.282C114.118 178.805 71.6697 178.805 45.4882 163.282C19.3067 147.757 19.3067 122.588 45.4882 107.063C71.6697 91.5386 114.118 91.5386 140.3 107.063C166.481 122.588 166.481 147.757 140.3 163.282Z", fill: "white" }) }), (0, t.jsx)("g", { mask: `url(#${n}-mask-0)`, children: (0, t.jsx)("path", { d: "M92.8941 88.0577L162.851 182.286H22.937L92.8941 88.0577Z", fill: "white", fillOpacity: "0.2" }) }), (0, t.jsx)("mask", { id: `${n}-mask-1`, style: { maskType: "luminance" }, maskUnits: "userSpaceOnUse", x: "38", y: "93", width: "109", height: "66", children: (0, t.jsx)("path", { d: "M131.025 149.242C109.966 161.892 75.8223 161.892 54.7633 149.242C33.7041 136.592 33.7041 116.084 54.7633 103.434C75.8223 90.785 109.966 90.785 131.025 103.434C152.084 116.084 152.084 136.592 131.025 149.242Z", fill: "white" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-mask-1)`, children: [(0, t.jsx)("path", { d: "M25.5834 93.5382H159.852V159.046H25.5834V93.5382Z", fill: "#999999" }), (0, t.jsx)("path", { d: "M25.5834 93.5382H159.852V159.046H25.5834V93.5382Z", fill: "white", fillOpacity: "0.74902" })] }), (0, t.jsx)("path", { d: "M61.9771 108.64C79.052 98.866 106.736 98.866 123.811 108.64C140.886 118.414 140.886 134.262 123.811 144.037C106.736 153.811 79.052 153.811 61.9771 144.037C44.9022 134.262 44.9022 118.414 61.9771 108.64Z", fill: "white" }), (0, t.jsx)("mask", { id: `${n}-mask-2`, style: { maskType: "luminance" }, maskUnits: "userSpaceOnUse", x: "49", y: "101", width: "88", height: "51", children: (0, t.jsx)("path", { d: "M61.9772 108.64C79.0521 98.865 106.736 98.865 123.811 108.64C140.886 118.414 140.886 134.262 123.811 144.036C106.736 153.811 79.0521 153.811 61.9772 144.036C44.9023 134.262 44.9023 118.414 61.9772 108.64Z", fill: "white" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-mask-2)`, children: [(0, t.jsx)("path", { d: "M46.092 101.071H89.8596V151.604H46.092V101.071Z", fill: "#999999" }), (0, t.jsx)("path", { d: "M46.092 101.071H89.8596V151.604H46.092V101.071Z", fill: "white", fillOpacity: "0.74902" }), (0, t.jsx)("path", { d: "M89.6631 101.071H137.031V151.604H89.6631V101.071ZM116.57 139.901C103.396 147.376 82.0377 147.376 68.8642 139.901C55.6908 132.427 55.6908 120.308 68.8642 112.833C82.0377 105.359 103.396 105.359 116.57 112.833C129.743 120.308 129.743 132.427 116.57 139.901Z", fill: "#999999" }), (0, t.jsx)("path", { d: "M89.6631 101.071H137.031V151.604H89.6631V101.071ZM116.57 139.901C103.396 147.376 82.0377 147.376 68.8642 139.901C55.6908 132.427 55.6908 120.308 68.8642 112.833C82.0377 105.359 103.396 105.359 116.57 112.833C129.743 120.308 129.743 132.427 116.57 139.901Z", fill: "white", fillOpacity: "0.74902" }), (0, t.jsx)("path", { d: "M89.6631 101.071H137.031V151.604H89.6631V101.071ZM116.57 139.901C103.396 147.376 82.0377 147.376 68.8642 139.901C55.6908 132.427 55.6908 120.308 68.8642 112.833C82.0377 105.359 103.396 105.359 116.57 112.833C129.743 120.308 129.743 132.427 116.57 139.901Z", fill: "#E5E5E5" })] }), (0, t.jsx)("mask", { id: `${n}-mask-3`, style: { maskType: "luminance" }, maskUnits: "userSpaceOnUse", x: "49", y: "101", width: "88", height: "51", children: (0, t.jsx)("path", { d: "M95.9184 151.374C103.911 151.374 121.817 148.128 131.12 138.73C138.411 131.364 138.488 121.539 131.12 114.097C122.945 105.838 106.585 101.419 95.9044 101.419V107.299C100.706 107.298 110.602 109.355 116.692 112.833C129.644 120.322 129.644 132.44 116.692 139.9C110.889 143.214 100.205 145.434 95.9044 145.434L95.9184 151.374ZM89.8455 151.375C81.8532 151.375 63.9464 148.129 54.6435 138.731C47.3528 131.365 47.2763 121.541 54.6435 114.099C62.8185 105.84 79.1787 101.421 89.8594 101.421V107.3C85.8477 107.3 75.1618 109.357 69.0716 112.834C55.9807 120.309 55.9807 132.427 69.0716 139.902C74.8748 143.216 85.1746 145.436 89.8594 145.436L89.8455 151.375Z", fill: "white" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-mask-3)`, children: [(0, t.jsx)("path", { d: "M61.9771 108.697C79.052 98.9236 106.736 98.9236 123.811 108.697C140.886 118.472 140.886 134.32 123.811 144.095C106.736 153.869 79.052 153.869 61.9771 144.095C44.9022 134.32 44.9022 118.472 61.9771 108.697Z", fill: "#999999" }), (0, t.jsx)("path", { d: "M61.9771 108.697C79.052 98.9236 106.736 98.9236 123.811 108.697C140.886 118.472 140.886 134.32 123.811 144.095C106.736 153.869 79.052 153.869 61.9771 144.095C44.9022 134.32 44.9022 118.472 61.9771 108.697Z", fill: "white", fillOpacity: a ? undefined : "0.501961" })] }), s && (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)("mask", { id: `${n}-mask-4`, style: { maskType: "luminance" }, maskUnits: "userSpaceOnUse", x: "48", y: "101", width: "90", height: "51", children: (0, t.jsx)("path", { d: "M61.668 108.463C78.9137 98.5902 106.874 98.5902 124.12 108.463C141.366 118.335 141.366 134.341 124.12 144.213C106.874 154.086 78.9137 154.086 61.668 144.213C44.4224 134.341 44.4224 118.335 61.668 108.463Z", fill: "white" }) }), (0, t.jsx)("g", { mask: `url(#${n}-mask-4)`, children: (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M94.7557 133.841C94.089 133.889 93.4097 133.913 92.7204 133.913C83.8808 133.913 76.715 129.909 76.715 124.969C76.715 120.029 83.8808 116.024 92.7204 116.024C101.397 116.024 108.46 119.882 108.718 124.696H113.122C112.862 118.524 103.828 113.564 92.7204 113.564C81.4498 113.564 72.3134 118.67 72.3134 124.969C72.3134 131.266 81.4498 137.014 92.7204 137.014C93.4072 137.014 94.0861 136.995 94.7557 136.958V133.841ZM94.8836 118.59V126.221L87.3973 130.9L84.7186 129.226L91.5519 124.717V118.589L94.8836 118.59ZM100.714 128.422C100.714 126.692 102.647 125.289 105.031 125.289C107.415 125.289 109.348 126.692 109.348 128.422V128.927H109.547C109.922 128.927 110.278 129.105 110.518 129.416L112.802 132.36C113.193 132.864 113.193 133.596 112.802 134.099L110.518 137.044C110.278 137.354 109.922 137.533 109.547 137.533H100.513C100.138 137.533 99.7822 137.354 99.542 137.044L97.2578 134.099C96.8672 133.596 96.8672 132.864 97.2578 132.36L99.542 129.416C99.7822 129.105 100.138 128.927 100.513 128.927H100.714V128.422ZM107.049 128.395V128.927H103.013V128.395C103.013 127.587 103.917 126.931 105.031 126.931C106.146 126.931 107.049 127.587 107.049 128.395Z", fill: "black", fillOpacity: "0.2" }) })] }), a && (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M158.76 177.297C122.442 199.824 63.5577 199.824 27.239 177.297C-9.07968 154.77 -9.07968 118.247 27.239 95.7214C63.5577 73.1948 122.442 73.195 158.76 95.7214C195.08 118.247 195.08 154.77 158.76 177.297ZM150.685 101.128C118.826 82.142 67.1732 82.142 35.3148 101.128C3.45644 120.115 3.45644 150.898 35.3148 169.884C67.1732 188.872 118.826 188.872 150.685 169.884C182.543 150.898 182.543 120.115 150.685 101.128Z", fill: `url(#${n}-paint-0-linear)` }), (0, t.jsx)("mask", { id: `${n}-mask-5`, style: { maskType: "luminance" }, maskUnits: "userSpaceOnUse", x: "0", y: "78", width: "186", height: "117", children: (0, t.jsx)("path", { d: "M158.76 177.297C122.442 199.824 63.5576 199.824 27.2389 177.297C-9.07964 154.771 -9.07964 118.248 27.2389 95.7214C63.5576 73.1954 122.442 73.1954 158.76 95.7214C195.079 118.248 195.079 154.771 158.76 177.297ZM150.685 101.129C118.826 82.1426 67.1731 82.1426 35.3147 101.129C3.45639 120.116 3.45639 150.899 35.3147 169.885C67.1731 188.872 118.826 188.872 150.685 169.885C182.543 150.899 182.543 120.116 150.685 101.129Z", fill: "white" }) }), (0, t.jsxs)("g", { mask: `url(#${n}-mask-5)`, children: [(0, t.jsx)("path", { d: "M94.7567 145.148C121.566 145.148 143.299 167.1 143.299 194.181C143.299 221.261 121.566 243.215 94.7567 243.215C67.9473 243.215 46.2142 221.261 46.2142 194.181C46.2142 167.1 67.9473 145.148 94.7567 145.148Z", fill: `url(#${n}-paint-1-radial)` }), (0, t.jsx)("g", { style: { mixBlendMode: "color" }, children: (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M158.76 177.297C122.442 199.824 63.5577 199.824 27.239 177.297C-9.07968 154.77 -9.07968 118.247 27.239 95.7214C63.5577 73.1948 122.442 73.195 158.76 95.7214C195.08 118.247 195.08 154.77 158.76 177.297Z", fill: o }) })] })] }), (0, t.jsxs)("defs", { children: [(0, t.jsxs)("linearGradient", { id: `${n}-paint-0-linear`, x1: "92.9994", y1: "194.191", x2: "92.9994", y2: "78.8265", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#999999" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#999999", stopOpacity: "0" })] }), (0, t.jsxs)("radialGradient", { id: `${n}-paint-1-radial`, cx: "0", cy: "0", r: "1", gradientUnits: "userSpaceOnUse", gradientTransform: "translate(95.4061 194.181) scale(47.8932 48.3774)", children: [(0, t.jsx)("stop", { stopColor: "white" }), (0, t.jsx)("stop", { offset: "1", stopColor: "white", stopOpacity: "0" })] })] })] }); });
    var sM = e.i(567316), sS = e.i(441294), sT = e.i(969296);
    let sP = "darkMode", s_ = "level", sA = "progressCheck", sN = "padlock", sU = "select", sB = "lockedProgressCheck", sF = "completed", sO = "mastered", sG = "hover", sE = "color", sR = "icon", sZ = "kojiAppear", s$ = "kojiAppearEnter", sI = "kojiDisappear", sV = "kojiEnterLesson";
    function sD({ isCompleted: e, isDarkMode: t = false, isLockedProgressCheck: r = false, isMastered: s = false, isSelected: a, llpColorScheme: i, onLoad: n, onLoadError: o, onStateChange: l, riveBuffer: c }) {
        let d = (0, r0.learningPathColorSchemeToRiveColorInput)(i), u = (0, m.useMemo)(() => ({ booleans: { [sF]: e, [sP]: t, [s_]: false, [sB]: !e && r, [sO]: s, [sN]: false, [sA]: true, [sU]: a }, numbers: { [sE]: d, [sR]: 0 } }), [d, e, t, r, s, a]), { rive: p, RiveComponent: h } = (0, sa.useRiveObservable)(c ? { artboard: "Gameboard Node", autoBind: true, autoplay: true, buffer: c, onLoad: n, onLoadError: o, onStateChange: l, stateMachines: "ICPNode", onRiveReady: e => { (0, sT.setBoundVmValues)(e, u); (0, sT.setBoundVmValues)(e, { booleans: { [sG]: false } }); } } : null, { fitCanvasToArtboardHeight: false });
        (0, m.useEffect)(() => {
            if (p) {
                (0, sT.setBoundVmValues)(p, u);
            }
        }, [p, u]);
        let f = (0, sT.useBoundVmTrigger)(p, sZ), x = (0, sT.useBoundVmTrigger)(p, s$), C = (0, sT.useBoundVmTrigger)(p, sI), g = (0, sT.useBoundVmTrigger)(p, sV), y = (0, m.useMemo)(() => ({ appear: f, appearEnter: x, disappear: C, enterLesson: g }), [f, x, C, g]), v = (0, m.useCallback)(e => {
            if (p) {
                (0, sT.setBoundVmValues)(p, { booleans: { [sG]: e } });
            }
        }, [p]), L = (0, m.useCallback)(e => {
            if (p) {
                (0, sT.setBoundVmValues)(p, { booleans: { [sU]: e } });
            }
        }, [p]);
        return { isPlaying: !!p?.isPlaying, RiveComponent: h, setIsHovered: v, setIsSelected: L, triggerInputs: y };
    }
    let sH = { height: "134px", width: "128px" }, sq = N.css.raw({ alignItems: "flex-end", cursor: "pointer", gap: "2" }), sz = (0, m.forwardRef)(({ isCompleted: e, isCurrent: r, isLevelReview: s, isMeterLocked: a, isSelected: i, isStarted: n, llpColorScheme: o, node: l, onClick: c, riveBuffer: d }, u) => {
        var p;
        let h, f, { title: x } = l, C = (0, m.useRef)(null), [v, L] = (0, m.useState)("loading"), w = (0, rX.useResolvedColorMode)(), b = "GameboardPracticeTestNode" === l.__typename && l.assessmentType === j.PracticeTestAssessmentType.ProgressCheck ? l : null, { RiveComponent: k, setIsHovered: M, setIsSelected: S, triggerInputs: T } = (p = { isCompleted: e, isDarkMode: "dark" === w, isLevelReview: s, isLockedProgressCheck: !!b && [j.GameboardPracticeTestNodeAction.JumpAheadLocked, j.GameboardPracticeTestNodeAction.OutOfKeys, j.GameboardPracticeTestNodeAction.Unavailable].includes(b.practiceTestNodeAction), isMastered: (b?.latestResults?.composite ?? 0) >= 70, isMeterLocked: a, isProgressCheck: !!b, isSelected: i, isStarted: n, llpColorScheme: o, riveBuffer: d, onLoad: () => L(e => "loading" === e ? "ready" : e), onLoadError: () => L("error") }, h = (0, sS.useKojiGameboardRive)({ ...p, riveBuffer: p.isProgressCheck ? undefined : p.riveBuffer }), f = sD({ ...p, riveBuffer: p.isProgressCheck ? p.riveBuffer : undefined }), p.isProgressCheck ? f : h);
        (0, m.useImperativeHandle)(u, () => ({ element: C.current, status: v, ...T }));
        (0, m.useEffect)(() => {
            if ("ready" === v && !e && r) {
                T.appear();
            }
        }, [e, r, v, T]);
        (0, m.useEffect)(() => { S(i); }, [i, S]);
        let P = () => (0, t.jsx)(sL, { title: x, isSelected: i }), _ = (0, r0.learningPathColorSchemeToColorName)(o), A = (({ isCompleted: e, isLevelReview: t, isMeterLocked: r, isSelected: s, isStarted: a }) => e ? t ? sj : sM.StartedNode : r ? t ? sw : sb : a || s ? t ? sw : sM.StartedNode : t ? sw : sk)({ isCompleted: e, isLevelReview: s, isMeterLocked: a, isSelected: i, isStarted: n }), U = N.css.raw({ WebkitTapHighlightColor: "transparent", _groupHover: { filter: "brightness(0.9)" } }), B = { ...sH, colorScheme: _, isCompleted: e, isMeterLocked: a, isSelected: i, styles: U };
        return i || s && e || !e && r || "ready" === v ? (0, t.jsxs)(y.Flex, { ref: C, "data-group": true, role: "group", onClick: c, onMouseEnter: () => M(true), onMouseLeave: () => M(false), styles: sq, children: [(0, t.jsxs)(g.Box, { styles: N.css.raw({ position: "relative", ...sH, WebkitTapHighlightColor: "transparent" }), children: ["ready" !== v && (0, t.jsx)(A, { ...B, styles: N.css.raw(U, { left: "0", position: "absolute", top: "0" }) }), "error" !== v && (0, t.jsx)(k, {})] }), P()] }) : (0, t.jsxs)(y.Flex, { ref: C, "data-group": true, role: "group", styles: sq, onClick: c, children: [(0, t.jsx)(g.Box, { children: (0, t.jsx)(A, { ...B }) }), P()] });
    }), sK = (0, m.memo)(sz);
    sK.displayName = "PortalNode";
    let sW = N.css.raw({ alignItems: "flex-end", cursor: "default", gap: "2" }), sJ = N.css.raw({ height: "134px", opacity: "0.4", width: "128px" }), sQ = N.css.raw({ textStyle: "body.sm" }), sY = e => (0, t.jsx)(t$.Span, { styles: sQ, children: e }), sX = (0, m.memo)(({ llpColorScheme: e, node: r }) => (0, t.jsxs)(y.Flex, { styles: sW, children: [(0, t.jsx)(g.Box, { children: (0, t.jsx)(sk, { colorScheme: (0, r0.learningPathColorSchemeToColorName)(e), styles: sJ }) }), (0, t.jsx)(sL, { title: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "{title} {br}<comingSoon>(Coming soon)</comingSoon>", id: "p7ANuF", values: { br: (0, t.jsx)("br", {}), comingSoon: sY, title: r.title } }) })] }));
    sX.displayName = "ComingSoonNode";
    var s1 = e.i(655445), s0 = e.i(991402), s2 = e.i(197056);
    let s9 = "M29.6963 0C46.0945 2.44736e-07 59.3885 8.70949 59.3887 19.4531C59.3887 19.6911 59.3791 19.9281 59.3662 20.1641H59.3828V28.3926H59.3379C58.525 38.6593 45.5611 46.8212 29.6885 46.8213C13.816 46.8211 0.852983 38.6593 0.0400391 28.3926H0V20.1641H0.0263672C0.013432 19.9281 0.00488281 19.6911 0.00488281 19.4531C0.00500841 8.70954 13.2982 8.16267e-05 29.6963 0Z", s3 = "M17.1348 10.5215C39.9805 -3.50654 77.0205 -3.50658 99.8662 10.5215C122.712 24.5496 122.712 47.2932 99.8662 61.3213C77.0205 75.3494 39.9805 75.3493 17.1348 61.3213C-5.71098 47.2932 -5.71098 24.5496 17.1348 10.5215ZM94.7861 13.8887C74.746 2.06505 42.254 2.06501 22.2139 13.8887C2.17409 25.7123 2.17427 44.8824 22.2139 56.7061C42.254 68.5297 74.746 68.5297 94.7861 56.7061C114.826 44.8824 114.826 25.7123 94.7861 13.8887Z";
    function s5({ colorScheme: e }) { let r = (0, m.useId)(); return (0, t.jsxs)("svg", { "aria-hidden": true, "data-testid": "progress-check-selector", width: "117", height: "72", viewBox: "0 0 117 71.84", fill: "none", style: { color: rC.token.var(`colors.${e}.500`), isolation: "isolate", left: -5, position: "absolute", top: 48 }, children: [(0, t.jsx)("path", { d: s3, fill: `url(#${r}-selector)` }), (0, t.jsx)("path", { d: s3, fill: "currentColor", style: { mixBlendMode: "color" } }), (0, t.jsx)("defs", { children: (0, t.jsxs)("linearGradient", { id: `${r}-selector`, x1: "58.5004", y1: "71.8429", x2: "58.5004", y2: "0", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#999999" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#999999", stopOpacity: "0" })] }) })] }); }
    function s4() { let e = (0, m.useId)(); return (0, t.jsxs)(t.Fragment, { children: [(0, t.jsxs)("svg", { x: "7", y: "5", width: "93", height: "62", style: { transform: "rotate(180deg)", transformOrigin: "53px 36px" }, preserveAspectRatio: "none", overflow: "visible", viewBox: "0 0 92.7681 62.0264", fill: "none", children: [(0, t.jsx)("path", { d: "M13.7513 1.77348e-06L79.0168 0L92.7681 62.0264H0L13.7513 1.77348e-06Z", fill: `url(#${e}-glow)` }), (0, t.jsx)("defs", { children: (0, t.jsxs)("radialGradient", { id: `${e}-glow`, cx: "0", cy: "0", r: "1", gradientTransform: "matrix(-3.36077 59.345 -72.0242 -2.78922 49.7448 2.68135)", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#E5E5E5" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#CCCCCC", stopOpacity: "0" })] }) })] }), (0, t.jsx)("svg", { x: "19", y: "10", width: "72", height: "74", preserveAspectRatio: "none", overflow: "visible", viewBox: "0 0 72.2773 73.6973", fill: "none", children: (0, t.jsx)("path", { d: "M31.9697 71.3506L29.623 73.6973L27.2764 71.3506L29.623 69.0039L31.9697 71.3506ZM55.8164 55.2373L51.123 59.9307L46.4287 55.2373L51.123 50.5439L55.8164 55.2373ZM65.8232 41.4805L63.4766 43.8271L61.1299 41.4805L63.4766 39.1338L65.8232 41.4805ZM5.19238 21.9902L2.5957 24.5859L0 21.9902L2.5957 19.3945L5.19238 21.9902ZM60.7041 20.0664L57.0918 23.6787L53.4805 20.0664L57.0918 16.4551L60.7041 20.0664ZM72.2773 15.1006L67.584 19.7939L62.8906 15.1006L67.584 10.4072L72.2773 15.1006ZM16.4463 13.5127L14.0996 15.8594L11.752 13.5127L14.0996 11.166L16.4463 13.5127ZM30.0254 4.69336L25.332 9.38672L20.6387 4.69336L25.332 0L30.0254 4.69336ZM52.8848 2.93359L50.5381 5.28027L48.1914 2.93359L50.5381 0.586914L52.8848 2.93359Z", fill: "white" }) })] }); }
    function s8({ colorScheme: e, state: r }) { let s = (0, m.useId)(), a = "open" === r, i = "well" === r, n = a ? "#E5E5E5" : "#CCCCCC"; return (0, t.jsxs)("svg", { "aria-hidden": true, "data-testid": "progress-check-artwork", width: "108", height: "120", viewBox: "0 0 108 120", fill: "none", style: { color: rC.token.var(`colors.${e}.500`), isolation: "isolate", position: "relative" }, children: [i && (0, t.jsx)(s4, {}), (0, t.jsx)("g", { transform: "translate(107.6 0) scale(-1 1)", children: (0, t.jsxs)("svg", { x: "7.5", y: "48", width: "92.49", height: "61.33", preserveAspectRatio: "none", overflow: "visible", viewBox: "0 0 92.4922 61.3333", fill: "none", children: [(0, t.jsx)("path", { d: "M13.9653 52.9317C31.9294 63.4758 61.055 63.4758 79.0191 52.9317C96.9832 42.3875 96.9832 25.2921 79.0191 14.7479C61.055 4.20381 31.9294 4.20381 13.9653 14.7479C-3.99884 25.2921 -3.99884 42.3875 13.9653 52.9317Z", fill: `url(#${s}-base)` }), (0, t.jsx)("path", { d: "M72.659 43.3962C58.2096 51.9877 34.7825 51.9877 20.3331 43.3962C5.88374 34.8046 5.88374 20.875 20.3331 12.2835C34.7825 3.69196 58.2096 3.69196 72.659 12.2835C87.1084 20.875 87.1084 34.8046 72.659 43.3962Z", fill: `url(#${s}-top)` }), (0, t.jsxs)("defs", { children: [(0, t.jsxs)("linearGradient", { id: `${s}-base`, x1: i ? "92.4922" : "0.492188", y1: "33.8398", x2: i ? "0.492187" : "92.4922", y2: "33.8398", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: i ? "#CCCCCC" : "#666666" }), (0, t.jsx)("stop", { offset: "1", stopColor: i ? "#666666" : "#CCCCCC" })] }), (0, t.jsxs)("linearGradient", { id: `${s}-top`, x1: "46.4961", y1: "49.8398", x2: "46.4961", y2: "5.83984", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: "#999999" }), (0, t.jsx)("stop", { offset: "1", stopColor: "#666666" })] })] })] }) }), (0, t.jsx)("svg", { x: "7", y: "55", width: "92", height: "54", style: { mixBlendMode: "overlay" }, preserveAspectRatio: "none", overflow: "visible", viewBox: "0 0 92 53.9999", fill: "none", children: (0, t.jsx)("path", { d: "M78.5269 46.0918C60.5628 56.636 31.4372 56.636 13.4731 46.0918C-4.49103 35.5477 -4.49103 18.4522 13.4731 7.90811C31.4372 -2.63604 60.5628 -2.63604 78.5269 7.90811C96.491 18.4522 96.491 35.5477 78.5269 46.0918Z", fill: "currentColor" }) }), (0, t.jsxs)("g", { transform: "translate(53.54 43.19) rotate(-60) translate(-29.7 -23.415)", children: [i && (0, t.jsx)("path", { d: s9, fill: "white", filter: `url(#${s}-target-glow)` }), (0, t.jsxs)("svg", { width: "59.4", height: "46.83", preserveAspectRatio: "none", overflow: "visible", viewBox: "0 0 59.3887 46.8213", fill: "none", children: [(0, t.jsx)("path", { d: s9, fill: `url(#${s}-target)` }), (0, t.jsx)("defs", { children: (0, t.jsxs)("linearGradient", { id: `${s}-target`, x1: "0", y1: "23.4106", x2: "59.3887", y2: "23.4106", gradientUnits: "userSpaceOnUse", children: [(0, t.jsx)("stop", { stopColor: a ? "#999999" : "#808080" }), (0, t.jsx)("stop", { offset: "1", stopColor: n })] }) })] }), (0, t.jsxs)("svg", { width: "59.4", height: "38.92", preserveAspectRatio: "none", overflow: "visible", viewBox: "0 0 59.4 38.9172", fill: "none", children: [(0, t.jsx)("path", { d: "M29.7 4.43258e-07C46.1029 6.88063e-07 59.4 8.71192 59.4 19.4586C59.4 30.2053 46.1029 38.9172 29.7 38.9172C13.2971 38.9172 3.94472e-06 30.2053 4.10511e-06 19.4586C4.2655e-06 8.71192 13.2971 1.98452e-07 29.7 4.43258e-07Z", fill: n }), (0, t.jsx)("path", { d: "M29.7012 4.86472C42.0038 4.86472 51.977 11.3989 51.977 19.4593C51.977 27.5196 42.0038 34.0538 29.7012 34.0538C17.3986 34.0538 7.42532 27.5196 7.42532 19.4593C7.42532 11.3989 17.3986 4.86472 29.7012 4.86472Z", fill: "white" }), (0, t.jsx)("path", { d: "M29.7012 9.72945C37.9029 9.72945 44.5518 14.0856 44.5518 19.4591C44.5518 24.8327 37.9029 29.1888 29.7012 29.1888C21.4994 29.1888 14.8506 24.8327 14.8506 19.4591C14.8506 14.0856 21.4994 9.72945 29.7012 9.72945Z", fill: n }), (0, t.jsx)("path", { d: "M29.7012 14.5942C33.8021 14.5942 37.1265 16.7722 37.1265 19.459C37.1265 22.1458 33.8021 24.3239 29.7012 24.3239C25.6003 24.3239 22.2759 22.1458 22.2759 19.459C22.2759 16.7722 25.6003 14.5942 29.7012 14.5942Z", fill: "white" })] }), (0, t.jsx)("svg", { width: "59.4", height: "46.83", style: { mixBlendMode: "poor" === r ? "overlay" : "color" }, preserveAspectRatio: "none", overflow: "visible", viewBox: "0 0 59.3887 46.8213", fill: "none", children: (0, t.jsx)("path", { d: s9, fill: a ? "#999999" : "currentColor" }) }), i && (0, t.jsx)("svg", { width: "59.4", height: "46.83", style: { mixBlendMode: "screen", opacity: .5 }, preserveAspectRatio: "none", overflow: "visible", viewBox: "0 0 66.4341 67.4786", fill: "none", children: (0, t.jsx)("ellipse", { cx: "33.217", cy: "33.7393", rx: "18.0191", ry: "18.5414", fill: "#FF6BD5", filter: `url(#${s}-sheen)` }) })] }), i && (0, t.jsxs)("defs", { children: [(0, t.jsx)("filter", { id: `${s}-target-glow`, x: "-30", y: "-30", width: "119.389", height: "106.821", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: (0, t.jsx)("feGaussianBlur", { stdDeviation: "15" }) }), (0, t.jsx)("filter", { id: `${s}-sheen`, x: "0", y: "0", width: "66.434", height: "67.4786", filterUnits: "userSpaceOnUse", colorInterpolationFilters: "sRGB", children: (0, t.jsx)("feGaussianBlur", { stdDeviation: "7.59895" }) })] })] }); }
    let s6 = (0, m.forwardRef)(({ assignmentDueDate: e, colorScheme: r, courseTitle: s, isCurrent: a, isLocked: i, isSelected: n, llpColorScheme: o, node: l, onClick: c, portalRef: d, riveBuffer: u }, p) => {
        let h = (0, m.useId)(), f = l.status === j.PracticeTestStatus.Complete, x = (0, m.useRef)(null), [C, y] = (0, m.useState)("loading"), { RiveComponent: v, setIsHovered: L, triggerInputs: w } = sD({ isCompleted: f, isDarkMode: "dark" === (0, rX.useResolvedColorMode)(), isLockedProgressCheck: i, isMastered: (l.latestResults?.composite ?? 0) >= 70, isSelected: n, llpColorScheme: o, riveBuffer: u, onLoad: () => y(e => "loading" === e ? "ready" : e), onLoadError: () => y("error") });
        (0, m.useImperativeHandle)(d, () => ({ element: x.current, status: C, ...w }));
        (0, m.useEffect)(() => {
            if ("ready" === C && a) {
                w.appear();
            }
        }, [a, C, w]);
        let b = l.status === j.PracticeTestStatus.Complete ? (l.latestResults?.composite ?? 0) >= 70 ? "well" : "poor" : i ? "locked" : "open", k = a || f, M = k ? rC.token.var(`colors.border.${r}.primary`) : rC.token.var("colors.border.solid");
        return (0, t.jsx)(g.Box, { ref: p, styles: N.css.raw({ px: "4", scrollMarginBlock: "24", width: "full" }), children: (0, t.jsxs)(s1.Button, { "aria-describedby": undefined !== e ? h : undefined, "aria-label": l.title, "aria-pressed": n, onClick: c, onMouseEnter: () => L(true), onMouseLeave: () => L(false), style: { borderColor: M, boxShadow: `0 4px 0 ${M}` }, className: (0, N.css)({ alignItems: "center", background: "bg.primary", borderRadius: "2xl", borderWidth: "2px", cursor: "pointer", display: "flex", flexDirection: "column", gap: "12", padding: "8", position: "relative", textAlign: "center", width: "full", _focusVisible: { outline: "2px solid", outlineColor: "border.active", outlineOffset: "1" } }), children: [(0, t.jsxs)(t$.Span, { styles: N.css.raw({ alignItems: "center", display: "flex", flexDirection: "column", gap: "1" }), children: [undefined !== e && (0, t.jsx)(tQ, { dueDate: e, id: h }), (0, t.jsx)(t$.Span, { style: { color: k ? rC.token.var(`colors.text.${r}.primary`) : rC.token.var("colors.text.secondary") }, styles: N.css.raw({ textStyle: "ui.actions.sm", textTransform: "uppercase" }), children: s }), (0, t.jsx)(t$.Span, { role: "heading", "aria-level": 3, styles: N.css.raw({ color: "text.primary", textStyle: "body.base" }), children: l.title })] }), (0, t.jsxs)(g.Box, { ref: x, "aria-hidden": true, "data-testid": "progress-check-node", "data-current": a, "data-art-state": b, styles: N.css.raw({ display: "block", height: "134px", position: "relative", width: "128px" }), children: ["ready" !== C && (0, t.jsxs)(g.Box, { styles: N.css.raw({ left: "0", position: "absolute", top: "0" }), children: [n && (0, t.jsx)(s5, { colorScheme: r }), a && (0, t.jsx)(tq.default, { "data-testid": "progress-check-koji", src: s0.default, alt: "", width: 72, height: 72, style: { left: -8, position: "absolute", top: -10, transform: "rotate(-4.55deg)" } }), "locked" === b ? (0, t.jsx)(tq.default, { src: s2.default, alt: "", width: 108, height: 120, style: { position: "relative" } }) : (0, t.jsx)(s8, { colorScheme: r, state: b })] }), "error" !== C && (0, t.jsx)(v, {})] })] }) });
    });
    var s7 = e.i(868803), ae = e.i(437256), at = e.i(394188);
    let ar = {}, as = ae.gql `
    mutation ResetLevelCheckState($input: ResetLevelCheckStateInput!) {
  resetLevelCheckState(input: $input) {
    __typename
    ... on ResetLevelCheckStatePayload {
      status {
        state
        attemptUuid
      }
    }
    ... on APIErrorObjectNotFound {
      message
    }
  }
}
    `, aa = {}, ai = ae.gql `
    mutation ResetPracticeTestState($input: ResetPracticeTestStateInput!) {
  resetPracticeTestState(input: $input) {
    __typename
    ... on ResetPracticeTestStatePayload {
      deletedPracticeUserStates
      deletedAttempts
    }
    ... on APIErrorObjectNotFound {
      message
    }
  }
}
    `, an = { name: "clicked_lesson_node", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { chapterSlug: { name: "chapter_slug", type: "string", required: false }, contentSlug: { name: "content_slug", type: "string", required: true }, contentType: { name: "content_type", type: "enum", required: true, values: ["lesson", "practice", "review"] }, courseSlug: { name: "course_slug", type: "string", required: true }, practiceSetFlavor: { name: "practice_set_flavor", type: "enum", required: false, values: ["ad_hoc", "lesson_node", "level_check_node", "level_review_node", "personalized", "practice_test", "warm_up", "warmup_level_check"] } } }, ao = { name: "scroll_to_koji_clicked", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { courseSlug: { name: "course_slug", type: "string", required: true } } };
    var al = e.i(701281), ac = e.i(581068);
    let ad = { s300: e.i(428949).colors.teal["300"] }, au = ({ assignments: e, canPurchasePremium: s, course: a, courseInfoRef: i, currentGameboardNodeKey: n, freeLevelSlug: o, hasPremium: l, importedLessonSlugs: d, importedSourceCourseTitle: u, isAuthenticated: p, isStaff: x, learningPathSlug: C, llpColorScheme: y, mainContainerRef: v, openLevelInfo: L, stickyTopDistance: k, suppressTooltip: M = false }) => {
        var S, T, P;
        let _, U, B = (0, rs.useHasMounted)(), F = (0, al.useReducedMotionPreference)(), [O, G] = (0, m.useState)(false);
        (0, m.useEffect)(() => {
            if (!d?.length)
                return;
            let e = window.setTimeout(() => G(true), 350), t = window.setTimeout(() => G(false), 3600);
            return () => { window.clearTimeout(e); window.clearTimeout(t); };
        }, [d]);
        let E = (0, h.useRouter)(), [, { chapterSlug: R, lessonSlug: Z }] = f(), $ = !(0, t4.useMediaQuery)("(min-width: 80em)", { defaultValue: true, initializeWithValue: false }), I = (0, t4.useMediaQuery)("(min-width: 62em)", { defaultValue: false, initializeWithValue: false }), V = (0, t4.useMediaQuery)("(max-height: 800px)", { defaultValue: false, initializeWithValue: false }), D = (0, t4.useMediaQuery)("(min-height: 1200px)", { defaultValue: false, initializeWithValue: false }), H = !(0, t4.useMediaQuery)("(min-width: 62em)", { defaultValue: true, initializeWithValue: false }), q = a.gameboardV2.levels.flatMap(e => e.nodesV2), z = e => "GameboardPracticeTestNode" === e.__typename && e.assessmentType === j.PracticeTestAssessmentType.ProgressCheck, K = (0, sa.useBufferedRiveFile)(q.some(e => !z(e) && "GameboardComingSoonNode" !== e.__typename) ? ss.kojiGameboardRiveHref : undefined), W = (0, sa.useBufferedRiveFile)(q.some(z) ? ss.progressCheckNodeRiveHref : undefined), J = (0, m.useRef)(null), Q = (0, m.useRef)(null), Y = (0, m.useRef)(null), X = (0, m.useRef)([]), ee = (0, m.useRef)({}), [et, er] = (0, m.useState)(false), [es, ea] = (0, m.useState)(false), ei = ((e, t = 60) => {
            let [r, s] = (0, m.useState)(false);
            (0, m.useEffect)(() => {
                if (!e)
                    return;
                let r = () => { s(e.scrollTop > 0 && e.scrollHeight - e.scrollTop - e.clientHeight < t); };
                e.addEventListener("scroll", r, { passive: true });
                r();
                return () => e.removeEventListener("scroll", r);
            }, [e, t]);
            return r;
        })(v.current), [en, eo] = (0, m.useState)(undefined), [el, ec] = (0, m.useState)(false), [ed, eu] = (0, m.useState)(false), [ep, eh] = (0, m.useState)(() => d ? n : ri(a.gameboardV2.levels, Z) ?? n), [ef, em] = (0, m.useState)(n), ex = p ? ef : ep, [eC, eg] = (0, m.useState)(null), ey = a.gameboardV2.levels, ev = !M && !!(S = { isActiveNodeVisible: es, isScrolledToBottom: ei, isVeryTallViewport: D, tooltipWouldOverlapNodes: !!$ && V && !I, topEdgeReached: et }).isActiveNodeVisible && (!S.topEdgeReached || !S.tooltipWouldOverlapNodes) && (!S.isScrolledToBottom || !!S.isVeryTallViewport), eL = (T = ((e, t, r) => {
            let [s, a] = (0, m.useState)(0);
            (0, m.useEffect)(() => {
                if (!t)
                    return;
                let s = r?.current ?? e.current?.getElement();
                if (!s)
                    return;
                let i = new ResizeObserver(() => { a(s.offsetHeight); });
                i.observe(s);
                a(s.offsetHeight);
                return () => i.disconnect();
            }, [t, e, r]);
            return s;
        })(J, ev, Q), P = !!en, ev ? T + 18 * !!P : 0);
        (({ currentNode: e, setKojigationButtonDirection: t }) => {
            let [, r] = ra(e, { rootMargin: "-150px 0px 0px 0px", threshold: 1 });
            (0, m.useEffect)(() => {
                if (r) {
                    let e = r.isIntersecting && 1 === r.intersectionRatio, s = !r.isIntersecting && r.intersectionRatio <= 1;
                    e ? t(undefined) : s && (r.boundingClientRect.y < window.innerHeight / 2 ? t("up") : t("down"));
                }
            }, [r, t]);
        })({ currentNode: X.current?.find(e => e.nodeKey === ex)?.element ?? null, setKojigationButtonDirection: eo });
        (({ activeNode: e, setIsActiveNodeVisible: t }) => {
            let r = (0, rs.useHasMounted)(), s = (0, m.useRef)(null), a = (0, m.useCallback)(() => {
                if (s.current) {
                    (s.current.disconnect(), s.current = null);
                }
            }, []);
            (0, m.useEffect)(() => { let i; r && (i = new IntersectionObserver(e => { e.forEach(e => { let r = e.isIntersecting && e.intersectionRatio >= .5, s = !e.isIntersecting; r ? t(true) : s && t(false); }); }, { rootMargin: "-150px 0px -100px 0px", threshold: [.5, 1] }), e && i.observe(e), s.current = i); return () => a(); }, [e, r, a, t]);
        })({ activeNode: X.current?.find(e => e.nodeKey === ep)?.element ?? null, setIsActiveNodeVisible: ea });
        (({ courseInfo: e, setTopEdgeReached: t }) => { let r = !(0, t4.useMediaQuery)("(min-width: 80em)", { defaultValue: true, initializeWithValue: false }), s = (0, t4.useMediaQuery)("(min-width: 62em)", { defaultValue: false, initializeWithValue: false }), [a] = ra(e, { rootMargin: "-60px 0px 0px 0px", threshold: .5 }); (0, m.useEffect)(() => { r && !s ? t(a) : t(false); }, [r, s, a, t]); })({ courseInfo: i.current, setTopEdgeReached: er });
        let ej = (0, m.useCallback)((e, t = "smooth", r = false) => { let s = X.current?.find(t => t.nodeKey === e)?.element, a = s && 140 > Math.abs(s.getBoundingClientRect().top + s.getBoundingClientRect().height / 2 - window.innerHeight / 2); r && a || s?.scrollIntoView({ behavior: t, block: "center" }); eh(e); }, []);
        (0, m.useEffect)(() => {
            var e, t;
            let r;
            if (!B)
                return;
            let s = d ? null : ri(ey, Z), i = d ? null : (e = ey, t = R, (r = e.find(e => e.slug === t)) ? r.nodesV2.filter(re)[0]?.nodeKey ?? null : null), o = 100 === a.percentComplete, l = 0 !== a.percentComplete, c = X.current[0];
            if (s)
                ej(s, "auto");
            else if (i)
                ej(i, "auto");
            else if (n) {
                if (d) {
                    let e = window.setTimeout(() => ej(n, F ? "auto" : "smooth"), 250);
                    ec(true);
                    return () => window.clearTimeout(e);
                }
                l && n !== c.nodeKey ? ej(n, "auto") : l || v.current?.scrollTo({ behavior: "auto", top: 0 });
            }
            else
                o && v.current && v.current?.scrollTo({ behavior: "auto", top: v.current.scrollHeight });
            ec(true);
        }, [R, a.percentComplete, n, B, d, Z, ey, v, F, ej]);
        (0, m.useEffect)(() => {
            if (ev && el && ep) {
                ej(ep, "auto");
            }
        }, [$]);
        let ew = ey.flatMap(e => e.nodesV2).map(e => e.nodeKey), eb = n && ey.find(e => e.nodesV2.some(e => e.nodeKey === n)) || ey[0], ek = function (e, t, r) {
            let s = t && e.find(e => e.nodesV2.find(e => e.nodeKey === t)) || null;
            if (s)
                return s;
            let a = e.filter(e => e.nodesV2.filter(re).length > 0), i = a.length > 0 ? a : e;
            return 100 === r ? i[i.length - 1] : i[0];
        }(ey, ep, a.percentComplete), eM = function (e, t) {
            let r = e.nodesV2.filter(re);
            if (!t)
                return r[0];
            let s = r.find(e => e.nodeKey === t);
            return s && "GameboardLevelCheckNode" === s.__typename ? s : s || r[0];
        }(ek, ep), eS = null != ek.insertion ? "teal" : (0, r0.learningPathColorSchemeToColorName)(y), eT = (0, m.useMemo)(() => rl(eM, a.gameboardV2.levels, a.slug), [eM, a.gameboardV2.levels, a.slug]), eP = (0, m.useMemo)(() => ey.some(e => e.contentAccessStatus === j.ContentAccessStatus.Metered), [ey]), e_ = x ? a.versionName : null, eA = (0, ac.soleParam)(E.query.from) === rt.LearningExperience.ContentRouter ? rt.LearningExperience.ContentRouter : rt.LearningExperience.IcpNode, eN = "GameboardNode" === eT.actionData.type ? eT.actionData.levelCheckPracticeSlug : undefined, eU = "GameboardNode" === eT.actionData.type ? eT.actionData.levelCheckContentUrl : undefined, eB = "GameboardNode" === eT.actionData.type ? eT.actionData.gatingLevel?.slug : undefined, eF = function ({ chapterSlug: e, courseSlug: t, courseVersionName: s, learningExperience: a, learningPathSlug: i, levelCheckChapterSlug: n, levelCheckContentUrl: o, levelCheckPracticeSlug: l, node: d }) {
            let u = (0, c.buildCourseUrl)({ courseSlug: t, from: a === rt.LearningExperience.ContentRouter ? a : undefined, learningPathSlug: i });
            if (!d)
                return u;
            if ("GameboardPracticeTestNode" === d.__typename)
                switch (d.practiceTestNodeAction) {
                    case j.GameboardPracticeTestNodeAction.Mastered:
                    case j.GameboardPracticeTestNodeAction.SectionComplete:
                    case j.GameboardPracticeTestNodeAction.Unavailable: return u;
                    case j.GameboardPracticeTestNodeAction.OutOfKeys:
                    case j.GameboardPracticeTestNodeAction.JumpAheadLocked: return (0, c.buildPremiumUrl)();
                    case j.GameboardPracticeTestNodeAction.LoggedOut: return c.nuxWelcomeUrl;
                    case j.GameboardPracticeTestNodeAction.Start:
                    case j.GameboardPracticeTestNodeAction.JumpAhead: return d.selectedPracticeSlug && d.contentUrl ? (0, c.buildPracticeTestUrl)(d.contentUrl, { courseVersionName: s, from: a, learningPathSlug: i }) : u;
                }
            if ("GameboardLessonNode" === d.__typename)
                return d.lessonNodeAction === j.GameboardNodeAction.OutOfKeys || d.lessonNodeAction === j.GameboardNodeAction.JumpAheadLocked ? (0, c.buildPremiumUrl)() : d.lessonNodeAction === j.GameboardNodeAction.TooFarToJump ? u : d.lessonNodeAction === j.GameboardNodeAction.LevelCheckRequired ? o ? (0, c.buildLevelCheckUrl)(o, { courseVersionName: s, from: a, isJumpAhead: true }) : n && l ? (0, c.buildLevelCheckUrl)(`/courses/${t}/${n}/level-check/${l}/`, { courseVersionName: s, from: a, isJumpAhead: true }) : u : (d.lessonNodeAction === j.GameboardNodeAction.Practice || d.lessonNodeAction === j.GameboardNodeAction.ContinuePractice) && d.nextPracticeSlug ? (0, c.buildPracticeUrl)({ chapterSlug: e, courseSlug: t, courseVersionName: s, from: a, learningPathSlug: i, practiceSlug: d.nextPracticeSlug }) : (0, c.buildLessonUrl)({ chapterSlug: e, courseSlug: t, courseVersionName: s, from: a, learningPathSlug: i, lessonSlug: d.lessonSlug, versionName: d.lessonVersionName });
            if ("GameboardLevelReviewNode" === d.__typename)
                return d.levelReviewNodeAction === j.GameboardLevelReviewNodeAction.OutOfKeys || d.levelReviewNodeAction === j.GameboardLevelReviewNodeAction.JumpAheadLocked ? (0, c.buildPremiumUrl)() : (0, c.buildPracticeUrl)({ chapterSlug: e, courseSlug: t, courseVersionName: s, from: a, learningPathSlug: i, practiceSlug: d.practiceSlug });
            if ("GameboardLevelCheckNode" === d.__typename) {
                let e = d.levelCheckNodeAction;
                switch (e) {
                    case j.GameboardLevelCheckNodeAction.JumpHere:
                    case j.GameboardLevelCheckNodeAction.LevelCheckRequired: return (0, c.buildLevelCheckUrl)(d.contentUrl, { courseVersionName: s, from: a, isJumpAhead: true });
                    case j.GameboardLevelCheckNodeAction.Start:
                    case j.GameboardLevelCheckNodeAction.Retake: return (0, c.buildLevelCheckUrl)(d.contentUrl, { courseVersionName: s, from: a });
                    case j.GameboardLevelCheckNodeAction.LoggedOut: return c.nuxWelcomeUrl;
                    case j.GameboardLevelCheckNodeAction.JumpAheadLocked: return (0, c.buildPremiumUrl)();
                    case j.GameboardLevelCheckNodeAction.JumpHereLocked:
                    case j.GameboardLevelCheckNodeAction.RetryLocked:
                    case j.GameboardLevelCheckNodeAction.TooFarToJump:
                    case j.GameboardLevelCheckNodeAction.LevelMastered:
                    case j.GameboardLevelCheckNodeAction.AllProblemsSeen: return u;
                    case j.GameboardLevelCheckNodeAction.OutOfKeys: return (0, c.buildPremiumUrl)();
                    default: return (0, rr.unreachableFallback)({ destination: "axiom", message: "Unhandled GameboardLevelCheckNodeAction", unreachableValue: e }), u;
                }
            }
            let p = Error("Invalid node type in buildNextUrl");
            r.captureException(p, { extra: { node: d } });
            return c.coursesUrl;
        }({ chapterSlug: ek.slug, courseSlug: a.slug, courseVersionName: e_, learningExperience: eA, learningPathSlug: C || null, levelCheckChapterSlug: eB, levelCheckContentUrl: eU, levelCheckPracticeSlug: eN, node: eM }), eO = (0, m.useMemo)(() => {
            if ("lesson" === eT.contentType && eT.contentSlug)
                return (0, c.buildLessonUrl)({ chapterSlug: ek.slug, courseSlug: a.slug, courseVersionName: e_, from: eA, learningPathSlug: C || null, lessonSlug: eT.contentSlug, versionName: eT.versionName });
        }, [eT.contentType, eT.contentSlug, eT.versionName, ek.slug, a.slug, e_, eA, C]), eG = (0, m.useCallback)(() => { p || E.push(c.nuxWelcomeUrl); }, [p, E]), eE = (0, m.useCallback)(() => {
            eu(true);
            let e = ee.current[eT.nodeKey];
            if (eT.actionData.action === j.GameboardNodeAction.OutOfKeys || eT.actionData.action === j.GameboardNodeAction.JumpAheadLocked || eT.actionData.action === j.GameboardLevelReviewNodeAction.OutOfKeys || eT.actionData.action === j.GameboardLevelReviewNodeAction.JumpAheadLocked || eT.actionData.action === j.GameboardLevelCheckNodeAction.OutOfKeys || eT.actionData.action === j.GameboardLevelCheckNodeAction.JumpAheadLocked || eT.actionData.action === j.GameboardPracticeTestNodeAction.OutOfKeys || eT.actionData.action === j.GameboardPracticeTestNodeAction.JumpAheadLocked)
                return void E.push(eF);
            if ("GameboardNode" === eT.actionData.type && eT.actionData.action === j.GameboardNodeAction.LevelCheckRequired) {
                let { levelCheckPracticeSlug: e } = eT.actionData;
                if (e) {
                    let t = ef ? ee.current[ef] : null;
                    t?.disappear();
                    em(null);
                    eg(e);
                    ej(e, "smooth");
                    let r = () => { let t = ee.current[e]; t?.status === "ready" ? (t.appearEnter(), setTimeout(() => { E.push(eF); }, 1200)) : t?.status === "loading" ? requestAnimationFrame(r) : E.push(eF); };
                    requestAnimationFrame(r);
                    return;
                }
            }
            if (!e)
                return void E.push(eF);
            if ((0, s7.unlockAudioContext)().catch(() => { }), eT.nodeKey !== ef) {
                let t = ef ? ee.current[ef] : null;
                t?.disappear();
                em(null);
                e?.appearEnter();
                setTimeout(() => { E.push(eF); }, 800);
                return;
            }
            setTimeout(() => { E.push(eF); }, 500);
            e?.enterLesson();
        }, [eT.actionData, eT.nodeKey, ef, E, eF, ej]), eR = (0, m.useCallback)(() => { eu(true); E.push(eF); }, [eF, E]), [eZ] = (_ = { ...ar, ...undefined }, at.useMutation(as, _)), [e$, eI] = (0, m.useState)(false), [eV] = (U = { ...aa, ...undefined }, at.useMutation(ai, U)), [eD, eH] = (0, m.useState)(false), eq = async () => {
            if ("GameboardPracticeTestNode" === eT.actionData.type && !eD) {
                eH(true);
                try {
                    let { data: e } = await eV({ variables: { input: { chapterSlug: ek.slug, courseSlug: a.slug, specSlug: eT.actionData.specSlug } } }), t = e?.resetPracticeTestState;
                    if (t?.__typename !== "ResetPracticeTestStatePayload")
                        return void window.alert(t?.message ?? "Could not reset progress.");
                    await E.replace(E.asPath, undefined, { scroll: false });
                }
                catch (e) {
                    window.alert(e instanceof Error ? e.message : "Could not reset progress.");
                }
                finally {
                    eH(false);
                }
            }
        }, { personalizedPractice: ez } = a.gameboardV2, eK = (0, t.jsxs)(g.Box, { "data-testid": "icp-floating-action-buttons", style: { bottom: eL, transition: "bottom 0.3s ease" }, styles: N.css.raw({ alignItems: "flex-end", display: "flex", justifyContent: "space-between", left: "0", pointerEvents: "none", position: "absolute", right: "0", width: "full", zIndex: "relativeFront2" }), children: [en && (0, t.jsx)(rx, { direction: en, "aria-label": en, onClick: () => {
                        (0, tG.track)(ao, { courseSlug: a.slug });
                        if (ex) {
                            ej(ex);
                        }
                    }, styles: N.css.raw({ marginLeft: { base: "5", xl: "0" }, pointerEvents: "auto" }) }), B && !!ez && (0, t.jsx)(g.Box, { styles: N.css.raw({ marginLeft: "auto", pointerEvents: "auto" }), children: (0, t.jsx)(sy, { canPurchasePremium: s, courseSlug: a.slug, courseVersionName: e_, hasPremium: l, learningPathSlug: C, personalizedPractice: ez }) })] });
        return (0, t.jsxs)(g.Box, { styles: N.css.raw({ alignItems: "center", display: "flex", flexDirection: "column", gap: "[30px]", opacity: +!!el, width: "100%" }), children: [ey.map((r, s) => {
                    let i = w(e, { courseSlug: a.slug, levelSlug: r.slug, target: j.LearnerAssignmentTarget.Level }), n = [r.descriptionBullet1 || "", r.descriptionBullet2 || ""].filter(e => e), l = r.nodesV2, c = r === eb, h = null != r.insertion, f = h ? ad : y, m = 1 === l.length && "GameboardPracticeTestNode" === l[0].__typename && l[0].assessmentType === j.PracticeTestAssessmentType.ProgressCheck ? l[0] : null, x = l.length > 0 && l.every(e => "GameboardPracticeTestNode" === e.__typename && e.assessmentType === j.PracticeTestAssessmentType.TestSection);
                    return m ? (0, t.jsx)(rc.Section, { styles: N.css.raw({ mb: "12", width: "full" }), children: (0, t.jsx)(s6, { assignmentDueDate: i ? i.dueDate ?? null : undefined, colorScheme: (0, r0.learningPathColorSchemeToColorName)(f), ref: e => { X.current.push({ element: e, nodeKey: m.nodeKey }); }, courseTitle: a.title, node: m, isCurrent: m.nodeKey === ex, isSelected: m.nodeKey === ep, isLocked: [j.GameboardPracticeTestNodeAction.JumpAheadLocked, j.GameboardPracticeTestNodeAction.OutOfKeys, j.GameboardPracticeTestNodeAction.Unavailable].includes(m.practiceTestNodeAction), llpColorScheme: f, riveBuffer: W, portalRef: e => { ee.current[m.nodeKey] = e; }, onClick: () => { (0, tG.track)(an, { contentSlug: m.selectedPracticeSlug ?? m.nodeKey, contentType: "practice", courseSlug: a.slug, practiceSetFlavor: (0, rk.convertPracticeSetFlavorToAnalytics)(j.PracticeSetFlavor.PracticeTest) }); ej(m.nodeKey); } }) }, `level-${r.slug}`) : (0, t.jsxs)(rc.Section, { styles: N.css.raw({ width: "full" }), children: [(0, t.jsx)(se, { afterHeader: r === ek && (0, t.jsx)(t3.AnimatePresence, { children: O && (0, t.jsx)(rd.MotionBox, { role: "status", initial: !F && { opacity: 0, y: -16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: F ? 0 : -16 }, transition: F ? { duration: 0 } : { damping: 32, stiffness: 420, type: "spring" }, styles: N.css.raw({ bg: "text.primary", borderRadius: "full", boxShadow: "elevation.lg", color: "bg.primary", maxWidth: "full", px: "5", py: "2.5", textAlign: "center", textStyle: "body.sm", width: "max-content" }), children: (0, t.jsx)(t$.Span, { styles: N.css.raw({ fontWeight: 500 }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "{count, plural, one {# lesson brought} other {# lessons brought}} over from {sourceCourse}", id: "ENTL5p", values: { count: d?.length ?? 0, sourceCourse: u } }) }) }) }), assignmentDueDate: i ? i.dueDate ?? null : undefined, ref: 0 === s ? Y : undefined, mainContainerRef: v, isActive: c || 100 === r.percentComplete, isInsertion: h, hideTitle: r.hideNameAndDescription && !x, hideNumber: x, isDisabled: x || r.hideNameAndDescription || 0 === n.length && !(p && r.percentComplete > 0), llpColorScheme: y, number: r.displayNumber, title: r.name, levelSlug: r.slug, isWelcomeBonus: r.slug === o, isInitialLevel: c, courseSlug: a.slug, containerProps: N.css.raw({ marginBottom: "[200px]", position: "sticky", zIndex: "relativeFront" }), stickyTop: k, onClick: () => { L({ canResetProgress: p && r.percentComplete > 0, contentAccessStatus: r.contentAccessStatus, courseSlug: a.slug, courseVersionName: a.versionName, description: n, isInsertion: h, levelSlug: r.slug, llpColorScheme: y, number: r.displayNumber, title: r.name, onResetComplete: () => window.location.reload() }); } }), (0, t.jsx)(A.VStack, { styles: N.css.raw({ gap: "[30px]", marginBottom: "[60px]", marginTop: 0 === s ? "[-120px]" : "[-200px]" }), children: l.map((e, r) => {
                                    let i = ew.findIndex(t => t === e.nodeKey), n = e.nodeKey === ex, o = s === ey.length - 1 && r === l.length - 1;
                                    if ("GameboardLevelCheckNode" === e.__typename) {
                                        let s = e.levelCheckNodeStatus;
                                        return (0, t.jsx)(t7, { index: i, ref: t => { X.current.push({ element: t, nodeKey: e.nodeKey }); }, styles: 0 === r ? N.css.raw({ marginTop: "[45px]" }) : undefined, "data-testid": "level-check-portal-node", children: (0, t.jsx)(sK, { ref: t => { ee.current[e.nodeKey] = t; }, node: e, isLevelReview: true, isSelected: e.nodeKey === ep, isStarted: "NOT_STARTED" !== s || n || e.nodeKey === eC, isCurrent: n, isCompleted: "MASTERED" === s || "EXHAUSTED" === s, isMeterLocked: e.isMeterLocked, llpColorScheme: f, riveBuffer: K, onClick: () => {
                                                    rb({ action: e.levelCheckNodeAction, courseSlug: a.slug, nodeKey: e.nodeKey });
                                                    ej(e.nodeKey, "smooth", !$ && !V && !D && !o);
                                                    if (ev && ep === e.nodeKey && J.current) {
                                                        J.current.bounce();
                                                    }
                                                } }) }, `portal-item-${e.nodeKey}`);
                                    }
                                    if ("GameboardComingSoonNode" === e.__typename)
                                        return (0, t.jsx)(t7, { index: i, styles: 0 === r ? N.css.raw({ marginTop: "[45px]" }) : undefined, "data-testid": "coming-soon-portal-node", children: (0, t.jsx)(sX, { node: e, llpColorScheme: f }) }, `portal-item-${e.nodeKey}`);
                                    if ("GameboardLessonNode" !== e.__typename && "GameboardLevelReviewNode" !== e.__typename && "GameboardPracticeTestNode" !== e.__typename)
                                        return null;
                                    let c = "GameboardPracticeTestNode" === e.__typename ? e.status : "GameboardLevelReviewNode" === e.__typename ? e.levelReviewNodeStatus : e.lessonNodeStatus, d = "GameboardLevelReviewNode" === e.__typename && !e.displayAsLesson;
                                    return (0, t.jsx)(t7, { index: i, ref: t => { X.current.push({ element: t, nodeKey: e.nodeKey }); }, styles: 0 === r ? N.css.raw({ marginTop: "[45px]" }) : undefined, children: (0, t.jsx)(sK, { ref: t => { ee.current[e.nodeKey] = t; }, node: e, isLevelReview: d, isSelected: e.nodeKey === ep, isStarted: "NOT_STARTED" !== c, isCurrent: n, isCompleted: "COMPLETE" === c, isMeterLocked: "GameboardPracticeTestNode" === e.__typename ? e.isMeterLocked : eP || e.isMeterLocked, llpColorScheme: f, riveBuffer: z(e) ? W : K, onClick: () => {
                                                let t = rl(e, a.gameboardV2.levels, a.slug);
                                                (0, tG.track)(an, { contentSlug: t.contentSlug, contentType: t.contentType, courseSlug: a.slug, practiceSetFlavor: t.practiceSetFlavor ? (0, rk.convertPracticeSetFlavorToAnalytics)(t.practiceSetFlavor) : undefined });
                                                ej(e.nodeKey, "smooth", !$ && !V && !D && !o);
                                                if (ev && ep === e.nodeKey && J.current) {
                                                    J.current.bounce();
                                                }
                                            } }) }, `portal-item-${e.nodeKey}`);
                                }) })] }, `level-${r.slug}`);
                }), (0, t.jsx)(g.Box, { style: { pointerEvents: ev ? "auto" : "none", zIndex: ey.length + 1 }, styles: N.css.raw({ bottom: "10", marginTop: "[60px]", position: "sticky", width: "[calc(100% - 32px)]" }), children: (0, t.jsxs)(g.Box, { "data-testid": "icp-footer-anchor", styles: N.css.raw({ position: "relative", width: "full" }), children: [eK, B && (0, t.jsxs)(t5.motion.div, { ref: Q, animate: { opacity: +!!ev, y: ev ? 0 : 100 * !ei }, initial: false, style: { alignItems: "center", display: "flex", flexDirection: "column", justifyContent: "center", width: "100%" }, transition: ei ? { duration: .3 } : { duration: .2 }, children: [(0, t.jsx)(t3.AnimatePresence, { children: ev && d?.includes(eT.contentSlug ?? "") && (0, t.jsx)(rd.MotionBox, { initial: !F && { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 }, styles: N.css.raw({ mb: "2", textAlign: "center" }), children: (0, t.jsx)(tM.Badge, { styles: N.css.raw({ bg: "bg.primary", borderColor: "border.primary", borderRadius: "full", borderWidth: "1px", color: "text.secondary", display: "inline-block", px: "3", py: "1", textStyle: "body.xs", textTransform: "none" }), children: (0, t.jsx)(t$.Span, { styles: N.css.raw({ fontWeight: 500 }), children: (0, t.jsx)(b.FormattedMessage, { defaultMessage: "Completed in {sourceCourse}", id: "svV0lM", values: { sourceCourse: u } }) }) }) }, eT.nodeKey) }), (0, t.jsx)(rv, { ref: J, colorScheme: eS, children: a.desktopOnly && H ? (0, t.jsx)(rp, {}) : (0, t.jsx)(rW, { actionData: eT.actionData, colorScheme: eS, contentTitle: eT.title, courseSlug: a.slug, currentUserLevel: { isInsertion: null != eb.insertion, number: eb.displayNumber ?? null, slug: eb.slug, title: eb.name }, isLoading: ed, isResettingLevelCheck: e$, isResettingPracticeTest: eD, isStaff: x, nextUrl: eF, onCTAButtonClick: eG, onCTALinkClick: eE, onCTAPaywallClick: eR, onResetLevelCheck: () => {
                                                if ("GameboardLevelCheckNode" === eT.actionData.type) {
                                                    (eI(true), eZ({ variables: { input: { chapterSlug: ek.slug, courseSlug: a.slug, courseVersionName: e_, practiceSlug: eT.actionData.practiceSlug } }, onCompleted: e => {
                                                            let t = e.resetLevelCheckState;
                                                            if ("ResetLevelCheckStatePayload" !== t.__typename) {
                                                                eI(false);
                                                                window.alert(t.message);
                                                                return;
                                                            }
                                                            window.location.reload();
                                                        }, onError: e => { eI(false); window.alert(e.message); } }));
                                                }
                                            }, onResetPracticeTest: eM?.__typename === "GameboardPracticeTestNode" && eM.status !== j.PracticeTestStatus.NotStarted ? eq : undefined, redoUrl: eO, versionName: eT.versionName }) })] })] }) })] });
    }, ap = (e, t) => {
        switch (t.type) {
            case "OPEN_MODAL": return { content: t.payload, isOpen: true };
            case "CLOSE_MODAL": return { content: null, isOpen: false };
            default: return e;
        }
    };
    var ah = e.i(540766);
    e.i(239524);
    var af = e.i(830207);
    let am = {}, ax = ae.gql `
    mutation ClaimCourseProgressCopyOffer($input: ClaimCourseProgressCopyOfferInput!) {
  courseMutation {
    claimCourseProgressCopyOffer(input: $input) {
      __typename
      ... on ProgressCopyOfferPayload {
        sourceCourseSlug
        sourceCourseTitle
        sourceCourseImageUrl
        destinationCourseSlug
        destinationCourseTitle
        destinationCourseImageUrl
        lessonCount
      }
      ... on APIErrorInvalidInput {
        message
      }
    }
  }
}
    `, aC = {}, ag = ae.gql `
    mutation CopyCourseProgress($input: CopyCourseProgressInput!) {
  courseMutation {
    copyCourseProgress(input: $input) {
      __typename
      ... on CopyCourseProgressPayload {
        newDestinationPercentComplete
        counts {
          lessonUserStates
        }
        affectedLessons {
          lessonSlug
          versionName
        }
      }
      ... on APIErrorInvalidInput {
        message
      }
    }
  }
}
    `;
    var ay = e.i(531384);
    e.i(471001);
    e.i(893033);
    e.i(955992);
    let av = {}, aL = ae.gql `
    query GetCourseProgressCopyOffer($destinationCourseSlug: String!) {
  courseProgressCopyOffer(destinationCourseSlug: $destinationCourseSlug) {
    __typename
    ... on ProgressCopyOfferPayload {
      sourceCourseSlug
      sourceCourseTitle
      sourceCourseImageUrl
      destinationCourseSlug
      destinationCourseTitle
      destinationCourseImageUrl
      lessonCount
    }
  }
}
    `;
    var aj = e.i(266983);
    let aw = new Map;
    var ab = e.i(455854), ak = e.i(608523), aM = e.i(592518);
    let aS = (0, x.default)(() => e.A(418693).then(e => e.CourseAuthorButtons), { loadableGenerated: { modules: [429124] }, ssr: false }), aT = (0, x.default)(() => e.A(864687).then(e => e.ResponsiveModal), { loadableGenerated: { modules: [732991] }, ssr: false }), aP = (0, x.default)(() => e.A(4205).then(e => e.ProgressCopyOffer), { loadableGenerated: { modules: [684166] }, ssr: false }), a_ = (0, x.default)(() => e.A(864687).then(e => e.LevelInfo), { loadableGenerated: { modules: [732991] }, ssr: false }), aA = ({ assignments: e, response: r }) => {
        let { bannerHeight: s } = (0, L.useBanner)(), [a, n] = (0, m.useState)(null), { closeModal: o, openLevelInfo: l, state: { content: c, isOpen: d } } = (() => { let [e, t] = (0, m.useReducer)(ap, { content: null, isOpen: false }); return { dispatch: t, state: e, closeModal: () => t({ type: "CLOSE_MODAL" }), openLevelInfo: e => t({ payload: { levelInfo: e, type: "LevelInfo" }, type: "OPEN_MODAL" }) }; })(), [u, p] = (0, m.useState)(false), f = (0, m.useRef)(null), x = (0, m.useRef)(null), b = v.APP_BAR_HEIGHT + 1, [k, M] = r, S = M?.courseV2, [T, P] = (0, m.useState)(null), _ = (M?.session?.activeUser ?? null) !== null, A = _ ? e : [], U = S ? w(A, { courseSlug: S.slug, target: j.LearnerAssignmentTarget.Course }) : undefined, B = (0, aM.isUserEligibleForPremiumNudge)(M?.session?.activeUser), O = M?.session?.activeUser?.payment.hasBrilliantPremium ?? false, { accept: G, dismiss: E, isCopying: R, isOpen: Z, markPresented: $, offer: I } = function ({ courseSlug: e, enabled: t, onCopied: r, userId: s }) {
            var a;
            let n, o, l, c = (0, i.useIntl)().formatMessage({ defaultMessage: "Something went wrong while copying your progress.", id: "/ryOwJ" }), d = (0, ah.useApolloClient)(), { data: u } = (a = { fetchPolicy: "network-only", skip: !t, ssr: false, variables: { destinationCourseSlug: e } }, n = { ...av, ...a }, ay.useQuery(aL, n)), [p] = (o = { ...am, ...undefined }, at.useMutation(ax, o)), [f] = (l = { ...aC, ...undefined }, at.useMutation(ag, l)), [x, C] = (0, m.useState)(null), [g, y] = (0, m.useState)(false), [v, L] = (0, m.useState)(false), j = (0, m.useRef)(Date.now()), w = (0, m.useRef)(false), b = JSON.stringify([s, e]), k = u?.courseProgressCopyOffer, M = k?.__typename === "ProgressCopyOfferPayload" ? k.sourceCourseSlug : null;
            (0, m.useEffect)(() => {
                let r;
                if (!t || !s || !M && !aw.has(b))
                    return;
                let a = false;
                async function i(t) {
                    let s = aw.get(b);
                    try {
                        if (!s && M && (s = p({ variables: { input: { destinationCourseSlug: e, sourceCourseSlug: M } } }).then(({ data: e }) => {
                            let t = e?.courseMutation.claimCourseProgressCopyOffer;
                            if (null === t)
                                return null;
                            if (t?.__typename !== "ProgressCopyOfferPayload")
                                throw Error("Progress copy offer claim failed");
                            return t;
                        }), aw.set(b, s)), !s)
                            return;
                        let t = await s;
                        if (null === t)
                            return void aw.delete(b);
                        if (a)
                            return;
                        r = window.setTimeout(() => { C(t); y(true); }, Math.max(0, 700 - (Date.now() - j.current)));
                    }
                    catch {
                        if (aw.get(b) === s) {
                            aw.delete(b);
                        }
                        if (!a && t < 2) {
                            (r = window.setTimeout(() => i(t + 1), 1e3 * (t + 1)));
                        }
                    }
                }
                i(0);
                return () => { a = true; window.clearTimeout(r); };
            }, [b, p, e, t, M, s]);
            return { accept: async function t() {
                    if (!g || !x || x.destinationCourseSlug !== e || w.current)
                        return;
                    let { destinationCourseSlug: t } = x, s = h.default.asPath, a = Date.now();
                    w.current = true;
                    y(false);
                    L(true);
                    try {
                        let e = await f({ variables: { input: { destinationCourseSlug: t, sourceCourseSlug: x.sourceCourseSlug } } }), i = e.data?.courseMutation.copyCourseProgress;
                        if (i?.__typename !== "CopyCourseProgressPayload")
                            return void af.toast.error(c);
                        await Promise.all(i.affectedLessons.map(e => aj.remove(e.lessonSlug, e.versionName, { allowWeb: true, courseSlug: t })));
                        let n = `"courseSlug":${JSON.stringify(t)}`, o = `"slug":${JSON.stringify(t)}`;
                        d.cache.modify({ id: "ROOT_QUERY", fields: (e, { DELETE: t, storeFieldName: r }) => r.includes(n) || r.startsWith("courseV2(") && r.includes(o) ? t : e });
                        ["recommendedCoursesV5", "inProgressCourses", "completedCourses"].forEach(e => { d.cache.evict({ fieldName: e, id: "ROOT_QUERY" }); });
                        await d.refetchQueries({ include: "active" });
                        await new Promise(e => { window.setTimeout(e, Math.max(0, 300 - (Date.now() - a))); });
                        if (h.default.asPath === s) {
                            await h.default.replace(s, undefined, { scroll: false });
                        }
                        r(i, x);
                    }
                    catch {
                        C(null);
                        af.toast.error(c);
                    }
                    finally {
                        w.current = false;
                        L(false);
                    }
                }, dismiss: function () { w.current || y(false); }, isCopying: v, isOpen: g, markPresented: (0, m.useCallback)(() => { aw.delete(b); }, [b]), offer: x };
        }({ courseSlug: S?.slug ?? "", enabled: !k && _ && !!S && "Draft" !== S.versionStateName, userId: M?.session?.activeUser?.id ?? null, onCopied(e, t) { n({ courseSlug: t.destinationCourseSlug, lessonSlugs: e.affectedLessons.map(e => e.lessonSlug), sourceCourseTitle: t.sourceCourseTitle }); } }), V = R && T ? T : S, D = V?.learningPathContext?.nextCourse, H = V?.learningPathContext?.learningPath, q = a?.courseSlug === V?.slug ? a : null, z = b + s;
        if ((0, m.useEffect)(() => { window.history.scrollRestoration = "manual"; }, []), (0, ab.useTrackExposureForCourseContentExperiment)(V ?? undefined), (0, ab.useTrackExposureForContentExperiment)("llps", H?.slug), !V)
            return null;
        let K = V.gameboardV2.levels.flatMap(e => e.nodesV2), W = e => "GameboardPracticeTestNode" === e.__typename && e.assessmentType === j.PracticeTestAssessmentType.ProgressCheck, J = [...K.some(e => !W(e) && "GameboardComingSoonNode" !== e.__typename) ? [ss.kojiGameboardRiveHref] : [], ...K.some(W) ? [ss.progressCheckNodeRiveHref] : []];
        return (0, t.jsxs)(t.Fragment, { children: [(0, t.jsxs)(C.default, { children: [(0, t.jsx)("link", { ...ak.riveWasmPreload }, ak.riveWasmPreload.href), J.map(e => (0, t.jsx)("link", { ...(0, ak.getPreloadForRiveAsset)(e) }, e))] }), (0, t.jsxs)(y.Flex, { ref: f, style: { maxHeight: `calc(100dvh - ${z}px)`, top: z }, styles: N.css.raw({ alignItems: { base: "center", xl: "flex-start" }, flexDirection: { base: "column", xl: "row" }, flexGrow: 1, gap: { base: "0", xl: "8" }, justifyContent: { base: "flex-start", xl: "center" }, overflowX: "hidden", overflowY: "auto", position: "fixed", pt: { base: "0", xl: "5" }, px: { base: "0", xl: "28" }, width: "full" }), children: [(0, t.jsx)(g.Box, { style: { top: z }, styles: N.css.raw({ background: "[linear-gradient(180deg, light-dark(rgba(255, 255, 255, 1), rgba(20, 20, 20, 1)) 0%, light-dark(rgba(255, 255, 255, 0.85), rgba(20, 20, 20, 0.85)) 40%, light-dark(rgba(255, 255, 255, 0), rgba(20, 20, 20, 0)) 100%)]", minHeight: "64px", minWidth: "100%", pointerEvents: "none", position: "fixed", right: "5", zIndex: "relativeFront2" }) }), (0, t.jsx)(g.Box, { styles: N.css.raw({ flexBasis: { xl: "350px" }, flexGrow: { xl: 1 }, height: { xl: "fit-content" }, marginBottom: "5", marginTop: { base: "0", xl: "5" }, maxWidth: { xl: "fit-content" }, minWidth: { xl: "350px" }, position: { xl: "sticky" }, top: { xl: "[41px]" } }), children: (0, t.jsx)(tX, { practiceTestCount: V.gameboardV2.levels.length > 0 && V.gameboardV2.levels.every(e => e.nodesV2.length > 0 && e.nodesV2.every(e => "GameboardPracticeTestNode" === e.__typename && e.assessmentType === j.PracticeTestAssessmentType.TestSection)) ? V.gameboardV2.levels.length : undefined, ref: x, assignmentDueDate: U ? U.dueDate ?? null : undefined, course: V }) }), (0, t.jsxs)(g.Box, { styles: N.css.raw({ flexBasis: { xl: "364px" }, flexGrow: { xl: 2 }, marginTop: { base: "0", xl: "5" }, maxWidth: { base: "full", xl: "488px" }, minWidth: { xl: "364px" }, position: "relative", width: { base: "535px", xl: "auto" }, zIndex: "relativeFront" }), children: [(0, t.jsx)(au, { assignments: A, importedLessonSlugs: q?.lessonSlugs, importedSourceCourseTitle: q?.sourceCourseTitle, suppressTooltip: R, mainContainerRef: f, courseInfoRef: x, course: V, learningPathSlug: H?.slug, freeLevelSlug: M?.learningAccess?.freeLevel?.courseSlug === V.slug ? M.learningAccess.freeLevel.levelSlug : undefined, llpColorScheme: H?.colorScheme, stickyTopDistance: "41px", openLevelInfo: l, currentGameboardNodeKey: V.gameboardV2.currentNodeKey || null, canPurchasePremium: B, hasPremium: O, isAuthenticated: _, isStaff: M?.session?.activeUser?.isStaff ?? false }, `${V.slug}-${null !== q}`), (0, t.jsxs)(y.Flex, { styles: N.css.raw({ alignItems: "center", flexDirection: "column", marginY: "14", position: "relative", zIndex: "base" }), children: [_ && D && (0, t.jsx)(t9, { colorScheme: (0, r0.learningPathColorSchemeToColorName)(H?.colorScheme), learningPathSlug: H?.slug, courseDescription: D.introText, courseSlug: D.slug, courseTitle: D.title, isPremiumCourse: D.premiumOnly, isPreviousCourseCompleted: 100 === V.percentComplete }), !_ && (0, t.jsx)(F, { description: V.description, concepts: V.conceptsInclude, prereqAndNextStepNotes: V.prereqAndNextStepNotes, prerequisites: V.prerequisites, nextSteps: D ? null : V.nextSteps, styles: N.css.raw({ my: "20" }) })] })] })] }), I && (0, t.jsx)(aP, { offer: I, isOpen: Z, onAccept: () => { P(V); G(); }, onDismiss: E, onPresented: $ }), (0, t.jsx)(aT, { isCloseDisabled: u, isOpen: d, onClose: o, children: c?.type === "LevelInfo" && (0, t.jsx)(a_, { ...c.levelInfo, isResetting: u, onClose: o, onResettingChange: p }) }), !k && M?.session?.activeUser?.isStaff && (0, t.jsx)(aS, { courseSlug: V.slug, learningPathSlug: H?.slug, version: V.versionName, versionStateName: V.versionStateName, styles: N.css.raw({ bottom: { base: "4", lg: "8" }, left: { base: "4", lg: "8" }, position: "fixed", zIndex: "relativeFront" }) })] });
    };
    function aN(e) { return e?.courseV2.__typename === "Course"; }
    var aU = e.i(389725), aB = e.i(860134);
    let aF = ae.gql `
    fragment Authenticated on Queries {
  session {
    activeUser {
      id
    }
  }
}
    `, aO = ae.gql `
    fragment StaffFeatures on Queries {
  session {
    activeUser {
      id
      isStaff
      hideAdminFeatures
    }
  }
}
    `, aG = ae.gql `
    fragment IcpMetadata on Queries {
  courseV2(input: {by: $courseBy}) {
    ... on Course {
      id
      description
      imageUrl
      title
    }
  }
}
    `, aE = ae.gql `
    fragment AuthorButtons on Queries {
  courseV2(input: {by: $courseBy}) {
    ... on Course {
      id
      slug
      versionName
      versionStateName
    }
  }
}
    `, aR = ae.gql `
    fragment LevelInfo on Queries {
  courseV2(input: {by: $courseBy}) {
    ... on Course {
      id
      gameboardV2(
        includeComingSoonNodes: true
        includeInsertions: true
        includePracticeTestNodes: true
      ) {
        levels {
          slug
          contentAccessStatus
          name
          descriptionBullet1
          descriptionBullet2
        }
      }
      learningPathContext(learningPathSlug: $learningPathSlug) {
        learningPath {
          id
          colorScheme {
            s300
          }
        }
      }
    }
  }
}
    `, aZ = ae.gql `
    fragment RedoLessonPrompt on Queries {
  courseV2(input: {by: $courseBy}) {
    ... on Course {
      id
      slug
      gameboardV2(
        includeComingSoonNodes: true
        includeInsertions: true
        includePracticeTestNodes: true
      ) {
        levels {
          slug
          nodesV2 {
            __typename
            ... on GameboardLessonNode {
              lessonSlug
            }
          }
        }
      }
      learningPathContext(learningPathSlug: $learningPathSlug) {
        learningPath {
          id
          colorScheme {
            s300
          }
        }
      }
    }
  }
}
    `, a$ = ae.gql `
    fragment CourseInfo on Queries {
  courseV2(input: {by: $courseBy}) {
    ... on Course {
      id
      title
      imageUrl
      collaborators {
        image
        link
        name
      }
      desktopOnly
      introText
      percentComplete
      premiumOnly
      lessonCount
      exerciseCount
      retiringOn
    }
  }
}
    `, aI = ae.gql `
    fragment LessonPath on Queries {
  learningAccess {
    freeLevel {
      courseSlug
      levelSlug
    }
  }
  courseV2(input: {by: $courseBy}) {
    ... on Course {
      id
      premiumOnly
      gameboardV2(
        includeComingSoonNodes: true
        includeInsertions: true
        includePracticeTestNodes: true
      ) {
        currentNodeKey
        levels {
          slug
          displayNumber
          insertion {
            sourceCourseSlug
          }
          contentAccessStatus
          name
          descriptionBullet1
          descriptionBullet2
          hideNameAndDescription
          percentComplete
          nodesV2 {
            __typename
            nodeKey
            title
            ... on GameboardLessonNode {
              contentUrl
              hasOverviewVideo
              isMeterLocked
              isPremiumLocked
              lessonNodeAction
              lessonNodeStatus
              lessonSlug
              lessonVersionName
              nextPracticeSlug
              nodeKey
              title
              gatingLevelCheck {
                nodeKey
                contentUrl
                practiceSlug
                levelCheckNodeStatus
                levelCheckNodeAction
              }
            }
            ... on GameboardLevelReviewNode {
              nodeKey
              title
              practiceSlug
              hasOverviewVideo
              isMeterLocked
              isPremiumLocked
              levelReviewNodeAction
              levelReviewNodeStatus
              contentUrl
              displayAsLesson
            }
            ... on GameboardPracticeTestNode {
              specSlug
              assessmentType
              practiceTestNodeAction
              contentUrl
              selectedPracticeSlug: practiceSlug
              status
              isMeterLocked
              isPremiumLocked
              latestResults {
                composite
              }
            }
            ... on GameboardLevelCheckNode {
              nodeKey
              title
              hasOverviewVideo
              isMeterLocked
              isPremiumLocked
              contentUrl
              practiceSlug
              numPreviousAttempts
              levelCheckNodeStatus
              levelCheckNodeAction
            }
          }
        }
        personalizedPractice {
          availability
          isCompleted
          practiceSetSlug
          source
          chapterSlug
          versionName
        }
      }
      learningPathContext(learningPathSlug: $learningPathSlug) {
        learningPath {
          id
          colorScheme {
            s300
          }
        }
      }
    }
  }
}
    `, aV = ae.gql `
    fragment DaisyChain on Queries {
  courseV2(input: {by: $courseBy}) {
    ... on Course {
      id
      learningPathContext(learningPathSlug: $learningPathSlug) {
        nextCourse {
          slug
          title
          introText
          desktopOnly
          premiumOnly
          lessonCount
        }
        learningPath {
          id
          slug
          colorScheme {
            s300
          }
        }
      }
    }
  }
}
    `, aD = ae.gql `
    fragment CourseDetails on Queries {
  courseV2(input: {by: $courseBy}) {
    ... on Course {
      description
      conceptsInclude
      prereqAndNextStepNotes
      prerequisites {
        absoluteUrl
        title
      }
      nextSteps {
        absoluteUrl
        title
      }
    }
  }
}
    `, aH = ae.gql `
    fragment UserAccess on Queries {
  session {
    activeUser {
      isClassroomStudent
      payment {
        canPurchasePremium
        hasBrilliantPremium
      }
    }
  }
}
    `, aq = ae.gql `
    fragment ContentExperiment on Queries {
  courseV2(input: {by: $courseBy}) {
    ... on Course {
      id
      slug
      previouslyEnrolled
    }
  }
}
    `, az = {}, aK = ae.gql `
    query GetNewIndividualCoursePage($courseBy: CourseBy!, $learningPathSlug: String) {
  ...Authenticated
  ...StaffFeatures
  ...IcpMetadata
  ...AuthorButtons
  ...LevelInfo
  ...RedoLessonPrompt
  ...CourseInfo
  ...LessonPath
  ...DaisyChain
  ...CourseDetails
  ...UserAccess
  ...ContentExperiment
}
    ${aF}
${aO}
${aG}
${aE}
${aR}
${aZ}
${a$}
${aI}
${aV}
${aD}
${aH}
${aq}`;
    var aW = e.i(981142);
    let aJ = ({ assignments: e = [], data: i = null, error: n, loading: o }) => {
        let l, u = null;
        if (o ? u = [o, i] : i && (u = [false, i]), !u)
            return r.captureMessage("No valid response for ICP"), null;
        let p = aN(i) ? { "@context": "https://schema.org", "@type": "Course", description: (l = { conceptsInclude: i.courseV2.conceptsInclude, description: i.courseV2.description, imageUrl: i.courseV2.imageUrl ?? null, title: i.courseV2.title, url: `https://brilliant.org${(0, c.buildCourseUrl)({ courseSlug: i.courseV2.slug, learningPathSlug: null })}` }).description, name: l.title, url: l.url, ...l.imageUrl && { image: l.imageUrl }, provider: { "@type": "Organization", name: "Brilliant.org", sameAs: "https://brilliant.org" }, ...l.conceptsInclude.length && { keywords: l.conceptsInclude } } : null;
        return (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)(d, { courseDescription: i?.courseV2.description ?? null, courseImageUrl: i?.courseV2.imageUrl ?? null, courseSlug: i?.courseV2.slug ?? null, courseTitle: i?.courseV2.title ?? null }), p && (0, t.jsx)(s.default, { id: "icp-json-ld", type: "application/ld+json", dangerouslySetInnerHTML: { __html: JSON.stringify(p) } }), n ? (0, t.jsx)(a.ErrorPage, { error: n }) : (0, t.jsx)(aA, { assignments: e, response: u }, i?.courseV2.slug)] });
    };
    e.s(["IndividualCoursePageWrapper", 0, ({ pageProps: { data: e } }) => { var s; let a, [i, { courseSlug: n, learningPathSlug: o, versionName: l }] = f(), { data: c, error: d, loading: u } = (s = { fetchPolicy: "cache-first", skip: !i || null !== e, variables: { courseBy: (0, aW.createCourseByInput)(n || "", l), learningPathSlug: o } }, a = { ...az, ...s }, ay.useQuery(aK, a)), p = e || c, h = aN(p) ? p.courseV2.slug : undefined, m = !!p?.session?.activeUser, { data: x } = (0, aB.useGetLearnerAssignmentsQuery)({ skip: !h || !m, ssr: false, variables: { courseSlug: h } }); return null === p || aN(p) ? (0, t.jsx)(aU.LearnerPage, { hideFooter: true, fullWidth: true, children: (0, t.jsx)(aJ, { assignments: x?.learnerAssignments, data: p, loading: !i || u, error: d }) }) : (r.captureMessage("No courseV2 data found for ICP", p), null); }], 177783);
};
