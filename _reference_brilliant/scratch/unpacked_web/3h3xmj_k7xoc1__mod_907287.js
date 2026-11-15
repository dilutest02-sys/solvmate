// Chunk: 3h3xmj_k7xoc1.js
// Module IDs: 907287, 45991
const moduleFactory = t => {
    "use strict";
    let e;
    var r, n, i, o, a = t.i(338095), s = t.i(566806), u = t.i(130197), l = function () { function t() { } t.prototype.getApplicationContext = function () { return { versionName: this.versionName, language: c(), platform: "Web", os: undefined, deviceModel: undefined }; }; return t; }(), c = function () { return "u" > typeof navigator && (navigator.languages && navigator.languages[0] || navigator.language) || ""; }, f = function () { function t() { this.queue = []; } t.prototype.logEvent = function (t) { this.receiver ? this.receiver(t) : this.queue.length < 512 && this.queue.push(t); }; t.prototype.setEventReceiver = function (t) { this.receiver = t; if (this.queue.length > 0) {
        (this.queue.forEach(function (e) { t(e); }), this.queue = []);
    } }; return t; }(), h = function () { return (h = Object.assign || function (t) { for (var e, r = 1, n = arguments.length; r < n; r++)
        for (var i in e = arguments[r])
            Object.prototype.hasOwnProperty.call(e, i) && (t[i] = e[i]); return t; }).apply(this, arguments); }, p = function (t, e) { var r = typeof t; if (r !== typeof e)
        return false; for (var n = 0, i = ["string", "number", "boolean", "undefined"]; n < i.length; n++)
        if (i[n] === r)
            return t === e; if (null == t && null == e)
        return true; if (null == t || null == e || t.length !== e.length)
        return false; var o = Array.isArray(t), a = Array.isArray(e); if (o !== a)
        return false; if (o && a) {
        for (var s = 0; s < t.length; s++)
            if (!p(t[s], e[s]))
                return false;
    }
    else {
        if (!p(Object.keys(t).sort(), Object.keys(e).sort()))
            return false;
        var u = true;
        Object.keys(t).forEach(function (r) { p(t[r], e[r]) || (u = false); });
        return u;
    } return true; };
    Object.entries || (Object.entries = function (t) { for (var e = Object.keys(t), r = e.length, n = Array(r); r--;)
        n[r] = [e[r], t[e[r]]]; return n; });
    var d = function () { function t() { this.identity = { userProperties: {} }; this.listeners = new Set; } t.prototype.editIdentity = function () { var t = this, e = h({}, this.identity.userProperties), r = h(h({}, this.identity), { userProperties: e }); return { setUserId: function (t) { r.userId = t; return this; }, setDeviceId: function (t) { r.deviceId = t; return this; }, setUserProperties: function (t) { r.userProperties = t; return this; }, setOptOut: function (t) { r.optOut = t; return this; }, updateUserProperties: function (t) { for (var e = r.userProperties || {}, n = 0, i = Object.entries(t); n < i.length; n++) {
            var o = i[n], a = o[0], s = o[1];
            switch (a) {
                case "$set":
                    for (var u = 0, l = Object.entries(s); u < l.length; u++) {
                        var c = l[u], f = c[0], h = c[1];
                        e[f] = h;
                    }
                    break;
                case "$unset":
                    for (var p = 0, d = Object.keys(s); p < d.length; p++) {
                        var f = d[p];
                        delete e[f];
                    }
                    break;
                case "$clearAll": e = {};
            }
        } r.userProperties = e; return this; }, commit: function () { t.setIdentity(r); return this; } }; }; t.prototype.getIdentity = function () { return h({}, this.identity); }; t.prototype.setIdentity = function (t) { var e = h({}, this.identity); this.identity = h({}, t); p(e, this.identity) || this.listeners.forEach(function (e) { e(t); }); }; t.prototype.addIdentityListener = function (t) { this.listeners.add(t); }; t.prototype.removeIdentityListener = function (t) { this.listeners.delete(t); }; return t; }(), v = "u" > typeof globalThis ? globalThis : t.g, y = function () { function t() { this.identityStore = new d; this.eventBridge = new f; this.applicationContextProvider = new l; } t.getInstance = function (e) { v.analyticsConnectorInstances || (v.analyticsConnectorInstances = {}); v.analyticsConnectorInstances[e] || (v.analyticsConnectorInstances[e] = new t); return v.analyticsConnectorInstances[e]; }; return t; }(), g = t.i(618339), b = function (t, e) { return (b = Object.setPrototypeOf || ({ __proto__: [] }) instanceof Array && function (t, e) { t.__proto__ = e; } || function (t, e) { for (var r in e)
        Object.prototype.hasOwnProperty.call(e, r) && (t[r] = e[r]); })(t, e); }, m = function () { return (m = Object.assign || function (t) { for (var e, r = 1, n = arguments.length; r < n; r++)
        for (var i in e = arguments[r])
            Object.prototype.hasOwnProperty.call(e, i) && (t[i] = e[i]); return t; }).apply(this, arguments); };
    function w(t, e, r, n) { return new (r || (r = Promise))(function (i, o) { function a(t) { try {
        u(n.next(t));
    }
    catch (t) {
        o(t);
    } } function s(t) { try {
        u(n.throw(t));
    }
    catch (t) {
        o(t);
    } } function u(t) { var e; t.done ? i(t.value) : ((e = t.value) instanceof r ? e : new r(function (t) { t(e); })).then(a, s); } u((n = n.apply(t, e || [])).next()); }); }
    function _(t, e) { var r, n, i, o, a = { label: 0, sent: function () { if (1 & i[0])
            throw i[1]; return i[1]; }, trys: [], ops: [] }; o = { next: s(0), throw: s(1), return: s(2) }; "function" == typeof Symbol && (o[Symbol.iterator] = function () { return this; }); return o; function s(s) { return function (u) { var l = [s, u]; if (r)
        throw TypeError("Generator is already executing."); for (; o && (o = 0, l[0] && (a = 0)), a;)
        try {
            if (r = 1, n && (i = 2 & l[0] ? n.return : l[0] ? n.throw || ((i = n.return) && i.call(n), 0) : n.next) && !(i = i.call(n, l[1])).done)
                return i;
            switch ((n = 0, i && (l = [2 & l[0], i.value]), l[0])) {
                case 0:
                case 1:
                    i = l;
                    break;
                case 4: return a.label++, { value: l[1], done: false };
                case 5:
                    a.label++, n = l[1], l = [0];
                    continue;
                case 7:
                    l = a.ops.pop(), a.trys.pop();
                    continue;
                default:
                    if (!(i = (i = a.trys).length > 0 && i[i.length - 1]) && (6 === l[0] || 2 === l[0])) {
                        a = 0;
                        continue;
                    }
                    if (3 === l[0] && (!i || l[1] > i[0] && l[1] < i[3])) {
                        a.label = l[1];
                        break;
                    }
                    if (6 === l[0] && a.label < i[1]) {
                        a.label = i[1];
                        i = l;
                        break;
                    }
                    if (i && a.label < i[2]) {
                        a.label = i[2];
                        a.ops.push(l);
                        break;
                    }
                    i[2] && a.ops.pop(), a.trys.pop();
                    continue;
            }
            l = e.call(t, a);
        }
        catch (t) {
            l = [6, t];
            n = 0;
        }
        finally {
            r = i = 0;
        } if (5 & l[0])
        throw l[1]; return { value: l[0] ? l[1] : undefined, done: true }; }; } }
    function x(t) { var e = "function" == typeof Symbol && Symbol.iterator, r = e && t[e], n = 0; if (r)
        return r.call(t); if (t && "number" == typeof t.length)
        return { next: function () { t && n >= t.length && (t = undefined); return { value: t && t[n++], done: !t }; } }; throw TypeError(e ? "Object is not iterable." : "Symbol.iterator is not defined."); }
    function k(t, e) { var r = "function" == typeof Symbol && t[Symbol.iterator]; if (!r)
        return t; var n, i, o = r.call(t), a = []; try {
        for (; (undefined === e || e-- > 0) && !(n = o.next()).done;)
            a.push(n.value);
    }
    catch (t) {
        i = { error: t };
    }
    finally {
        try {
            if (n && !n.done && (r = o.return)) {
                r.call(o);
            }
        }
        finally {
            if (i)
                throw i.error;
        }
    } return a; }
    function A(t, e, r) { if (r || 2 == arguments.length)
        for (var n, i = 0, o = e.length; i < o; i++)
            !n && i in e || (n || (n = Array.prototype.slice.call(e, 0, i)), n[i] = e[i]); return t.concat(n || Array.prototype.slice.call(e)); }
    if ("function" == typeof SuppressedError) {
        SuppressedError;
    }
    var S = "is not", E = "contains", C = "does not contain", I = "less", P = "less or equal", O = "greater", T = "greater or equal", U = "version less", B = "version less or equal", R = "version greater", V = "version greater or equal", N = "set is", j = "set is not", L = "set contains", M = "set does not contain", F = "set contains any", D = "set does not contain any", q = function (t) { for (var e = [], r = 0, n = 0; n < t.length; n++) {
        var i = t.charCodeAt(n);
        i < 128 ? e[r++] = i : (i < 2048 ? e[r++] = i >> 6 | 192 : ((64512 & i) == 55296 && n + 1 < t.length && (64512 & t.charCodeAt(n + 1)) == 56320 ? (i = 65536 + ((1023 & i) << 10) + (1023 & t.charCodeAt(++n)), e[r++] = i >> 18 | 240, e[r++] = i >> 12 & 63 | 128) : e[r++] = i >> 12 | 224, e[r++] = i >> 6 & 63 | 128), e[r++] = 63 & i | 128);
    } return Uint8Array.from(e); }, z = function (t, e) { if (undefined === e) {
        (e = 0);
    } for (var r = q(t), n = r.length, i = n >> 2, o = e, a = 0; a < i; a++)
        o = K($(r, a << 2), o); var s = i << 2, u = 0; switch (n - s) {
        case 3:
            u ^= r[s + 2] << 16, u ^= r[s + 1] << 8, u ^= r[s], o ^= u = Math.imul(u = G(u = Math.imul(u, -0x3361d2af), 15), 0x1b873593);
            break;
        case 2:
            u ^= r[s + 1] << 8, u ^= r[s], o ^= u = Math.imul(u = G(u = Math.imul(u, -0x3361d2af), 15), 0x1b873593);
            break;
        case 1: u ^= r[s], o ^= u = Math.imul(u = G(u = Math.imul(u, -0x3361d2af), 15), 0x1b873593);
    } return J(o ^= n) >>> 0; }, K = function (t, e) { var r = t, n = e; n ^= r = Math.imul(r = G(r = Math.imul(r, -0x3361d2af), 15), 0x1b873593); return (n = Math.imul(n = G(n, 13), 5)) + -0x19ab949c | 0; }, J = function (t) { var e = t; e ^= e >>> 16; e = Math.imul(e, -0x7a143595); e ^= e >>> 13; e = Math.imul(e, -0x3d4d51cb); return e ^= e >>> 16; }, G = function (t, e, r) { if (undefined === r) {
        (r = 32);
    } if (e > r) {
        (e %= r);
    } var n = (t & 0xffffffff << r - e >>> 0) >>> 0 >>> r - e >>> 0; return (t << e | n) >>> 0; }, $ = function (t, e) { undefined === e && (e = 0); return W(t[e] << 24 | t[e + 1] << 16 | t[e + 2] << 8 | t[e + 3]); }, W = function (t) { return (-0x1000000 & t) >>> 24 | (0xff0000 & t) >>> 8 | (65280 & t) << 8 | (255 & t) << 24; }, H = function (t, e) { var r, n; if (e && 0 !== e.length) {
        try {
            for (var i = x(e), o = i.next(); !o.done; o = i.next()) {
                var a = o.value;
                if (!a || !t || "object" != typeof t)
                    return;
                t = t[a];
            }
        }
        catch (t) {
            r = { error: t };
        }
        finally {
            try {
                if (o && !o.done && (n = i.return)) {
                    n.call(i);
                }
            }
            finally {
                if (r)
                    throw r.error;
            }
        }
        if (!t)
            return;
        return t;
    } }, Z = "^".concat("(\\d+)\\.(\\d+)", "(\\.").concat("(\\d+)").concat("(-(([-\\w]+\\.?)*))?", ")?$"), X = function () { function t(t, e, r, n) { if (undefined === n) {
        (n = undefined);
    } this.major = t; this.minor = e; this.patch = r; this.preRelease = n; } t.parse = function (e) { if (e) {
        var r = new RegExp(Z).exec(e);
        if (r) {
            var n = Number(r[1]), i = Number(r[2]);
            if (!(isNaN(n) || isNaN(i)))
                return new t(n, i, Number(r[4]) || 0, r[5] || undefined);
        }
    } }; t.prototype.compareTo = function (t) { if (this.major > t.major)
        return 1; if (this.major < t.major)
        return -1; if (this.minor > t.minor)
        return 1; if (this.minor < t.minor)
        return -1; if (this.patch > t.patch)
        return 1; if (this.patch < t.patch || this.preRelease && !t.preRelease)
        return -1; if (!this.preRelease && t.preRelease)
        return 1; if (this.preRelease && t.preRelease) {
        if (this.preRelease > t.preRelease)
            return 1;
        if (this.preRelease < t.preRelease)
            return -1;
    } return 0; }; return t; }(), Y = function () { function t() { } t.prototype.evaluate = function (t, e) { var r, n, i = {}, o = { context: t, result: i }; try {
        for (var a = x(e), s = a.next(); !s.done; s = a.next()) {
            var u = s.value, l = this.evaluateFlag(o, u);
            if (l) {
                (i[u.key] = l);
            }
        }
    }
    catch (t) {
        r = { error: t };
    }
    finally {
        try {
            if (s && !s.done && (n = a.return)) {
                n.call(a);
            }
        }
        finally {
            if (r)
                throw r.error;
        }
    } return i; }; t.prototype.evaluateFlag = function (t, e) { try {
        for (var r, n, i, o = x(e.segments), a = o.next(); !a.done; a = o.next()) {
            var s = a.value;
            if (i = this.evaluateSegment(t, e, s)) {
                var u = m(m(m({}, e.metadata), s.metadata), i.metadata);
                i = m(m({}, i), { metadata: u });
                break;
            }
        }
    }
    catch (t) {
        r = { error: t };
    }
    finally {
        try {
            if (a && !a.done && (n = o.return)) {
                n.call(o);
            }
        }
        finally {
            if (r)
                throw r.error;
        }
    } return i; }; t.prototype.evaluateSegment = function (t, e, r) { var n, i, o, a; if (!r.conditions) {
        var s = this.bucket(t, r);
        return undefined !== s ? e.variants[s] : undefined;
    } try {
        for (var u = x(r.conditions), l = u.next(); !l.done; l = u.next()) {
            var c = l.value, f = true;
            try {
                for (var h = (o = undefined, x(c)), p = h.next(); !p.done; p = h.next()) {
                    var d = p.value;
                    if (!(f = this.matchCondition(t, d)))
                        break;
                }
            }
            catch (t) {
                o = { error: t };
            }
            finally {
                try {
                    if (p && !p.done && (a = h.return)) {
                        a.call(h);
                    }
                }
                finally {
                    if (o)
                        throw o.error;
                }
            }
            if (f) {
                var s = this.bucket(t, r);
                if (undefined !== s)
                    return e.variants[s];
                return;
            }
        }
    }
    catch (t) {
        n = { error: t };
    }
    finally {
        try {
            if (l && !l.done && (i = u.return)) {
                i.call(u);
            }
        }
        finally {
            if (n)
                throw n.error;
        }
    } }; t.prototype.matchCondition = function (t, e) { var r = H(t, e.selector); if (!r)
        return this.matchNull(e.op, e.values); if (this.isSetOperator(e.op)) {
        var n = this.coerceStringArray(r);
        return !!n && this.matchSet(n, e.op, e.values);
    } var i = this.coerceString(r); return undefined !== i && this.matchString(i, e.op, e.values); }; t.prototype.getHash = function (t) { return z(t); }; t.prototype.bucket = function (t, e) { if (!e.bucket)
        return e.variant; var r, n, i, o, a = this.coerceString(H(t, e.bucket.selector)); if (!a || 0 === a.length)
        return e.variant; var s = "".concat(e.bucket.salt, "/").concat(a), u = this.getHash(s), l = u % 100, c = Math.floor(u / 100); try {
        for (var f = x(e.bucket.allocations), h = f.next(); !h.done; h = f.next()) {
            var p = h.value, d = p.range[0], v = p.range[1];
            if (l >= d && l < v)
                try {
                    for (var y = (i = undefined, x(p.distributions)), g = y.next(); !g.done; g = y.next()) {
                        var b = g.value, m = b.range[0], w = b.range[1];
                        if (c >= m && c < w)
                            return b.variant;
                    }
                }
                catch (t) {
                    i = { error: t };
                }
                finally {
                    try {
                        if (g && !g.done && (o = y.return)) {
                            o.call(y);
                        }
                    }
                    finally {
                        if (i)
                            throw i.error;
                    }
                }
        }
    }
    catch (t) {
        r = { error: t };
    }
    finally {
        try {
            if (h && !h.done && (n = f.return)) {
                n.call(f);
            }
        }
        finally {
            if (r)
                throw r.error;
        }
    } return e.variant; }; t.prototype.matchNull = function (t, e) { var r = this.containsNone(e); switch (t) {
        case "is":
        case E:
        case I:
        case P:
        case O:
        case T:
        case U:
        case B:
        case R:
        case V:
        case N:
        case L:
        case F: return r;
        case S:
        case C:
        case M:
        case D: return !r;
        default: return false;
    } }; t.prototype.matchSet = function (t, e, r) { switch (e) {
        case N: return this.setEquals(t, r);
        case j: return !this.setEquals(t, r);
        case L: return this.matchesSetContainsAll(t, r);
        case M: return !this.matchesSetContainsAll(t, r);
        case F: return this.matchesSetContainsAny(t, r);
        case D: return !this.matchesSetContainsAny(t, r);
        default: return false;
    } }; t.prototype.matchString = function (t, e, r) { var n = this; switch (e) {
        case "is": return this.matchesIs(t, r);
        case S: return !this.matchesIs(t, r);
        case E: return this.matchesContains(t, r);
        case C: return !this.matchesContains(t, r);
        case I:
        case P:
        case O:
        case T: return this.matchesComparable(t, e, r, function (t) { return n.parseNumber(t); }, this.comparator);
        case U:
        case B:
        case R:
        case V: return this.matchesComparable(t, e, r, function (t) { return X.parse(t); }, this.versionComparator);
        case "regex match": return this.matchesRegex(t, r);
        case "regex does not match": return !this.matchesRegex(t, r);
        default: return false;
    } }; t.prototype.matchesIs = function (t, e) { if (this.containsBooleans(e)) {
        var r = t.toLowerCase();
        if ("true" === r || "false" === r)
            return e.some(function (t) { return t.toLowerCase() === r; });
    } return e.some(function (e) { return t === e; }); }; t.prototype.matchesContains = function (t, e) { var r, n; try {
        for (var i = x(e), o = i.next(); !o.done; o = i.next()) {
            var a = o.value;
            if (t.toLowerCase().includes(a.toLowerCase()))
                return true;
        }
    }
    catch (t) {
        r = { error: t };
    }
    finally {
        try {
            if (o && !o.done && (n = i.return)) {
                n.call(i);
            }
        }
        finally {
            if (r)
                throw r.error;
        }
    } return false; }; t.prototype.matchesComparable = function (t, e, r, n, i) { var o = this, a = n(t), s = r.map(function (t) { return n(t); }).filter(function (t) { return undefined !== t; }); return undefined === a || 0 === s.length ? r.some(function (r) { return o.comparator(t, e, r); }) : s.some(function (t) { return i(a, e, t); }); }; t.prototype.comparator = function (t, e, r) { switch (e) {
        case I:
        case U: return t < r;
        case P:
        case B: return t <= r;
        case O:
        case R: return t > r;
        case T:
        case V: return t >= r;
        default: return false;
    } }; t.prototype.versionComparator = function (t, e, r) { var n = t.compareTo(r); switch (e) {
        case I:
        case U: return n < 0;
        case P:
        case B: return n <= 0;
        case O:
        case R: return n > 0;
        case T:
        case V: return n >= 0;
        default: return false;
    } }; t.prototype.matchesRegex = function (t, e) { return e.some(function (e) { return !!new RegExp(e).exec(t); }); }; t.prototype.containsNone = function (t) { return t.some(function (t) { return "(none)" === t; }); }; t.prototype.containsBooleans = function (t) { return t.some(function (t) { switch (t.toLowerCase()) {
        case "true":
        case "false": return true;
        default: return false;
    } }); }; t.prototype.parseNumber = function (t) { var e; return null != (e = Number(t)) ? e : undefined; }; t.prototype.coerceString = function (t) { if (t)
        return "object" == typeof t ? JSON.stringify(t) : String(t); }; t.prototype.coerceStringArray = function (t) { var e = this; if (Array.isArray(t)) {
        var r = t;
        return r.map(function (t) { return e.coerceString(t); }).filter(Boolean);
    } var n = String(t); try {
        var i = JSON.parse(n);
        if (!Array.isArray(i))
            return;
        var r = t;
        return r.map(function (t) { return e.coerceString(t); }).filter(Boolean);
    }
    catch (t) {
        return;
    } }; t.prototype.isSetOperator = function (t) { switch (t) {
        case N:
        case j:
        case L:
        case M:
        case F:
        case D: return true;
        default: return false;
    } }; t.prototype.setEquals = function (t, e) { var r = new Set(t), n = new Set(e); return r.size === n.size && A([], k(n), false).every(function (t) { return r.has(t); }); }; t.prototype.matchesSetContainsAll = function (t, e) { var r, n; if (t.length < e.length)
        return false; try {
        for (var i = x(e), o = i.next(); !o.done; o = i.next()) {
            var a = o.value;
            if (!this.matchesIs(a, t))
                return false;
        }
    }
    catch (t) {
        r = { error: t };
    }
    finally {
        try {
            if (o && !o.done && (n = i.return)) {
                n.call(i);
            }
        }
        finally {
            if (r)
                throw r.error;
        }
    } return true; }; t.prototype.matchesSetContainsAny = function (t, e) { var r, n; try {
        for (var i = x(e), o = i.next(); !o.done; o = i.next()) {
            var a = o.value;
            if (this.matchesIs(a, t))
                return true;
        }
    }
    catch (t) {
        r = { error: t };
    }
    finally {
        try {
            if (o && !o.done && (n = i.return)) {
                n.call(i);
            }
        }
        finally {
            if (r)
                throw r.error;
        }
    } return false; }; return t; }(), Q = function (t, e) { var r, n, i = m({}, t), o = [], a = e || Object.keys(i); try {
        for (var s = x(a), u = s.next(); !u.done; u = s.next()) {
            var l = u.value, c = tt(l, i);
            if (c) {
                o.push.apply(o, A([], k(c), false));
            }
        }
    }
    catch (t) {
        r = { error: t };
    }
    finally {
        try {
            if (u && !u.done && (n = s.return)) {
                n.call(s);
            }
        }
        finally {
            if (r)
                throw r.error;
        }
    } return o; }, tt = function (t, e, r) { if (undefined === r) {
        (r = []);
    } var n, i, o = e[t]; if (o) {
        if (!o.dependencies || 0 === o.dependencies.length)
            return delete e[o.key], [o];
        r.push(o.key);
        var a = [], s = function (t) { if (r.some(function (e) { return e === t; }))
            throw Error("Detected a cycle between flags ".concat(r)); var n = tt(t, e, r); if (n) {
            a.push.apply(a, A([], k(n), false));
        } };
        try {
            for (var u = x(o.dependencies), l = u.next(); !l.done; l = u.next()) {
                var c = l.value;
                s(c);
            }
        }
        catch (t) {
            n = { error: t };
        }
        finally {
            try {
                if (l && !l.done && (i = u.return)) {
                    i.call(u);
                }
            }
            finally {
                if (n)
                    throw n.error;
            }
        }
        a.push(o);
        r.pop();
        delete e[o.key];
        return a;
    } };
    let te = "function" == typeof atob, tr = "function" == typeof btoa, tn = "function" == typeof g.Buffer, ti = "function" == typeof TextDecoder ? new TextDecoder : undefined, to = "function" == typeof TextEncoder ? new TextEncoder : undefined, ta = Array.prototype.slice.call("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/="), ts = (e = {}, ta.forEach((t, r) => e[t] = r), e), tu = /^(?:[A-Za-z\d+\/]{4})*?(?:[A-Za-z\d+\/]{2}(?:==)?|[A-Za-z\d+\/]{3}=?)?$/, tl = String.fromCharCode.bind(String), tc = "function" == typeof Uint8Array.from ? Uint8Array.from.bind(Uint8Array) : t => new Uint8Array(Array.prototype.slice.call(t, 0)), tf = t => t.replace(/=/g, "").replace(/[+\/]/g, t => "+" == t ? "-" : "_"), th = tr ? t => btoa(t) : tn ? t => g.Buffer.from(t, "binary").toString("base64") : t => { let e, r, n, i, o = "", a = t.length % 3; for (let a = 0; a < t.length;) {
        if ((r = t.charCodeAt(a++)) > 255 || (n = t.charCodeAt(a++)) > 255 || (i = t.charCodeAt(a++)) > 255)
            throw TypeError("invalid character found");
        o += ta[(e = r << 16 | n << 8 | i) >> 18 & 63] + ta[e >> 12 & 63] + ta[e >> 6 & 63] + ta[63 & e];
    } return a ? o.slice(0, a - 3) + "===".substring(a) : o; }, tp = tn ? t => g.Buffer.from(t).toString("base64") : t => { let e = []; for (let r = 0, n = t.length; r < n; r += 4096)
        e.push(tl.apply(null, t.subarray(r, r + 4096))); return th(e.join("")); }, td = t => { if (t.length < 2) {
        var e = t.charCodeAt(0);
        return e < 128 ? t : e < 2048 ? tl(192 | e >>> 6) + tl(128 | 63 & e) : tl(224 | e >>> 12 & 15) + tl(128 | e >>> 6 & 63) + tl(128 | 63 & e);
    } var e = 65536 + (t.charCodeAt(0) - 55296) * 1024 + (t.charCodeAt(1) - 56320); return tl(240 | e >>> 18 & 7) + tl(128 | e >>> 12 & 63) + tl(128 | e >>> 6 & 63) + tl(128 | 63 & e); }, tv = /[\uD800-\uDBFF][\uDC00-\uDFFFF]|[^\x00-\x7F]/g, ty = tn ? t => g.Buffer.from(t, "utf8").toString("base64") : to ? t => tp(to.encode(t)) : t => th(t.replace(tv, td)), tg = (t, e = false) => e ? tf(ty(t)) : ty(t), tb = /[\xC0-\xDF][\x80-\xBF]|[\xE0-\xEF][\x80-\xBF]{2}|[\xF0-\xF7][\x80-\xBF]{3}/g, tm = t => { switch (t.length) {
        case 4:
            var e = ((7 & t.charCodeAt(0)) << 18 | (63 & t.charCodeAt(1)) << 12 | (63 & t.charCodeAt(2)) << 6 | 63 & t.charCodeAt(3)) - 65536;
            return tl((e >>> 10) + 55296) + tl((1023 & e) + 56320);
        case 3: return tl((15 & t.charCodeAt(0)) << 12 | (63 & t.charCodeAt(1)) << 6 | 63 & t.charCodeAt(2));
        default: return tl((31 & t.charCodeAt(0)) << 6 | 63 & t.charCodeAt(1));
    } }, tw = te ? t => atob(t.replace(/[^A-Za-z0-9\+\/]/g, "")) : tn ? t => g.Buffer.from(t, "base64").toString("binary") : t => { if (t = t.replace(/\s+/g, ""), !tu.test(t))
        throw TypeError("malformed base64."); t += "==".slice(2 - (3 & t.length)); let e, r = "", n, i; for (let o = 0; o < t.length;)
        e = ts[t.charAt(o++)] << 18 | ts[t.charAt(o++)] << 12 | (n = ts[t.charAt(o++)]) << 6 | (i = ts[t.charAt(o++)]), r += 64 === n ? tl(e >> 16 & 255) : 64 === i ? tl(e >> 16 & 255, e >> 8 & 255) : tl(e >> 16 & 255, e >> 8 & 255, 255 & e); return r; }, t_ = tn ? t => tc(g.Buffer.from(t, "base64")) : t => tc(tw(t).split("").map(t => t.charCodeAt(0))), tx = tn ? t => g.Buffer.from(t, "base64").toString("utf8") : ti ? t => ti.decode(t_(t)) : t => tw(t).replace(tb, tm);
    var tk = function (t) { if ("function" != typeof t && null !== t)
        throw TypeError("Class extends value " + String(t) + " is not a constructor or null"); function e() { this.constructor = r; } function r(e, n) { var i = t.call(this, n) || this; i.statusCode = e; Object.setPrototypeOf(i, r.prototype); return i; } b(r, t); r.prototype = null === t ? Object.create(t) : (e.prototype = t.prototype, new e); return r; }(Error), tA = function () { function t(t, e, r) { this.deploymentKey = t; this.serverUrl = e; this.httpClient = r; } t.prototype.getVariants = function (t, e) { return w(this, undefined, undefined, function () { var r, n, i; return _(this, function (o) { switch (o.label) {
        case 0: return r = tg(JSON.stringify(t), true), n = { Authorization: "Api-Key ".concat(this.deploymentKey), "X-Amp-Exp-User": r }, (null == e ? undefined : e.flagKeys) && (n["X-Amp-Exp-Flag-Keys"] = tg(JSON.stringify(e.flagKeys), true)), (null == e ? undefined : e.trackingOption) && (n["X-Amp-Exp-Track"] = e.trackingOption), [4, this.httpClient.request({ requestUrl: "".concat(this.serverUrl, "/sdk/v2/vardata?v=0"), method: "GET", headers: n, timeoutMillis: null == e ? undefined : e.timeoutMillis })];
        case 1:
            if (200 != (i = o.sent()).status)
                throw new tk(i.status, "Fetch error response: status=".concat(i.status));
            return [2, JSON.parse(i.body)];
    } }); }); }; return t; }(), tS = function () { function t(t, e, r) { this.deploymentKey = t; this.serverUrl = e; this.httpClient = r; } t.prototype.getFlags = function (t) { return w(this, undefined, undefined, function () { var e, r; return _(this, function (n) { switch (n.label) {
        case 0: return e = { Authorization: "Api-Key ".concat(this.deploymentKey) }, (null == t ? undefined : t.libraryName) && (null == t ? undefined : t.libraryVersion) && (e["X-Amp-Exp-Library"] = "".concat(t.libraryName, "/").concat(t.libraryVersion)), [4, this.httpClient.request({ requestUrl: "".concat(this.serverUrl, "/sdk/v2/flags"), method: "GET", headers: e, timeoutMillis: null == t ? undefined : t.timeoutMillis })];
        case 1:
            if (200 != (r = n.sent()).status)
                throw Error("Flags error response: status=".concat(r.status));
            return [2, JSON.parse(r.body).reduce(function (t, e) { t[e.key] = e; return t; }, {})];
    } }); }); }; return t; }(), tE = "u" > typeof globalThis ? globalThis : t.g || self, tC = function () { function t(t, e) { this.poller = undefined; this.action = t; this.ms = e; } t.prototype.start = function () { this.poller || (this.poller = tE.setInterval(this.action, this.ms), this.action()); }; t.prototype.stop = function () { if (this.poller) {
        (tE.clearInterval(this.poller), this.poller = undefined);
    } }; return t; }(), tI = t.i(663641);
    function tP(t) { this.amplitudeInstance = t; }
    function tO(t) { this.amplitudeInstance = t; }
    tP.prototype.getUser = function () { var t, e, r, n, i, o, a, s, u, l; return { device_id: null == (e = null == (t = this.amplitudeInstance) ? undefined : t.options) ? undefined : e.deviceId, user_id: null == (n = null == (r = this.amplitudeInstance) ? undefined : r.options) ? undefined : n.userId, version: null == (o = null == (i = this.amplitudeInstance) ? undefined : i.options) ? undefined : o.versionName, language: null == (s = null == (a = this.amplitudeInstance) ? undefined : a.options) ? undefined : s.language, platform: null == (l = null == (u = this.amplitudeInstance) ? undefined : u.options) ? undefined : l.platform, os: this.getOs(), device_model: this.getDeviceModel() }; };
    tP.prototype.getOs = function () { var t, e, r, n, i, o; return [null == (r = null == (e = null == (t = this.amplitudeInstance) ? undefined : t._ua) ? undefined : e.browser) ? undefined : r.name, null == (o = null == (i = null == (n = this.amplitudeInstance) ? undefined : n._ua) ? undefined : i.browser) ? undefined : o.major].filter(function (t) { return null != t; }).join(" "); };
    tP.prototype.getDeviceModel = function () { var t, e, r; return null == (r = null == (e = null == (t = this.amplitudeInstance) ? undefined : t._ua) ? undefined : e.os) ? undefined : r.name; };
    tO.prototype.track = function (t) { this.amplitudeInstance.logEvent(t.name, t.properties); };
    tO.prototype.setUserProperty = function (t) { var e, r; this.amplitudeInstance.setUserProperties(((e = {})[t.userProperty] = null == (r = t.variant) ? undefined : r.value, e)); };
    tO.prototype.unsetUserProperty = function (t) { var e; this.amplitudeInstance._logEvent("$identify", null, null, { $unset: ((e = {})[t.userProperty] = "-", e) }); };
    var tT = function () { return (tT = Object.assign || function (t) { for (var e, r = 1, n = arguments.length; r < n; r++)
        for (var i in e = arguments[r])
            Object.prototype.hasOwnProperty.call(e, i) && (t[i] = e[i]); return t; }).apply(this, arguments); };
    function tU(t, e, r, n) { return new (r || (r = Promise))(function (i, o) { function a(t) { try {
        u(n.next(t));
    }
    catch (t) {
        o(t);
    } } function s(t) { try {
        u(n.throw(t));
    }
    catch (t) {
        o(t);
    } } function u(t) { var e; t.done ? i(t.value) : ((e = t.value) instanceof r ? e : new r(function (t) { t(e); })).then(a, s); } u((n = n.apply(t, e || [])).next()); }); }
    function tB(t, e) { var r, n, i, o, a = { label: 0, sent: function () { if (1 & i[0])
            throw i[1]; return i[1]; }, trys: [], ops: [] }; o = { next: s(0), throw: s(1), return: s(2) }; "function" == typeof Symbol && (o[Symbol.iterator] = function () { return this; }); return o; function s(s) { return function (u) { var l = [s, u]; if (r)
        throw TypeError("Generator is already executing."); for (; o && (o = 0, l[0] && (a = 0)), a;)
        try {
            if (r = 1, n && (i = 2 & l[0] ? n.return : l[0] ? n.throw || ((i = n.return) && i.call(n), 0) : n.next) && !(i = i.call(n, l[1])).done)
                return i;
            switch ((n = 0, i && (l = [2 & l[0], i.value]), l[0])) {
                case 0:
                case 1:
                    i = l;
                    break;
                case 4: return a.label++, { value: l[1], done: false };
                case 5:
                    a.label++, n = l[1], l = [0];
                    continue;
                case 7:
                    l = a.ops.pop(), a.trys.pop();
                    continue;
                default:
                    if (!(i = (i = a.trys).length > 0 && i[i.length - 1]) && (6 === l[0] || 2 === l[0])) {
                        a = 0;
                        continue;
                    }
                    if (3 === l[0] && (!i || l[1] > i[0] && l[1] < i[3])) {
                        a.label = l[1];
                        break;
                    }
                    if (6 === l[0] && a.label < i[1]) {
                        a.label = i[1];
                        i = l;
                        break;
                    }
                    if (i && a.label < i[2]) {
                        a.label = i[2];
                        a.ops.push(l);
                        break;
                    }
                    i[2] && a.ops.pop(), a.trys.pop();
                    continue;
            }
            l = e.call(t, a);
        }
        catch (t) {
            l = [6, t];
            n = 0;
        }
        finally {
            r = i = 0;
        } if (5 & l[0])
        throw l[1]; return { value: l[0] ? l[1] : undefined, done: true }; }; } }
    function tR(t) { var e = "function" == typeof Symbol && Symbol.iterator, r = e && t[e], n = 0; if (r)
        return r.call(t); if (t && "number" == typeof t.length)
        return { next: function () { t && n >= t.length && (t = undefined); return { value: t && t[n++], done: !t }; } }; throw TypeError(e ? "Object is not iterable." : "Symbol.iterator is not defined."); }
    if ("function" == typeof SuppressedError) {
        SuppressedError;
    }
    var tV = tE.fetch || function (t, e) { e = e || {}; return new Promise(function (r, n) { var i = new XMLHttpRequest, o = [], a = [], s = {}, u = function () { return { ok: 2 == (i.status / 100 | 0), statusText: i.statusText, status: i.status, url: i.responseURL, text: function () { return Promise.resolve(i.responseText); }, json: function () { return Promise.resolve(JSON.parse(i.responseText)); }, blob: function () { return Promise.resolve(new Blob([i.response])); }, clone: u, headers: { keys: function () { return o; }, entries: function () { return a; }, get: function (t) { return s[t.toLowerCase()]; }, has: function (t) { return t.toLowerCase() in s; } } }; }; for (var l in i.open(e.method || "get", t, true), i.onload = function () { i.getAllResponseHeaders().replace(/^(.*?):[^\S\n]*([\s\S]*?)$/gm, function (t, e, r) { o.push(e = e.toLowerCase()); a.push([e, r]); s[e] = s[e] ? s[e] + "," + r : r; }); r(u()); }, i.onerror = n, i.withCredentials = "include" == e.credentials, e.headers)
        i.setRequestHeader(l, e.headers[l]); i.send(e.body || null); }); }, tN = function () { function t(t) { this.client = t; } t.prototype.request = function (t) { return tU(this, undefined, undefined, function () { return tB(this, function (e) { switch (e.label) {
        case 0: return [4, this.client.request(t.requestUrl, t.method, t.headers, null, t.timeoutMillis)];
        case 1: return [2, e.sent()];
    } }); }); }; return t; }(), tj = { request: function (t, e, r, n, i) { var o; o = tU(undefined, undefined, undefined, function () { var i, o; return tB(this, function (a) { switch (a.label) {
            case 0: return [4, tV(t, { method: e, headers: r, body: n })];
            case 1: return o = { status: (i = a.sent()).status }, [4, i.text()];
            case 2: return o.body = a.sent(), [2, o];
        } }); }); return null == i || i <= 0 ? o : new Promise(function (t, e) { tE.setTimeout(function () { e(Error("Request timeout after " + i + " milliseconds")); }, i); o.then(t, e); }); } };
    (r = i || (i = {})).LocalStorage = "localStorage";
    r.InitialVariants = "initialVariants";
    (n = o || (o = {})).LocalStorage = "storage";
    n.InitialVariants = "initial";
    n.SecondaryLocalStorage = "secondary-storage";
    n.SecondaryInitialVariants = "secondary-initial";
    n.FallbackInline = "fallback-inline";
    n.FallbackConfig = "fallback-config";
    n.LocalEvaluation = "local-evaluation";
    var tL = function (t) { return !t || t === o.FallbackInline || t === o.FallbackConfig || t === o.SecondaryInitialVariants; }, tM = { debug: false, instanceName: "$default_instance", fallbackVariant: {}, initialVariants: {}, initialFlags: undefined, source: i.LocalStorage, serverUrl: "https://api.lab.amplitude.com", flagsServerUrl: "https://flag.lab.amplitude.com", serverZone: "US", fetchTimeoutMillis: 1e4, retryFetchOnFailure: true, automaticExposureTracking: true, pollOnStart: true, fetchOnStart: true, automaticFetchOnAmplitudeIdentityChange: false, userProvider: null, analyticsProvider: null, exposureTrackingProvider: null, httpClient: tj }, tF = "1.10.2", tD = function () { function t(t) { this.identityStore = t; } t.prototype.identityReady = function (t) { return tU(this, undefined, undefined, function () { var e, r = this; return tB(this, function (n) { return (e = this.identityStore.getIdentity()).userId || e.deviceId ? [2] : [2, Promise.race([new Promise(function (t) { var e = function () { t(undefined); r.identityStore.removeIdentityListener(e); }; r.identityStore.addIdentityListener(e); }), new Promise(function (e, r) { tE.setTimeout(r, t, "Timed out waiting for Amplitude Analytics SDK to initialize. You must ensure that the analytics SDK is initialized prior to calling fetch()."); })])]; }); }); }; t.prototype.getUser = function () { var t = this.identityStore.getIdentity(), e = undefined; try {
        e = t.userProperties;
    }
    catch (t) {
        console.warn("[Experiment] failed to cast user properties");
    } return { user_id: t.userId, device_id: t.deviceId, user_properties: e }; }; return t; }(), tq = function () { function t(t) { this.eventBridge = t; } t.prototype.track = function (t) { this.eventBridge.logEvent({ eventType: "$exposure", eventProperties: t }); }; return t; }(), tz = function () { function t(t, e) { this.ua = new tI.UAParser("u" > typeof navigator ? navigator.userAgent : null).getResult(); this.contextProvider = t; this.userProvider = e; } t.prototype.getUser = function () { var t, e = (null == (t = this.userProvider) ? undefined : t.getUser()) || {}, r = this.contextProvider.getApplicationContext(); return tT({ version: r.versionName, language: r.language, platform: r.platform, os: r.os || this.getOs(this.ua), device_model: r.deviceModel || this.getDeviceModel(this.ua) }, e); }; t.prototype.getOs = function (t) { var e, r; return [null == (e = t.browser) ? undefined : e.name, null == (r = t.browser) ? undefined : r.major].filter(function (t) { return null != t; }).join(" "); }; t.prototype.getDeviceModel = function (t) { var e; return null == (e = t.os) ? undefined : e.name; }; return t; }(), tK = function () { function t() { } t.prototype.get = function (t) { return localStorage.getItem(t); }; t.prototype.put = function (t, e) { localStorage.setItem(t, e); }; t.prototype.delete = function (t) { localStorage.removeItem(t); }; return t; }(), tJ = function (t, e, r) { var n = t.substring(t.length - 6); return new t$("amp-exp-".concat(e, "-").concat(n), r, tW); }, tG = function (t, e, r) { if (undefined === r) {
        (r = new tK);
    } var n = t.substring(t.length - 6); return new t$("amp-exp-".concat(e, "-").concat(n, "-flags"), r); }, t$ = function () { function t(t, e, r) { this.cache = {}; this.namespace = t; this.storage = e; this.transformer = r; } t.prototype.get = function (t) { return this.cache[t]; }; t.prototype.getAll = function () { return tT({}, this.cache); }; t.prototype.put = function (t, e) { this.cache[t] = e; }; t.prototype.putAll = function (t) { var e, r; try {
        for (var n = tR(Object.keys(t)), i = n.next(); !i.done; i = n.next()) {
            var o = i.value;
            this.cache[o] = t[o];
        }
    }
    catch (t) {
        e = { error: t };
    }
    finally {
        try {
            if (i && !i.done && (r = n.return)) {
                r.call(n);
            }
        }
        finally {
            if (e)
                throw e.error;
        }
    } }; t.prototype.remove = function (t) { delete this.cache[t]; }; t.prototype.clear = function () { this.cache = {}; }; t.prototype.load = function () { var t, e, r, n = this.storage.get(this.namespace); try {
        r = JSON.parse(n) || {};
    }
    catch (t) {
        return;
    } var i = {}; try {
        for (var o = tR(Object.keys(r)), a = o.next(); !a.done; a = o.next()) {
            var s = a.value;
            try {
                var u = undefined;
                if ((u = this.transformer ? this.transformer(r[s]) : r[s])) {
                    (i[s] = u);
                }
            }
            catch (t) { }
        }
    }
    catch (e) {
        t = { error: e };
    }
    finally {
        try {
            if (a && !a.done && (e = o.return)) {
                e.call(o);
            }
        }
        finally {
            if (t)
                throw t.error;
        }
    } this.clear(); this.putAll(i); }; t.prototype.store = function (t) { if (undefined === t) {
        (t = this.cache);
    } this.storage.put(this.namespace, JSON.stringify(t)); }; return t; }(), tW = function (t) { if ("string" == typeof t)
        return { key: t, value: t }; if ("object" == typeof t) {
        var e = t.key, r = t.value, n = t.payload, i = t.metadata, o = t.expKey;
        i && i.experimentKey ? o = i.experimentKey : o && ((i = i || {}).experimentKey = o);
        var a = {};
        e ? a.key = e : r && (a.key = r);
        r && (a.value = r);
        i && (a.metadata = i);
        n && (a.payload = n);
        o && (a.expKey = o);
        return a;
    } }, tH = function (t, e, r, n) { var i, o = null == r ? undefined : r.value, a = "[Experiment] ".concat(e); return { name: "[Experiment] Exposure", user: t, key: e, variant: r, userProperty: a, properties: { key: e, variant: o, source: n }, userProperties: ((i = {})[a] = o, i) }; }, tZ = function (t) { return null == t; }, tX = function (t) { return !!tZ(t) || t && 0 === Object.keys(t).length; }, tY = function (t) { var e; return (null == (e = null == t ? undefined : t.metadata) ? undefined : e.evaluationMode) === "local"; }, tQ = function () { function t(t, e, r, n) { this.started = false; this.done = false; this.attempts = t; this.min = e; this.max = r; this.scalar = n; } t.prototype.start = function (t) { return tU(this, undefined, undefined, function () { return tB(this, function (e) { switch (e.label) {
        case 0:
            if (this.started)
                throw Error("Backoff already started");
            return this.started = true, [4, this.backoff(t, 0, this.min)];
        case 1: return e.sent(), [2];
    } }); }); }; t.prototype.cancel = function () { this.done = true; clearTimeout(this.timeoutHandle); }; t.prototype.backoff = function (t, e, r) { return tU(this, undefined, undefined, function () { var n = this; return tB(this, function (i) { this.done || (this.timeoutHandle = tE.setTimeout(function () { return tU(n, undefined, undefined, function () { var n, i; return tB(this, function (o) { switch (o.label) {
        case 0: return o.trys.push([0, 2, , 3]), [4, t()];
        case 1: return o.sent(), [3, 3];
        case 2: return o.sent(), (n = e + 1) < this.attempts && (i = Math.min(r * this.scalar, this.max), this.backoff(t, n, i)), [3, 3];
        case 3: return [2];
    } }); }); }, r)); return [2]; }); }); }; return t; }(), t0 = function (t) { if (!t)
        return {}; var e, r, n, i, o = { user: t }, a = {}; if (!t.groups)
        return o; try {
        for (var s = tR(Object.keys(t.groups)), u = s.next(); !u.done; u = s.next()) {
            var l = u.value, c = t.groups[l];
            if (c.length > 0 && c[0]) {
                var f = c[0], h = { group_name: f }, p = null == (i = null == (n = t.group_properties) ? undefined : n[l]) ? undefined : i[f];
                if (p && Object.keys(p).length > 0) {
                    (h.group_properties = p);
                }
                a[l] = h;
            }
        }
    }
    catch (t) {
        e = { error: t };
    }
    finally {
        try {
            if (u && !u.done && (r = s.return)) {
                r.call(s);
            }
        }
        finally {
            if (e)
                throw e.error;
        }
    } Object.keys(a).length > 0 && (o.groups = a); delete o.user.groups; delete o.user.group_properties; return o; }, t1 = function (t) { return null == t ? {} : "string" == typeof t ? { key: t, value: t } : t; }, t2 = function (t) { if (!t)
        return {}; var e = undefined; if (t.metadata) {
        (e = t.metadata.experimentKey);
    } var r = {}; t.key && (r.key = t.key); t.value && (r.value = t.value); t.payload && (r.payload = t.payload); e && (r.expKey = e); t.metadata && (r.metadata = t.metadata); return r; }, t6 = function () { function t(t) { this.setProperties = {}; this.unsetProperties = {}; this.analyticsProvider = t; } t.prototype.track = function (t) { if (this.setProperties[t.key] != t.variant.value) {
        (this.setProperties[t.key] = t.variant.value, delete this.unsetProperties[t.key], this.analyticsProvider.track(t));
    } }; t.prototype.setUserProperty = function (t) { if (this.setProperties[t.key] != t.variant.value) {
        this.analyticsProvider.setUserProperty(t);
    } }; t.prototype.unsetUserProperty = function (t) { this.unsetProperties[t.key] || (this.unsetProperties[t.key] = "unset", delete this.setProperties[t.key], this.analyticsProvider.unsetUserProperty(t)); }; return t; }(), t3 = function () { function t(t) { this.tracked = {}; this.exposureTrackingProvider = t; } t.prototype.track = function (t) { var e = this.tracked[t.flag_key]; e && e.variant === t.variant || (this.tracked[t.flag_key] = t, this.exposureTrackingProvider.track(t)); }; return t; }(), t5 = function () { function t(t, e) { var r, n, i = this; if (this.engine = new Y, this.poller = new tC(function () { return i.doFlags(); }, 6e4), this.isRunning = false, this.apiKey = t, this.config = tT(tT(tT({}, tM), e), { serverUrl: (null == e ? undefined : e.serverUrl) || ((null == (r = null == e ? undefined : e.serverZone) ? undefined : r.toLowerCase()) === "eu" ? "https://api.lab.eu.amplitude.com" : tM.serverUrl), flagsServerUrl: (null == e ? undefined : e.flagsServerUrl) || ((null == (n = null == e ? undefined : e.serverZone) ? undefined : n.toLowerCase()) === "eu" ? "https://flag.lab.eu.amplitude.com" : tM.flagsServerUrl) }), this.config.initialVariants)
        for (var o in this.config.initialVariants)
            this.config.initialVariants[o] = tW(this.config.initialVariants[o]); if (this.config.userProvider) {
        (this.userProvider = this.config.userProvider);
    } if (this.config.analyticsProvider) {
        (this.analyticsProvider = new t6(this.config.analyticsProvider));
    } if (this.config.exposureTrackingProvider) {
        (this.exposureTrackingProvider = new t3(this.config.exposureTrackingProvider));
    } var a = new tN(this.config.httpClient || tj); this.flagApi = new tS(this.apiKey, this.config.flagsServerUrl, a); this.evaluationApi = new tA(this.apiKey, this.config.serverUrl, a); var s = new tK; this.variants = tJ(this.apiKey, this.config.instanceName, s); this.flags = tG(this.apiKey, this.config.instanceName, s); try {
        this.flags.load();
        this.variants.load();
    }
    catch (t) { } this.mergeInitialFlagsWithStorage(); } t.prototype.start = function (t) { var e; return tU(this, undefined, undefined, function () { var r; return tB(this, function (n) { switch (n.label) {
        case 0:
            if (this.isRunning)
                return [2];
            if (this.isRunning = true, this.setUser(t), r = this.doFlags(), !(null == (e = this.config.fetchOnStart) || e))
                return [3, 2];
            return [4, Promise.all([this.fetch(t), r])];
        case 1: return n.sent(), [3, 4];
        case 2: return [4, r];
        case 3: n.sent(), n.label = 4;
        case 4: return this.config.pollOnStart && this.poller.start(), [2];
    } }); }); }; t.prototype.stop = function () { if (this.isRunning) {
        (this.poller.stop(), this.isRunning = false);
    } }; t.prototype.fetch = function (t, e) { undefined === t && (t = this.user); return tU(this, undefined, undefined, function () { return tB(this, function (r) { switch (r.label) {
        case 0: this.setUser(t || {}), r.label = 1;
        case 1: return r.trys.push([1, 3, , 4]), [4, this.fetchInternal(t, this.config.fetchTimeoutMillis, this.config.retryFetchOnFailure, e)];
        case 2: return r.sent(), [3, 4];
        case 3: return console.error(r.sent()), [3, 4];
        case 4: return [2, this];
    } }); }); }; t.prototype.variant = function (t, e) { if (!this.apiKey)
        return { value: undefined }; var r, n, i = this.variantAndSource(t, e); this.config.automaticExposureTracking && this.exposureInternal(t, i); this.debug("[Experiment] variant for ".concat(t, " is ").concat((null == (r = i.variant) ? undefined : r.key) || (null == (n = i.variant) ? undefined : n.value))); return i.variant || {}; }; t.prototype.exposure = function (t) { var e = this.variantAndSource(t); this.exposureInternal(t, e); }; t.prototype.all = function () { if (!this.apiKey)
        return {}; var t = this.evaluate(); for (var e in t)
        tY(this.flags.get(e)) || delete t[e]; return tT(tT(tT({}, this.secondaryVariants()), this.sourceVariants()), t); }; t.prototype.clear = function () { this.variants.clear(); try {
        this.variants.store();
    }
    catch (t) { } }; t.prototype.getUser = function () { if (!this.user)
        return this.user; if (null == (t = this.user) || !t.user_properties)
        return tT({}, this.user); var t, e = tT({}, this.user.user_properties); return tT(tT({}, this.user), { user_properties: e }); }; t.prototype.setUser = function (t) { var e; if (!t) {
        this.user = null;
        return;
    } if (null == (e = this.user) ? undefined : e.user_properties) {
        var r = tT({}, t.user_properties);
        this.user = tT(tT({}, t), { user_properties: r });
    }
    else
        this.user = tT({}, t); }; t.prototype.getUserProvider = function () { return this.userProvider; }; t.prototype.setUserProvider = function (t) { this.userProvider = t; return this; }; t.prototype.mergeInitialFlagsWithStorage = function () { var t = this; if (this.config.initialFlags) {
        JSON.parse(this.config.initialFlags).forEach(function (e) { t.flags.get(e.key) || t.flags.put(e.key, e); });
    } }; t.prototype.evaluate = function (t) { var e, r, n = this.addContext(this.user), i = Q(this.flags.getAll(), t), o = t0(n), a = this.engine.evaluate(o, i), s = {}; try {
        for (var u = tR(Object.keys(a)), l = u.next(); !l.done; l = u.next()) {
            var c = l.value;
            s[c] = t2(a[c]);
        }
    }
    catch (t) {
        e = { error: t };
    }
    finally {
        try {
            if (l && !l.done && (r = u.return)) {
                r.call(u);
            }
        }
        finally {
            if (e)
                throw e.error;
        }
    } return s; }; t.prototype.variantAndSource = function (t, e) { var r = {}; this.config.source === i.LocalStorage ? r = this.localStorageVariantAndSource(t, e) : this.config.source === i.InitialVariants && (r = this.initialVariantsVariantAndSource(t, e)); var n = this.flags.get(t); (tY(n) || !r.variant && n) && (r = this.localEvaluationVariantAndSource(t, n, e)); return r; }; t.prototype.localEvaluationVariantAndSource = function (t, e, r) { var n, i = {}, a = this.evaluate([e.key])[t], s = o.LocalEvaluation, u = null == (n = null == a ? undefined : a.metadata) ? undefined : n.default; if (!tZ(a) && !u)
        return { variant: t1(a), source: s, hasDefaultVariant: false }; if (u && (i = { variant: t1(a), source: s, hasDefaultVariant: true }), !tZ(r))
        return { variant: t1(r), source: o.FallbackInline, hasDefaultVariant: i.hasDefaultVariant }; var l = this.config.initialVariants[t]; if (!tZ(l))
        return { variant: t1(l), source: o.SecondaryInitialVariants, hasDefaultVariant: i.hasDefaultVariant }; var c = t1(this.config.fallbackVariant), f = { variant: c, source: o.FallbackConfig, hasDefaultVariant: i.hasDefaultVariant }; return tX(c) ? i : f; }; t.prototype.localStorageVariantAndSource = function (t, e) { var r, n = {}, i = this.variants.get(t), a = null == (r = null == i ? undefined : i.metadata) ? undefined : r.default; if (!tZ(i) && !a)
        return { variant: t1(i), source: o.LocalStorage, hasDefaultVariant: false }; if (a && (n = { variant: t1(i), source: o.LocalStorage, hasDefaultVariant: true }), !tZ(e))
        return { variant: t1(e), source: o.FallbackInline, hasDefaultVariant: n.hasDefaultVariant }; var s = this.config.initialVariants[t]; if (!tZ(s))
        return { variant: t1(s), source: o.SecondaryInitialVariants, hasDefaultVariant: n.hasDefaultVariant }; var u = t1(this.config.fallbackVariant), l = { variant: u, source: o.FallbackConfig, hasDefaultVariant: n.hasDefaultVariant }; return tX(u) ? n : l; }; t.prototype.initialVariantsVariantAndSource = function (t, e) { var r, n = {}, i = this.config.initialVariants[t]; if (!tZ(i))
        return { variant: t1(i), source: o.InitialVariants, hasDefaultVariant: false }; var a = this.variants.get(t), s = null == (r = null == a ? undefined : a.metadata) ? undefined : r.default; if (!tZ(a) && !s)
        return { variant: t1(a), source: o.LocalStorage, hasDefaultVariant: false }; if (s && (n = { variant: t1(a), source: o.LocalStorage, hasDefaultVariant: true }), !tZ(e))
        return { variant: t1(e), source: o.FallbackInline, hasDefaultVariant: n.hasDefaultVariant }; var u = t1(this.config.fallbackVariant), l = { variant: u, source: o.FallbackConfig, hasDefaultVariant: n.hasDefaultVariant }; return tX(u) ? n : l; }; t.prototype.fetchInternal = function (t, e, r, n) { return tU(this, undefined, undefined, function () { var i, o; return tB(this, function (a) { switch (a.label) {
        case 0:
            if (!this.apiKey)
                throw Error("Experiment API key is empty");
            this.debug("[Experiment] Fetch all: retry=".concat(r)), r && this.stopRetries(), a.label = 1;
        case 1: return a.trys.push([1, 4, , 5]), [4, this.doFetch(t, e, n)];
        case 2: return i = a.sent(), [4, this.storeVariants(i, n)];
        case 3: return a.sent(), [2, i];
        case 4: throw o = a.sent(), r && this.shouldRetryFetch(o) && this.startRetries(t, n), o;
        case 5: return [2];
    } }); }); }; t.prototype.doFetch = function (t, e, r) { return tU(this, undefined, undefined, function () { var n, i, o, a, s, u, l; return tB(this, function (c) { switch (c.label) {
        case 0: return [4, this.addContextOrWait(t, 1e4)];
        case 1: return t = c.sent(), this.debug("[Experiment] Fetch variants for user: ", t), [4, this.evaluationApi.getVariants(t, { timeoutMillis: e, flagKeys: null == r ? undefined : r.flagKeys })];
        case 2:
            n = c.sent(), i = {};
            try {
                for (a = (o = tR(Object.keys(n))).next(); !a.done; a = o.next())
                    i[s = a.value] = t2(n[s]);
            }
            catch (t) {
                u = { error: t };
            }
            finally {
                try {
                    if (a && !a.done && (l = o.return)) {
                        l.call(o);
                    }
                }
                finally {
                    if (u)
                        throw u.error;
                }
            }
            return this.debug("[Experiment] Received variants: ", i), [2, i];
    } }); }); }; t.prototype.doFlags = function () { return tU(this, undefined, undefined, function () { var t; return tB(this, function (e) { switch (e.label) {
        case 0: return [4, this.flagApi.getFlags({ libraryName: "experiment-js-client", libraryVersion: tF, timeoutMillis: this.config.fetchTimeoutMillis })];
        case 1:
            t = e.sent(), this.flags.clear(), this.flags.putAll(t);
            try {
                this.flags.store();
            }
            catch (t) { }
            return this.mergeInitialFlagsWithStorage(), [2];
    } }); }); }; t.prototype.storeVariants = function (t, e) { return tU(this, undefined, undefined, function () { var r, n, i, o; return tB(this, function (a) { for (o in 0 === (r = e && e.flagKeys ? e.flagKeys : []).length && this.variants.clear(), n = function (e) { r = r.filter(function (t) { return t !== e; }); i.variants.put(e, t[e]); }, i = this, t)
        n(o); for (o in r)
        this.variants.remove(o); try {
        this.variants.store();
    }
    catch (t) { } this.debug("[Experiment] Stored variants: ", t); return [2]; }); }); }; t.prototype.startRetries = function (t, e) { return tU(this, undefined, undefined, function () { var r = this; return tB(this, function (n) { this.debug("[Experiment] Retry fetch"); this.retriesBackoff = new tQ(8, 500, 1e4, 1.5); this.retriesBackoff.start(function () { return tU(r, undefined, undefined, function () { return tB(this, function (r) { switch (r.label) {
        case 0: return [4, this.fetchInternal(t, 1e4, false, e)];
        case 1: return r.sent(), [2];
    } }); }); }); return [2]; }); }); }; t.prototype.stopRetries = function () { if (this.retriesBackoff) {
        this.retriesBackoff.cancel();
    } }; t.prototype.addContext = function (t) { var e, r, n = null == (e = this.userProvider) ? undefined : e.getUser(), i = tT(tT({}, null == t ? undefined : t.user_properties), null == n ? undefined : n.user_properties); return tT(tT(tT({ library: "experiment-js-client/".concat(tF) }, null == (r = this.userProvider) ? undefined : r.getUser()), t), { user_properties: i }); }; t.prototype.addContextOrWait = function (t, e) { return tU(this, undefined, undefined, function () { return tB(this, function (r) { switch (r.label) {
        case 0:
            if (!(this.userProvider instanceof tz) || !(this.userProvider.userProvider instanceof tD))
                return [3, 2];
            return [4, this.userProvider.userProvider.identityReady(e)];
        case 1: r.sent(), r.label = 2;
        case 2: return [2, this.addContext(t)];
    } }); }); }; t.prototype.sourceVariants = function () { return this.config.source == i.LocalStorage ? this.variants.getAll() : this.config.source == i.InitialVariants ? this.config.initialVariants : undefined; }; t.prototype.secondaryVariants = function () { return this.config.source == i.LocalStorage ? this.config.initialVariants : this.config.source == i.InitialVariants ? this.variants.getAll() : undefined; }; t.prototype.exposureInternal = function (t, e) { this.legacyExposureInternal(t, e.variant, e.source); var r, n, i, o, a, s, u = { flag_key: t }, l = tL(e.source); if (!l || e.hasDefaultVariant) {
        if ((null == (r = e.variant) ? undefined : r.expKey)) {
            (u.experiment_key = null == (n = e.variant) ? undefined : n.expKey);
        }
        var c = null == (i = e.variant) ? undefined : i.metadata;
        l || (null == c ? undefined : c.default) || ((null == (o = e.variant) ? undefined : o.key) ? u.variant = e.variant.key : (null == (a = e.variant) ? undefined : a.value) && (u.variant = e.variant.value));
        if (c) {
            (u.metadata = c);
        }
        null == (s = this.exposureTrackingProvider) || s.track(u);
    } }; t.prototype.legacyExposureInternal = function (t, e, r) { var n, i, o, a, s; if (this.analyticsProvider) {
        var u = tH(this.addContext(this.getUser()), t, e, r);
        !tL(r) && (null == e ? undefined : e.value) ? (null == e ? undefined : e.value) && (null == (a = null == (o = this.analyticsProvider) ? undefined : o.setUserProperty) || a.call(o, u), null == (s = this.analyticsProvider) || s.track(u)) : null == (i = null == (n = this.analyticsProvider) ? undefined : n.unsetUserProperty) || i.call(n, u);
    } }; t.prototype.debug = function (t) { for (var e = [], r = 1; r < arguments.length; r++)
        e[r - 1] = arguments[r]; if (this.config.debug) {
        console.debug.apply(console, function (t, e, r) { if (r || 2 == arguments.length)
            for (var n, i = 0, o = e.length; i < o; i++)
                !n && i in e || (n || (n = Array.prototype.slice.call(e, 0, i)), n[i] = e[i]); return t.concat(n || Array.prototype.slice.call(e)); }([t], function (t, e) { var r = "function" == typeof Symbol && t[Symbol.iterator]; if (!r)
            return t; var n, i, o = r.call(t), a = []; try {
            for (; (undefined === e || e-- > 0) && !(n = o.next()).done;)
                a.push(n.value);
        }
        catch (t) {
            i = { error: t };
        }
        finally {
            try {
                if (n && !n.done && (r = o.return)) {
                    r.call(o);
                }
            }
            finally {
                if (i)
                    throw i.error;
            }
        } return a; }(e), false));
    } }; t.prototype.shouldRetryFetch = function (t) { return !(t instanceof tk) || t.statusCode < 400 || t.statusCode >= 500 || 429 === t.statusCode; }; return t; }(), t8 = {}, t4 = function (t, e) { var r = (null == e ? undefined : e.instanceName) || tM.instanceName, n = "".concat(r, ".").concat(t), i = y.getInstance(r); !t8[n] && (e = tT({ userProvider: new tz(i.applicationContextProvider, new tD(i.identityStore)), exposureTrackingProvider: new tq(i.eventBridge) }, e), t8[n] = new t5(t, e), e.automaticFetchOnAmplitudeIdentityChange && i.identityStore.addIdentityListener(function () { t8[n].fetch(); })); return t8[n]; };
    function t9() { }
    t9.prototype.getUser = function () { return {}; };
    t9.prototype.start = function (t) { return tU(this, undefined, undefined, function () { return tB(this, function (t) { return [2]; }); }); };
    t9.prototype.stop = function () { };
    t9.prototype.setUser = function (t) { };
    t9.prototype.fetch = function (t) { return tU(this, undefined, undefined, function () { return tB(this, function (t) { return [2, this]; }); }); };
    t9.prototype.getUserProvider = function () { return null; };
    t9.prototype.setUserProvider = function (t) { return this; };
    t9.prototype.variant = function (t, e) { return tM.fallbackVariant; };
    t9.prototype.all = function () { return {}; };
    t9.prototype.clear = function () { };
    t9.prototype.exposure = function (t) { };
    var t7 = t.i(397884), et = t.i(849556);
    let ee = ["age", "cf-cache-status", "cf-mitigated", "cf-ray", "content-encoding", "content-length", "content-type", "server"];
    class er extends Error {
        constructor(t) { super(`${et.AMPLITUDE_INVALID_JSON_RESPONSE_MESSAGE} (status=${t})`); this.name = "AmplitudeInvalidJsonResponseError"; }
    }
    let en = function (t, e = (...t) => fetch(...t)) { let r = 0, n = 0; return { async request(i, o, a, s, u) { let l, c = Date.now(), f = async () => { let u = await e(i, { body: s, headers: a, method: o }), l = await u.text(); if (200 === u.status)
            try {
                JSON.parse(l);
            }
            catch (a) {
                let e = function (t) { try {
                    return new URL(t, window.location.href).pathname;
                }
                catch {
                    return "unparseable-url";
                } }(i);
                if (r < 5) {
                    var f;
                    r += 1;
                    t.warn("Amplitude Experiment response was not valid JSON", { ctx: JSON.stringify({ bodyLength: l.length, bodyPrefix: e.endsWith("/sdk/v2/flags") ? l.slice(0, 256) : undefined, documentVisibility: document.visibilityState, durationMs: Date.now() - c, method: o, online: navigator.onLine, parseError: a instanceof Error ? a.message : String(a), redirected: u.redirected, responseHeaders: (f = u.headers, Object.fromEntries(ee.flatMap(t => { let e = f.get(t); return null === e ? [] : [[t, e]]; }))), responseType: u.type, status: u.status, suppressedBeforeThis: n, urlPath: e }) });
                    t.flush();
                }
                else
                    n += 1;
                throw new er(u.status);
            } return { body: l, status: u.status }; }; if (null == u || u <= 0)
            return f(); let h = new Promise((t, e) => { l = setTimeout(() => { e(Error(`Request timeout after ${u} milliseconds`)); }, u); }); try {
            return await Promise.race([f(), h]);
        }
        finally {
            clearTimeout(l);
        } } }; }((0, t7.createLogger)("amplitude-experiment"));
    var ei = t.i(117944);
    let eo = (0, u.createContext)({ csrVariantsState: "loading", experimentContext: undefined, setCsrVariantsState: () => undefined });
    t.s(["AmplitudeExperimentationContext", 0, eo, "AmplitudeExperimentationProvider", 0, ({ children: t, ssrVariantsAndDeviceId: e }) => { let r, [n, o] = (0, u.useState)("loading"), l = "client-IHIGOfyYnCyor7rUmIiXIGezFHGmcMgY", c = { flagsServerUrl: "https://brilliant.org/process/experiments", serverUrl: "https://brilliant.org/process/experiments" }, f = e?.variants; (0, ei.isClient)() && !a.default.env.STORYBOOK ? r = f ? t4(l, { ...c, automaticExposureTracking: false, automaticFetchOnAmplitudeIdentityChange: true, fetchTimeoutMillis: 2e3, httpClient: en, initialVariants: f, source: i.InitialVariants }) : t4(l, { ...c, automaticExposureTracking: false, automaticFetchOnAmplitudeIdentityChange: true, fetchTimeoutMillis: 2e3, httpClient: en }) : f && (r = new t5(l, { ...c, automaticExposureTracking: false, automaticFetchOnAmplitudeIdentityChange: true, fetchTimeoutMillis: 100, initialVariants: f, retryFetchOnFailure: false, source: i.InitialVariants })); let h = (0, u.useMemo)(() => ({ csrVariantsState: n, experimentContext: r, setCsrVariantsState: o, ssrVariantsAndDeviceId: e }), [r, n, o, e]); return (0, s.jsx)(eo.Provider, { value: h, children: t }); }], 907287);
    t.s(["EXPERIMENTS", 0, { olw_daily_lesson_plan_11_2026: { key: "olw_daily_lesson_plan_11_2026", variants: ["control", "treatment_a", "treatment_b"] }, gtm_lohp_above_fold_11_2026: { key: "gtm_lohp_above_fold_11_2026", variants: ["control", "experiment_a", "experiment_b"] }, out_mature_limited_time_discount_09_2026: { key: "out_mature_limited_time_discount_09_2026", variants: ["control", "treatment", "treatment_a", "treatment_b"] }, enable_native_audio_bridge: { key: "enable_native_audio_bridge", variants: ["on"] }, enable_individual_dashboard: { key: "enable_individual_dashboard", variants: ["on"] }, gww_post_checkout_survey_v2_07_2026: { key: "gww_post_checkout_survey_v2_07_2026", variants: ["control", "treatment"] }, il_tutor_connection_status_08_2026: { key: "il_tutor_connection_status_08_2026", variants: ["on"] }, il_tutor_ephemeral_actions_09_2026: { key: "il_tutor_ephemeral_actions_09_2026", variants: ["control", "on"] }, ol_router_koji_opening_chips_11_2026: { key: "ol_router_koji_opening_chips_11_2026", variants: ["control", "treatment"] }, ol_router_koji_native_audio_09_2026: { key: "ol_router_koji_native_audio_09_2026", variants: ["control", "treatment"] }, out_all_plans_paywall_09_2026: { key: "out_all_plans_paywall_09_2026", variants: ["control", "treatment", "treatment_b", "treatment_c"] }, out_all_plans_paywall_mature_09_2026: { key: "out_all_plans_paywall_mature_09_2026", variants: ["control", "treatment", "treatment_b", "treatment_c"] }, olw_nux_price_10_2026: { key: "olw_nux_price_10_2026", variants: ["control", "treatment"] }, olw_lesson_exit_survey_10_2026: { key: "olw_lesson_exit_survey_10_2026", variants: ["control", "treatment_a", "treatment_b"] }, olw_rux_price_10_2026: { key: "olw_rux_price_10_2026", variants: ["control", "treatment"] }, olw_nux_plan_for_all_11_2026: { key: "olw_nux_plan_for_all_11_2026", variants: ["control", "treatment"] }, olw_shorter_paywall_11_2026: { key: "olw_shorter_paywall_11_2026", variants: ["control", "treatment"] }, olw_direct_paywall_copy_11_2026: { key: "olw_direct_paywall_copy_11_2026", variants: ["control", "treatment"] }, il__enable_assessment_scratchpad: { key: "il__enable_assessment_scratchpad", variants: ["control", "treatment"] } }], 45991);
};
