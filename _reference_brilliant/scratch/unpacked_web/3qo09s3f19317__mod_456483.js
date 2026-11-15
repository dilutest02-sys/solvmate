// Chunk: 3qo09s3f19317.js
// Module IDs: 456483, 665116, 782330, 608092, 508320, 590057, 907348
const moduleFactory = e => {
    "use strict";
    let t;
    var n, r, i, o, s, a, u, c, l, d, f, p, h, v, g, _, m, y, b, w, E, S, T, I, k, A, P, O, C, R, x, L = e.i(165807);
    (n = _ || (_ = {}))[n.None = 0] = "None";
    n[n.Error = 1] = "Error";
    n[n.Warn = 2] = "Warn";
    n[n.Verbose = 3] = "Verbose";
    n[n.Debug = 4] = "Debug";
    var N = function (e) { return function () { var t = (0, L.__assign)({}, e.config); return { logger: t.loggerProvider, logLevel: t.logLevel }; }; }, U = function (e, t) { var n, r; t = (t = t.replace(/\[(\w+)\]/g, ".$1")).replace(/^\./, ""); try {
        for (var i = (0, L.__values)(t.split(".")), o = i.next(); !o.done; o = i.next()) {
            var s = o.value;
            if (!(s in e))
                return;
            e = e[s];
        }
    }
    catch (e) {
        n = { error: e };
    }
    finally {
        try {
            if (o && !o.done && (r = i.return)) {
                r.call(i);
            }
        }
        finally {
            if (n)
                throw n.error;
        }
    } return e; }, D = function (e, t) { return function () { var n, r, i = {}; try {
        for (var o = (0, L.__values)(t), s = o.next(); !s.done; s = o.next()) {
            var a = s.value;
            i[a] = U(e, a);
        }
    }
    catch (e) {
        n = { error: e };
    }
    finally {
        try {
            if (s && !s.done && (r = o.return)) {
                r.call(o);
            }
        }
        finally {
            if (n)
                throw n.error;
        }
    } return i; }; }, q = function (e, t, n, r, i) { undefined === i && (i = null); return function () { for (var o = [], s = 0; s < arguments.length; s++)
        o[s] = arguments[s]; var a = n(), u = a.logger, c = a.logLevel; if (c && c < _.Debug || !c || !u)
        return e.apply(i, o); var l = { type: "invoke public method", name: t, args: o, stacktrace: (Error().stack || "").split("\n").slice(3).map(function (e) { return e.trim(); }), time: { start: new Date().toISOString() }, states: {} }; if (r && l.states) {
        (l.states.before = r());
    } var d = e.apply(i, o); d && d.promise ? d.promise.then(function () { if (r && l.states) {
        (l.states.after = r());
    } if (l.time) {
        (l.time.end = new Date().toISOString());
    } u.debug(JSON.stringify(l, null, 2)); }) : (r && l.states && (l.states.after = r()), l.time && (l.time.end = new Date().toISOString()), u.debug(JSON.stringify(l, null, 2))); return d; }; };
    (r = m || (m = {})).SET = "$set";
    r.SET_ONCE = "$setOnce";
    r.ADD = "$add";
    r.APPEND = "$append";
    r.PREPEND = "$prepend";
    r.REMOVE = "$remove";
    r.PREINSERT = "$preInsert";
    r.POSTINSERT = "$postInsert";
    r.UNSET = "$unset";
    r.CLEAR_ALL = "$clearAll";
    (i = y || (y = {})).IDENTIFY = "$identify";
    i.GROUP_IDENTIFY = "$groupidentify";
    i.REVENUE = "revenue_amount";
    var j = "".concat("AMP", "_unsent"), M = "$default_instance", F = "https://api2.amplitude.com/2/httpapi", $ = "dclid", V = "fbclid", z = "gbraid", K = "gclid", B = "ko_click_id", W = "li_fat_id", H = "msclkid", Y = "rtd_cid", J = "ttclid", G = "twclid", Q = "wbraid", Z = { utm_campaign: undefined, utm_content: undefined, utm_id: undefined, utm_medium: undefined, utm_source: undefined, utm_term: undefined, referrer: undefined, referring_domain: undefined, dclid: undefined, gbraid: undefined, gclid: undefined, fbclid: undefined, ko_click_id: undefined, li_fat_id: undefined, msclkid: undefined, rtd_cid: undefined, ttclid: undefined, twclid: undefined, wbraid: undefined }, X = function (e) { if (Object.keys(e).length > 1e3)
        return false; for (var t in e) {
        var n = e[t];
        if (!ee(t, n))
            return false;
    } return true; }, ee = function (e, t) { var n, r; if ("string" != typeof e)
        return false; if (Array.isArray(t)) {
        var i = true;
        try {
            for (var o = (0, L.__values)(t), s = o.next(); !s.done; s = o.next()) {
                var a = s.value;
                if (Array.isArray(a))
                    return false;
                if ("object" == typeof a)
                    i = i && X(a);
                else if (!["number", "string"].includes(typeof a))
                    return false;
                if (!i)
                    return false;
            }
        }
        catch (e) {
            n = { error: e };
        }
        finally {
            try {
                if (s && !s.done && (r = o.return)) {
                    r.call(o);
                }
            }
            finally {
                if (n)
                    throw n.error;
            }
        }
    }
    else if (null == t)
        return false;
    else if ("object" == typeof t)
        return X(t);
    else if (!["number", "string", "boolean"].includes(typeof t))
        return false; return true; }, et = function () { function e() { this._propertySet = new Set; this._properties = {}; } e.prototype.getUserProperties = function () { return (0, L.__assign)({}, this._properties); }; e.prototype.set = function (e, t) { this._safeSet(b.SET, e, t); return this; }; e.prototype.setOnce = function (e, t) { this._safeSet(b.SET_ONCE, e, t); return this; }; e.prototype.append = function (e, t) { this._safeSet(b.APPEND, e, t); return this; }; e.prototype.prepend = function (e, t) { this._safeSet(b.PREPEND, e, t); return this; }; e.prototype.postInsert = function (e, t) { this._safeSet(b.POSTINSERT, e, t); return this; }; e.prototype.preInsert = function (e, t) { this._safeSet(b.PREINSERT, e, t); return this; }; e.prototype.remove = function (e, t) { this._safeSet(b.REMOVE, e, t); return this; }; e.prototype.add = function (e, t) { this._safeSet(b.ADD, e, t); return this; }; e.prototype.unset = function (e) { this._safeSet(b.UNSET, e, "-"); return this; }; e.prototype.clearAll = function () { this._properties = {}; this._properties[b.CLEAR_ALL] = "-"; return this; }; e.prototype._safeSet = function (e, t, n) { if (this._validate(e, t, n)) {
        var r = this._properties[e];
        undefined === r && (r = {}, this._properties[e] = r);
        r[t] = n;
        this._propertySet.add(t);
        return true;
    } return false; }; e.prototype._validate = function (e, t, n) { return !(undefined !== this._properties[b.CLEAR_ALL] || this._propertySet.has(t)) && (e === b.ADD ? "number" == typeof n : e === b.UNSET || e === b.REMOVE || ee(t, n)); }; return e; }();
    (o = b || (b = {})).SET = "$set";
    o.SET_ONCE = "$setOnce";
    o.ADD = "$add";
    o.APPEND = "$append";
    o.PREPEND = "$prepend";
    o.REMOVE = "$remove";
    o.PREINSERT = "$preInsert";
    o.POSTINSERT = "$postInsert";
    o.UNSET = "$unset";
    o.CLEAR_ALL = "$clearAll";
    var en = [b.CLEAR_ALL, b.UNSET, b.SET, b.SET_ONCE, b.ADD, b.APPEND, b.PREPEND, b.PREINSERT, b.POSTINSERT, b.REMOVE];
    e.s(["Identify", 0, et, "OrderedIdentifyOperations", 0, en], 665116);
    (s = w || (w = {})).Unknown = "unknown";
    s.Skipped = "skipped";
    s.Success = "success";
    s.RateLimit = "rate_limit";
    s.PayloadTooLarge = "payload_too_large";
    s.Invalid = "invalid";
    s.Failed = "failed";
    s.Timeout = "Timeout";
    s.SystemError = "SystemError";
    var er = function (e, t, n) { undefined === t && (t = 0); undefined === n && (n = w.Unknown); return { event: e, code: t, message: n }; }, ei = function () { var t = "ampIntegrationContext"; return "u" > typeof globalThis && undefined !== globalThis[t] ? globalThis[t] : "u" > typeof globalThis ? globalThis : "u" > typeof window ? window : "u" > typeof self ? self : e.g; }, eo = (0, L.__spreadArray)([], (0, L.__read)(Array(256).keys()), false).map(function (e) { return e.toString(16).padStart(2, "0"); }), es = function (e) { var t, n = ei(); if (!(null == (t = null == n ? undefined : n.crypto) ? undefined : t.getRandomValues))
        return e ? (e ^ 16 * Math.random() >> e / 4).toString(16) : (String(1e7) + String(-1e3) + String(-4e3) + String(-8e3) + String(-1e11)).replace(/[018]/g, es); var r = n.crypto.getRandomValues(new Uint8Array(16)); r[6] = 15 & r[6] | 64; r[8] = 63 & r[8] | 128; return (0, L.__spreadArray)([], (0, L.__read)(r.entries()), false).map(function (e) { var t = (0, L.__read)(e, 2), n = t[0], r = t[1]; return [4, 6, 8, 10].includes(n) ? "-".concat(eo[r]) : eo[r]; }).join(""); }, ea = function () { function e(e) { this.client = e; this.queue = []; this.applying = false; this.plugins = []; } e.prototype.register = function (e, t) { var n, r; return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (i) { switch (i.label) {
        case 0:
            if (this.plugins.some(function (t) { return t.name === e.name; }))
                return this.loggerProvider.warn("Plugin with name ".concat(e.name, " already exists, skipping registration")), [2];
            return undefined === e.name && (e.name = es(), this.loggerProvider.warn("Plugin name is undefined. \n      Generating a random UUID for plugin name: ".concat(e.name, ". \n      Set a name for the plugin to prevent it from being added multiple times."))), e.type = null != (n = e.type) ? n : "enrichment", [4, null == (r = e.setup) ? undefined : r.call(e, t, this.client)];
        case 1: return i.sent(), this.plugins.push(e), [2];
    } }); }); }; e.prototype.deregister = function (e, t) { var n; return (0, L.__awaiter)(this, undefined, undefined, function () { var r, i; return (0, L.__generator)(this, function (o) { switch (o.label) {
        case 0:
            if (-1 === (r = this.plugins.findIndex(function (t) { return t.name === e; })))
                return t.loggerProvider.warn("Plugin with name ".concat(e, " does not exist, skipping deregistration")), [2];
            return i = this.plugins[r], this.plugins.splice(r, 1), [4, null == (n = i.teardown) ? undefined : n.call(i)];
        case 1: return o.sent(), [2];
    } }); }); }; e.prototype.reset = function (e) { this.applying = false; this.plugins.map(function (e) { var t; return null == (t = e.teardown) ? undefined : t.call(e); }); this.plugins = []; this.client = e; }; e.prototype.push = function (e) { var t = this; return new Promise(function (n) { t.queue.push([e, n]); t.scheduleApply(0); }); }; e.prototype.scheduleApply = function (e) { var t = this; this.applying || (this.applying = true, setTimeout(function () { t.apply(t.queue.shift()).then(function () { t.applying = false; if (t.queue.length > 0) {
        t.scheduleApply(0);
    } }); }, e)); }; e.prototype.apply = function (e) { return (0, L.__awaiter)(this, undefined, undefined, function () { var t, n, r, i, o, s, a, u, c, l, d, f, p, h, v; return (0, L.__generator)(this, function (g) { switch (g.label) {
        case 0:
            if (!e)
                return [2];
            t = (0, L.__read)(e, 1)[0], n = (0, L.__read)(e, 2)[1], this.loggerProvider.log("Timeline.apply: Initial event", t), r = this.plugins.filter(function (e) { return "before" === e.type; }), g.label = 1;
        case 1: g.trys.push([1, 6, 7, 8]), o = (i = (0, L.__values)(r)).next(), g.label = 2;
        case 2:
            if (o.done)
                return [3, 5];
            if (!(s = o.value).execute)
                return [3, 4];
            return [4, s.execute((0, L.__assign)({}, t))];
        case 3:
            if (null === (a = g.sent()))
                return this.loggerProvider.log("Timeline.apply: Event filtered out by before plugin '".concat(String(s.name), "', event: ").concat(JSON.stringify(t))), n({ event: t, code: 0, message: "" }), [2];
            t = a, this.loggerProvider.log("Timeline.apply: Event after before plugin '".concat(String(s.name), "', event: ").concat(JSON.stringify(t))), g.label = 4;
        case 4: return o = i.next(), [3, 2];
        case 5: return [3, 8];
        case 6: return f = { error: g.sent() }, [3, 8];
        case 7:
            try {
                if (o && !o.done && (p = i.return)) {
                    p.call(i);
                }
            }
            finally {
                if (f)
                    throw f.error;
            }
            return [7];
        case 8: u = this.plugins.filter(function (e) { return "enrichment" === e.type || undefined === e.type; }), g.label = 9;
        case 9: g.trys.push([9, 14, 15, 16]), l = (c = (0, L.__values)(u)).next(), g.label = 10;
        case 10:
            if (l.done)
                return [3, 13];
            if (!(s = l.value).execute)
                return [3, 12];
            return [4, s.execute((0, L.__assign)({}, t))];
        case 11:
            if (null === (a = g.sent()))
                return this.loggerProvider.log("Timeline.apply: Event filtered out by enrichment plugin '".concat(String(s.name), "', event: ").concat(JSON.stringify(t))), n({ event: t, code: 0, message: "" }), [2];
            t = a, this.loggerProvider.log("Timeline.apply: Event after enrichment plugin '".concat(String(s.name), "', event: ").concat(JSON.stringify(t))), g.label = 12;
        case 12: return l = c.next(), [3, 10];
        case 13: return [3, 16];
        case 14: return h = { error: g.sent() }, [3, 16];
        case 15:
            try {
                if (l && !l.done && (v = c.return)) {
                    v.call(c);
                }
            }
            finally {
                if (h)
                    throw h.error;
            }
            return [7];
        case 16: return d = this.plugins.filter(function (e) { return "destination" === e.type; }), this.loggerProvider.log("Timeline.apply: Final event before destinations, event: ".concat(JSON.stringify(t))), Promise.all(d.map(function (e) { var n = (0, L.__assign)({}, t); return e.execute(n).catch(function (e) { return er(n, 0, String(e)); }); })).then(function (e) { var r = (0, L.__read)(e, 1)[0] || er(t, 100, "Event not tracked, no destination plugins on the instance"); n(r); }), [2];
    } }); }); }; e.prototype.flush = function () { return (0, L.__awaiter)(this, undefined, undefined, function () { var e, t = this; return (0, L.__generator)(this, function (n) { switch (n.label) {
        case 0: return e = this.queue, this.queue = [], [4, Promise.all(e.map(function (e) { return t.apply(e); }))];
        case 1: return n.sent(), [4, Promise.all(this.plugins.filter(function (e) { return "destination" === e.type; }).map(function (e) { return e.flush && e.flush(); }))];
        case 2: return n.sent(), [2];
    } }); }); }; e.prototype.onIdentityChanged = function (e) { this.plugins.forEach(function (t) { var n; null == (n = t.onIdentityChanged) || n.call(t, e); }); }; e.prototype.onSessionIdChanged = function (e) { this.plugins.forEach(function (t) { var n; null == (n = t.onSessionIdChanged) || n.call(t, e); }); }; e.prototype.onOptOutChanged = function (e) { this.plugins.forEach(function (t) { var n; null == (n = t.onOptOutChanged) || n.call(t, e); }); }; return e; }(), eu = function (e, t) { return (0, L.__assign)((0, L.__assign)({}, t), { event_type: y.IDENTIFY, user_properties: e.getUserProperties() }); }, ec = function (e, t, n, r) { var i; return (0, L.__assign)((0, L.__assign)({}, r), { event_type: y.GROUP_IDENTIFY, group_properties: n.getUserProperties(), groups: ((i = {})[e] = t, i) }); }, el = function (e, t, n) { var r, i = new et; i.set(e, t); return (0, L.__assign)((0, L.__assign)({}, n), { event_type: y.IDENTIFY, user_properties: i.getUserProperties(), groups: ((r = {})[e] = t, r) }); }, ed = function (e) { return { promise: e || Promise.resolve() }; }, ef = function () { function e(e) { if (undefined === e) {
        (e = "$default");
    } this.initializing = false; this.isReady = false; this.q = []; this.dispatchQ = []; this.logEvent = this.track.bind(this); this.timeline = new ea(this); this.name = e; } e.prototype._init = function (e) { return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { switch (t.label) {
        case 0: return this.config = e, this.timeline.reset(this), this.timeline.loggerProvider = this.config.loggerProvider, [4, this.runQueuedFunctions("q")];
        case 1: return t.sent(), this.isReady = true, [2];
    } }); }); }; e.prototype.runQueuedFunctions = function (e) { return (0, L.__awaiter)(this, undefined, undefined, function () { var t, n, r, i, o, s; return (0, L.__generator)(this, function (a) { switch (a.label) {
        case 0: t = this[e], this[e] = [], a.label = 1;
        case 1: a.trys.push([1, 8, 9, 10]), r = (n = (0, L.__values)(t)).next(), a.label = 2;
        case 2:
            if (r.done)
                return [3, 7];
            if (!((i = (0, r.value)()) && "promise" in i))
                return [3, 4];
            return [4, i.promise];
        case 3: return a.sent(), [3, 6];
        case 4: return [4, i];
        case 5: a.sent(), a.label = 6;
        case 6: return r = n.next(), [3, 2];
        case 7: return [3, 10];
        case 8: return o = { error: a.sent() }, [3, 10];
        case 9:
            try {
                if (r && !r.done && (s = n.return)) {
                    s.call(n);
                }
            }
            finally {
                if (o)
                    throw o.error;
            }
            return [7];
        case 10:
            if (!this[e].length)
                return [3, 12];
            return [4, this.runQueuedFunctions(e)];
        case 11: a.sent(), a.label = 12;
        case 12: return [2];
    } }); }); }; e.prototype.track = function (e, t, n) { var r = (0, L.__assign)((0, L.__assign)((0, L.__assign)({}, "string" == typeof e ? { event_type: e } : e), n), t && { event_properties: t }); return ed(this.dispatch(r)); }; e.prototype.identify = function (e, t) { var n = eu(e, t); return ed(this.dispatch(n)); }; e.prototype.groupIdentify = function (e, t, n, r) { var i = ec(e, t, n, r); return ed(this.dispatch(i)); }; e.prototype.setGroup = function (e, t, n) { var r = el(e, t, n); return ed(this.dispatch(r)); }; e.prototype.revenue = function (e, t) { var n = (0, L.__assign)((0, L.__assign)({}, t), { event_type: y.REVENUE, event_properties: e.getEventProperties() }); return ed(this.dispatch(n)); }; e.prototype.add = function (e) { return this.isReady ? this._addPlugin(e) : (this.q.push(this._addPlugin.bind(this, e)), ed()); }; e.prototype._addPlugin = function (e) { return ed(this.timeline.register(e, this.config)); }; e.prototype.remove = function (e) { return this.isReady ? this._removePlugin(e) : (this.q.push(this._removePlugin.bind(this, e)), ed()); }; e.prototype._removePlugin = function (e) { return ed(this.timeline.deregister(e, this.config)); }; e.prototype.dispatchWithCallback = function (e, t) { if (!this.isReady)
        return t(er(e, 0, "Client not initialized")); this.process(e).then(t); }; e.prototype.dispatch = function (e) { return (0, L.__awaiter)(this, undefined, undefined, function () { var t = this; return (0, L.__generator)(this, function (n) { return this.isReady ? [2, this.process(e)] : [2, new Promise(function (n) { t.dispatchQ.push(t.dispatchWithCallback.bind(t, e, n)); })]; }); }); }; e.prototype.getOperationAppliedUserProperties = function (e) { var t = {}; if (undefined === e)
        return t; var n = {}; Object.keys(e).forEach(function (t) { Object.values(m).includes(t) || (n[t] = e[t]); }); en.forEach(function (n) { if (Object.keys(e).includes(n)) {
        var r = e[n];
        switch (n) {
            case m.CLEAR_ALL:
                Object.keys(t).forEach(function (e) { delete t[e]; });
                break;
            case m.UNSET:
                Object.keys(r).forEach(function (e) { delete t[e]; });
                break;
            case m.SET: Object.assign(t, r);
        }
    } }); Object.assign(t, n); return t; }; e.prototype.process = function (e) { return (0, L.__awaiter)(this, undefined, undefined, function () { var t, n, r; return (0, L.__generator)(this, function (i) { switch (i.label) {
        case 0:
            if (i.trys.push([0, 2, , 3]), this.config.optOut)
                return [2, er(e, 0, "Event skipped due to optOut config")];
            return e.event_type === y.IDENTIFY && (t = this.getOperationAppliedUserProperties(e.user_properties), this.timeline.onIdentityChanged({ userProperties: t })), [4, this.timeline.push(e)];
        case 1: return 200 === (n = i.sent()).code ? this.config.loggerProvider.log(n.message) : 100 === n.code ? this.config.loggerProvider.warn(n.message) : this.config.loggerProvider.error(n.message), [2, n];
        case 2: return r = String(i.sent()), this.config.loggerProvider.error(r), [2, n = er(e, 0, r)];
        case 3: return [2];
    } }); }); }; e.prototype.setOptOut = function (e) { this.isReady ? this._setOptOut(e) : this.q.push(this._setOptOut.bind(this, !!e)); }; e.prototype._setOptOut = function (e) { if (this.config.optOut !== e) {
        (this.timeline.onOptOutChanged(e), this.config.optOut = !!e);
    } }; e.prototype.flush = function () { return ed(this.timeline.flush()); }; e.prototype.plugin = function (e) { var t = this.timeline.plugins.find(function (t) { return t.name === e; }); return undefined === t ? void this.config.loggerProvider.debug("Cannot find plugin with name ".concat(e)) : t; }; e.prototype.plugins = function (e) { return this.timeline.plugins.filter(function (t) { return t instanceof e; }); }; return e; }(), ep = function (e, t) { var n = Math.max(t, 1); return e.reduce(function (e, t, r) { var i = Math.floor(r / n); e[i] || (e[i] = []); e[i].push(t); return e; }, []); }, eh = "Amplitude Logger ", ev = function () { function e() { this.logLevel = _.None; } e.prototype.disable = function () { this.logLevel = _.None; }; e.prototype.enable = function (e) { if (undefined === e) {
        (e = _.Warn);
    } this.logLevel = e; }; e.prototype.log = function () { for (var e = [], t = 0; t < arguments.length; t++)
        e[t] = arguments[t]; this.logLevel < _.Verbose || console.log("".concat(eh, "[Log]: ").concat(e.join(" "))); }; e.prototype.warn = function () { for (var e = [], t = 0; t < arguments.length; t++)
        e[t] = arguments[t]; this.logLevel < _.Warn || console.warn("".concat(eh, "[Warn]: ").concat(e.join(" "))); }; e.prototype.error = function () { for (var e = [], t = 0; t < arguments.length; t++)
        e[t] = arguments[t]; this.logLevel < _.Error || console.error("".concat(eh, "[Error]: ").concat(e.join(" "))); }; e.prototype.debug = function () { for (var e = [], t = 0; t < arguments.length; t++)
        e[t] = arguments[t]; this.logLevel < _.Debug || console.log("".concat(eh, "[Debug]: ").concat(e.join(" "))); }; return e; }(), eg = function () { return { flushMaxRetries: 12, flushQueueSize: 200, flushIntervalMillis: 1e4, instanceName: M, logLevel: _.Warn, loggerProvider: new ev, offline: false, optOut: false, serverUrl: F, serverZone: "US", useBatch: false }; }, e_ = function () { function e(e) { this._optOut = false; var t, n, r, i, o = eg(); this.apiKey = e.apiKey; this.flushIntervalMillis = null != (t = e.flushIntervalMillis) ? t : o.flushIntervalMillis; this.flushMaxRetries = e.flushMaxRetries || o.flushMaxRetries; this.flushQueueSize = e.flushQueueSize || o.flushQueueSize; this.instanceName = e.instanceName || o.instanceName; this.loggerProvider = e.loggerProvider || o.loggerProvider; this.logLevel = null != (n = e.logLevel) ? n : o.logLevel; this.minIdLength = e.minIdLength; this.plan = e.plan; this.ingestionMetadata = e.ingestionMetadata; this.offline = undefined !== e.offline ? e.offline : o.offline; this.optOut = null != (r = e.optOut) ? r : o.optOut; this.serverUrl = e.serverUrl; this.serverZone = e.serverZone || o.serverZone; this.storageProvider = e.storageProvider; this.transportProvider = e.transportProvider; this.useBatch = null != (i = e.useBatch) ? i : o.useBatch; this.loggerProvider.enable(this.logLevel); var s = em(e.serverUrl, e.serverZone, e.useBatch); this.serverZone = s.serverZone; this.serverUrl = s.serverUrl; } Object.defineProperty(e.prototype, "optOut", { get: function () { return this._optOut; }, set: function (e) { this._optOut = e; }, enumerable: false, configurable: true }); return e; }(), em = function (e, t, n) { if (undefined === e && (e = ""), undefined === t && (t = eg().serverZone), undefined === n && (n = eg().useBatch), e)
        return { serverUrl: e, serverZone: undefined }; var r, i = ["US", "EU"].includes(t) ? t : eg().serverZone; return { serverZone: i, serverUrl: (r = n, "EU" === i ? r ? "https://api.eu.amplitude.com/batch" : "https://api.eu.amplitude.com/2/httpapi" : r ? "https://api2.amplitude.com/batch" : F) }; }, ey = function () { function e() { this.sdk = { metrics: { histogram: {} } }; } e.prototype.recordHistogram = function (e, t) { this.sdk.metrics.histogram[e] = t; }; return e; }();
    function eb(e) { var t = ""; try {
        if ("body" in e) {
            (t = JSON.stringify(e.body, null, 2));
        }
    }
    catch (e) { } return t; }
    var ew = function () { function e() { this.name = "amplitude"; this.type = "destination"; this.retryTimeout = 1e3; this.throttleTimeout = 3e4; this.storageKey = ""; this.scheduleId = null; this.scheduledTimeout = 0; this.flushId = null; this.queue = []; } e.prototype.setup = function (e) { var t; return (0, L.__awaiter)(this, undefined, undefined, function () { var n, r = this; return (0, L.__generator)(this, function (i) { switch (i.label) {
        case 0: return this.config = e, this.storageKey = "".concat(j, "_").concat(this.config.apiKey.substring(0, 10)), [4, null == (t = this.config.storageProvider) ? undefined : t.get(this.storageKey)];
        case 1: return (n = i.sent()) && n.length > 0 && Promise.all(n.map(function (e) { return r.execute(e); })).catch(), [2, Promise.resolve(undefined)];
    } }); }); }; e.prototype.execute = function (e) { var t = this; e.insert_id || (e.insert_id = es()); return new Promise(function (n) { t.queue.push({ event: e, attempts: 0, callback: function (e) { return n(e); }, timeout: 0 }); t.schedule(t.config.flushIntervalMillis); t.saveEvents(); }); }; e.prototype.removeEventsExceedFlushMaxRetries = function (e) { var t = this; return e.filter(function (e) { e.attempts += 1; return e.attempts < t.config.flushMaxRetries || (t.fulfillRequest([e], 500, "Event rejected due to exceeded retry count"), false); }); }; e.prototype.scheduleEvents = function (e) { var t = this; e.forEach(function (e) { t.schedule(0 === e.timeout ? t.config.flushIntervalMillis : e.timeout); }); }; e.prototype.schedule = function (e) { var t = this; if (!this.config.offline && (null === this.scheduleId || this.scheduleId && e > this.scheduledTimeout)) {
        if (this.scheduleId) {
            clearTimeout(this.scheduleId);
        }
        this.scheduledTimeout = e;
        this.scheduleId = setTimeout(function () { t.queue = t.queue.map(function (e) { e.timeout = 0; return e; }); t.flush(true); }, e);
        return;
    } }; e.prototype.resetSchedule = function () { this.scheduleId = null; this.scheduledTimeout = 0; }; e.prototype.flush = function (e) { undefined === e && (e = false); return (0, L.__awaiter)(this, undefined, undefined, function () { var t, n, r = this; return (0, L.__generator)(this, function (i) { switch (i.label) {
        case 0:
            if (this.config.offline)
                return this.resetSchedule(), this.config.loggerProvider.debug("Skipping flush while offline."), [2];
            if (this.flushId)
                return this.resetSchedule(), this.config.loggerProvider.debug("Skipping flush because previous flush has not resolved."), [2];
            return this.flushId = this.scheduleId, this.resetSchedule(), t = [], n = [], this.queue.forEach(function (e) { return 0 === e.timeout ? t.push(e) : n.push(e); }), [4, ep(t, this.config.flushQueueSize).reduce(function (t, n) { return (0, L.__awaiter)(r, undefined, undefined, function () { return (0, L.__generator)(this, function (r) { switch (r.label) {
                    case 0: return [4, t];
                    case 1: return r.sent(), [4, this.send(n, e)];
                    case 2: return [2, r.sent()];
                } }); }); }, Promise.resolve())];
        case 1: return i.sent(), this.flushId = null, this.scheduleEvents(this.queue), [2];
    } }); }); }; e.prototype.send = function (e, t) { undefined === t && (t = true); return (0, L.__awaiter)(this, undefined, undefined, function () { var n, r, i, o; return (0, L.__generator)(this, function (s) { switch (s.label) {
        case 0:
            if (!this.config.apiKey)
                return [2, this.fulfillRequest(e, 400, "Event rejected due to missing API key")];
            n = { api_key: this.config.apiKey, events: e.map(function (e) { var t = e.event; t.extra; return (0, L.__rest)(t, ["extra"]); }), options: { min_id_length: this.config.minIdLength }, client_upload_time: new Date().toISOString(), request_metadata: this.config.requestMetadata }, this.config.requestMetadata = new ey, s.label = 1;
        case 1: return s.trys.push([1, 3, , 4]), r = em(this.config.serverUrl, this.config.serverZone, this.config.useBatch).serverUrl, [4, this.config.transportProvider.send(r, n)];
        case 2:
            if (null === (i = s.sent()))
                return this.fulfillRequest(e, 0, "Unexpected error occurred"), [2];
            if (!t)
                return "body" in i ? this.fulfillRequest(e, i.statusCode, "".concat(i.status, ": ").concat(eb(i))) : this.fulfillRequest(e, i.statusCode, i.status), [2];
            return this.handleResponse(i, e), [3, 4];
        case 3:
            var a;
            return o = (a = s.sent()) instanceof Error ? a.message : String(a), this.config.loggerProvider.error(o), this.handleResponse({ status: w.Failed, statusCode: 0 }, e), [3, 4];
        case 4: return [2];
    } }); }); }; e.prototype.handleResponse = function (e, t) { var n = e.status; switch (n) {
        case w.Success:
            this.handleSuccessResponse(e, t);
            break;
        case w.Invalid:
            this.handleInvalidResponse(e, t);
            break;
        case w.PayloadTooLarge:
            this.handlePayloadTooLargeResponse(e, t);
            break;
        case w.RateLimit:
            this.handleRateLimitResponse(e, t);
            break;
        default: this.config.loggerProvider.warn("{code: 0, error: \"Status '".concat(n, "' provided for ").concat(t.length, ' events"}')), this.handleOtherResponse(t);
    } }; e.prototype.handleSuccessResponse = function (e, t) { this.fulfillRequest(t, e.statusCode, "Event tracked successfully"); }; e.prototype.handleInvalidResponse = function (e, t) { var n = this; if (e.body.missingField || e.body.error.startsWith("Invalid API key"))
        return void this.fulfillRequest(t, e.statusCode, e.body.error); var r = new Set((0, L.__spreadArray)((0, L.__spreadArray)((0, L.__spreadArray)((0, L.__spreadArray)([], (0, L.__read)(Object.values(e.body.eventsWithInvalidFields)), false), (0, L.__read)(Object.values(e.body.eventsWithMissingFields)), false), (0, L.__read)(Object.values(e.body.eventsWithInvalidIdLengths)), false), (0, L.__read)(e.body.silencedEvents), false).flat()), i = t.filter(function (t, i) { return !r.has(i) || void n.fulfillRequest([t], e.statusCode, e.body.error); }); if (i.length > 0) {
        this.config.loggerProvider.warn(eb(e));
    } var o = this.removeEventsExceedFlushMaxRetries(i); this.scheduleEvents(o); }; e.prototype.handlePayloadTooLargeResponse = function (e, t) { if (1 === t.length)
        return void this.fulfillRequest(t, e.statusCode, e.body.error); this.config.loggerProvider.warn(eb(e)); this.config.flushQueueSize /= 2; var n = this.removeEventsExceedFlushMaxRetries(t); this.scheduleEvents(n); }; e.prototype.handleRateLimitResponse = function (e, t) { var n = this, r = Object.keys(e.body.exceededDailyQuotaUsers), i = Object.keys(e.body.exceededDailyQuotaDevices), o = e.body.throttledEvents, s = new Set(r), a = new Set(i), u = new Set(o), c = t.filter(function (t, r) { return t.event.user_id && s.has(t.event.user_id) || t.event.device_id && a.has(t.event.device_id) ? void n.fulfillRequest([t], e.statusCode, e.body.error) : (u.has(r) && (t.timeout = n.throttleTimeout), true); }); if (c.length > 0) {
        this.config.loggerProvider.warn(eb(e));
    } var l = this.removeEventsExceedFlushMaxRetries(c); this.scheduleEvents(l); }; e.prototype.handleOtherResponse = function (e) { var t = this, n = e.map(function (e) { e.timeout = e.attempts * t.retryTimeout; return e; }), r = this.removeEventsExceedFlushMaxRetries(n); this.scheduleEvents(r); }; e.prototype.fulfillRequest = function (e, t, n) { this.removeEvents(e); e.forEach(function (e) { return e.callback(er(e.event, t, n)); }); }; e.prototype.saveEvents = function () { if (this.config.storageProvider) {
        var e = this.queue.map(function (e) { return e.event; });
        this.config.storageProvider.set(this.storageKey, e);
    } }; e.prototype.removeEvents = function (e) { this.queue = this.queue.filter(function (t) { return !e.some(function (e) { return e.event.insert_id === t.event.insert_id; }); }); this.saveEvents(); }; return e; }(), eE = function () { function e() { this.productId = ""; this.quantity = 1; this.price = 0; } e.prototype.setProductId = function (e) { this.productId = e; return this; }; e.prototype.setQuantity = function (e) { e > 0 && (this.quantity = e); return this; }; e.prototype.setPrice = function (e) { this.price = e; return this; }; e.prototype.setRevenueType = function (e) { this.revenueType = e; return this; }; e.prototype.setCurrency = function (e) { this.currency = e; return this; }; e.prototype.setRevenue = function (e) { this.revenue = e; return this; }; e.prototype.setReceipt = function (e) { this.receipt = e; return this; }; e.prototype.setReceiptSig = function (e) { this.receiptSig = e; return this; }; e.prototype.setEventProperties = function (e) { X(e) && (this.properties = e); return this; }; e.prototype.getEventProperties = function () { var e = this.properties ? (0, L.__assign)({}, this.properties) : {}; e[E.REVENUE_PRODUCT_ID] = this.productId; e[E.REVENUE_QUANTITY] = this.quantity; e[E.REVENUE_PRICE] = this.price; e[E.REVENUE_TYPE] = this.revenueType; e[E.REVENUE_CURRENCY] = this.currency; e[E.REVENUE] = this.revenue; e[E.RECEIPT] = this.receipt; e[E.RECEIPT_SIG] = this.receiptSig; return e; }; return e; }();
    (a = E || (E = {})).REVENUE_PRODUCT_ID = "$productId";
    a.REVENUE_QUANTITY = "$quantity";
    a.REVENUE_PRICE = "$price";
    a.REVENUE_TYPE = "$revenueType";
    a.REVENUE_CURRENCY = "$currency";
    a.REVENUE = "$revenue";
    a.RECEIPT = "$receipt";
    a.RECEIPT_SIG = "$receiptSig";
    e.s(["Revenue", 0, eE, "RevenueProperty", 0, E], 782330);
    var eS = function () { function e() { } e.prototype.getApplicationContext = function () { return { versionName: this.versionName, language: eT(), platform: "Web", os: undefined, deviceModel: undefined }; }; return e; }(), eT = function () { return "u" > typeof navigator && (navigator.languages && navigator.languages[0] || navigator.language) || ""; }, eI = function () { function e() { this.queue = []; } e.prototype.logEvent = function (e) { this.receiver ? this.receiver(e) : this.queue.length < 512 && this.queue.push(e); }; e.prototype.setEventReceiver = function (e) { this.receiver = e; if (this.queue.length > 0) {
        (this.queue.forEach(function (t) { e(t); }), this.queue = []);
    } }; return e; }(), ek = function () { return (ek = Object.assign || function (e) { for (var t, n = 1, r = arguments.length; n < r; n++)
        for (var i in t = arguments[n])
            Object.prototype.hasOwnProperty.call(t, i) && (e[i] = t[i]); return e; }).apply(this, arguments); };
    function eA(e) { var t = "function" == typeof Symbol && Symbol.iterator, n = t && e[t], r = 0; if (n)
        return n.call(e); if (e && "number" == typeof e.length)
        return { next: function () { e && r >= e.length && (e = undefined); return { value: e && e[r++], done: !e }; } }; throw TypeError(t ? "Object is not iterable." : "Symbol.iterator is not defined."); }
    function eP(e, t) { var n = "function" == typeof Symbol && e[Symbol.iterator]; if (!n)
        return e; var r, i, o = n.call(e), s = []; try {
        for (; (undefined === t || t-- > 0) && !(r = o.next()).done;)
            s.push(r.value);
    }
    catch (e) {
        i = { error: e };
    }
    finally {
        try {
            if (r && !r.done && (n = o.return)) {
                n.call(o);
            }
        }
        finally {
            if (i)
                throw i.error;
        }
    } return s; }
    if ("function" == typeof SuppressedError) {
        SuppressedError;
    }
    var eO = function (e, t) { var n, r, i = typeof e; if (i !== typeof t)
        return false; try {
        for (var o = eA(["string", "number", "boolean", "undefined"]), s = o.next(); !s.done; s = o.next())
            if (s.value === i)
                return e === t;
    }
    catch (e) {
        n = { error: e };
    }
    finally {
        try {
            if (s && !s.done && (r = o.return)) {
                r.call(o);
            }
        }
        finally {
            if (n)
                throw n.error;
        }
    } if (null == e && null == t)
        return true; if (null == e || null == t || e.length !== t.length)
        return false; var a = Array.isArray(e), u = Array.isArray(t); if (a !== u)
        return false; if (a && u) {
        for (var c = 0; c < e.length; c++)
            if (!eO(e[c], t[c]))
                return false;
    }
    else {
        if (!eO(Object.keys(e).sort(), Object.keys(t).sort()))
            return false;
        var l = true;
        Object.keys(e).forEach(function (n) { eO(e[n], t[n]) || (l = false); });
        return l;
    } return true; };
    Object.entries || (Object.entries = function (e) { for (var t = Object.keys(e), n = t.length, r = Array(n); n--;)
        r[n] = [t[n], e[t[n]]]; return r; });
    var eC = function () { function e() { this.identity = { userProperties: {} }; this.listeners = new Set; } e.prototype.editIdentity = function () { var e = this, t = ek({}, this.identity.userProperties), n = ek(ek({}, this.identity), { userProperties: t }); return { setUserId: function (e) { n.userId = e; return this; }, setDeviceId: function (e) { n.deviceId = e; return this; }, setUserProperties: function (e) { n.userProperties = e; return this; }, setOptOut: function (e) { n.optOut = e; return this; }, updateUserProperties: function (e) { var t, r, i, o, s, a, u = n.userProperties || {}; try {
            for (var c = eA(Object.entries(e)), l = c.next(); !l.done; l = c.next()) {
                var d = eP(l.value, 2), f = d[0], p = d[1];
                switch (f) {
                    case "$set":
                        try {
                            for (var h = (i = undefined, eA(Object.entries(p))), v = h.next(); !v.done; v = h.next()) {
                                var g = eP(v.value, 2), _ = g[0], m = g[1];
                                u[_] = m;
                            }
                        }
                        catch (e) {
                            i = { error: e };
                        }
                        finally {
                            try {
                                if (v && !v.done && (o = h.return)) {
                                    o.call(h);
                                }
                            }
                            finally {
                                if (i)
                                    throw i.error;
                            }
                        }
                        break;
                    case "$unset":
                        try {
                            for (var y = (s = undefined, eA(Object.keys(p))), b = y.next(); !b.done; b = y.next()) {
                                var _ = b.value;
                                delete u[_];
                            }
                        }
                        catch (e) {
                            s = { error: e };
                        }
                        finally {
                            try {
                                if (b && !b.done && (a = y.return)) {
                                    a.call(y);
                                }
                            }
                            finally {
                                if (s)
                                    throw s.error;
                            }
                        }
                        break;
                    case "$clearAll": u = {};
                }
            }
        }
        catch (e) {
            t = { error: e };
        }
        finally {
            try {
                if (l && !l.done && (r = c.return)) {
                    r.call(c);
                }
            }
            finally {
                if (t)
                    throw t.error;
            }
        } n.userProperties = u; return this; }, commit: function () { e.setIdentity(n); return this; } }; }; e.prototype.getIdentity = function () { return ek({}, this.identity); }; e.prototype.setIdentity = function (e) { var t = ek({}, this.identity); this.identity = ek({}, e); eO(t, this.identity) || this.listeners.forEach(function (t) { t(e); }); }; e.prototype.addIdentityListener = function (e) { this.listeners.add(e); }; e.prototype.removeIdentityListener = function (e) { this.listeners.delete(e); }; return e; }(), eR = "u" > typeof globalThis ? globalThis : e.g, ex = function () { function e() { this.identityStore = new eC; this.eventBridge = new eI; this.applicationContextProvider = new eS; } e.getInstance = function (t) { eR.analyticsConnectorInstances || (eR.analyticsConnectorInstances = {}); eR.analyticsConnectorInstances[t] || (eR.analyticsConnectorInstances[t] = new e); return eR.analyticsConnectorInstances[t]; }; return e; }(), eL = function (e) { undefined === e && (e = M); return ex.getInstance(e); }, eN = function (e, t) { eL(t).identityStore.editIdentity().setUserId(e).commit(); }, eU = function (e, t) { eL(t).identityStore.editIdentity().setDeviceId(e).commit(); }, eD = function (e, t) { undefined === t && (t = Date.now()); return Date.now() - t > e; }, eq = function () { function e() { this.name = "identity"; this.type = "before"; this.identityStore = eL().identityStore; } e.prototype.execute = function (e) { return (0, L.__awaiter)(this, undefined, undefined, function () { var t; return (0, L.__generator)(this, function (n) { (t = e.user_properties) && this.identityStore.editIdentity().updateUserProperties(t).commit(); return [2, e]; }); }); }; e.prototype.setup = function (e) { return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { e.instanceName && (this.identityStore = eL(e.instanceName).identityStore); return [2]; }); }); }; return e; }(), ej = function () { var e, t = ei(); return (null == (e = null == t ? undefined : t.location) ? undefined : e.search) ? t.location.search.substring(1).split("&").filter(Boolean).reduce(function (e, t) { var n = t.split("=", 2), r = eM(n[0]), i = eM(n[1]); i && (e[r] = i); return e; }, {}) : {}; }, eM = function (e) { if (undefined === e) {
        (e = "");
    } try {
        return decodeURIComponent(e);
    }
    catch (e) {
        return "";
    } }, eF = function (e, t) { return "boolean" == typeof e ? e : (null == e ? undefined : e[t]) !== false; }, e$ = function (e) { return eF(e, "attribution"); }, eV = function (e) { return eF(e, "pageViews"); }, ez = function (e) { return eF(e, "sessions"); }, eK = function (e) { return "object" == typeof e && (true === e.networkTracking || "object" == typeof e.networkTracking); }, eB = function (e) { return "boolean" == typeof e ? e : "object" == typeof e && (true === e.elementInteractions || "object" == typeof e.elementInteractions); }, eW = function (e) { return "object" == typeof e && (true === e.frustrationInteractions || "object" == typeof e.frustrationInteractions); }, eH = function (e) { if (eB(e.autocapture) && "object" == typeof e.autocapture && "object" == typeof e.autocapture.elementInteractions)
        return e.autocapture.elementInteractions; }, eY = function (e) { if (eW(e.autocapture) && "object" == typeof e.autocapture && "object" == typeof e.autocapture.frustrationInteractions)
        return e.autocapture.frustrationInteractions; }, eJ = function (e) { if (eK(e.autocapture)) {
        if ("object" == typeof e.autocapture && "object" == typeof e.autocapture.networkTracking)
            return e.autocapture.networkTracking;
        else if (e.networkTrackingOptions)
            return e.networkTrackingOptions;
    } }, eG = function (e) { var t, n = function () { return false; }, r = undefined, i = e.pageCounter; eV(e.defaultTracking) && (n = undefined, t = undefined, e.defaultTracking && "object" == typeof e.defaultTracking && e.defaultTracking.pageViews && "object" == typeof e.defaultTracking.pageViews && ("trackOn" in e.defaultTracking.pageViews && (n = e.defaultTracking.pageViews.trackOn), "trackHistoryChanges" in e.defaultTracking.pageViews && (r = e.defaultTracking.pageViews.trackHistoryChanges), "eventType" in e.defaultTracking.pageViews && e.defaultTracking.pageViews.eventType && (t = e.defaultTracking.pageViews.eventType))); return { trackOn: n, trackHistoryChanges: r, eventType: t, pageCounter: i }; }, eQ = function (e, t) { for (var n = 0; n < t.length; n++) {
        var r = t[n], i = r.name, o = r.args, s = r.resolve, a = e && e[i];
        if ("function" == typeof a) {
            var u = a.apply(e, o);
            if ("function" == typeof s) {
                s(null == u ? undefined : u.promise);
            }
        }
    } return e; }, eZ = function (e) { return e && undefined !== e._q; };
    e.s(["convertProxyObjectToRealObject", 0, eQ, "isInstanceProxy", 0, eZ, "runQueuedFunctions", 0, function (e, t) { eQ(e, t); }], 608092);
    var eX = function () { if ("u" < typeof navigator)
        return ""; var e, t, n, r, i = navigator.userLanguage; return null != (r = null != (n = null != (t = null == (e = navigator.languages) ? undefined : e[0]) ? t : navigator.language) ? n : i) ? r : ""; }, e0 = "2.21.1", e1 = function () { function e() { this.name = "@amplitude/plugin-context-browser"; this.type = "before"; this.library = "".concat("amplitude-ts", "/").concat(e0); if ("u" > typeof navigator) {
        (this.userAgent = navigator.userAgent);
    } } e.prototype.setup = function (e) { this.config = e; return Promise.resolve(undefined); }; e.prototype.execute = function (e) { var t, n; return (0, L.__awaiter)(this, undefined, undefined, function () { var r, i, o; return (0, L.__generator)(this, function (s) { r = new Date().getTime(); i = null != (t = this.config.lastEventId) ? t : -1; o = null != (n = e.event_id) ? n : i + 1; this.config.lastEventId = o; e.time || (this.config.lastEventTime = r); return [2, (0, L.__assign)((0, L.__assign)((0, L.__assign)((0, L.__assign)((0, L.__assign)((0, L.__assign)((0, L.__assign)((0, L.__assign)({ user_id: this.config.userId, device_id: this.config.deviceId, session_id: this.config.sessionId, time: r }, this.config.appVersion && { app_version: this.config.appVersion }), this.config.trackingOptions.platform && { platform: "Web" }), this.config.trackingOptions.language && { language: eX() }), this.config.trackingOptions.ipAddress && { ip: "$remote" }), { insert_id: es(), partner_id: this.config.partnerId, plan: this.config.plan }), this.config.ingestionMetadata && { ingestion_metadata: { source_name: this.config.ingestionMetadata.sourceName, source_version: this.config.ingestionMetadata.sourceVersion } }), e), { event_id: o, library: this.library, user_agent: this.userAgent })]; }); }); }; return e; }(), e2 = function () { function e() { this.memoryStorage = new Map; } e.prototype.isEnabled = function () { return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (e) { return [2, true]; }); }); }; e.prototype.get = function (e) { return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { return [2, this.memoryStorage.get(e)]; }); }); }; e.prototype.getRaw = function (e) { return (0, L.__awaiter)(this, undefined, undefined, function () { var t; return (0, L.__generator)(this, function (n) { switch (n.label) {
        case 0: return [4, this.get(e)];
        case 1: return [2, (t = n.sent()) ? JSON.stringify(t) : undefined];
    } }); }); }; e.prototype.set = function (e, t) { return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (n) { this.memoryStorage.set(e, t); return [2]; }); }); }; e.prototype.remove = function (e) { return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { this.memoryStorage.delete(e); return [2]; }); }); }; e.prototype.reset = function () { return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (e) { this.memoryStorage.clear(); return [2]; }); }); }; return e; }(), e4 = function () { function e(e) { this.options = (0, L.__assign)({}, e); } e.prototype.isEnabled = function () { return (0, L.__awaiter)(this, undefined, undefined, function () { var t, n; return (0, L.__generator)(this, function (r) { switch (r.label) {
        case 0:
            if (!ei())
                return [2, false];
            e.testValue = String(Date.now()), t = new e(this.options), n = "AMP_TEST", r.label = 1;
        case 1: return r.trys.push([1, 4, 5, 7]), [4, t.set(n, e.testValue)];
        case 2: return r.sent(), [4, t.get(n)];
        case 3: return [2, r.sent() === e.testValue];
        case 4: return r.sent(), [2, false];
        case 5: return [4, t.remove(n)];
        case 6: return r.sent(), [7];
        case 7: return [2];
    } }); }); }; e.prototype.get = function (e) { var t; return (0, L.__awaiter)(this, undefined, undefined, function () { var n, r; return (0, L.__generator)(this, function (i) { switch (i.label) {
        case 0: return [4, this.getRaw(e)];
        case 1:
            if (!(n = i.sent()))
                return [2, undefined];
            try {
                if (r = null != (t = e3(n)) ? t : e5(n), undefined === r)
                    return console.error("Amplitude Logger [Error]: Failed to decode cookie value for key: ".concat(e, ", value: ").concat(n)), [2, undefined];
                return [2, JSON.parse(r)];
            }
            catch (t) {
                console.error("Amplitude Logger [Error]: Failed to parse cookie value for key: ".concat(e, ", value: ").concat(n));
                return [2, undefined];
            }
    } }); }); }; e.prototype.getRaw = function (e) { var t, n; return (0, L.__awaiter)(this, undefined, undefined, function () { var r, i; return (0, L.__generator)(this, function (o) { return (i = (null != (n = null == (t = null == (r = ei()) ? undefined : r.document) ? undefined : t.cookie.split("; ")) ? n : []).find(function (t) { return 0 === t.indexOf(e + "="); })) ? [2, i.substring(e.length + 1)] : [2, undefined]; }); }); }; e.prototype.set = function (e, t) { var n; return (0, L.__awaiter)(this, undefined, undefined, function () { var r, i, o, s, a, u, c; return (0, L.__generator)(this, function (l) { try {
        r = null != (n = this.options.expirationDays) ? n : 0;
        i = null !== t ? r : -1;
        o = undefined;
        if (i) {
            ((s = new Date).setTime(s.getTime() + 24 * i * 36e5), o = s);
        }
        a = "".concat(e, "=").concat(btoa(encodeURIComponent(JSON.stringify(t))));
        if (o) {
            (a += "; expires=".concat(o.toUTCString()));
        }
        a += "; path=/";
        if (this.options.domain) {
            (a += "; domain=".concat(this.options.domain));
        }
        if (this.options.secure) {
            (a += "; Secure");
        }
        if (this.options.sameSite) {
            (a += "; SameSite=".concat(this.options.sameSite));
        }
        if ((u = ei())) {
            (u.document.cookie = a);
        }
    }
    catch (t) {
        c = t instanceof Error ? t.message : String(t);
        console.error("Amplitude Logger [Error]: Failed to set cookie for key: ".concat(e, ". Error: ").concat(c));
    } return [2]; }); }); }; e.prototype.remove = function (e) { return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { switch (t.label) {
        case 0: return [4, this.set(e, null)];
        case 1: return t.sent(), [2];
    } }); }); }; e.prototype.reset = function () { return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (e) { return [2]; }); }); }; return e; }(), e3 = function (e) { try {
        return decodeURIComponent(atob(e));
    }
    catch (e) {
        return;
    } }, e5 = function (e) { try {
        return decodeURIComponent(atob(decodeURIComponent(e)));
    }
    catch (e) {
        return;
    } }, e6 = function (e, t, n) { undefined === t && (t = ""); undefined === n && (n = 10); return ["AMP", t, e.substring(0, n)].filter(Boolean).join("_"); }, e8 = function () { function e() { } e.prototype.send = function (e, t) { return Promise.resolve(null); }; e.prototype.buildResponse = function (e) { if ("object" != typeof e)
        return null; var t, n, r, i, o, s, a, u, c, l, d, f, p, h, v, g, _, m, y, b, E, S, T = e.code || 0, I = this.buildStatus(T); switch (I) {
        case w.Success: return { status: I, statusCode: T, body: { eventsIngested: null != (t = e.events_ingested) ? t : 0, payloadSizeBytes: null != (n = e.payload_size_bytes) ? n : 0, serverUploadTime: null != (r = e.server_upload_time) ? r : 0 } };
        case w.Invalid: return { status: I, statusCode: T, body: { error: null != (i = e.error) ? i : "", missingField: null != (o = e.missing_field) ? o : "", eventsWithInvalidFields: null != (s = e.events_with_invalid_fields) ? s : {}, eventsWithMissingFields: null != (a = e.events_with_missing_fields) ? a : {}, eventsWithInvalidIdLengths: null != (u = e.events_with_invalid_id_lengths) ? u : {}, epsThreshold: null != (c = e.eps_threshold) ? c : 0, exceededDailyQuotaDevices: null != (l = e.exceeded_daily_quota_devices) ? l : {}, silencedDevices: null != (d = e.silenced_devices) ? d : [], silencedEvents: null != (f = e.silenced_events) ? f : [], throttledDevices: null != (p = e.throttled_devices) ? p : {}, throttledEvents: null != (h = e.throttled_events) ? h : [] } };
        case w.PayloadTooLarge: return { status: I, statusCode: T, body: { error: null != (v = e.error) ? v : "" } };
        case w.RateLimit: return { status: I, statusCode: T, body: { error: null != (g = e.error) ? g : "", epsThreshold: null != (_ = e.eps_threshold) ? _ : 0, throttledDevices: null != (m = e.throttled_devices) ? m : {}, throttledUsers: null != (y = e.throttled_users) ? y : {}, exceededDailyQuotaDevices: null != (b = e.exceeded_daily_quota_devices) ? b : {}, exceededDailyQuotaUsers: null != (E = e.exceeded_daily_quota_users) ? E : {}, throttledEvents: null != (S = e.throttled_events) ? S : [] } };
        case w.Timeout:
        default: return { status: I, statusCode: T };
    } }; e.prototype.buildStatus = function (e) { return e >= 200 && e < 300 ? w.Success : 429 === e ? w.RateLimit : 413 === e ? w.PayloadTooLarge : 408 === e ? w.Timeout : e >= 400 && e < 500 ? w.Invalid : e >= 500 ? w.Failed : w.Unknown; }; return e; }(), e7 = function (e) { function t() { return null !== e && e.apply(this, arguments) || this; } (0, L.__extends)(t, e); t.prototype.send = function (e, t) { return (0, L.__awaiter)(this, undefined, undefined, function () { var n, r; return (0, L.__generator)(this, function (i) { switch (i.label) {
        case 0:
            if ("u" < typeof fetch)
                throw Error("FetchTransport is not supported");
            return [4, fetch(e, { headers: { "Content-Type": "application/json", Accept: "*/*" }, body: JSON.stringify(t), method: "POST" })];
        case 1: return [4, (n = i.sent()).text()];
        case 2:
            r = i.sent();
            try {
                return [2, this.buildResponse(JSON.parse(r))];
            }
            catch (e) {
                return [2, this.buildResponse({ code: n.status })];
            }
    } }); }); }; return t; }(e8), e9 = function () { function e(e) { this.storage = e; } e.prototype.isEnabled = function () { return (0, L.__awaiter)(this, undefined, undefined, function () { var t, n, r; return (0, L.__generator)(this, function (i) { switch (i.label) {
        case 0:
            if (!this.storage)
                return [2, false];
            t = String(Date.now()), n = new e(this.storage), r = "AMP_TEST", i.label = 1;
        case 1: return i.trys.push([1, 4, 5, 7]), [4, n.set(r, t)];
        case 2: return i.sent(), [4, n.get(r)];
        case 3: return [2, i.sent() === t];
        case 4: return i.sent(), [2, false];
        case 5: return [4, n.remove(r)];
        case 6: return i.sent(), [7];
        case 7: return [2];
    } }); }); }; e.prototype.get = function (e) { return (0, L.__awaiter)(this, undefined, undefined, function () { var t; return (0, L.__generator)(this, function (n) { switch (n.label) {
        case 0: return n.trys.push([0, 2, , 3]), [4, this.getRaw(e)];
        case 1:
            if (!(t = n.sent()))
                return [2, undefined];
            return [2, JSON.parse(t)];
        case 2: return n.sent(), console.error("[Amplitude] Error: Could not get value from storage"), [2, undefined];
        case 3: return [2];
    } }); }); }; e.prototype.getRaw = function (e) { var t; return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (n) { return [2, (null == (t = this.storage) ? undefined : t.getItem(e)) || undefined]; }); }); }; e.prototype.set = function (e, t) { var n; return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (r) { try {
        null == (n = this.storage) || n.setItem(e, JSON.stringify(t));
    }
    catch (e) { } return [2]; }); }); }; e.prototype.remove = function (e) { var t; return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (n) { try {
        null == (t = this.storage) || t.removeItem(e);
    }
    catch (e) { } return [2]; }); }); }; e.prototype.reset = function () { var e; return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { try {
        null == (e = this.storage) || e.clear();
    }
    catch (e) { } return [2]; }); }); }; return e; }(), te = function (e) { function t(t) { var n, r, i, o = this; try {
        i = null == (n = ei()) ? undefined : n.localStorage;
    }
    catch (e) {
        null == (r = null == t ? undefined : t.loggerProvider) || r.debug("Failed to access localStorage. error=".concat(JSON.stringify(e)));
        i = undefined;
    } (o = e.call(this, i) || this).loggerProvider = null == t ? undefined : t.loggerProvider; return o; } (0, L.__extends)(t, e); t.prototype.set = function (t, n) { var r; return (0, L.__awaiter)(this, undefined, undefined, function () { var i; return (0, L.__generator)(this, function (o) { switch (o.label) {
        case 0:
            if (!(Array.isArray(n) && n.length > 1e3))
                return [3, 2];
            return i = n.length - 1e3, [4, e.prototype.set.call(this, t, n.slice(0, 1e3))];
        case 1: return o.sent(), null == (r = this.loggerProvider) || r.error("Failed to save ".concat(i, " events because the queue length exceeded ").concat(1e3, ".")), [3, 4];
        case 2: return [4, e.prototype.set.call(this, t, n)];
        case 3: o.sent(), o.label = 4;
        case 4: return [2];
    } }); }); }; return t; }(e9), tt = function (e) { function t() { var t; return e.call(this, null == (t = ei()) ? undefined : t.sessionStorage) || this; } (0, L.__extends)(t, e); return t; }(e9), tn = function (e) { function t() { var t = null !== e && e.apply(this, arguments) || this; t.state = { done: 4 }; return t; } (0, L.__extends)(t, e); t.prototype.send = function (e, t) { return (0, L.__awaiter)(this, undefined, undefined, function () { var n = this; return (0, L.__generator)(this, function (r) { return [2, new Promise(function (r, i) { if ("u" < typeof XMLHttpRequest) {
            i(Error("XHRTransport is not supported."));
        } var o = new XMLHttpRequest; o.open("POST", e, true); o.onreadystatechange = function () { if (o.readyState === n.state.done) {
            var e = o.responseText;
            try {
                r(n.buildResponse(JSON.parse(e)));
            }
            catch (e) {
                r(n.buildResponse({ code: o.status }));
            }
        } }; o.setRequestHeader("Content-Type", "application/json"); o.setRequestHeader("Accept", "*/*"); o.send(JSON.stringify(t)); })]; }); }); }; return t; }(e8), tr = function (e) { function t() { return null !== e && e.apply(this, arguments) || this; } (0, L.__extends)(t, e); t.prototype.send = function (e, t) { return (0, L.__awaiter)(this, undefined, undefined, function () { var n = this; return (0, L.__generator)(this, function (r) { return [2, new Promise(function (r, i) { var o = ei(); if (!(null == o ? undefined : o.navigator.sendBeacon))
            throw Error("SendBeaconTransport is not supported"); try {
            var s = JSON.stringify(t);
            if (o.navigator.sendBeacon(e, JSON.stringify(t)))
                return r(n.buildResponse({ code: 200, events_ingested: t.events.length, payload_size_bytes: s.length, server_upload_time: Date.now() }));
            return r(n.buildResponse({ code: 500 }));
        }
        catch (e) {
            i(e);
        } })]; }); }); }; return t; }(e8), ti = function (e) { var t = parseInt(e, 32); if (!isNaN(t))
        return t; }, to = function (e) { if (atob && escape && e)
        try {
            return decodeURIComponent(escape(atob(e)));
        }
        catch (e) {
            return;
        } }, ts = "[Amplitude]", ta = "".concat(ts, " Form Started"), tu = "".concat(ts, " Form Submitted"), tc = "".concat(ts, " File Downloaded"), tl = "session_start", td = "session_end", tf = "".concat(ts, " File Extension"), tp = "".concat(ts, " File Name"), th = "".concat(ts, " Link ID"), tv = "".concat(ts, " Link Text"), tg = "".concat(ts, " Link URL"), t_ = "".concat(ts, " Form ID"), tm = "".concat(ts, " Form Name"), ty = "".concat(ts, " Form Destination"), tb = "cookie", tw = function (e) { function t(t, n, r, i, o, s, a, u, c, l, d, f, p, h, v, g, m, y, b, w, E, S, T, I, k, A, P, O, C, R, x, L, N, U, D) { if (undefined === r) {
        (r = new e2);
    } if (undefined === i) {
        (i = { domain: "", expiration: 365, sameSite: "Lax", secure: false, upgrade: true });
    } if (undefined === u) {
        (u = 1e3);
    } if (undefined === c) {
        (c = 5);
    } if (undefined === l) {
        (l = 30);
    } if (undefined === d) {
        (d = tb);
    } if (undefined === g) {
        (g = new ev);
    } if (undefined === m) {
        (m = _.Warn);
    } if (undefined === b) {
        (b = false);
    } if (undefined === w) {
        (w = false);
    } if (undefined === T) {
        (T = "");
    } if (undefined === I) {
        (I = "US");
    } if (undefined === A) {
        (A = 18e5);
    } if (undefined === P) {
        (P = new te({ loggerProvider: g }));
    } if (undefined === O) {
        (O = { ipAddress: true, language: true, platform: true });
    } if (undefined === C) {
        (C = "fetch");
    } if (undefined === R) {
        (R = false);
    } if (undefined === x) {
        (x = true);
    } var q = e.call(this, { apiKey: t, storageProvider: P, transportProvider: tS(C) }) || this; q.apiKey = t; q.appVersion = n; q.cookieOptions = i; q.defaultTracking = o; q.autocapture = s; q.flushIntervalMillis = u; q.flushMaxRetries = c; q.flushQueueSize = l; q.identityStorage = d; q.ingestionMetadata = f; q.instanceName = p; q.loggerProvider = g; q.logLevel = m; q.minIdLength = y; q.offline = b; q.partnerId = E; q.plan = S; q.serverUrl = T; q.serverZone = I; q.sessionTimeout = A; q.storageProvider = P; q.trackingOptions = O; q.transport = C; q.useBatch = R; q.fetchRemoteConfig = x; q.networkTrackingOptions = D; q.version = e0; q._optOut = false; q._cookieStorage = r; q.deviceId = a; q.lastEventId = h; q.lastEventTime = v; q.optOut = w; q.sessionId = k; q.pageCounter = N; q.userId = L; q.debugLogsEnabled = U; q.loggerProvider.enable(U ? _.Debug : q.logLevel); q.networkTrackingOptions = D; return q; } (0, L.__extends)(t, e); Object.defineProperty(t.prototype, "cookieStorage", { get: function () { return this._cookieStorage; }, set: function (e) { if (this._cookieStorage !== e) {
            (this._cookieStorage = e, this.updateStorage());
        } }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "deviceId", { get: function () { return this._deviceId; }, set: function (e) { if (this._deviceId !== e) {
            (this._deviceId = e, this.updateStorage());
        } }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "userId", { get: function () { return this._userId; }, set: function (e) { if (this._userId !== e) {
            (this._userId = e, this.updateStorage());
        } }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "sessionId", { get: function () { return this._sessionId; }, set: function (e) { if (this._sessionId !== e) {
            (this._sessionId = e, this.updateStorage());
        } }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "optOut", { get: function () { return this._optOut; }, set: function (e) { if (this._optOut !== e) {
            (this._optOut = e, this.updateStorage());
        } }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "lastEventTime", { get: function () { return this._lastEventTime; }, set: function (e) { if (this._lastEventTime !== e) {
            (this._lastEventTime = e, this.updateStorage());
        } }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "lastEventId", { get: function () { return this._lastEventId; }, set: function (e) { if (this._lastEventId !== e) {
            (this._lastEventId = e, this.updateStorage());
        } }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "pageCounter", { get: function () { return this._pageCounter; }, set: function (e) { if (this._pageCounter !== e) {
            (this._pageCounter = e, this.updateStorage());
        } }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "debugLogsEnabled", { set: function (e) { if (this._debugLogsEnabled !== e) {
            (this._debugLogsEnabled = e, this.updateStorage());
        } }, enumerable: false, configurable: true }); t.prototype.updateStorage = function () { var e = { deviceId: this._deviceId, userId: this._userId, sessionId: this._sessionId, optOut: this._optOut, lastEventTime: this._lastEventTime, lastEventId: this._lastEventId, pageCounter: this._pageCounter, debugLogsEnabled: this._debugLogsEnabled }; this.cookieStorage.set(e6(this.apiKey), e); }; return t; }(e_), tE = function (e, t) { switch ((undefined === e && (e = tb), undefined === t && (t = {}), e)) {
        case "localStorage": return new te;
        case "sessionStorage": return new tt;
        case "none": return new e2;
        default: return new e4((0, L.__assign)((0, L.__assign)({}, t), { expirationDays: t.expiration }));
    } }, tS = function (e) { return "xhr" === e ? new tn : "beacon" === e ? new tr : new e7; }, tT = function () { var t = "ampIntegrationContext"; return "u" > typeof globalThis && undefined !== globalThis[t] ? globalThis[t] : "u" > typeof globalThis ? globalThis : "u" > typeof window ? window : "u" > typeof self ? self : e.g; }, tI = function () { var e, t = tT(); return (null == (e = null == t ? undefined : t.location) ? undefined : e.search) ? t.location.search.substring(1).split("&").filter(Boolean).reduce(function (e, t) { var n = t.split("=", 2), r = tk(n[0]), i = tk(n[1]); i && (e[r] = i); return e; }, {}) : {}; }, tk = function (e) { if (undefined === e) {
        (e = "");
    } try {
        return decodeURIComponent(e);
    }
    catch (e) {
        return "";
    } }, tA = "dclid", tP = "fbclid", tO = "gbraid", tC = "gclid", tR = "ko_click_id", tx = "li_fat_id", tL = "msclkid", tN = "rtd_cid", tU = "ttclid", tD = "twclid", tq = "wbraid", tj = { utm_campaign: undefined, utm_content: undefined, utm_id: undefined, utm_medium: undefined, utm_source: undefined, utm_term: undefined, referrer: undefined, referring_domain: undefined, dclid: undefined, gbraid: undefined, gclid: undefined, fbclid: undefined, ko_click_id: undefined, li_fat_id: undefined, msclkid: undefined, rtd_cid: undefined, ttclid: undefined, twclid: undefined, wbraid: undefined }, tM = function () { function e() { } e.prototype.parse = function () { return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (e) { return [2, (0, L.__assign)((0, L.__assign)((0, L.__assign)((0, L.__assign)({}, tj), this.getUtmParam()), this.getReferrer()), this.getClickIds())]; }); }); }; e.prototype.getUtmParam = function () { var e = tI(); return { utm_campaign: e.utm_campaign, utm_content: e.utm_content, utm_id: e.utm_id, utm_medium: e.utm_medium, utm_source: e.utm_source, utm_term: e.utm_term }; }; e.prototype.getReferrer = function () { var e, t, n = { referrer: undefined, referring_domain: undefined }; try {
        n.referrer = document.referrer || undefined;
        n.referring_domain = null != (t = null == (e = n.referrer) ? undefined : e.split("/")[2]) ? t : undefined;
    }
    catch (e) { } return n; }; e.prototype.getClickIds = function () { var e, t = tI(); (e = {})[tA] = t[tA]; e[tP] = t[tP]; e[tO] = t[tO]; e[tC] = t[tC]; e[tR] = t[tR]; e[tx] = t[tx]; e[tL] = t[tL]; e[tN] = t[tN]; e[tU] = t[tU]; e[tD] = t[tD]; e[tq] = t[tq]; return e; }; return e; }();
    (u = S || (S = {})).SET = "$set";
    u.SET_ONCE = "$setOnce";
    u.ADD = "$add";
    u.APPEND = "$append";
    u.PREPEND = "$prepend";
    u.REMOVE = "$remove";
    u.PREINSERT = "$preInsert";
    u.POSTINSERT = "$postInsert";
    u.UNSET = "$unset";
    u.CLEAR_ALL = "$clearAll";
    (c = T || (T = {})).REVENUE_PRODUCT_ID = "$productId";
    c.REVENUE_QUANTITY = "$quantity";
    c.REVENUE_PRICE = "$price";
    c.REVENUE_TYPE = "$revenueType";
    c.REVENUE_CURRENCY = "$currency";
    c.REVENUE = "$revenue";
    (l = I || (I = {})).IDENTIFY = "$identify";
    l.GROUP_IDENTIFY = "$groupidentify";
    l.REVENUE = "revenue_amount";
    var tF = function (e) { var t = {}; for (var n in e) {
        var r = e[n];
        if (r) {
            (t[n] = r);
        }
    } return t; }, t$ = function (e) { if (undefined === e) {
        (e = {});
    } var t, n, r = tT(), i = undefined, o = false, s = e.trackOn, a = e.trackHistoryChanges, u = e.eventType, c = undefined === u ? "[Amplitude] Page Viewed" : u, l = function (e) { var t = e; try {
        t = decodeURI(e);
    }
    catch (e) {
        null == i || i.error("Malformed URI sequence: ", e);
    } return t; }, d = function () { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var e, t, n; return (0, L.__generator)(this, function (r) { switch (r.label) {
        case 0: return e = l("u" > typeof location && location.href || ""), n = { event_type: c }, t = [{}], [4, tV()];
        case 1: return [2, (n.event_properties = L.__assign.apply(undefined, [L.__assign.apply(undefined, t.concat([r.sent()])), { "[Amplitude] Page Domain": "u" > typeof location && location.hostname || "", "[Amplitude] Page Location": e, "[Amplitude] Page Path": "u" > typeof location && l(location.pathname) || "", "[Amplitude] Page Title": "u" > typeof document && document.title || "", "[Amplitude] Page URL": e.split("?")[0] }]), n)];
    } }); }); }, f = function () { return undefined === s || "function" == typeof s && s(); }, p = "u" > typeof location ? location.href : null, h = function () { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var e, n, r, o; return (0, L.__generator)(this, function (s) { switch (s.label) {
        case 0:
            if (n = tK(a, e = location.href, p || "") && f(), p = e, !n)
                return [3, 4];
            if (null == i || i.log("Tracking page view event"), null != t)
                return [3, 1];
            return [3, 3];
        case 1: return o = (r = t).track, [4, d()];
        case 2: o.apply(r, [s.sent()]), s.label = 3;
        case 3: s.label = 4;
        case 4: return [2];
    } }); }); }, v = function () { h(); }; return { name: "@amplitude/plugin-page-view-tracking-browser", type: "enrichment", setup: function (e, s) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var a, u; return (0, L.__generator)(this, function (c) { switch (c.label) {
            case 0:
                if (t = s, n = e, (i = e.loggerProvider).log("Installing @amplitude/plugin-page-view-tracking-browser"), o = true, r && (r.addEventListener("popstate", v), r.history.pushState = new Proxy(r.history.pushState, { apply: function (e, t, n) { var r = (0, L.__read)(n, 3), i = r[0], s = r[1], a = r[2]; e.apply(t, [i, s, a]); if (o) {
                        h();
                    } } })), !f())
                    return [3, 2];
                return i.log("Tracking page view event"), u = (a = t).track, [4, d()];
            case 1: u.apply(a, [c.sent()]), c.label = 2;
            case 2: return [2];
        } }); }); }, execute: function (e) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var t; return (0, L.__generator)(this, function (r) { switch (r.label) {
            case 0:
                if (!("attribution" === s && tz(e)))
                    return [3, 2];
                return null == i || i.log("Enriching campaign event to page view event with campaign parameters"), [4, d()];
            case 1: e.event_type = (t = r.sent()).event_type, e.event_properties = (0, L.__assign)((0, L.__assign)({}, e.event_properties), t.event_properties), r.label = 2;
            case 2: return n && e.event_type === c && (n.pageCounter = n.pageCounter ? n.pageCounter + 1 : 1, e.event_properties = (0, L.__assign)((0, L.__assign)({}, e.event_properties), { "[Amplitude] Page Counter": n.pageCounter })), [2, e];
        } }); }); }, teardown: function () { return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (e) { r && (r.removeEventListener("popstate", v), o = false); return [2]; }); }); } }; }, tV = function () { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var e; return (0, L.__generator)(this, function (t) { switch (t.label) {
        case 0: return e = tF, [4, new tM().parse()];
        case 1: return [2, e.apply(undefined, [t.sent()])];
    } }); }); }, tz = function (e) { if ("$identify" === e.event_type && e.user_properties) {
        var t = e.user_properties, n = t[S.SET] || {}, r = t[S.UNSET] || {}, i = (0, L.__spreadArray)((0, L.__spreadArray)([], (0, L.__read)(Object.keys(n)), false), (0, L.__read)(Object.keys(r)), false);
        return Object.keys(tj).every(function (e) { return i.includes(e); });
    } return false; }, tK = function (e, t, n) { if ("pathOnly" !== e)
        return t !== n; if ("" == n)
        return true; var r = new URL(t), i = new URL(n); return r.origin + r.pathname !== i.origin + i.pathname; }, tB = function () { var e, t = [], n = function (e, n, r) { e.addEventListener(n, r); t.push({ element: e, type: n, handler: r }); }, r = function () { t.forEach(function (e) { var t = e.element, n = e.type, r = e.handler; null == t || t.removeEventListener(n, r); }); t = []; }; return { name: "@amplitude/plugin-form-interaction-tracking-browser", type: "enrichment", setup: function (t, r) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var i, o; return (0, L.__generator)(this, function (s) { i = function () { if (!r)
            return void t.loggerProvider.warn("Form interaction tracking requires a later version of @amplitude/analytics-browser. Form interaction events are not tracked."); if ("u" > typeof document) {
            var i = function (e) { var t = false; n(e, "change", function () { var n, i = tH(e); t || r.track(ta, ((n = {})[t_] = tW(e.id), n[tm] = tW(e.name), n[ty] = i, n)); t = true; }); n(e, "submit", function () { var n, i, o = tH(e); t || r.track(ta, ((n = {})[t_] = tW(e.id), n[tm] = tW(e.name), n[ty] = o, n)); r.track(tu, ((i = {})[t_] = tW(e.id), i[tm] = tW(e.name), i[ty] = o, i)); t = false; }); };
            Array.from(document.getElementsByTagName("form")).forEach(i);
            if ("u" > typeof MutationObserver) {
                (e = new MutationObserver(function (e) { e.forEach(function (e) { e.addedNodes.forEach(function (e) { if ("FORM" === e.nodeName) {
                    i(e);
                } if ("querySelectorAll" in e && "function" == typeof e.querySelectorAll) {
                    Array.from(e.querySelectorAll("form")).map(i);
                } }); }); })).observe(document.body, { subtree: true, childList: true });
            }
        } }; "complete" === document.readyState ? i() : (o = ei()) ? o.addEventListener("load", i) : t.loggerProvider.debug("Form interaction tracking is not installed because global is undefined."); return [2]; }); }); }, execute: function (e) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { return [2, e]; }); }); }, teardown: function () { return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { null == e || e.disconnect(); r(); return [2]; }); }); } }; }, tW = function (e) { if ("string" == typeof e)
        return e; }, tH = function (e) { var t = e.getAttribute("action"); try {
        t = new URL(encodeURI(null != t ? t : ""), window.location.href).href;
    }
    catch (e) { } return t; }, tY = function () { var e, t = [], n = function (e, n, r) { e.addEventListener(n, r); t.push({ element: e, type: n, handler: r }); }, r = function () { t.forEach(function (e) { var t = e.element, n = e.type, r = e.handler; null == t || t.removeEventListener(n, r); }); t = []; }; return { name: "@amplitude/plugin-file-download-tracking-browser", type: "enrichment", setup: function (t, r) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var i, o; return (0, L.__generator)(this, function (s) { i = function () { if (!r)
            return void t.loggerProvider.warn("File download tracking requires a later version of @amplitude/analytics-browser. File download events are not tracked."); if ("u" > typeof document) {
            var i = function (e) { try {
                t = new URL(e.href, window.location.href);
            }
            catch (e) {
                return;
            } var t, i = o.exec(t.href), s = null == i ? undefined : i[1]; if (s) {
                n(e, "click", function () { var n; if (s) {
                    r.track(tc, ((n = {})[tf] = s, n[tp] = t.pathname, n[th] = e.id, n[tv] = e.text, n[tg] = e.href, n));
                } });
            } }, o = /\.(pdf|xlsx?|docx?|txt|rtf|csv|exe|key|pp(s|t|tx)|7z|pkg|rar|gz|zip|avi|mov|mp4|mpe?g|wmv|midi?|mp3|wav|wma)(\?.+)?$/;
            Array.from(document.getElementsByTagName("a")).forEach(i);
            if ("u" > typeof MutationObserver) {
                (e = new MutationObserver(function (e) { e.forEach(function (e) { e.addedNodes.forEach(function (e) { if ("A" === e.nodeName) {
                    i(e);
                } if ("querySelectorAll" in e && "function" == typeof e.querySelectorAll) {
                    Array.from(e.querySelectorAll("a")).map(i);
                } }); }); })).observe(document.body, { subtree: true, childList: true });
            }
        } }; "complete" === document.readyState ? i() : (o = ei()) ? o.addEventListener("load", i) : t.loggerProvider.debug("File download tracking is not installed because global is undefined."); return [2]; }); }); }, execute: function (e) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { return [2, e]; }); }); }, teardown: function () { return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { null == e || e.disconnect(); r(); return [2]; }); }); } }; }, tJ = false, tG = function (e) { tJ || undefined !== e.defaultTracking || (e.loggerProvider.warn("`options.defaultTracking` is set to undefined. This implicitly configures your Amplitude instance to track Page Views, Sessions, File Downloads, and Form Interactions. You can suppress this warning by explicitly setting a value to `options.defaultTracking`. The value must either be a boolean, to enable and disable all default events, or an object, for advanced configuration. For example:\n\namplitude.init(<YOUR_API_KEY>, {\n  defaultTracking: true,\n});\n\nVisit https://www.docs.developers.amplitude.com/data/sdks/browser-2/#tracking-default-events for more details."), tJ = true); }, tQ = function () { var e = ei(), t = [], n = function (n, r) { if ((null == e ? undefined : e.addEventListener)) {
        (null == e || e.addEventListener(n, r), t.push({ type: n, handler: r }));
    } }, r = function () { t.forEach(function (t) { var n = t.type, r = t.handler; null == e || e.removeEventListener(n, r); }); t = []; }; return { name: "@amplitude/plugin-network-checker-browser", type: "before", setup: function (e, t) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (r) { "u" < typeof navigator ? (e.loggerProvider.debug("Network connectivity checker plugin is disabled because navigator is not available."), e.offline = false) : (e.offline = !navigator.onLine, n("online", function () { e.loggerProvider.debug("Network connectivity changed to online."); e.offline = false; setTimeout(function () { t.flush(); }, e.flushIntervalMillis); }), n("offline", function () { e.loggerProvider.debug("Network connectivity changed to offline."); e.offline = true; })); return [2]; }); }); }, teardown: function () { return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (e) { r(); return [2]; }); }); } }; };
    (d = k || (k = {})).US = "US";
    d.EU = "EU";
    (f = A || (A = {})).Unknown = "unknown";
    f.Skipped = "skipped";
    f.Success = "success";
    f.RateLimit = "rate_limit";
    f.PayloadTooLarge = "payload_too_large";
    f.Invalid = "invalid";
    f.Failed = "failed";
    f.Timeout = "Timeout";
    f.SystemError = "SystemError";
    var tZ = "Remote config fetch rejected due to timeout after 5 seconds", tX = "Unexpected error occurred", t0 = function () { function e(e) { var t = e.localConfig, n = e.configKeys, r = this; this.retryTimeout = 1e3; this.attempts = 0; this.sessionTargetingMatch = false; this.metrics = {}; this.getRemoteConfig = function (e, t, n) { return (0, L.__awaiter)(r, undefined, undefined, function () { var r, i, o; return (0, L.__generator)(this, function (s) { switch (s.label) {
        case 0: return r = Date.now(), [4, this.fetchWithTimeout(n)];
        case 1:
            if ((i = s.sent()) && (o = i.configs && i.configs[e]))
                return this.metrics.fetchTimeAPISuccess = Date.now() - r, [2, o[t]];
            return this.metrics.fetchTimeAPIFail = Date.now() - r, [2, undefined];
    } }); }); }; this.fetchWithTimeout = function (e) { return (0, L.__awaiter)(r, undefined, undefined, function () { var t, n, r; return (0, L.__generator)(this, function (i) { switch (i.label) {
        case 0: return t = new AbortController, n = setTimeout(function () { return t.abort(); }, 5e3), [4, this.fetchRemoteConfig(t.signal, e)];
        case 1: return r = i.sent(), clearTimeout(n), [2, r];
    } }); }); }; this.fetchRemoteConfig = function (e, t) { return (0, L.__awaiter)(r, undefined, undefined, function () { var n, r, i, o, s, a, u, c, l, d, f; return (0, L.__generator)(this, function (p) { switch (p.label) {
        case 0:
            if (t === this.lastFetchedSessionId && this.attempts >= this.localConfig.flushMaxRetries)
                return [2, this.completeRequest({ err: "Remote config fetch rejected due to exceeded retry count" })];
            if (e.aborted)
                return [2, this.completeRequest({ err: tZ })];
            t !== this.lastFetchedSessionId && (this.lastFetchedSessionId = t, this.attempts = 0);
            p.label = 1;
        case 1:
            p.trys.push([1, 3, , 4]), n = new URLSearchParams({ api_key: this.localConfig.apiKey });
            try {
                for (i = (r = (0, L.__values)(this.configKeys)).next(); !i.done; i = r.next())
                    o = i.value, n.append("config_keys", o);
            }
            catch (e) {
                l = { error: e };
            }
            finally {
                try {
                    if (i && !i.done && (d = r.return)) {
                        d.call(r);
                    }
                }
                finally {
                    if (l)
                        throw l.error;
                }
            }
            return t && n.set("session_id", String(t)), s = { headers: { Accept: "*/*" }, method: "GET" }, a = "".concat(this.getServerUrl(), "?").concat(n.toString()), this.attempts += 1, [4, fetch(a, (0, L.__assign)((0, L.__assign)({}, s), { signal: e }))];
        case 2:
            if (null === (u = p.sent()))
                return [2, this.completeRequest({ err: tX })];
            switch (new e8().buildStatus(u.status)) {
                case A.Success: return this.attempts = 0, [2, this.parseAndStoreConfig(u)];
                case A.Failed: return [2, this.retryFetch(e, t)];
                default: return [2, this.completeRequest({ err: "Network error occurred, remote config fetch failed" })];
            }
        case 3:
            if (c = p.sent(), e.aborted)
                return [2, this.completeRequest({ err: tZ })];
            return [2, this.completeRequest({ err: null != (f = c.message) ? f : tX })];
        case 4: return [2];
    } }); }); }; this.retryFetch = function (e, t) { return (0, L.__awaiter)(r, undefined, undefined, function () { var n = this; return (0, L.__generator)(this, function (r) { switch (r.label) {
        case 0: return [4, new Promise(function (e) { return setTimeout(e, n.attempts * n.retryTimeout); })];
        case 1: return r.sent(), [2, this.fetchRemoteConfig(e, t)];
    } }); }); }; this.parseAndStoreConfig = function (e) { return (0, L.__awaiter)(r, undefined, undefined, function () { var t; return (0, L.__generator)(this, function (n) { switch (n.label) {
        case 0: return [4, e.json()];
        case 1: return t = n.sent(), this.completeRequest({ success: "Remote config successfully fetched" }), [2, t];
    } }); }); }; this.localConfig = t; this.configKeys = n; } e.prototype.getServerUrl = function () { return this.localConfig.serverZone === k.STAGING ? "https://sr-client-cfg.stag2.amplitude.com/config" : this.localConfig.serverZone === k.EU ? "https://sr-client-cfg.eu.amplitude.com/config" : "https://sr-client-cfg.amplitude.com/config"; }; e.prototype.completeRequest = function (e) { var t = e.err, n = e.success; if (t)
        throw Error(t); if (n) {
        this.localConfig.loggerProvider.log(n);
    } }; return e; }(), t1 = function (e) { var t = e.localConfig, n = e.configKeys; return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (e) { return [2, new t0({ localConfig: t, configKeys: n })]; }); }); }, t2 = function () { function e(e) { this.config = e; this.config.loggerProvider.debug("Local configuration before merging with remote config", JSON.stringify(this.config, null, 2)); } e.prototype.initialize = function () { return (0, L.__awaiter)(this, undefined, undefined, function () { var e; return (0, L.__generator)(this, function (t) { switch (t.label) {
        case 0: return e = this, [4, t1({ localConfig: this.config, configKeys: ["analyticsSDK"] })];
        case 1: return e.remoteConfigFetch = t.sent(), [2];
    } }); }); }; e.prototype.generateJoinedConfig = function () { var e, t, n, r, i; return (0, L.__awaiter)(this, undefined, undefined, function () { var o, s, a, u, c, l, d, f, p, h, v, g; return (0, L.__generator)(this, function (_) { switch (_.label) {
        case 0:
            if (_.trys.push([0, 3, , 4]), !(s = this.remoteConfigFetch))
                return [3, 2];
            return [4, this.remoteConfigFetch.getRemoteConfig("analyticsSDK", "browserSDK", this.config.sessionId)];
        case 1: s = _.sent(), _.label = 2;
        case 2:
            if (o = s, this.config.loggerProvider.debug("Remote configuration:", JSON.stringify(o, null, 2)), o && "autocapture" in o) {
                if ("boolean" == typeof o.autocapture && (this.config.autocapture = o.autocapture), "object" == typeof o.autocapture) {
                    if (a = (0, L.__assign)({}, o.autocapture), undefined === this.config.autocapture && (this.config.autocapture = o.autocapture), "object" == typeof o.autocapture.elementInteractions && (null == (e = o.autocapture.elementInteractions.pageUrlAllowlistRegex) ? undefined : e.length)) {
                        a.elementInteractions = (0, L.__assign)({}, o.autocapture.elementInteractions);
                        c = null != (t = (u = a.elementInteractions).pageUrlAllowlist) ? t : [];
                        l = [];
                        try {
                            for (f = (d = (0, L.__values)(o.autocapture.elementInteractions.pageUrlAllowlistRegex)).next(); !f.done; f = d.next()) {
                                p = f.value;
                                try {
                                    l.push(new RegExp(p));
                                }
                                catch (e) {
                                    this.config.loggerProvider.warn("Invalid regex pattern: ".concat(p), e);
                                }
                            }
                        }
                        catch (e) {
                            v = { error: e };
                        }
                        finally {
                            try {
                                if (f && !f.done && (g = d.return)) {
                                    g.call(d);
                                }
                            }
                            finally {
                                if (v)
                                    throw v.error;
                            }
                        }
                        u.pageUrlAllowlist = c.concat(l);
                        delete u.pageUrlAllowlistRegex;
                    }
                    if ("boolean" == typeof this.config.autocapture) {
                        (this.config.autocapture = (0, L.__assign)({ attribution: this.config.autocapture, fileDownloads: this.config.autocapture, formInteractions: this.config.autocapture, pageViews: this.config.autocapture, sessions: this.config.autocapture, elementInteractions: this.config.autocapture, webVitals: this.config.autocapture, frustrationInteractions: this.config.autocapture }, a));
                    }
                    if ("object" == typeof this.config.autocapture) {
                        (this.config.autocapture = (0, L.__assign)((0, L.__assign)({}, this.config.autocapture), a));
                    }
                }
                this.config.defaultTracking = this.config.autocapture;
            }
            return this.config.loggerProvider.debug("Joined configuration: ", JSON.stringify(this.config, null, 2)), null != (i = this.config).requestMetadata || (i.requestMetadata = new ey), (null == (n = this.remoteConfigFetch) ? undefined : n.metrics.fetchTimeAPISuccess) && this.config.requestMetadata.recordHistogram("remote_config_fetch_time_API_success", this.remoteConfigFetch.metrics.fetchTimeAPISuccess), (null == (r = this.remoteConfigFetch) ? undefined : r.metrics.fetchTimeAPIFail) && this.config.requestMetadata.recordHistogram("remote_config_fetch_time_API_fail", this.remoteConfigFetch.metrics.fetchTimeAPIFail), [3, 4];
        case 3: return h = _.sent(), this.config.loggerProvider.error("Failed to fetch remote configuration because of error: ", h), [3, 4];
        case 4: return [2, this.config];
    } }); }); }; return e; }(), t4 = ["a", "button", "input", "select", "textarea", "label", "video", "audio", '[contenteditable="true" i]', "[data-amp-default-track]", ".amp-default-track"], t3 = "data-amp-track-", t5 = ["div", "span", "h1", "h2", "h3", "h4", "h5", "h6"];
    (p = P || (P = {})).Unknown = "unknown";
    p.Skipped = "skipped";
    p.Success = "success";
    p.RateLimit = "rate_limit";
    p.PayloadTooLarge = "payload_too_large";
    p.Invalid = "invalid";
    p.Failed = "failed";
    p.Timeout = "Timeout";
    p.SystemError = "SystemError";
    var t6 = function () { function e() { } e.prototype.send = function (e, t) { return Promise.resolve(null); }; e.prototype.buildResponse = function (e) { if ("object" != typeof e)
        return null; var t, n, r, i, o, s, a, u, c, l, d, f, p, h, v, g, _, m, y, b, w, E, S = e.code || 0, T = this.buildStatus(S); switch (T) {
        case P.Success: return { status: T, statusCode: S, body: { eventsIngested: null != (t = e.events_ingested) ? t : 0, payloadSizeBytes: null != (n = e.payload_size_bytes) ? n : 0, serverUploadTime: null != (r = e.server_upload_time) ? r : 0 } };
        case P.Invalid: return { status: T, statusCode: S, body: { error: null != (i = e.error) ? i : "", missingField: null != (o = e.missing_field) ? o : "", eventsWithInvalidFields: null != (s = e.events_with_invalid_fields) ? s : {}, eventsWithMissingFields: null != (a = e.events_with_missing_fields) ? a : {}, eventsWithInvalidIdLengths: null != (u = e.events_with_invalid_id_lengths) ? u : {}, epsThreshold: null != (c = e.eps_threshold) ? c : 0, exceededDailyQuotaDevices: null != (l = e.exceeded_daily_quota_devices) ? l : {}, silencedDevices: null != (d = e.silenced_devices) ? d : [], silencedEvents: null != (f = e.silenced_events) ? f : [], throttledDevices: null != (p = e.throttled_devices) ? p : {}, throttledEvents: null != (h = e.throttled_events) ? h : [] } };
        case P.PayloadTooLarge: return { status: T, statusCode: S, body: { error: null != (v = e.error) ? v : "" } };
        case P.RateLimit: return { status: T, statusCode: S, body: { error: null != (g = e.error) ? g : "", epsThreshold: null != (_ = e.eps_threshold) ? _ : 0, throttledDevices: null != (m = e.throttled_devices) ? m : {}, throttledUsers: null != (y = e.throttled_users) ? y : {}, exceededDailyQuotaDevices: null != (b = e.exceeded_daily_quota_devices) ? b : {}, exceededDailyQuotaUsers: null != (w = e.exceeded_daily_quota_users) ? w : {}, throttledEvents: null != (E = e.throttled_events) ? E : [] } };
        case P.Timeout:
        default: return { status: T, statusCode: S };
    } }; e.prototype.buildStatus = function (e) { return e >= 200 && e < 300 ? P.Success : 429 === e ? P.RateLimit : 413 === e ? P.PayloadTooLarge : 408 === e ? P.Timeout : e >= 400 && e < 500 ? P.Invalid : e >= 500 ? P.Failed : P.Unknown; }; return e; }();
    (h = O || (O = {})).US = "US";
    h.EU = "EU";
    h.STAGING = "STAGING";
    var t8 = "Remote config fetch rejected due to timeout after 5 seconds", t7 = "Unexpected error occurred", t9 = function () { function e(e) { var t = e.localConfig, n = e.configKeys, r = this; this.retryTimeout = 1e3; this.attempts = 0; this.sessionTargetingMatch = false; this.metrics = {}; this.getRemoteNamespaceConfig = function (e, t) { return (0, L.__awaiter)(r, undefined, undefined, function () { var n, r, i; return (0, L.__generator)(this, function (o) { switch (o.label) {
        case 0: return n = Date.now(), [4, this.fetchWithTimeout(t)];
        case 1:
            if ((r = o.sent()) && (i = r.configs && r.configs[e]))
                return this.metrics.fetchTimeAPISuccess = Date.now() - n, [2, i];
            return this.metrics.fetchTimeAPIFail = Date.now() - n, [2, undefined];
    } }); }); }; this.getRemoteConfig = function (e, t, n) { return (0, L.__awaiter)(r, undefined, undefined, function () { var r; return (0, L.__generator)(this, function (i) { switch (i.label) {
        case 0: return [4, this.getRemoteNamespaceConfig(e, n)];
        case 1: return [2, null == (r = i.sent()) ? undefined : r[t]];
    } }); }); }; this.fetchWithTimeout = function (e) { return (0, L.__awaiter)(r, undefined, undefined, function () { var t, n, r; return (0, L.__generator)(this, function (i) { switch (i.label) {
        case 0: return t = new AbortController, n = setTimeout(function () { return t.abort(); }, 5e3), [4, this.fetchRemoteConfig(t.signal, e)];
        case 1: return r = i.sent(), clearTimeout(n), [2, r];
    } }); }); }; this.fetchRemoteConfig = function (e, t) { return (0, L.__awaiter)(r, undefined, undefined, function () { var n, r, i, o, s, a, u, c, l, d, f; return (0, L.__generator)(this, function (p) { switch (p.label) {
        case 0:
            if (t === this.lastFetchedSessionId && this.attempts >= this.localConfig.flushMaxRetries)
                return [2, this.completeRequest({ err: "Remote config fetch rejected due to exceeded retry count" })];
            if (e.aborted)
                return [2, this.completeRequest({ err: t8 })];
            t !== this.lastFetchedSessionId && (this.lastFetchedSessionId = t, this.attempts = 0);
            p.label = 1;
        case 1:
            p.trys.push([1, 3, , 4]), n = new URLSearchParams({ api_key: this.localConfig.apiKey });
            try {
                for (i = (r = (0, L.__values)(this.configKeys)).next(); !i.done; i = r.next())
                    o = i.value, n.append("config_keys", o);
            }
            catch (e) {
                l = { error: e };
            }
            finally {
                try {
                    if (i && !i.done && (d = r.return)) {
                        d.call(r);
                    }
                }
                finally {
                    if (l)
                        throw l.error;
                }
            }
            return t && n.set("session_id", String(t)), s = { headers: { Accept: "*/*" }, method: "GET" }, a = "".concat(this.getServerUrl(), "?").concat(n.toString()), this.attempts += 1, [4, fetch(a, (0, L.__assign)((0, L.__assign)({}, s), { signal: e }))];
        case 2:
            if (null === (u = p.sent()))
                return [2, this.completeRequest({ err: t7 })];
            switch (new t6().buildStatus(u.status)) {
                case P.Success: return this.attempts = 0, [2, this.parseAndStoreConfig(u)];
                case P.Failed: return [2, this.retryFetch(e, t)];
                default: return [2, this.completeRequest({ err: "Network error occurred, remote config fetch failed" })];
            }
        case 3:
            if (c = p.sent(), e.aborted)
                return [2, this.completeRequest({ err: t8 })];
            return [2, this.completeRequest({ err: null != (f = c.message) ? f : t7 })];
        case 4: return [2];
    } }); }); }; this.retryFetch = function (e, t) { return (0, L.__awaiter)(r, undefined, undefined, function () { var n = this; return (0, L.__generator)(this, function (r) { switch (r.label) {
        case 0: return [4, new Promise(function (e) { return setTimeout(e, n.attempts * n.retryTimeout); })];
        case 1: return r.sent(), [2, this.fetchRemoteConfig(e, t)];
    } }); }); }; this.parseAndStoreConfig = function (e) { return (0, L.__awaiter)(r, undefined, undefined, function () { var t; return (0, L.__generator)(this, function (n) { switch (n.label) {
        case 0: return [4, e.json()];
        case 1: return t = n.sent(), this.completeRequest({ success: "Remote config successfully fetched" }), [2, t];
    } }); }); }; this.localConfig = t; this.configKeys = n; } e.prototype.getServerUrl = function () { return this.localConfig.configServerUrl ? this.localConfig.configServerUrl : this.localConfig.serverZone === O.STAGING ? "https://sr-client-cfg.stag2.amplitude.com/config" : this.localConfig.serverZone === O.EU ? "https://sr-client-cfg.eu.amplitude.com/config" : "https://sr-client-cfg.amplitude.com/config"; }; e.prototype.completeRequest = function (e) { var t = e.err, n = e.success; if (t)
        throw Error(t); if (n) {
        this.localConfig.loggerProvider.log(n);
    } }; return e; }(), ne = function (e) { var t = e.localConfig, n = e.configKeys; return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (e) { return [2, new t9({ localConfig: t, configKeys: n })]; }); }); }, nt = "[Amplitude] Element Clicked", nn = "[Amplitude] Element Tag", nr = "[Amplitude] Element Text", ni = "[Amplitude] Page URL", no = "https://app.amplitude.com", ns = { US: no, EU: "https://app.eu.amplitude.com", STAGING: "https://apps.stag2.amplitude.com" }, na = function (e) { return e && "number" == typeof e.length && "function" != typeof e; };
    function nu(e) { return "function" == typeof e; }
    function nc(e) { return nu(null == e ? undefined : e.then); }
    function nl(e) { var t = e(function (e) { Error.call(e); e.stack = Error().stack; }); t.prototype = Object.create(Error.prototype); t.prototype.constructor = t; return t; }
    var nd = nl(function (e) { return function (t) { e(this); this.message = t ? t.length + " errors occurred during unsubscription:\n" + t.map(function (e, t) { return t + 1 + ") " + e.toString(); }).join("\n  ") : ""; this.name = "UnsubscriptionError"; this.errors = t; }; });
    function nf(e, t) { if (e) {
        var n = e.indexOf(t);
        if (0 <= n) {
            e.splice(n, 1);
        }
    } }
    var np = function () { var e; function t(e) { this.initialTeardown = e; this.closed = false; this._parentage = null; this._finalizers = null; } t.prototype.unsubscribe = function () { if (!this.closed) {
        this.closed = true;
        var e, t, n, r, i, o = this._parentage;
        if (o)
            if (this._parentage = null, Array.isArray(o))
                try {
                    for (var s = (0, L.__values)(o), a = s.next(); !a.done; a = s.next())
                        a.value.remove(this);
                }
                catch (t) {
                    e = { error: t };
                }
                finally {
                    try {
                        if (a && !a.done && (t = s.return)) {
                            t.call(s);
                        }
                    }
                    finally {
                        if (e)
                            throw e.error;
                    }
                }
            else
                o.remove(this);
        var u = this.initialTeardown;
        if (nu(u))
            try {
                u();
            }
            catch (e) {
                i = e instanceof nd ? e.errors : [e];
            }
        var c = this._finalizers;
        if (c) {
            this._finalizers = null;
            try {
                for (var l = (0, L.__values)(c), d = l.next(); !d.done; d = l.next()) {
                    var f = d.value;
                    try {
                        ng(f);
                    }
                    catch (e) {
                        i = null != i ? i : [];
                        e instanceof nd ? i = (0, L.__spreadArray)((0, L.__spreadArray)([], (0, L.__read)(i)), (0, L.__read)(e.errors)) : i.push(e);
                    }
                }
            }
            catch (e) {
                n = { error: e };
            }
            finally {
                try {
                    if (d && !d.done && (r = l.return)) {
                        r.call(l);
                    }
                }
                finally {
                    if (n)
                        throw n.error;
                }
            }
        }
        if (i)
            throw new nd(i);
    } }; t.prototype.add = function (e) { var n; if (e && e !== this)
        if (this.closed)
            ng(e);
        else {
            if (e instanceof t) {
                if (e.closed || e._hasParent(this))
                    return;
                e._addParent(this);
            }
            (this._finalizers = null != (n = this._finalizers) ? n : []).push(e);
        } }; t.prototype._hasParent = function (e) { var t = this._parentage; return t === e || Array.isArray(t) && t.includes(e); }; t.prototype._addParent = function (e) { var t = this._parentage; this._parentage = Array.isArray(t) ? (t.push(e), t) : t ? [t, e] : e; }; t.prototype._removeParent = function (e) { var t = this._parentage; t === e ? this._parentage = null : Array.isArray(t) && nf(t, e); }; t.prototype.remove = function (e) { var n = this._finalizers; if (n) {
        nf(n, e);
    } if (e instanceof t) {
        e._removeParent(this);
    } }; (e = new t).closed = true; t.EMPTY = e; return t; }(), nh = np.EMPTY;
    function nv(e) { return e instanceof np || e && "closed" in e && nu(e.remove) && nu(e.add) && nu(e.unsubscribe); }
    function ng(e) { nu(e) ? e() : e.unsubscribe(); }
    var n_ = undefined, nm = { setTimeout: function (e, t) { for (var n = [], r = 2; r < arguments.length; r++)
            n[r - 2] = arguments[r]; var i = nm.delegate; return (null == i ? undefined : i.setTimeout) ? i.setTimeout.apply(i, (0, L.__spreadArray)([e, t], (0, L.__read)(n))) : setTimeout.apply(undefined, (0, L.__spreadArray)([e, t], (0, L.__read)(n))); }, clearTimeout: function (e) { var t = nm.delegate; return ((null == t ? undefined : t.clearTimeout) || clearTimeout)(e); }, delegate: undefined };
    function ny(e) { nm.setTimeout(function () { false; throw e; }); }
    function nb() { }
    var nw = nE("C", undefined, undefined);
    function nE(e, t, n) { return { kind: e, value: t, error: n }; }
    var nS = null;
    function nT(e) { var t, n, r, i; 1; e(); }
    var nI = function (e) { function t(t) { var n = e.call(this) || this; n.isStopped = false; t ? (n.destination = t, nv(t) && t.add(n)) : n.destination = nx; return n; } (0, L.__extends)(t, e); t.create = function (e, t, n) { return new nO(e, t, n); }; t.prototype.next = function (e) { this.isStopped ? nR(nE("N", e, undefined), this) : this._next(e); }; t.prototype.error = function (e) { this.isStopped ? nR(nE("E", undefined, e), this) : (this.isStopped = true, this._error(e)); }; t.prototype.complete = function () { this.isStopped ? nR(nw, this) : (this.isStopped = true, this._complete()); }; t.prototype.unsubscribe = function () { this.closed || (this.isStopped = true, e.prototype.unsubscribe.call(this), this.destination = null); }; t.prototype._next = function (e) { this.destination.next(e); }; t.prototype._error = function (e) { try {
        this.destination.error(e);
    }
    finally {
        this.unsubscribe();
    } }; t.prototype._complete = function () { try {
        this.destination.complete();
    }
    finally {
        this.unsubscribe();
    } }; return t; }(np), nk = Function.prototype.bind;
    function nA(e, t) { return nk.call(e, t); }
    var nP = function () { function e(e) { this.partialObserver = e; } e.prototype.next = function (e) { var t = this.partialObserver; if (t.next)
        try {
            t.next(e);
        }
        catch (e) {
            nC(e);
        } }; e.prototype.error = function (e) { var t = this.partialObserver; if (t.error)
        try {
            t.error(e);
        }
        catch (e) {
            nC(e);
        }
    else
        nC(e); }; e.prototype.complete = function () { var e = this.partialObserver; if (e.complete)
        try {
            e.complete();
        }
        catch (e) {
            nC(e);
        } }; return e; }(), nO = function (e) { function t(t, n, r) { var i, o, s = e.call(this) || this; nu(t) || !t ? i = { next: null != t ? t : undefined, error: null != n ? n : undefined, complete: null != r ? r : undefined } : i = t; s.destination = new nP(i); return s; } (0, L.__extends)(t, e); return t; }(nI);
    function nC(e) { 1; ny(e); }
    function nR(e, t) { }
    var nx = { closed: true, next: nb, error: function (e) { throw e; }, complete: nb }, nL = "function" == typeof Symbol && Symbol.observable || "@@observable";
    function nN(e) { return e; }
    var nU = function () { function e(e) { if (e) {
        (this._subscribe = e);
    } } e.prototype.lift = function (t) { var n = new e; n.source = this; n.operator = t; return n; }; e.prototype.subscribe = function (e, t, n) { var r = this, i = !function (e) { return e && e instanceof nI || e && nu(e.next) && nu(e.error) && nu(e.complete) && nv(e); }(e) ? new nO(e, t, n) : e; nT(function () { var e = r.operator, t = r.source; i.add(e ? e.call(i, t) : t ? r._subscribe(i) : r._trySubscribe(i)); }); return i; }; e.prototype._trySubscribe = function (e) { try {
        return this._subscribe(e);
    }
    catch (t) {
        e.error(t);
    } }; e.prototype.forEach = function (e, t) { var n = this; return new (t = nD(t))(function (t, r) { var i = new nO({ next: function (t) { try {
            e(t);
        }
        catch (e) {
            r(e);
            i.unsubscribe();
        } }, error: r, complete: t }); n.subscribe(i); }); }; e.prototype._subscribe = function (e) { var t; return null == (t = this.source) ? undefined : t.subscribe(e); }; e.prototype[nL] = function () { return this; }; e.prototype.pipe = function () { for (var e = [], t = 0; t < arguments.length; t++)
        e[t] = arguments[t]; return (0 === e.length ? nN : 1 === e.length ? e[0] : function (t) { return e.reduce(function (e, t) { return t(e); }, t); })(this); }; e.prototype.toPromise = function (e) { var t = this; return new (e = nD(e))(function (e, n) { var r; t.subscribe(function (e) { return r = e; }, function (e) { return n(e); }, function () { return e(r); }); }); }; e.create = function (t) { return new e(t); }; return e; }();
    function nD(e) { var t; return null != (t = null != e ? e : n_) ? t : Promise; }
    function nq(e) { return Symbol.asyncIterator && nu(null == e ? undefined : e[Symbol.asyncIterator]); }
    function nj(e) { return TypeError("You provided " + (null !== e && "object" == typeof e ? "an invalid object" : "'" + e + "'") + " where a stream was expected. You can provide an Observable, Promise, ReadableStream, Array, AsyncIterable, or Iterable."); }
    var nM = "function" == typeof Symbol && Symbol.iterator ? Symbol.iterator : "@@iterator";
    function nF(e) { return nu(null == e ? undefined : e[nM]); }
    function n$(e) { return (0, L.__asyncGenerator)(this, arguments, function () { var t, n, r; return (0, L.__generator)(this, function (i) { switch (i.label) {
        case 0: t = e.getReader(), i.label = 1;
        case 1: i.trys.push([1, , 9, 10]), i.label = 2;
        case 2: return [4, (0, L.__await)(t.read())];
        case 3:
            if (r = (n = i.sent()).value, !n.done)
                return [3, 5];
            return [4, (0, L.__await)(undefined)];
        case 4: return [2, i.sent()];
        case 5: return [4, (0, L.__await)(r)];
        case 6: return [4, i.sent()];
        case 7: return i.sent(), [3, 2];
        case 8: return [3, 10];
        case 9: return t.releaseLock(), [7];
        case 10: return [2];
    } }); }); }
    function nV(e) { return nu(null == e ? undefined : e.getReader); }
    function nz(e) { if (e instanceof nU)
        return e; if (null != e) {
        var t, n, r, i;
        if (nu(e[nL])) {
            t = e;
            return new nU(function (e) { var n = t[nL](); if (nu(n.subscribe))
                return n.subscribe(e); throw TypeError("Provided object does not correctly implement Symbol.observable"); });
        }
        if (na(e)) {
            n = e;
            return new nU(function (e) { for (var t = 0; t < n.length && !e.closed; t++)
                e.next(n[t]); e.complete(); });
        }
        if (nc(e)) {
            r = e;
            return new nU(function (e) { r.then(function (t) { e.closed || (e.next(t), e.complete()); }, function (t) { return e.error(t); }).then(null, ny); });
        }
        if (nq(e))
            return nK(e);
        if (nF(e)) {
            i = e;
            return new nU(function (e) { var t, n; try {
                for (var r = (0, L.__values)(i), o = r.next(); !o.done; o = r.next()) {
                    var s = o.value;
                    if (e.next(s), e.closed)
                        return;
                }
            }
            catch (e) {
                t = { error: e };
            }
            finally {
                try {
                    if (o && !o.done && (n = r.return)) {
                        n.call(r);
                    }
                }
                finally {
                    if (t)
                        throw t.error;
                }
            } e.complete(); });
        }
        if (nV(e))
            return nK(n$(e));
    } throw nj(e); }
    function nK(e) { return new nU(function (t) { (function (e, t) { var n, r, i, o; return (0, L.__awaiter)(this, undefined, undefined, function () { var s; return (0, L.__generator)(this, function (a) { switch (a.label) {
        case 0: a.trys.push([0, 5, 6, 11]), n = (0, L.__asyncValues)(e), a.label = 1;
        case 1: return [4, n.next()];
        case 2:
            if ((r = a.sent()).done)
                return [3, 4];
            if (s = r.value, t.next(s), t.closed)
                return [2];
            a.label = 3;
        case 3: return [3, 1];
        case 4: return [3, 11];
        case 5: return i = { error: a.sent() }, [3, 11];
        case 6:
            if (a.trys.push([6, , 9, 10]), !(r && !r.done && (o = n.return)))
                return [3, 8];
            return [4, o.call(n)];
        case 7: a.sent(), a.label = 8;
        case 8: return [3, 10];
        case 9:
            if (i)
                throw i.error;
            return [7];
        case 10: return [7];
        case 11: return t.complete(), [2];
    } }); }); })(e, t).catch(function (e) { return t.error(e); }); }); }
    function nB(e) { return function (t) { if (nu(null == t ? undefined : t.lift))
        return t.lift(function (t) { try {
            return e(t, this);
        }
        catch (e) {
            this.error(e);
        } }); throw TypeError("Unable to lift unknown Observable type"); }; }
    function nW(e, t, n, r, i) { return new nH(e, t, n, r, i); }
    var nH = function (e) { function t(t, n, r, i, o, s) { var a = e.call(this, t) || this; a.onFinalize = o; a.shouldUnsubscribe = s; a._next = n ? function (e) { try {
        n(e);
    }
    catch (e) {
        t.error(e);
    } } : e.prototype._next; a._error = i ? function (e) { try {
        i(e);
    }
    catch (e) {
        t.error(e);
    }
    finally {
        this.unsubscribe();
    } } : e.prototype._error; a._complete = r ? function () { try {
        r();
    }
    catch (e) {
        t.error(e);
    }
    finally {
        this.unsubscribe();
    } } : e.prototype._complete; return a; } (0, L.__extends)(t, e); t.prototype.unsubscribe = function () { var t; if (!this.shouldUnsubscribe || this.shouldUnsubscribe()) {
        var n = this.closed;
        e.prototype.unsubscribe.call(this);
        n || null == (t = this.onFinalize) || t.call(this);
    } }; return t; }(nI);
    function nY(e, t) { return nB(function (n, r) { var i = 0; n.subscribe(nW(r, function (n) { r.next(e.call(t, n, i++)); })); }); }
    function nJ(e, t, n, r, i) { if (undefined === r) {
        (r = 0);
    } if (undefined === i) {
        (i = false);
    } var o = t.schedule(function () { n(); i ? e.add(this.schedule(null, r)) : this.unsubscribe(); }, r); if (e.add(o), !i)
        return o; }
    function nG(e, t, n) { return (undefined === n && (n = 1 / 0), nu(t)) ? nG(function (n, r) { return nY(function (e, i) { return t(n, e, r, i); })(nz(e(n, r))); }, n) : ("number" == typeof t && (n = t), nB(function (t, r) { var i, o, s, a, u, c, l, d; i = n; o = []; s = 0; a = 0; u = false; c = function () { !u || o.length || s || r.complete(); }; l = function (e) { return s < i ? d(e) : o.push(e); }; d = function (t) { s++; var n = false; nz(e(t, a++)).subscribe(nW(r, function (e) { r.next(e); }, function () { n = true; }, undefined, function () { if (n)
        try {
            for (s--; o.length && s < i;)
                !function () { var e = o.shift(); d(e); }();
            c();
        }
        catch (e) {
            r.error(e);
        } })); }; t.subscribe(nW(r, l, function () { u = true; c(); })); return function () { }; })); }
    var nQ = Array.isArray, nZ = ["addListener", "removeListener"], nX = ["addEventListener", "removeEventListener"], n0 = ["on", "off"];
    function n1(e, t, n, r) { if (nu(n) && (r = n, n = undefined), r) {
        return n1(e, t, n).pipe((i = r, nY(function (e) { return nQ(e) ? i.apply(undefined, (0, L.__spreadArray)([], (0, L.__read)(e))) : i(e); })));
    } var i, o, s, a, u = (0, L.__read)(nu((o = e).addEventListener) && nu(o.removeEventListener) ? nX.map(function (r) { return function (i) { return e[r](t, i, n); }; }) : nu((s = e).addListener) && nu(s.removeListener) ? nZ.map(n2(e, t)) : nu((a = e).on) && nu(a.off) ? n0.map(n2(e, t)) : [], 2), c = u[0], l = u[1]; if (!c && na(e))
        return nG(function (e) { return n1(e, t, n); })(nz(e)); if (!c)
        throw TypeError("Invalid event target"); return new nU(function (e) { var t = function () { for (var t = [], n = 0; n < arguments.length; n++)
        t[n] = arguments[n]; return e.next(1 < t.length ? t : t[0]); }; c(t); return function () { return l(t); }; }); }
    function n2(e, t) { return function (n) { return function (r) { return e[n](t, r); }; }; }
    var n4 = nl(function (e) { return function () { e(this); this.name = "ObjectUnsubscribedError"; this.message = "object unsubscribed"; }; }), n3 = function (e) { function t() { var t = e.call(this) || this; t.closed = false; t.currentObservers = null; t.observers = []; t.isStopped = false; t.hasError = false; t.thrownError = null; return t; } (0, L.__extends)(t, e); t.prototype.lift = function (e) { var t = new n5(this, this); t.operator = e; return t; }; t.prototype._throwIfClosed = function () { if (this.closed)
        throw new n4; }; t.prototype.next = function (e) { var t = this; nT(function () { var n, r; if (t._throwIfClosed(), !t.isStopped) {
        t.currentObservers || (t.currentObservers = Array.from(t.observers));
        try {
            for (var i = (0, L.__values)(t.currentObservers), o = i.next(); !o.done; o = i.next())
                o.value.next(e);
        }
        catch (e) {
            n = { error: e };
        }
        finally {
            try {
                if (o && !o.done && (r = i.return)) {
                    r.call(i);
                }
            }
            finally {
                if (n)
                    throw n.error;
            }
        }
    } }); }; t.prototype.error = function (e) { var t = this; nT(function () { if (t._throwIfClosed(), !t.isStopped) {
        t.hasError = t.isStopped = true;
        t.thrownError = e;
        for (var n = t.observers; n.length;)
            n.shift().error(e);
    } }); }; t.prototype.complete = function () { var e = this; nT(function () { if (e._throwIfClosed(), !e.isStopped) {
        e.isStopped = true;
        for (var t = e.observers; t.length;)
            t.shift().complete();
    } }); }; t.prototype.unsubscribe = function () { this.isStopped = this.closed = true; this.observers = this.currentObservers = null; }; Object.defineProperty(t.prototype, "observed", { get: function () { var e; return (null == (e = this.observers) ? undefined : e.length) > 0; }, enumerable: false, configurable: true }); t.prototype._trySubscribe = function (t) { this._throwIfClosed(); return e.prototype._trySubscribe.call(this, t); }; t.prototype._subscribe = function (e) { this._throwIfClosed(); this._checkFinalizedStatuses(e); return this._innerSubscribe(e); }; t.prototype._innerSubscribe = function (e) { var t = this, n = this.hasError, r = this.isStopped, i = this.observers; return n || r ? nh : (this.currentObservers = null, i.push(e), new np(function () { t.currentObservers = null; nf(i, e); })); }; t.prototype._checkFinalizedStatuses = function (e) { var t = this.hasError, n = this.thrownError, r = this.isStopped; t ? e.error(n) : r && e.complete(); }; t.prototype.asObservable = function () { var e = new nU; e.source = this; return e; }; t.create = function (e, t) { return new n5(e, t); }; return t; }(nU), n5 = function (e) { function t(t, n) { var r = e.call(this) || this; r.destination = t; r.source = n; return r; } (0, L.__extends)(t, e); t.prototype.next = function (e) { var t, n; null == (n = null == (t = this.destination) ? undefined : t.next) || n.call(t, e); }; t.prototype.error = function (e) { var t, n; null == (n = null == (t = this.destination) ? undefined : t.error) || n.call(t, e); }; t.prototype.complete = function () { var e, t; null == (t = null == (e = this.destination) ? undefined : e.complete) || t.call(e); }; t.prototype._subscribe = function (e) { var t, n; return null != (n = null == (t = this.source) ? undefined : t.subscribe(e)) ? n : nh; }; return t; }(n3);
    function n6(e) { if (undefined === e) {
        (e = {});
    } var t = e.connector, n = undefined === t ? function () { return new n3; } : t, r = e.resetOnError, i = undefined === r || r, o = e.resetOnComplete, s = undefined === o || o, a = e.resetOnRefCountZero, u = undefined === a || a; return function (e) { var t, r, o, a = 0, c = false, l = false, d = function () { null == r || r.unsubscribe(); r = undefined; }, f = function () { d(); t = o = undefined; c = l = false; }, p = function () { var e = t; f(); null == e || e.unsubscribe(); }; return nB(function (e, h) { a++; l || c || d(); var v = o = null != o ? o : n(); h.add(function () { 0 != --a || l || c || (r = n8(p, u)); }); v.subscribe(h); if (!t && a > 0) {
        (t = new nO({ next: function (e) { return v.next(e); }, error: function (e) { l = true; d(); r = n8(f, i, e); v.error(e); }, complete: function () { c = true; d(); r = n8(f, s); v.complete(); } }), nz(e).subscribe(t));
    } })(e); }; }
    function n8(e, t) { for (var n = [], r = 2; r < arguments.length; r++)
        n[r - 2] = arguments[r]; if (true === t)
        return void e(); if (false !== t) {
        var i = new nO({ next: function () { i.unsubscribe(); e(); } });
        return nz(t.apply(undefined, (0, L.__spreadArray)([], (0, L.__read)(n)))).subscribe(i);
    } }
    var n7 = ["id", "class", "style", "value", "onclick", "onchange", "oninput", "onblur", "onsubmit", "onfocus", "onkeydown", "onkeyup", "onkeypress", "data-reactid", "data-react-checksum", "data-reactroot"], n9 = ["type"], re = ["svg", "path", "g"], rt = ["password", "hidden"], rn = function (e) { return e ? function (e) { for (var t = 0, n = 0; n < e.length; n++) {
        var r = e[n];
        if (null === r)
            t += 4;
        else {
            var i = function e(t, n) { if (undefined === n) {
                (n = false);
            } try {
                if (null == t) {
                    if (n)
                        return "None";
                    return null;
                }
                if ("string" == typeof t) {
                    if (n) {
                        if ((t = t.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/\t/g, "\\t").replace(/\r/g, "\\r")).includes('"'))
                            return "'".concat(t, "'");
                        if (t.includes("'"))
                            return '"'.concat(t.replace(/'/g, "\\'"), '"');
                        return "'".concat(t, "'");
                    }
                    return t;
                }
                if ("boolean" == typeof t)
                    return t ? "True" : "False";
                else if (Array.isArray(t)) {
                    var r = t.map(function (t) { return e(t, true); });
                    return "[".concat(r.join(", "), "]");
                }
                else if ("object" == typeof t) {
                    var i = Object.entries(t).filter(function (e) { var t = (0, L.__read)(e, 1)[0]; return null != t; }).map(function (t) { var n = (0, L.__read)(t, 2), r = n[0], i = n[1]; return "".concat(String(e(r, true)), ": ").concat(String(e(i, true))); }), o = "{".concat(i.join(", "), "}");
                    o.includes("\\'") && (o = o.replace(/'/g, "'").replace(/'/g, "\\'"));
                    return o;
                }
                return t.toString();
            }
            catch (e) {
                return null;
            } }(r);
            t += i ? Array.from(i).length : 4;
        }
        if (t > 1024)
            return e.slice(0, n);
    } return e; }((function (e) { var t = []; if (!e)
        return t; t.push(e); for (var n = e.parentElement; n && "HTML" !== n.tagName;)
        t.push(n), n = n.parentElement; return t; })(e).map(function (e) { return function (e) { if (null === e)
        return null; var t, n, r, i, o, s, a = String(e.tagName).toLowerCase(), u = { tag: a }, c = Array.from(null != (i = null == (r = e.parentElement) ? undefined : r.children) ? i : []); if (c.length) {
        (u.index = c.indexOf(e), u.indexOfType = c.filter(function (t) { return t.tagName === e.tagName; }).indexOf(e));
    } var l = null == (s = null == (o = e.previousElementSibling) ? undefined : o.tagName) ? undefined : s.toLowerCase(); if (l) {
        (u.prevSib = String(l));
    } var d = e.getAttribute("id"); if (d) {
        (u.id = String(d));
    } var f = Array.from(e.classList); if (f.length) {
        (u.classes = f);
    } var p = {}, h = Array.from(e.attributes).filter(function (e) { return !n7.includes(e.name); }), v = !ra(e); if (!rt.includes(String(e.getAttribute("type"))) && !re.includes(a))
        try {
            for (var g = (0, L.__values)(h), _ = g.next(); !_.done; _ = g.next()) {
                var m = _.value;
                if ((!v || n9.includes(m.name))) {
                    (p[m.name] = String(m.value).substring(0, 128));
                }
            }
        }
        catch (e) {
            t = { error: e };
        }
        finally {
            try {
                if (_ && !_.done && (n = g.return)) {
                    n.call(g);
                }
            }
            finally {
                if (t)
                    throw t.error;
            }
        } Object.keys(p).length && (u.attrs = p); return u; }(e); })) : []; }, rr = ["input", "select", "textarea"], ri = function (e, t) { var n, r = null == (n = null == window ? undefined : window.getComputedStyle) ? undefined : n.call(window, e); return (null == r ? undefined : r.getPropertyValue("cursor")) === "pointer" && "click" === t; }, ro = function (e, t, n) { undefined === n && (n = false); return function (r, i) { var o, s, a = e.pageUrlAllowlist, u = e.shouldTrackEventResolver, c = null == (s = null == (o = null == i ? undefined : i.tagName) ? undefined : o.toLowerCase) ? undefined : s.call(o); if (!c)
        return false; if (u)
        return u(r, i); if (!rc(window.location.href, a))
        return false; var l = String(null == i ? undefined : i.getAttribute("type")) || ""; if ("string" == typeof l)
        switch (l.toLowerCase()) {
            case "hidden":
            case "password": return false;
        } var d = ri(i, r); if (n && d)
        return true; if (t && !t.some(function (e) { var t; return !!(null == (t = null == i ? undefined : i.matches) ? undefined : t.call(i, e)); }))
        return false; switch (c) {
        case "input":
        case "select":
        case "textarea": return "change" === r || "click" === r;
        default:
            if (d)
                return true;
            return "click" === r;
    } }; }, rs = function (e) { if (null == e)
        return false; if ("string" == typeof e && (/^(?:(4[0-9]{12}(?:[0-9]{3})?)|(5[1-5][0-9]{14})|(6(?:011|5[0-9]{2})[0-9]{12})|(3[47][0-9]{13})|(3(?:0[0-5]|[68][0-9])[0-9]{11})|((?:2131|1800|35[0-9]{3})[0-9]{11}))$/.test((e || "").replace(/[- ]/g, "")) || /(^\d{3}-?\d{2}-?\d{4}$)/.test(e)))
        return false; return true; }, ra = function (e) { var t, n, r, i = null == (n = null == (t = null == e ? undefined : e.tagName) ? undefined : t.toLowerCase) ? undefined : n.call(t), o = e instanceof HTMLElement && (null == (r = e.getAttribute("contenteditable")) ? undefined : r.toLowerCase()) === "true"; return !rr.includes(i) && !o; }, ru = function (e) { var t = ""; ra(e) && e.childNodes && e.childNodes.length && e.childNodes.forEach(function (e) { var n = ""; e && 3 === e.nodeType ? e.textContent && (n = e.textContent) : n = ru(e); t += n.split(/(\s+)/).filter(rs).join("").replace(/[\r\n]/g, " ").replace(/[ ]+/g, " ").substring(0, 255); }); return t; }, rc = function (e, t) { return !t || !t.length || t.some(function (t) { return "string" == typeof t ? e === t : e.match(t); }); }, rl = function (e) { return Object.keys(e).reduce(function (t, n) { var r = e[n]; null != r && ("object" != typeof r || 0 !== Object.keys(r).length) && ("string" != typeof r || 0 !== r.trim().length) && (t[n] = r); return t; }, {}); }, rd = function (e) { var t, n = e.parentElement; if (!n)
        return ""; try {
        t = n.querySelector(":scope>span,h1,h2,h3,h4,h5,h6");
    }
    catch (e) {
        t = null;
    } if (t) {
        var r = t.textContent || "";
        return rs(r) ? r : "";
    } return rd(n); }, rf = function (e, t) { return e ? t.some(function (t) { var n; return null == (n = null == e ? undefined : e.matches) ? undefined : n.call(e, t); }) ? e : rf(null == e ? undefined : e.parentElement, t) : null; }, rp = function (e) { if (!e)
        return {}; var t, n, r, i = null == (r = null == (n = null == e ? undefined : e.tagName) ? undefined : n.toLowerCase) ? undefined : r.call(n); return rl(((t = {})[nn] = i, t[nr] = ru(e), t[ni] = window.location.href.split("?")[0], t)); }, rh = function (e) { return null !== e.event.target && !!e.closestTrackedAncestor; }, rv = function (e, t, n) { var r, i, o, s = null == (o = null == (i = null == t ? undefined : t.tagName) ? undefined : i.toLowerCase) ? undefined : o.call(i), a = "function" == typeof t.getBoundingClientRect ? t.getBoundingClientRect() : { left: null, top: null }, u = t.getAttribute("aria-label"), c = t.getAttributeNames().reduce(function (e, r) { if (r.startsWith(n)) {
        var i = r.replace(n, ""), o = t.getAttribute(r);
        if (i) {
            (e[i] = o || "");
        }
    } return e; }, {}), l = rd(t), d = ((r = {})["[Amplitude] Element ID"] = t.getAttribute("id") || "", r["[Amplitude] Element Class"] = t.getAttribute("class"), r["[Amplitude] Element Hierarchy"] = rn(t), r[nn] = s, r[nr] = ru(t), r["[Amplitude] Element Position Left"] = null == a.left ? null : Math.round(a.left), r["[Amplitude] Element Position Top"] = null == a.top ? null : Math.round(a.top), r["[Amplitude] Element Aria Label"] = u, r["[Amplitude] Element Attributes"] = c, r["[Amplitude] Element Parent Label"] = l, r[ni] = window.location.href.split("?")[0], r["[Amplitude] Page Title"] = "u" > typeof document && document.title || "", r["[Amplitude] Viewport Height"] = window.innerHeight, r["[Amplitude] Viewport Width"] = window.innerWidth, r); "a" === s && "click" === e && t instanceof HTMLAnchorElement && (d["[Amplitude] Element Href"] = t.href); return rl(d); }, rg = function (e, t, n, r, i) { if (undefined === i) {
        (i = false);
    } var o, s = { event: e, timestamp: Date.now(), type: t }; if (("click" === (o = s).type || "change" === o.type) && null !== s.event.target) {
        if (i && ri(s.event.target, s.type))
            return s.closestTrackedAncestor = s.event.target, s.targetElementProperties = rv(s.type, s.closestTrackedAncestor, r), s;
        var a = rf(s.event.target, n);
        if (a) {
            (s.closestTrackedAncestor = a, s.targetElementProperties = rv(s.type, a, r));
        }
    } return s; }, r_ = function (e, t) { if ("DOM_ELEMENT" === e.sourceType) {
        var n = document.documentElement;
        return (e.scope && t && (n = t.closest(e.scope)), n && e.selector) ? n.querySelector(e.selector) : n;
    } }, rm = function (e, t) { if ("DOM_ELEMENT" === e.sourceType) {
        var n = r_(e, t);
        if (n) {
            if ("TEXT" === e.elementExtractType)
                return n.textContent;
            if ("ATTRIBUTE" === e.elementExtractType && e.attribute)
                return n.getAttribute(e.attribute);
        }
    } }, ry = function (e, t) { e.forEach(function (e) { if ("string" != typeof e && "ATTACH_EVENT_PROPERTY" === e.actionType) {
        var n = rm(e.dataSource, t.closestTrackedAncestor);
        t.targetElementProperties[e.destinationKey] = n;
    } }); }, rb = function () { function e(e) { var t = (undefined === e ? {} : e).origin, n = this; this.endpoint = no; this.requestCallbacks = {}; this.onSelect = function (e) { n.notify({ action: "element-selected", data: e }); }; this.onTrack = function (e, t) { "selector-mode-changed" === e ? n.notify({ action: "track-selector-mode-changed", data: t }) : "selector-moved" === e && n.notify({ action: "track-selector-moved", data: t }); }; this.endpoint = undefined === t ? no : t; } e.prototype.notify = function (e) { var t, n, r, i; null == (n = null == (t = this.logger) ? undefined : t.debug) || n.call(t, "Message sent: ", JSON.stringify(e)); null == (i = null == (r = window.opener) ? undefined : r.postMessage) || i.call(r, e, this.endpoint); }; e.prototype.sendRequest = function (e, t, n) { var r = this; if (undefined === n) {
        (n = { timeout: 15e3 });
    } var i = "".concat(Date.now(), "-").concat(Math.random().toString(36).substr(2, 9)), o = { id: i, action: e, args: t }; return new Promise(function (t, s) { r.requestCallbacks[i] = { resolve: t, reject: s }; r.notify(o); if ((null == n ? undefined : n.timeout) > 0) {
        setTimeout(function () { s(Error("".concat(e, " timed out (id: ").concat(i, ")"))); delete r.requestCallbacks[i]; }, n.timeout);
    } }); }; e.prototype.handleResponse = function (e) { var t; if (!this.requestCallbacks[e.id]) {
        null == (t = this.logger) || t.warn("No callback found for request id: ".concat(e.id));
        return;
    } this.requestCallbacks[e.id].resolve(e.responseData); delete this.requestCallbacks[e.id]; }; e.prototype.setup = function (e) { var t = this, n = undefined === e ? {} : e, r = n.logger, i = n.endpoint, o = n.isElementSelectable, s = n.cssSelectorAllowlist, a = n.actionClickAllowlist; this.logger = r; if (i && this.endpoint === no) {
        (this.endpoint = i);
    } var u = null; window.addEventListener("message", function (e) { if (null == (r = null == (n = t.logger) ? undefined : n.debug) || r.call(n, "Message received: ", JSON.stringify(e)), t.endpoint === e.origin) {
        var n, r, i, c, l, d = null == e ? undefined : e.data, f = null == d ? undefined : d.action;
        if (f)
            if ("id" in d)
                null == (c = null == (i = t.logger) ? undefined : i.debug) || c.call(i, "Received Response to previous request: ", JSON.stringify(e)), t.handleResponse(d);
            else if ("ping" === f)
                t.notify({ action: "pong" });
            else if ("initialize-visual-tagging-selector" === f) {
                var p, h = null == d ? undefined : d.data;
                (p = "https://cdn.amplitude.com/libs/visual-tagging-selector-1.0.0-alpha.js.gz", new Promise(function (e, t) { var n; try {
                    var r = document.createElement("script");
                    r.type = "text/javascript";
                    r.async = true;
                    r.src = p;
                    r.addEventListener("load", function () { e({ status: true }); }, { once: true });
                    r.addEventListener("error", function () { t({ status: false, message: "Failed to load the script ".concat(p) }); });
                    null == (n = document.head) || n.appendChild(r);
                }
                catch (e) {
                    t(e);
                } })).then(function () { var e; u = null == (e = null == window ? undefined : window.amplitudeVisualTaggingSelector) ? undefined : e.call(window, { getEventTagProps: rp, isElementSelectable: function (e) { return !o || o((null == h ? undefined : h.actionType) || "click", e); }, onTrack: t.onTrack, onSelect: t.onSelect, visualHighlightClass: "amp-visual-tagging-selector-highlight", messenger: t, cssSelectorAllowlist: s, actionClickAllowlist: a, extractDataFromDataSource: rm }); t.notify({ action: "selector-loaded" }); }).catch(function () { var e; null == (e = t.logger) || e.warn("Failed to initialize visual tagging selector"); });
            }
            else
                "close-visual-tagging-selector" === f && (null == (l = null == u ? undefined : u.close) || l.call(u));
    } }); this.notify({ action: "page-loaded" }); }; return e; }();
    function rw(e, t) { return nB(function (n, r) { var i = 0; n.subscribe(nW(r, function (n) { return e.call(t, n, i++) && r.next(n); })); }); }
    var rE = function (e) { function t(t, n) { return e.call(this) || this; } (0, L.__extends)(t, e); t.prototype.schedule = function (e, t) { undefined === t && (t = 0); return this; }; return t; }(np), rS = { setInterval: function (e, t) { for (var n = [], r = 2; r < arguments.length; r++)
            n[r - 2] = arguments[r]; var i = rS.delegate; return (null == i ? undefined : i.setInterval) ? i.setInterval.apply(i, (0, L.__spreadArray)([e, t], (0, L.__read)(n))) : setInterval.apply(undefined, (0, L.__spreadArray)([e, t], (0, L.__read)(n))); }, clearInterval: function (e) { var t = rS.delegate; return ((null == t ? undefined : t.clearInterval) || clearInterval)(e); }, delegate: undefined }, rT = function (e) { function t(t, n) { var r = e.call(this, t, n) || this; r.scheduler = t; r.work = n; r.pending = false; return r; } (0, L.__extends)(t, e); t.prototype.schedule = function (e, t) { if (undefined === t && (t = 0), this.closed)
        return this; this.state = e; var n, r = this.id, i = this.scheduler; null != r && (this.id = this.recycleAsyncId(i, r, t)); this.pending = true; this.delay = t; this.id = null != (n = this.id) ? n : this.requestAsyncId(i, this.id, t); return this; }; t.prototype.requestAsyncId = function (e, t, n) { undefined === n && (n = 0); return rS.setInterval(e.flush.bind(e, this), n); }; t.prototype.recycleAsyncId = function (e, t, n) { if (undefined === n && (n = 0), null != n && this.delay === n && false === this.pending)
        return t; if (null != t) {
        rS.clearInterval(t);
    } }; t.prototype.execute = function (e, t) { if (this.closed)
        return Error("executing a cancelled action"); this.pending = false; var n = this._execute(e, t); if (n)
        return n; if (false === this.pending && null != this.id) {
        (this.id = this.recycleAsyncId(this.scheduler, this.id, null));
    } }; t.prototype._execute = function (e, t) { var n, r = false; try {
        this.work(e);
    }
    catch (e) {
        r = true;
        n = e || Error("Scheduled action threw falsy error");
    } if (r)
        return this.unsubscribe(), n; }; t.prototype.unsubscribe = function () { if (!this.closed) {
        var t = this.id, n = this.scheduler, r = n.actions;
        this.work = this.state = this.scheduler = null;
        this.pending = false;
        nf(r, this);
        if (null != t) {
            (this.id = this.recycleAsyncId(n, t, null));
        }
        this.delay = null;
        e.prototype.unsubscribe.call(this);
    } }; return t; }(rE), rI = { now: function () { return (rI.delegate || Date).now(); }, delegate: undefined }, rk = function () { function e(t, n) { if (undefined === n) {
        (n = e.now);
    } this.schedulerActionCtor = t; this.now = n; } e.prototype.schedule = function (e, t, n) { undefined === t && (t = 0); return new this.schedulerActionCtor(this, e).schedule(n, t); }; e.now = rI.now; return e; }(), rA = new (function (e) { function t(t, n) { if (undefined === n) {
        (n = rk.now);
    } var r = e.call(this, t, n) || this; r.actions = []; r._active = false; return r; } (0, L.__extends)(t, e); t.prototype.flush = function (e) { var t, n = this.actions; if (this._active)
        return void n.push(e); this._active = true; do
        if (t = e.execute(e.state, e.delay))
            break;
    while (e = n.shift()); if (this._active = false, t) {
        for (; e = n.shift();)
            e.unsubscribe();
        throw t;
    } }; return t; }(rk))(rT);
    function rP(e) { undefined === e && (e = 1 / 0); return nG(nN, e); }
    var rO = new nU(function (e) { return e.complete(); });
    function rC(e) { return e && nu(e.schedule); }
    function rR(e) { return e[e.length - 1]; }
    function rx(e) { return rC(rR(e)) ? e.pop() : undefined; }
    function rL(e, t) { undefined === t && (t = 0); return nB(function (n, r) { n.subscribe(nW(r, function (n) { return nJ(r, e, function () { return r.next(n); }, t); }, function () { return nJ(r, e, function () { return r.complete(); }, t); }, function (n) { return nJ(r, e, function () { return r.error(n); }, t); })); }); }
    function rN(e, t) { undefined === t && (t = 0); return nB(function (n, r) { r.add(e.schedule(function () { return n.subscribe(r); }, t)); }); }
    function rU(e, t) { if (!e)
        throw Error("Iterable cannot be null"); return new nU(function (n) { nJ(n, t, function () { var r = e[Symbol.asyncIterator](); nJ(n, t, function () { r.next().then(function (e) { e.done ? n.complete() : n.next(e.value); }); }, 0, true); }); }); }
    function rD(e, t) { return t ? function (e, t) { if (null != e) {
        if (nu(e[nL]))
            return nz(e).pipe(rN(t), rL(t));
        if (na(e))
            return new nU(function (n) { var r = 0; return t.schedule(function () { r === e.length ? n.complete() : (n.next(e[r++]), n.closed || this.schedule()); }); });
        if (nc(e))
            return nz(e).pipe(rN(t), rL(t));
        if (nq(e))
            return rU(e, t);
        if (nF(e))
            return new nU(function (n) { var r; nJ(n, t, function () { r = e[nM](); nJ(n, t, function () { var e, t, i; try {
                t = (e = r.next()).value;
                i = e.done;
            }
            catch (e) {
                n.error(e);
                return;
            } i ? n.complete() : n.next(t); }, 0, true); }); return function () { return nu(null == r ? undefined : r.return) && r.return(); }; });
        if (nV(e))
            return rU(n$(e), t);
    } throw nj(e); }(e, t) : nz(e); }
    function rq() { for (var e, t = [], n = 0; n < arguments.length; n++)
        t[n] = arguments[n]; var r = rx(t), i = (e = 1 / 0, "number" == typeof rR(t) ? t.pop() : e); return t.length ? 1 === t.length ? nz(t[0]) : rP(i)(rD(t, r)) : rO; }
    function rj(e) { return e <= 0 ? function () { return rO; } : nB(function (t, n) { var r = 0; t.subscribe(nW(n, function (t) { if (++r <= e) {
        (n.next(t), e <= r && n.complete());
    } })); }); }
    function rM(e) { return e instanceof Date && !isNaN(e); }
    function rF(e, t, n) { if (undefined === e) {
        (e = 0);
    } if (undefined === n) {
        (n = rA);
    } var r = -1; null != t && (rC(t) ? n = t : r = t); return new nU(function (t) { var i = rM(e) ? e - n.now() : e; if (i < 0) {
        (i = 0);
    } var o = 0; return n.schedule(function () { t.closed || (t.next(o++), 0 <= r ? this.schedule(undefined, r) : t.complete()); }, i); }); }
    var r$ = nl(function (e) { return function (t) { if (undefined === t) {
        (t = null);
    } e(this); this.message = "Timeout has occurred"; this.name = "TimeoutError"; this.info = t; }; });
    function rV(e) { throw new r$(e); }
    var rz = function () { return new nU(function (e) { var t = new MutationObserver(function (t) { e.next(t); }); t.observe(document.body, { childList: true, attributes: true, characterData: true, subtree: true }); return function () { return t.disconnect(); }; }); }, rK = function (e) { undefined === e && (e = "click"); return n1(document, e, { capture: true }); }, rB = function (e, t) { try {
        if ("[Amplitude] Element Text" === t.subprop_key)
            return "is" === t.subprop_op && t.subprop_value.includes(e.targetElementProperties["[Amplitude] Element Text"]);
        if ("[Amplitude] Element Hierarchy" === t.subprop_key)
            return "autotrack css match" === t.subprop_op && !!e.closestTrackedAncestor.closest(t.subprop_value.toString());
    }
    catch (e) {
        console.error("Error matching event to filter", e);
    } return false; }, rW = { "[Amplitude] Element Clicked": "click", "[Amplitude] Element Changed": "change" }, rH = function (e) { var t, n, r, i, o = Object.values(rW).reduce(function (e, t) { e[t] = new Set; return e; }, {}); if (!e)
        return o; try {
        for (var s = (0, L.__values)(e), a = s.next(); !a.done; a = s.next()) {
            var u = a.value;
            try {
                try {
                    for (var c = (r = undefined, (0, L.__values)(u.definition)), l = c.next(); !l.done; l = c.next()) {
                        var d = rW[l.value.event_type];
                        if (d) {
                            o[d].add(u.id);
                        }
                    }
                }
                catch (e) {
                    r = { error: e };
                }
                finally {
                    try {
                        if (l && !l.done && (i = c.return)) {
                            i.call(c);
                        }
                    }
                    finally {
                        if (r)
                            throw r.error;
                    }
                }
            }
            catch (e) {
                console.warn("Skipping Labeled Event due to malformed definition", null == u ? undefined : u.id, e);
            }
        }
    }
    catch (e) {
        t = { error: e };
    }
    finally {
        try {
            if (a && !a.done && (n = s.return)) {
                n.call(s);
            }
        }
        finally {
            if (t)
                throw t.error;
        }
    } return o; }, rY = function (e) { var t, n, r, i, o = new Map; try {
        for (var s = (0, L.__values)(e), a = s.next(); !a.done; a = s.next()) {
            var u = a.value;
            try {
                for (var c = (r = undefined, (0, L.__values)(u.conditions)), l = c.next(); !l.done; l = c.next()) {
                    var d = l.value;
                    if ("LABELED_EVENT" === d.type) {
                        var f = d.match.eventId, p = o.get(f);
                        p || (p = [], o.set(f, p));
                        p.push(u);
                    }
                }
            }
            catch (e) {
                r = { error: e };
            }
            finally {
                try {
                    if (l && !l.done && (i = c.return)) {
                        i.call(c);
                    }
                }
                finally {
                    if (r)
                        throw r.error;
                }
            }
        }
    }
    catch (e) {
        t = { error: e };
    }
    finally {
        try {
            if (a && !a.done && (n = s.return)) {
                n.call(s);
            }
        }
        finally {
            if (t)
                throw t.error;
        }
    } return o; }, rJ = function (e, t) { var n, r, i, o, s = new Set; try {
        for (var a = (0, L.__values)(e), u = a.next(); !u.done; u = a.next()) {
            var c = u.value, l = t.get(c.id);
            if (l)
                try {
                    for (var d = (i = undefined, (0, L.__values)(l)), f = d.next(); !f.done; f = d.next()) {
                        var p = f.value;
                        s.add(p);
                    }
                }
                catch (e) {
                    i = { error: e };
                }
                finally {
                    try {
                        if (f && !f.done && (o = d.return)) {
                            o.call(d);
                        }
                    }
                    finally {
                        if (i)
                            throw i.error;
                    }
                }
        }
    }
    catch (e) {
        n = { error: e };
    }
    finally {
        try {
            if (u && !u.done && (r = a.return)) {
                r.call(a);
            }
        }
        finally {
            if (n)
                throw n.error;
        }
    } return Array.from(s); }, rG = function () { function e(e, t, n) { this.groupedLabeledEvents = e; this.labeledEventToTriggerMap = t; this.options = n; } e.prototype.evaluate = function (e) { var t, n, r = this.options.pageActions; if (!r)
        return e; var i = rJ(Array.from(this.groupedLabeledEvents[e.type]).map(function (e) { return r.labeledEvents[e]; }).filter(function (t) { return t.definition.some(function (t) { return rW[t.event_type] === e.type && t.filters.every(function (t) { return rB(e, t); }); }); }), this.labeledEventToTriggerMap); try {
        for (var o = (0, L.__values)(i), s = o.next(); !s.done; s = o.next()) {
            var a = s.value;
            ry(a.actions, e);
        }
    }
    catch (e) {
        t = { error: e };
    }
    finally {
        try {
            if (s && !s.done && (n = o.return)) {
                n.call(o);
            }
        }
        finally {
            if (t)
                throw t.error;
        }
    } return e; }; e.prototype.update = function (e, t, n) { this.groupedLabeledEvents = e; this.labeledEventToTriggerMap = t; this.options = n; }; return e; }();
    (v = C || (C = {})).ClickObservable = "clickObservable";
    v.ChangeObservable = "changeObservable";
    v.NavigateObservable = "navigateObservable";
    v.MutationObservable = "mutationObservable";
    var rQ = function (e) { if (undefined === e) {
        (e = {});
    } var t, n, r, i, o, s, a, u = e.dataAttributePrefix, c = undefined === u ? t3 : u, l = e.visualTaggingOptions, d = undefined === l ? { enabled: true, messenger: new rb } : l; e.cssSelectorAllowlist = null != (t = e.cssSelectorAllowlist) ? t : t4; e.actionClickAllowlist = null != (n = e.actionClickAllowlist) ? n : t5; e.debounceTime = null != (r = e.debounceTime) ? r : 0; var f = "@amplitude/plugin-autocapture-browser", p = [], h = function () { var t, n, r = rK().pipe(nY(function (t) { return rg(t, "click", e.cssSelectorAllowlist, c); }), n6()), i = n1(document, "change", { capture: true }).pipe(nY(function (t) { return rg(t, "change", e.cssSelectorAllowlist, c); }), n6()); if (window.navigation) {
        (n = n1(window.navigation, "navigate").pipe(nY(function (t) { return rg(t, "navigate", e.cssSelectorAllowlist, c); }), n6()));
    } var o = rz().pipe(nY(function (t) { return rg(t, "mutation", e.cssSelectorAllowlist, c); }), n6()); (t = {})[C.ClickObservable] = r; t[C.ChangeObservable] = i; t[C.NavigateObservable] = n; t[C.MutationObservable] = o; return t; }, v = rH(Object.values(null != (o = null == (i = e.pageActions) ? undefined : i.labeledEvents) ? o : {})), g = rY(null != (a = null == (s = e.pageActions) ? undefined : s.triggers) ? a : []), _ = new rG(v, g, e), m = function (t) { var n, r; if (t) {
        (e.pageActions = (0, L.__assign)((0, L.__assign)({}, e.pageActions), t), v = rH(Object.values(null != (n = e.pageActions.labeledEvents) ? n : {})), g = rY(null != (r = e.pageActions.triggers) ? r : []), _.update(v, g, e));
    } }; return { name: f, type: "enrichment", setup: function (t, n) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var r, i, o, s, a, u, l, v, g, y; return (0, L.__generator)(this, function (b) { var w, E, S, T, I, k, A, P, O, C, R, x, N, U, D, q, j, M, F, $, V, z, K, B, W, H, Y, J, G, Q, Z, X; return "u" < typeof document ? [2] : (t.fetchRemoteConfig && ne({ localConfig: t, configKeys: ["analyticsSDK.pageActions"] }).then(function (e) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var n, r; return (0, L.__generator)(this, function (i) { switch (i.label) {
            case 0: return i.trys.push([0, 2, , 3]), [4, e.getRemoteConfig("analyticsSDK", "pageActions")];
            case 1: return m(i.sent()), [3, 3];
            case 2: return n = i.sent(), null == (r = null == t ? undefined : t.loggerProvider) || r.error("Failed to fetch remote config: ".concat(String(n))), [3, 3];
            case 3: return [2];
        } }); }); }).catch(function (e) { var n; null == (n = null == t ? undefined : t.loggerProvider) || n.error("Failed to create remote config fetch: ".concat(String(e))); }), r = ro(e, e.cssSelectorAllowlist), i = ro(e, e.actionClickAllowlist), E = (w = { allObservables: o = h(), options: e, amplitude: n, shouldTrackEvent: r, evaluateTriggers: _.evaluate.bind(_) }).amplitude, S = w.allObservables, T = w.options, I = w.shouldTrackEvent, k = w.evaluateTriggers, C = rq((A = S.clickObservable).pipe(nB(function (e, t) { var n, r = false; e.subscribe(nW(t, function (e) { var i = n; n = e; if (r) {
            t.next([i, e]);
        } r = true; })); }), rw(function (e) { var t = (0, L.__read)(e, 2), n = t[0], r = t[1], i = n.event.target !== r.event.target, o = 20 >= Math.abs(r.event.screenX - n.event.screenX) && 20 >= Math.abs(r.event.screenY - n.event.screenY); return i && !o; })), A.pipe((P = T.debounceTime, undefined === O && (O = rA), nB(function (e, t) { var n = null, r = null, i = null, o = function () { if (n) {
            n.unsubscribe();
            n = null;
            var e = r;
            r = null;
            t.next(e);
        } }; function s() { var e = i + P, r = O.now(); if (r < e) {
            n = this.schedule(undefined, e - r);
            t.add(n);
            return;
        } o(); } e.subscribe(nW(t, function (e) { r = e; i = O.now(); n || (n = O.schedule(s, P), t.add(n)); }, function () { o(); t.complete(); }, undefined, function () { r = n = null; })); })), nY(function () { return "timeout"; }))), s = A.pipe((undefined === R && (R = rA), x = rF(0, R), function e(t, n) { return n ? function (r) { return function () { for (var e = [], t = 0; t < arguments.length; t++)
            e[t] = arguments[t]; return rP(1)(rD(e, rx(e))); }(n.pipe(rj(1), nB(function (e, t) { e.subscribe(nW(t, nb)); })), r.pipe(e(t))); } : nG(function (e, n) { return nz(t(e, n)).pipe(rj(1), nY(function () { return e; })); }); }(function () { return x; })), rw(rh), rw(function (e) { return I("click", e.closestTrackedAncestor); }), nY(function (e) { return k(e); }), nB(function (e, t) { var n = []; e.subscribe(nW(t, function (e) { return n.push(e); }, function () { t.next(n); t.complete(); })); nz(C).subscribe(nW(t, function () { var e = n; n = []; t.next(e); }, nb)); return function () { n = null; }; })).subscribe(function (e) { var t, n, r = (e.length, nt); try {
            for (var i = (0, L.__values)(e), o = i.next(); !o.done; o = i.next()) {
                var s = o.value;
                null == E || E.track(r, s.targetElementProperties);
            }
        }
        catch (e) {
            t = { error: e };
        }
        finally {
            try {
                if (o && !o.done && (n = i.return)) {
                    n.call(i);
                }
            }
            finally {
                if (t)
                    throw t.error;
            }
        } }), p.push(s), U = (N = { allObservables: o, getEventProperties: function () { for (var e = [], t = 0; t < arguments.length; t++)
                e[t] = arguments[t]; return rv.apply(undefined, (0, L.__spreadArray)((0, L.__spreadArray)([], (0, L.__read)(e), false), [c], false)); }, amplitude: n, shouldTrackEvent: r, evaluateTriggers: _.evaluate.bind(_) }).amplitude, D = N.allObservables, q = N.getEventProperties, j = N.shouldTrackEvent, M = N.evaluateTriggers, a = D.changeObservable.pipe(rw(rh), rw(function (e) { return j("change", e.closestTrackedAncestor); }), nY(function (e) { return M(e); })).subscribe(function (e) { null == U || U.track("[Amplitude] Element Changed", q("change", e.closestTrackedAncestor)); }), p.push(a), $ = (F = { allObservables: o, options: e, getEventProperties: function () { for (var e = [], t = 0; t < arguments.length; t++)
                e[t] = arguments[t]; return rv.apply(undefined, (0, L.__spreadArray)((0, L.__spreadArray)([], (0, L.__read)(e), false), [c], false)); }, amplitude: n, shouldTrackEvent: r, shouldTrackActionClick: i }).amplitude, V = F.allObservables, z = F.options, K = F.getEventProperties, B = F.shouldTrackEvent, W = F.shouldTrackActionClick, H = V.clickObservable, Y = V.mutationObservable, J = V.navigateObservable, G = H.pipe(rw(function (e) { return !B("click", e.closestTrackedAncestor); }), nY(function (e) { var t = rf(e.event.target, z.actionClickAllowlist); e.closestTrackedAncestor = t; null !== e.closestTrackedAncestor && (e.targetElementProperties = K(e.type, e.closestTrackedAncestor)); return e; }), rw(rh), rw(function (e) { return W("click", e.closestTrackedAncestor); })), Q = [Y], J && Q.push(J), Z = rq.apply(undefined, (0, L.__spreadArray)([], (0, L.__read)(Q), false)), u = G.pipe((X = function (e) { return Z.pipe(rj(1), function (e) { var t = rM(e) ? { first: e } : "number" == typeof e ? { each: e } : e, n = t.first, r = t.each, i = t.with, o = undefined === i ? rV : i, s = t.scheduler, a = undefined === s ? rA : s, u = t.meta, c = undefined === u ? null : u; if (null == n && null == r)
            throw TypeError("No timeout provided."); return nB(function (e, t) { var i, s, u = null, l = 0, d = function (e) { s = nJ(t, a, function () { try {
            i.unsubscribe();
            nz(o({ meta: c, lastValue: u, seen: l })).subscribe(t);
        }
        catch (e) {
            t.error(e);
        } }, e); }; i = e.subscribe(nW(t, function (e) { null == s || s.unsubscribe(); l++; t.next(u = e); if (r > 0) {
            d(r);
        } }, undefined, undefined, function () { (null == s ? undefined : s.closed) || null == s || s.unsubscribe(); u = null; })); l || d(null != n ? "number" == typeof n ? n : n - a.now() : r); }); }({ first: 500, with: function () { return rO; } }), nY(function () { return e; })); }, nB(function (e, t) { var n = null, r = 0, i = false, o = function () { return i && !n && t.complete(); }; e.subscribe(nW(t, function (e) { null == n || n.unsubscribe(); r++; nz(X(e)).subscribe(n = nW(t, function (e) { return t.next(e); }, function () { n = null; o(); })); }, function () { i = true; o(); })); }))).subscribe(function (e) { null == $ || $.track(nt, K("click", e.closestTrackedAncestor)); }), p.push(u), null == (g = null == t ? undefined : t.loggerProvider) || g.log("".concat(f, " has been successfully added.")), window.opener && d.enabled && (l = e.cssSelectorAllowlist, v = e.actionClickAllowlist, null == (y = d.messenger) || y.setup((0, L.__assign)((0, L.__assign)({ logger: null == t ? undefined : t.loggerProvider }, (null == t ? undefined : t.serverZone) && { endpoint: ns[t.serverZone] }), { isElementSelectable: ro(e, (0, L.__spreadArray)((0, L.__spreadArray)([], (0, L.__read)(l), false), (0, L.__read)(v), false)), cssSelectorAllowlist: l, actionClickAllowlist: v }))), [2]); }); }); }, execute: function (e) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { return [2, e]; }); }); }, teardown: function () { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var e, t, n, r; return (0, L.__generator)(this, function (i) { try {
            for (t = (e = (0, L.__values)(p)).next(); !t.done; t = e.next())
                t.value.unsubscribe();
        }
        catch (e) {
            n = { error: e };
        }
        finally {
            try {
                if (t && !t.done && (r = e.return)) {
                    r.call(e);
                }
            }
            finally {
                if (n)
                    throw n.error;
            }
        } return [2]; }); }); } }; }, rZ = (0, L.__spreadArray)(['input[type="button"]', 'input[type="submit"]', 'input[type="reset"]', 'input[type="image"]', 'input[type="file"]'], (0, L.__read)(["a", "button", '[role="button"]', '[role="link"]', '[role="menuitem"]', '[role="menuitemcheckbox"]', '[role="menuitemradio"]', '[role="option"]', '[role="tab"]', '[role="treeitem"]', '[contenteditable="true" i]']), false), rX = ["*"], r0 = Array.isArray, r1 = function (e) { if (undefined === e) {
        (e = {});
    } var t, n, r, i, o, s = "@amplitude/plugin-frustration-browser", a = [], u = null != (n = null == (t = e.rageClicks) ? undefined : t.cssSelectorAllowlist) ? n : rX, c = null != (i = null == (r = e.deadClicks) ? undefined : r.cssSelectorAllowlist) ? i : rZ, l = null != (o = e.dataAttributePrefix) ? o : t3, d = (0, L.__spreadArray)([], (0, L.__read)(new Set((0, L.__spreadArray)((0, L.__spreadArray)([], (0, L.__read)(u), false), (0, L.__read)(c), false))), false), f = function () { var e, t, n = rK("pointerdown").pipe(nY(function (e) { return rg(e, "click", d, l, true); }), n6()); if (window.navigation) {
        (t = n1(window.navigation, "navigate").pipe(nY(function (e) { return rg(e, "navigate", d, l); }), n6()));
    } var r = rz().pipe(nY(function (e) { return rg(e, "mutation", d, l); }), n6()); (e = {})[C.ClickObservable] = n; e[C.ChangeObservable] = new nU; e[C.NavigateObservable] = t; e[C.MutationObservable] = r; return e; }; return { name: s, type: "enrichment", setup: function (t, n) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var r, i, o, d, p, h; return (0, L.__generator)(this, function (v) { var g, _, m, y, b, w, E, S, T, I, k, A, P, O, C, R, x, N, U, D, q; return "u" < typeof document ? [2] : (r = ro(e, u), i = ro(e, c), _ = (g = { allObservables: o = f(), amplitude: n, shouldTrackRageClick: r }).amplitude, m = g.allObservables, y = g.shouldTrackRageClick, b = m.clickObservable, w = [], d = b.pipe(rw(rh), rw(function (e) { return y("click", e.closestTrackedAncestor); }), nY(function (e) { var t = e.timestamp; if (w.length > 0 && w[w.length - 1].closestTrackedAncestor !== e.closestTrackedAncestor) {
            w.splice(0, w.length);
        } for (var n = 0; n < w.length && !(t - w[n].timestamp < 1e3); n++)
            ; if (w.splice(0, n), w.push(e), w.length < 4)
            return null; var r = w[0], i = w[w.length - 1], o = (0, L.__assign)({ "[Amplitude] Begin Time": new Date(r.timestamp).toISOString(), "[Amplitude] End Time": new Date(i.timestamp).toISOString(), "[Amplitude] Duration": i.timestamp - r.timestamp, "[Amplitude] Clicks": w.map(function (e) { return { X: e.event.clientX, Y: e.event.clientY, Time: e.timestamp }; }), "[Amplitude] Click Count": w.length }, r.targetElementProperties); w.splice(0, w.length); return { rageClickEvent: o, time: r.timestamp }; }), rw(function (e) { return null !== e; })).subscribe(function (e) { if (null !== e) {
            _.track("[Amplitude] Rage Click", e.rageClickEvent, { time: e.time });
        } }), a.push(d), S = (E = { amplitude: n, allObservables: o, getEventProperties: function (e, t) { return rv(e, t, l); }, shouldTrackDeadClick: i }).amplitude, T = E.allObservables, I = E.getEventProperties, k = E.shouldTrackDeadClick, A = T.clickObservable, P = T.mutationObservable, O = T.navigateObservable, C = A.pipe(rw(rh), rw(function (e) { return k("click", e.closestTrackedAncestor); })), R = [P], O && R.push(O), x = rq.apply(undefined, (0, L.__spreadArray)([], (0, L.__read)(R), false)), p = C.pipe(nG(function (e) { var t; return (function () { for (var e, t, n = [], r = 0; r < arguments.length; r++)
            n[r] = arguments[r]; return 1 === (n = 1 === (t = n).length && r0(t[0]) ? t[0] : t).length ? nz(n[0]) : new nU((e = n, function (t) { for (var n = [], r = function (r) { n.push(nz(e[r]).subscribe(nW(t, function (e) { if (n) {
            for (var i = 0; i < n.length; i++)
                i !== r && n[i].unsubscribe();
            n = null;
        } t.next(e); }))); }, i = 0; n && !t.closed && i < e.length; i++)
            r(i); })); })(new nU(function (n) { t = setTimeout(function () { return n.next(e); }, 3e3); return function () { clearTimeout(t); }; }), x.pipe(rj(1), nY(function () { return null; }))).pipe(rw(function (e) { return null !== e; })); }), (undefined === N && (N = rA), U = rF(3e3, N), D = function () { return U; }, q = undefined, nB(function (e, t) { var n = null != q ? q : {}, r = n.leading, i = undefined === r || r, o = n.trailing, s = undefined !== o && o, a = false, u = null, c = null, l = false, d = function () { null == c || c.unsubscribe(); c = null; if (s) {
            (h(), l && t.complete());
        } }, f = function () { c = null; if (l) {
            t.complete();
        } }, p = function (e) { return c = nz(D()).subscribe(nW(t, d, f)); }, h = function () { if (a) {
            a = false;
            var e = u;
            u = null;
            t.next(e);
            l || p(e);
        } }; e.subscribe(nW(t, function (e) { a = true; u = e; c && !c.closed || (i ? h() : p(e)); }, function () { l = true; s && a && c && !c.closed || t.complete(); })); }))).subscribe(function (e) { var t = { "[Amplitude] X": e.event.clientX, "[Amplitude] Y": e.event.clientY }; S.track("[Amplitude] Dead Click", (0, L.__assign)((0, L.__assign)({}, I("click", e.closestTrackedAncestor)), t), { time: e.timestamp }); }), a.push(p), null == (h = null == t ? undefined : t.loggerProvider) || h.log("".concat(s, " has been successfully added.")), [2]); }); }); }, execute: function (e) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { return [2, e]; }); }); }, teardown: function () { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var e, t, n, r; return (0, L.__generator)(this, function (i) { try {
            for (t = (e = (0, L.__values)(a)).next(); !t.done; t = e.next())
                t.value.unsubscribe();
        }
        catch (e) {
            n = { error: e };
        }
        finally {
            try {
                if (t && !t.done && (r = e.return)) {
                    r.call(e);
                }
            }
            finally {
                if (n)
                    throw n.error;
            }
        } return [2]; }); }); } }; }, r2 = function () { function e(e) { this.request = e; } Object.defineProperty(e.prototype, "headers", { get: function () { if (this._headers)
            return this._headers; var e = this.request.headers; if (Array.isArray(e))
            this._headers = e.reduce(function (e, t) { var n = (0, L.__read)(t, 2), r = n[0], i = n[1]; e[r] = i; return e; }, {});
        else if (e instanceof Headers) {
            var t = {};
            e.forEach(function (e, n) { t[n] = e; });
            this._headers = t;
        }
        else
            "object" == typeof e && (this._headers = e); return this._headers; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "bodySize", { get: function () { if ("number" == typeof this._bodySize)
            return this._bodySize; var e = ei(); if (null == e ? undefined : e.TextEncoder) {
            var t = this.request.body;
            this._bodySize = r3(t, 100);
            return this._bodySize;
        } }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "method", { get: function () { return this.request.method; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "body", { get: function () { return "string" == typeof this.request.body ? this.request.body : null; }, enumerable: false, configurable: true }); return e; }(), r4 = function () { function e(e) { this.body = e; } Object.defineProperty(e.prototype, "bodySize", { get: function () { return r3(this.body, 100); }, enumerable: false, configurable: true }); return e; }();
    function r3(e, t) { var n, r, i, o, s = ei(), a = null == s ? undefined : s.TextEncoder; if (a) {
        if ("string" == typeof e)
            o = e, i = new a().encode(o).length;
        else if (e instanceof Blob)
            i = (o = e).size;
        else if (e instanceof URLSearchParams)
            o = e, i = new a().encode(o.toString()).length;
        else if (ArrayBuffer.isView(e))
            i = (o = e).byteLength;
        else if (e instanceof ArrayBuffer)
            i = (o = e).byteLength;
        else if (e instanceof FormData) {
            var u = 0, c = 0;
            try {
                for (var l = (0, L.__values)(e.entries()), d = l.next(); !d.done; d = l.next()) {
                    var f = (0, L.__read)(d.value, 2), p = f[0], h = f[1];
                    if (u += p.length, "string" == typeof h)
                        u += new a().encode(h).length;
                    else {
                        if (!(h instanceof Blob))
                            return;
                        u += h.size;
                    }
                    if (++c >= t)
                        return;
                }
            }
            catch (e) {
                n = { error: e };
            }
            finally {
                try {
                    if (d && !d.done && (r = l.return)) {
                        r.call(l);
                    }
                }
                finally {
                    if (n)
                        throw n.error;
                }
            }
            i = u;
        }
        else if (e instanceof ReadableStream) {
            o = e;
            return;
        }
        return i;
    } }
    var r5 = function () { function e(e) { this.response = e; } Object.defineProperty(e.prototype, "headers", { get: function () { var e; if (this._headers)
            return this._headers; if (this.response.headers instanceof Headers) {
            var t = this.response.headers, n = {};
            null == (e = null == t ? undefined : t.forEach) || e.call(t, function (e, t) { n[t] = e; });
            this._headers = n;
            return n;
        } }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "bodySize", { get: function () { if (undefined !== this._bodySize)
            return this._bodySize; var e, t, n = null == (t = null == (e = this.response.headers) ? undefined : e.get) ? undefined : t.call(e, "content-length"), r = n ? parseInt(n, 10) : undefined; this._bodySize = r; return r; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "status", { get: function () { return this.response.status; }, enumerable: false, configurable: true }); return e; }(), r6 = function () { function e(e, t, n) { this.statusCode = e; this.headersString = t; this.size = n; } Object.defineProperty(e.prototype, "bodySize", { get: function () { return this.size; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "status", { get: function () { return this.statusCode; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "headers", { get: function () { if (this.headersString) {
            var e, t, n = {}, r = this.headersString.split("\r\n");
            try {
                for (var i = (0, L.__values)(r), o = i.next(); !o.done; o = i.next()) {
                    var s = o.value, a = (0, L.__read)(s.split(": "), 2), u = a[0], c = a[1];
                    if (u && c) {
                        (n[u] = c);
                    }
                }
            }
            catch (t) {
                e = { error: t };
            }
            finally {
                try {
                    if (o && !o.done && (t = i.return)) {
                        t.call(i);
                    }
                }
                finally {
                    if (e)
                        throw e.error;
                }
            }
            return n;
        } }, enumerable: false, configurable: true }); return e; }(), r8 = function () { function e(e, t, n, r, i, o, s, a, u, c, l) { if (undefined === s) {
        (s = 0);
    } this.type = e; this.method = t; this.timestamp = n; this.startTime = r; this.url = i; this.requestWrapper = o; this.status = s; this.duration = a; this.responseWrapper = u; this.error = c; this.endTime = l; } e.prototype.toSerializable = function () { var e, t, n, r; return Object.fromEntries(Object.entries({ type: this.type, method: this.method, url: this.url, timestamp: this.timestamp, status: this.status, duration: this.duration, error: this.error, startTime: this.startTime, endTime: this.endTime, requestHeaders: null == (e = this.requestWrapper) ? undefined : e.headers, requestBodySize: null == (t = this.requestWrapper) ? undefined : t.bodySize, responseHeaders: null == (n = this.responseWrapper) ? undefined : n.headers, responseBodySize: null == (r = this.responseWrapper) ? undefined : r.bodySize }).filter(function (e) { var t = (0, L.__read)(e, 2); return undefined !== (t[0], t[1]); })); }; return e; }(), r7 = function (e, t) { if (undefined === t) {
        (t = es());
    } this.callback = e; this.id = t; }, r9 = new (function () { function e(t) { this.eventCallbacks = new Map; this.isObserving = false; this.logger = t; var n = ei(); if (e.isSupported()) {
        (this.globalScope = n);
    } } e.isSupported = function () { var e = ei(); return !!e && !!e.fetch; }; e.prototype.subscribe = function (e, t) { var n, r, i, o, s, a, u; if (this.logger || (this.logger = t), this.eventCallbacks.set(e.id, e), !this.isObserving) {
        var c = null == (i = null == (r = null == (n = this.globalScope) ? undefined : n.XMLHttpRequest) ? undefined : r.prototype) ? undefined : i.open, l = null == (a = null == (s = null == (o = this.globalScope) ? undefined : o.XMLHttpRequest) ? undefined : s.prototype) ? undefined : a.send;
        if (c && l) {
            this.observeXhr(c, l);
        }
        var d = null == (u = this.globalScope) ? undefined : u.fetch;
        if (d) {
            this.observeFetch(d);
        }
        this.isObserving = true;
    } }; e.prototype.unsubscribe = function (e) { this.eventCallbacks.delete(e.id); }; e.prototype.triggerEventCallbacks = function (e) { var t = this; this.eventCallbacks.forEach(function (n) { var r; try {
        n.callback(e);
    }
    catch (e) {
        null == (r = t.logger) || r.debug("an unexpected error occurred while triggering event callbacks", e);
    } }); }; e.prototype.handleNetworkRequestEvent = function (e, t, n, r, i, o, s) { if (undefined !== o && undefined !== s) {
        var a, u, c, l, d = "GET";
        "object" == typeof t && null !== t && "url" in t && "method" in t ? (u = t.url, d = t.method) : u = null == (a = null == t ? undefined : t.toString) ? undefined : a.call(t);
        d = (null == n ? undefined : n.method) || d;
        if (r) {
            (c = r.status);
        }
        if (i) {
            (l = { name: i.name || "UnknownError", message: i.message || "An unknown error occurred" }, c = 0);
        }
        var f = Math.floor(performance.now() - s), p = Math.floor(o + f), h = new r8(e, d, o, o, u, n, c, f, r, l, p);
        this.triggerEventCallbacks(h);
    } }; e.prototype.getTimestamps = function () { var e, t; return { startTime: null == (e = Date.now) ? undefined : e.call(Date), durationStart: null == (t = null == performance ? undefined : performance.now) ? undefined : t.call(performance) }; }; e.prototype.observeFetch = function (e) { var t = this; if (this.globalScope && e) {
        (this.globalScope.fetch = function (n, r) { return (0, L.__awaiter)(t, undefined, undefined, function () { var t, i, o, s, a; return (0, L.__generator)(this, function (u) { switch (u.label) {
            case 0:
                try {
                    t = this.getTimestamps();
                }
                catch (e) {
                    null == (s = this.logger) || s.debug("an unexpected error occurred while retrieving timestamps", e);
                }
                u.label = 1;
            case 1: return u.trys.push([1, 3, , 4]), [4, e(n, r)];
            case 2: return i = u.sent(), [3, 4];
            case 3: return o = u.sent(), [3, 4];
            case 4:
                try {
                    this.handleNetworkRequestEvent("fetch", n, r ? new r2(r) : undefined, i ? new r5(i) : undefined, o, null == t ? undefined : t.startTime, null == t ? undefined : t.durationStart);
                }
                catch (e) {
                    null == (a = this.logger) || a.debug("an unexpected error occurred while handling fetch", e);
                }
                if (i)
                    return [2, i];
                throw o;
        } }); }); });
    } }; e.prototype.observeXhr = function (e, t) { if (this.globalScope && e && t) {
        var n = this.globalScope.XMLHttpRequest.prototype, r = this;
        n.open = function () { for (var t, n, i = [], o = 0; o < arguments.length; o++)
            i[o] = arguments[o]; var s = (0, L.__read)(i, 2), a = s[0], u = s[1]; try {
            this.$$AmplitudeAnalyticsEvent = (0, L.__assign)({ method: a, url: null == (t = null == u ? undefined : u.toString) ? undefined : t.call(u) }, r.getTimestamps());
        }
        catch (e) {
            null == (n = r.logger) || n.debug("an unexpected error occurred while calling xhr open", e);
        } return e.apply(this, i); };
        n.send = function () { for (var e = [], n = 0; n < arguments.length; n++)
            e[n] = arguments[n]; var i = this, o = e[0], s = i.$$AmplitudeAnalyticsEvent; i.addEventListener("loadend", function () { var e; try {
            var t = i.getAllResponseHeaders(), n = i.getResponseHeader("content-length"), a = new r6(i.status, t, n ? parseInt(n, 10) : undefined), u = new r4(o);
            s.status = i.status;
            r.handleNetworkRequestEvent("xhr", { url: s.url, method: s.method }, u, a, undefined, s.startTime, s.durationStart);
        }
        catch (t) {
            null == (e = r.logger) || e.debug("an unexpected error occurred while handling xhr send", t);
        } }); return t.apply(i, e); };
    } }; return e; }()), ie = "[Amplitude] Network Request", it = "500-599";
    function ir(e, t) { return RegExp("^" + t.replace(/[-[\]{}()+?.,\\^$|#\s]/g, "\\$&").replace(/\*/g, ".*") + "$").test(e); }
    function ii(e, t) { var n, r, i = t.split(","); try {
        for (var o = (0, L.__values)(i), s = o.next(); !s.done; s = o.next()) {
            var a = s.value, u = (0, L.__read)(a.split("-").map(Number), 2), c = u[0], l = u[1];
            if (e === c && undefined === l || e >= c && e <= l)
                return true;
        }
    }
    catch (e) {
        n = { error: e };
    }
    finally {
        try {
            if (s && !s.done && (r = o.return)) {
                r.call(o);
            }
        }
        finally {
            if (n)
                throw n.error;
        }
    } return false; }
    function io(e) { var t; if (e)
        try {
            var n = null == (t = ei()) ? undefined : t.location.href, r = new URL(e, n), i = r.searchParams.toString(), o = r.hash.replace("#", ""), s = r.href, a = r.host;
            r.hash = "";
            r.search = "";
            var u = r.href;
            return { query: i, fragment: o, href: s, hrefWithoutQueryOrHash: u, host: a };
        }
        catch (e) {
            return;
        } }
    (R || (R = {})).NetworkObservable = "networkObservable";
    var is = function (e) { if (undefined === e) {
        (e = {});
    } var t, n = "@amplitude/plugin-network-capture-browser", r = [], i = function () { var e, n = new nU(function (e) { var n = new r7(function (t) { var n = { event: t, timestamp: Date.now(), type: "network" }; e.next(n); }); r9.subscribe(n, t); return function () { r9.unsubscribe(n); }; }); (e = {})[R.NetworkObservable] = n; return e; }; return { name: n, type: "enrichment", setup: function (o, s) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var a; return (0, L.__generator)(this, function (u) { var c, l, d, f; return "u" < typeof document ? [2] : (l = (c = { allObservables: i(), networkTrackingOptions: e, amplitude: s }).allObservables, d = c.networkTrackingOptions, f = c.amplitude, a = l.networkObservable.pipe(rw(function (e) { return function (e, t) { if (undefined === t) {
            (t = {});
        } var n, r, i = io(e.url); if (!i)
            return false; var o = i.host; return !(false !== t.ignoreAmplitudeRequests && (ir(o, "*.amplitude.com") || ir(o, "amplitude.com")) || (null == (n = t.ignoreHosts) ? undefined : n.find(function (e) { return ir(o, e); }))) && (!!t.captureRules || undefined === e.status || !!ii(e.status, it)) && (!t.captureRules || ((0, L.__spreadArray)([], (0, L.__read)(t.captureRules), false).reverse().find(function (t) { return undefined !== (r = function (e, t, n) { if (!e.hosts || e.hosts.find(function (e) { return ir(t, e); }))
            return (!n && 0 !== n || !!ii(n, e.statusCodeRange || it)) && true; }(t, o, e.status)); }), !!r)) && !(e.requestWrapper && function (e, t) { if (e.includes("amplitude.com"))
            try {
                var n = t.body;
                if ("string" != typeof n)
                    return false;
                if (JSON.parse(n).events.find(function (e) { return e.event_type === ie; }))
                    return true;
            }
            catch (e) { } return false; }(o, e.requestWrapper)); }(e.event, d); })).subscribe(function (e) { var t, n, r, i = e.event, o = io(i.url); if (o) {
            var s = null == (n = i.responseWrapper) ? undefined : n.bodySize, a = null == (r = i.requestWrapper) ? undefined : r.bodySize, u = ((t = {})["[Amplitude] URL"] = o.hrefWithoutQueryOrHash, t["[Amplitude] URL Query"] = o.query, t["[Amplitude] URL Fragment"] = o.fragment, t["[Amplitude] Request Method"] = i.method, t["[Amplitude] Status Code"] = i.status, t["[Amplitude] Start Time"] = i.startTime, t["[Amplitude] Completion Time"] = i.endTime, t["[Amplitude] Duration"] = i.duration, t["[Amplitude] Request Body Size"] = a, t["[Amplitude] Response Body Size"] = s, t["[Amplitude] Request Type"] = i.type, t);
            null == f || f.track(ie, u);
        } }), r.push(a), null == (t = null == o ? undefined : o.loggerProvider) || t.log("".concat(n, " has been successfully added.")), [2]); }); }); }, execute: function (e) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { return [2, e]; }); }); }, teardown: function () { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var e, t, n, i; return (0, L.__generator)(this, function (o) { try {
            for (t = (e = (0, L.__values)(r)).next(); !t.done; t = e.next())
                t.value.unsubscribe();
        }
        catch (e) {
            n = { error: e };
        }
        finally {
            try {
                if (t && !t.done && (i = e.return)) {
                    i.call(e);
                }
            }
            finally {
                if (n)
                    throw n.error;
            }
        } return [2]; }); }); } }; };
    let ia = -1, iu = e => { addEventListener("pageshow", t => { if (t.persisted) {
        (ia = t.timeStamp, e(t));
    } }, true); }, ic = (e, t, n, r) => { let i, o; return s => { let a; if (t.value >= 0 && (s || r) && ((o = t.value - (i ?? 0)) || undefined === i)) {
        (i = t.value, t.delta = o, a = t.value, t.rating = a > n[1] ? "poor" : a > n[0] ? "needs-improvement" : "good", e(t));
    } }; }, il = e => { requestAnimationFrame(() => requestAnimationFrame(() => e())); }, id = () => { let e = performance.getEntriesByType("navigation")[0]; if (e && e.responseStart > 0 && e.responseStart < performance.now())
        return e; }, ip = () => { let e = id(); return e?.activationStart ?? 0; }, ih = (e, t = -1) => { let n = id(), r = "navigate"; ia >= 0 ? r = "back-forward-cache" : n && (document.prerendering || ip() > 0 ? r = "prerender" : document.wasDiscarded ? r = "restore" : n.type && (r = n.type.replace(/_/g, "-"))); return { name: e, value: t, rating: "good", delta: 0, entries: [], id: `v5-${Date.now()}-${Math.floor(0x82f79cd8fff * Math.random()) + 1e12}`, navigationType: r }; }, iv = new WeakMap;
    function ig(e, t) { iv.get(e) || iv.set(e, new t); return iv.get(e); }
    class i_ {
        t;
        i = 0;
        o = [];
        h(e) { if (e.hadRecentInput)
            return; let t = this.o[0], n = this.o.at(-1); this.i && t && n && e.startTime - n.startTime < 1e3 && e.startTime - t.startTime < 5e3 ? (this.i += e.value, this.o.push(e)) : (this.i = e.value, this.o = [e]); this.t?.(e); }
    }
    let im = (e, t, n = {}) => { try {
        if (PerformanceObserver.supportedEntryTypes.includes(e)) {
            let r = new PerformanceObserver(e => { Promise.resolve().then(() => { t(e.getEntries()); }); });
            r.observe({ type: e, buffered: true, ...n });
            return r;
        }
    }
    catch { } }, iy = e => { let t = false; return () => { t || (e(), t = true); }; }, ib = -1, iw = new Set, iE = () => "hidden" !== document.visibilityState || document.prerendering ? 1 / 0 : 0, iS = e => { if ("hidden" === document.visibilityState) {
        if ("visibilitychange" === e.type)
            for (let e of iw)
                e();
        isFinite(ib) || (ib = "visibilitychange" === e.type ? e.timeStamp : 0, removeEventListener("prerenderingchange", iS, true));
    } }, iT = () => { if (ib < 0) {
        let e = ip();
        ib = (document.prerendering ? undefined : globalThis.performance.getEntriesByType("visibility-state").filter(t => "hidden" === t.name && t.startTime > e)[0]?.startTime) ?? iE();
        addEventListener("visibilitychange", iS, true);
        addEventListener("prerenderingchange", iS, true);
        iu(() => { setTimeout(() => { ib = iE(); }); });
    } return { get firstHiddenTime() { return ib; }, onHidden(e) { iw.add(e); } }; }, iI = e => { document.prerendering ? addEventListener("prerenderingchange", () => e(), true) : e(); }, ik = [1800, 3e3], iA = (e, t = {}) => { iI(() => { let n = iT(), r, i = ih("FCP"), o = im("paint", e => { for (let t of e)
        "first-contentful-paint" === t.name && (o.disconnect(), t.startTime < n.firstHiddenTime && (i.value = Math.max(t.startTime - ip(), 0), i.entries.push(t), r(true))); }); if (o) {
        (r = ic(e, i, ik, t.reportAllChanges), iu(n => { r = ic(e, i = ih("FCP"), ik, t.reportAllChanges); il(() => { i.value = performance.now() - n.timeStamp; r(true); }); }));
    } }); }, iP = [.1, .25], iO = 0, iC = 1 / 0, iR = 0, ix = e => { for (let t of e)
        t.interactionId && (iC = Math.min(iC, t.interactionId), iO = (iR = Math.max(iR, t.interactionId)) ? (iR - iC) / 7 + 1 : 0); }, iL = () => t ? iO : performance.interactionCount ?? 0, iN = 0;
    class iU {
        u = [];
        l = new Map;
        m;
        p;
        v() { iN = iL(); this.u.length = 0; this.l.clear(); }
        L() { let e = Math.min(this.u.length - 1, Math.floor((iL() - iN) / 50)); return this.u[e]; }
        h(e) { if (this.m?.(e), !e.interactionId && "first-input" !== e.entryType)
            return; let t = this.u.at(-1), n = this.l.get(e.interactionId); if (n || this.u.length < 10 || e.duration > t.P) {
            if (n ? e.duration > n.P ? (n.entries = [e], n.P = e.duration) : e.duration === n.P && e.startTime === n.entries[0].startTime && n.entries.push(e) : (n = { id: e.interactionId, entries: [e], P: e.duration }, this.l.set(n.id, n), this.u.push(n)), this.u.sort((e, t) => t.P - e.P), this.u.length > 10)
                for (let e of this.u.splice(10))
                    this.l.delete(e.id);
            this.p?.(n);
        } }
    }
    let iD = e => { let t = globalThis.requestIdleCallback || setTimeout; "hidden" === document.visibilityState ? e() : (addEventListener("visibilitychange", e = iy(e), { once: true, capture: true }), t(() => { e(); removeEventListener("visibilitychange", e, { capture: true }); })); }, iq = [200, 500];
    class ij {
        m;
        h(e) { this.m?.(e); }
    }
    let iM = [2500, 4e3], iF = [800, 1800], i$ = e => { document.prerendering ? iI(() => i$(e)) : "complete" !== document.readyState ? addEventListener("load", () => i$(e), true) : setTimeout(e); };
    function iV(e) { var t, n; return { value: e.value, rating: e.rating, delta: e.delta, navigationType: e.navigationType, id: e.id, timestamp: Math.floor((n = (null == (t = e.entries[0]) ? undefined : t.startTime) || 0, performance.timeOrigin + n)), navigationStart: Math.floor(performance.timeOrigin) }; }
    var iz = function () { var e = null, n = ei(), r = null == n ? undefined : n.document, i = null == n ? undefined : n.location; return { name: "web-vitals-browser", type: "enrichment", setup: function (n, o) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { var s, a, u; return (0, L.__generator)(this, function (c) { s = function (e) { if (!e)
            return ""; var t, r = e; try {
            r = decodeURI(e);
        }
        catch (e) {
            null == (t = n.loggerProvider) || t.error("Malformed URI sequence: ", e);
        } return r; }; undefined === r || (a = s(null == i ? undefined : i.href), u = { "[Amplitude] Page Domain": (null == i ? undefined : i.hostname) || "", "[Amplitude] Page Location": a, "[Amplitude] Page Path": s(null == i ? undefined : i.pathname), "[Amplitude] Page Title": "u" > typeof document && document.title || "", "[Amplitude] Page URL": a.split("?")[0] }, ((e, t = {}) => { iI(() => { let n = iT(), r, i = ih("LCP"), o = ig(t, ij), s = e => { for (let s of (t.reportAllChanges || (e = e.slice(-1)), e))
            o.h(s), s.startTime < n.firstHiddenTime && (i.value = Math.max(s.startTime - ip(), 0), i.entries = [s], r()); }, a = im("largest-contentful-paint", s); if (a) {
            r = ic(e, i, iM, t.reportAllChanges);
            let n = iy(() => { s(a.takeRecords()); a.disconnect(); r(true); }), o = e => { if (e.isTrusted) {
                (iD(n), removeEventListener(e.type, o, { capture: true }));
            } };
            for (let e of ["keydown", "click", "visibilitychange"])
                addEventListener(e, o, { capture: true });
            iu(n => { r = ic(e, i = ih("LCP"), iM, t.reportAllChanges); il(() => { i.value = performance.now() - n.timeStamp; r(true); }); });
        } }); })(function (e) { u["[Amplitude] LCP"] = iV(e); }), iA(function (e) { u["[Amplitude] FCP"] = iV(e); }), ((e, n = {}) => { if (!globalThis.PerformanceEventTiming || !("interactionId" in PerformanceEventTiming.prototype))
            return; let r = iT(); iI(() => { "interactionCount" in performance || t || (t = im("event", ix, { type: "event", buffered: true, durationThreshold: 0 })); let i, o = ih("INP"), s = ig(n, iU), a = e => { iD(() => { for (let t of e)
            s.h(t); let t = s.L(); if (t && t.P !== o.value) {
            (o.value = t.P, o.entries = t.entries, i());
        } }); }, u = im("event", a, { durationThreshold: n.durationThreshold ?? 40 }); i = ic(e, o, iq, n.reportAllChanges); if (u) {
            (u.observe({ type: "first-input", buffered: true }), r.onHidden(() => { a(u.takeRecords()); i(true); }), iu(() => { s.v(); i = ic(e, o = ih("INP"), iq, n.reportAllChanges); }));
        } }); })(function (e) { u["[Amplitude] INP"] = iV(e); }), ((e, t = {}) => { let n = iT(); iA(iy(() => { let r, i = ih("CLS", 0), o = ig(t, i_), s = e => { for (let t of e)
            o.h(t); if (o.i > i.value) {
            (i.value = o.i, i.entries = o.o, r());
        } }, a = im("layout-shift", s); if (a) {
            (r = ic(e, i, iP, t.reportAllChanges), n.onHidden(() => { s(a.takeRecords()); r(true); }), iu(() => { o.i = 0; r = ic(e, i = ih("CLS", 0), iP, t.reportAllChanges); il(() => r()); }), setTimeout(r));
        } })); })(function (e) { u["[Amplitude] CLS"] = iV(e); }), ((e, t = {}) => { let n = ih("TTFB"), r = ic(e, n, iF, t.reportAllChanges); i$(() => { let i = id(); if (i) {
            (n.value = Math.max(i.responseStart - ip(), 0), n.entries = [i], r(true), iu(() => { (r = ic(e, n = ih("TTFB", 0), iF, t.reportAllChanges))(true); }));
        } }); })(function (e) { u["[Amplitude] TTFB"] = iV(e); }), e = function () { if ("hidden" === r.visibilityState && e) {
            (o.track("[Amplitude] Web Vitals", u), r.removeEventListener("visibilitychange", e), e = null);
        } }, r.addEventListener("visibilitychange", e)); return [2]; }); }); }, execute: function (e) { return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { return [2, e]; }); }); }, teardown: function () { return (0, L.__awaiter)(undefined, undefined, undefined, function () { return (0, L.__generator)(this, function (t) { e && (null == r || r.removeEventListener("visibilitychange", e)); return [2]; }); }); } }; }, iK = function () { function e() { } e.prototype.parse = function () { return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (e) { return [2, (0, L.__assign)((0, L.__assign)((0, L.__assign)((0, L.__assign)({}, Z), this.getUtmParam()), this.getReferrer()), this.getClickIds())]; }); }); }; e.prototype.getUtmParam = function () { var e = ej(); return { utm_campaign: e.utm_campaign, utm_content: e.utm_content, utm_id: e.utm_id, utm_medium: e.utm_medium, utm_source: e.utm_source, utm_term: e.utm_term }; }; e.prototype.getReferrer = function () { var e, t, n = { referrer: undefined, referring_domain: undefined }; try {
        n.referrer = document.referrer || undefined;
        n.referring_domain = null != (t = null == (e = n.referrer) ? undefined : e.split("/")[2]) ? t : undefined;
    }
    catch (e) { } return n; }; e.prototype.getClickIds = function () { var e, t = ej(); (e = {})[$] = t[$]; e[V] = t[V]; e[z] = t[z]; e[K] = t[K]; e[B] = t[B]; e[W] = t[W]; e[H] = t[H]; e[Y] = t[Y]; e[J] = t[J]; e[G] = t[G]; e[Q] = t[Q]; return e; }; return e; }(), iB = function (e) { var t = e.split("."); return t.length <= 2 ? e : t.slice(t.length - 2, t.length).join("."); }, iW = function (e, t, n, r, i) { if (undefined === i) {
        (i = true);
    } e.referrer; var o = e.referring_domain, s = (0, L.__rest)(e, ["referrer", "referring_domain"]), a = t || {}, u = (a.referrer, a.referring_domain), c = (0, L.__rest)(a, ["referrer", "referring_domain"]); if (iH(n.excludeReferrers, e.referring_domain))
        return r.debug("This is not a new campaign because ".concat(e.referring_domain, " is in the exclude referrer list.")), false; if (!i && Object.values(e).every(function (e) { return !e; }) && t)
        return r.debug("This is not a new campaign because this is a direct traffic in the same session."), false; var l = JSON.stringify(s) !== JSON.stringify(c), d = iB(o || "") !== iB(u || ""), f = !t || l || d; f ? r.debug("This is a new campaign. An $identify event will be sent.") : r.debug("This is not a new campaign because it's the same as the previous one."); return f; }, iH = function (e, t) { undefined === e && (e = []); undefined === t && (t = ""); return e.some(function (e) { return e instanceof RegExp ? e.test(t) : e === t; }); }, iY = function (e) { var t = e; return t ? (t.startsWith(".") && (t = t.substring(1)), [new RegExp("".concat(t.replace(".", "\\."), "$"))]) : []; }, iJ = function () { function e(e, t) { var n, r, i; this.shouldTrackNewCampaign = false; this.options = (0, L.__assign)({ initialEmptyValue: "EMPTY", resetSessionOnNewCampaign: false, excludeReferrers: iY(null == (n = t.cookieOptions) ? undefined : n.domain) }, e); this.storage = t.cookieStorage; this.storageKey = (r = t.apiKey, undefined === i && (i = 10), ["AMP", "MKTG", r.substring(0, i)].filter(Boolean).join("_")); this.currentCampaign = Z; this.sessionTimeout = t.sessionTimeout; this.lastEventTime = t.lastEventTime; this.logger = t.loggerProvider; t.loggerProvider.log("Installing web attribution tracking."); } e.prototype.init = function () { return (0, L.__awaiter)(this, undefined, undefined, function () { var e, t; return (0, L.__generator)(this, function (n) { switch (n.label) {
        case 0: return [4, this.fetchCampaign()];
        case 1:
            if (t = L.__read.apply(undefined, [n.sent(), 2]), this.currentCampaign = t[0], this.previousCampaign = t[1], e = !this.lastEventTime || eD(this.sessionTimeout, this.lastEventTime), !iW(this.currentCampaign, this.previousCampaign, this.options, this.logger, e))
                return [3, 3];
            return this.shouldTrackNewCampaign = true, [4, this.storage.set(this.storageKey, this.currentCampaign)];
        case 2: n.sent(), n.label = 3;
        case 3: return [2];
    } }); }); }; e.prototype.fetchCampaign = function () { return (0, L.__awaiter)(this, undefined, undefined, function () { return (0, L.__generator)(this, function (e) { switch (e.label) {
        case 0: return [4, Promise.all([new iK().parse(), this.storage.get(this.storageKey)])];
        case 1: return [2, e.sent()];
    } }); }); }; e.prototype.generateCampaignEvent = function (e) { this.shouldTrackNewCampaign = false; var t, n, r = (t = this.currentCampaign, n = this.options, eu(Object.entries((0, L.__assign)((0, L.__assign)({}, Z), t)).reduce(function (e, t) { var r, i = (0, L.__read)(t, 2), o = i[0], s = i[1]; return (e.setOnce("initial_".concat(o), null != (r = null != s ? s : n.initialEmptyValue) ? r : "EMPTY"), s) ? e.set(o, s) : e.unset(o); }, new et))); e && (r.event_id = e); return r; }; e.prototype.shouldSetSessionIdOnNewCampaign = function () { return this.shouldTrackNewCampaign && !!this.options.resetSessionOnNewCampaign; }; return e; }(), iG = function (e) { function t() { return null !== e && e.apply(this, arguments) || this; } (0, L.__extends)(t, e); t.prototype.init = function (e, t, n) { var r, i; undefined === e && (e = ""); arguments.length > 2 ? (r = t, i = n) : "string" == typeof t ? (r = t, i = undefined) : (r = null == t ? undefined : t.userId, i = t); return ed(this._init((0, L.__assign)((0, L.__assign)({}, i), { userId: r, apiKey: e }))); }; t.prototype._init = function (t) { var n, r, i; return (0, L.__awaiter)(this, undefined, undefined, function () { var o, s, a, u, c, l, d = this; return (0, L.__generator)(this, function (f) { var p, h, v, g, _, m; switch (f.label) {
        case 0:
            if (this.initializing)
                return [2];
            return this.initializing = true, [4, (p = t.apiKey, h = t, v = this, undefined === h && (h = {}), (0, L.__awaiter)(undefined, undefined, undefined, function () { var e, t, n, r, i, o, s, a, u, c, l, d, f, g, _, m, y, b, w, E, S, T, I, k, A, P, O, C, R, x, N, U, D, q, j, M, F, $, V, z, K, B, W, H, Y; return (0, L.__generator)(this, function (J) { switch (J.label) {
                    case 0:
                        if (e = h.identityStorage || tb, S = {}, e === tb)
                            return [3, 1];
                        return n = "", [3, 5];
                    case 1:
                        if (null == (I = null == (T = h.cookieOptions) ? undefined : T.domain))
                            return [3, 2];
                        return r = I, [3, 4];
                    case 2: return [4, (0, L.__awaiter)(undefined, undefined, undefined, function () { var e, t, n, r, i, o; return (0, L.__generator)(this, function (s) { switch (s.label) {
                            case 0: return [4, new e4().isEnabled()];
                            case 1:
                                if (!s.sent() || "u" < typeof location || !location.hostname)
                                    return [2, ""];
                                for (e = (0, location.hostname).split("."), t = [], n = "AMP_TLDTEST", r = e.length - 2; r >= 0; --r)
                                    t.push(e.slice(r).join("."));
                                r = 0, s.label = 2;
                            case 2:
                                if (!(r < t.length))
                                    return [3, 7];
                                return [4, (o = new e4({ domain: "." + (i = t[r]) })).set(n, 1)];
                            case 3: return s.sent(), [4, o.get(n)];
                            case 4:
                                if (!s.sent())
                                    return [3, 6];
                                return [4, o.remove(n)];
                            case 5: return s.sent(), [2, "." + i];
                            case 6: return r++, [3, 2];
                            case 7: return [2, ""];
                        } }); })];
                    case 3: r = J.sent(), J.label = 4;
                    case 4: n = r, J.label = 5;
                    case 5:
                        var G, Q;
                        return t = L.__assign.apply(undefined, [(S.domain = n, S.expiration = 365, S.sameSite = "Lax", S.secure = false, S.upgrade = true, S), h.cookieOptions]), [4, (G = i = tE(h.identityStorage, t), undefined === (Q = null == (A = null == (k = h.cookieOptions) ? undefined : k.upgrade) || A) && (Q = true), (0, L.__awaiter)(undefined, undefined, undefined, function () { var e, t, n, r, i, o, s, a, u; return (0, L.__generator)(this, function (c) { switch (c.label) {
                                case 0: return e = "".concat("amp", "_").concat(p.substring(0, 6)), [4, G.getRaw(e)];
                                case 1:
                                    if (!(t = c.sent()))
                                        return [2, { optOut: false }];
                                    if (!Q)
                                        return [3, 3];
                                    return [4, G.remove(e)];
                                case 2: c.sent(), c.label = 3;
                                case 3: return r = (n = (0, L.__read)(t.split("."), 6))[0], i = n[1], o = n[2], s = n[3], a = n[4], u = n[5], [2, { deviceId: r, userId: to(i), sessionId: ti(s), lastEventId: ti(u), lastEventTime: ti(a), optOut: !!o }];
                            } }); }))];
                    case 6: return o = J.sent(), [4, i.get(e6(p))];
                    case 7: return s = J.sent(), c = !(u = (a = ej()).ampTimestamp ? Number(a.ampTimestamp) : undefined) || Date.now() < u, l = null != (x = null != (R = null != (C = null != (P = h.deviceId) ? P : c ? null != (O = a.ampDeviceId) ? O : a.deviceId : undefined) ? C : null == s ? undefined : s.deviceId) ? R : o.deviceId) ? x : es(), d = null != (N = null == s ? undefined : s.lastEventId) ? N : o.lastEventId, f = null != (U = null == s ? undefined : s.lastEventTime) ? U : o.lastEventTime, g = null != (q = null != (D = h.optOut) ? D : null == s ? undefined : s.optOut) ? q : o.optOut, _ = null != (j = null == s ? undefined : s.sessionId) ? j : o.sessionId, m = null != (F = null != (M = h.userId) ? M : null == s ? undefined : s.userId) ? F : o.userId, v.previousSessionDeviceId = null != ($ = null == s ? undefined : s.deviceId) ? $ : o.deviceId, v.previousSessionUserId = null != (V = null == s ? undefined : s.userId) ? V : o.userId, y = { ipAddress: null == (K = null == (z = h.trackingOptions) ? undefined : z.ipAddress) || K, language: null == (W = null == (B = h.trackingOptions) ? undefined : B.language) || W, platform: null == (Y = null == (H = h.trackingOptions) ? undefined : H.platform) || Y }, b = null == s ? undefined : s.pageCounter, w = null == s ? undefined : s.debugLogsEnabled, undefined !== h.autocapture && (h.defaultTracking = h.autocapture), [4, (E = new tw(p, h.appVersion, i, t, h.defaultTracking, h.autocapture, l, h.flushIntervalMillis, h.flushMaxRetries, h.flushQueueSize, e, h.ingestionMetadata, h.instanceName, d, f, h.loggerProvider, h.logLevel, h.minIdLength, h.offline, g, h.partnerId, h.plan, h.serverUrl, h.serverZone, _, h.sessionTimeout, h.storageProvider, y, h.transport, h.useBatch, h.fetchRemoteConfig, m, b, w, h.networkTrackingOptions)).storageProvider.isEnabled()];
                    case 8: return J.sent() || (E.loggerProvider.warn("Storage provider ".concat(E.storageProvider.constructor.name, " is not enabled. Falling back to MemoryStorage.")), E.storageProvider = new e2), [2, E];
                } }); }))];
        case 1:
            if (!(o = f.sent()).fetchRemoteConfig)
                return [3, 4];
            return [4, (g = o, (0, L.__awaiter)(undefined, undefined, undefined, function () { var e; return (0, L.__generator)(this, function (t) { switch (t.label) {
                    case 0: return [4, (e = new t2(g)).initialize()];
                    case 1: return t.sent(), [2, e];
                } }); }))];
        case 2: return [4, f.sent().generateJoinedConfig()];
        case 3: o = f.sent(), f.label = 4;
        case 4: return [4, e.prototype._init.call(this, o)];
        case 5:
            if (f.sent(), this.logBrowserOptions(o), !e$(this.config.defaultTracking))
                return [3, 7];
            return s = e$((_ = this.config).defaultTracking) && _.defaultTracking && "object" == typeof _.defaultTracking && _.defaultTracking.attribution && "object" == typeof _.defaultTracking.attribution ? (0, L.__assign)({}, _.defaultTracking.attribution) : {}, this.webAttribution = new iJ(s, this.config), [4, this.webAttribution.init()];
        case 6: f.sent(), f.label = 7;
        case 7:
            if (c = !(!(u = (a = ej()).ampTimestamp ? Number(a.ampTimestamp) : undefined) || Date.now() < u) || Number.isNaN(Number(a.ampSessionId)) ? undefined : Number(a.ampSessionId), this.setSessionId(null != (i = null != (r = null != (n = t.sessionId) ? n : c) ? r : this.config.sessionId) ? i : Date.now()), (l = eL(t.instanceName)).identityStore.setIdentity({ userId: this.config.userId, deviceId: this.config.deviceId }), null === this.config.offline)
                return [3, 9];
            return [4, this.add(tQ()).promise];
        case 8: f.sent(), f.label = 9;
        case 9: return [4, this.add(new ew).promise];
        case 10: return f.sent(), [4, this.add(new e1).promise];
        case 11: return f.sent(), [4, this.add(new eq).promise];
        case 12:
            if (f.sent(), tG(this.config), !eF(this.config.defaultTracking, "fileDownloads"))
                return [3, 14];
            return this.config.loggerProvider.debug("Adding file download tracking plugin"), [4, this.add(tY()).promise];
        case 13: f.sent(), f.label = 14;
        case 14:
            if (!eF(this.config.defaultTracking, "formInteractions"))
                return [3, 16];
            return this.config.loggerProvider.debug("Adding form interaction plugin"), [4, this.add(tB()).promise];
        case 15: f.sent(), f.label = 16;
        case 16:
            if (!eV(this.config.defaultTracking))
                return [3, 18];
            return this.config.loggerProvider.debug("Adding page view tracking plugin"), [4, this.add(t$(eG(this.config))).promise];
        case 17: f.sent(), f.label = 18;
        case 18:
            if (!eB(this.config.autocapture))
                return [3, 20];
            return this.config.loggerProvider.debug("Adding user interactions plugin (autocapture plugin)"), [4, this.add(rQ(eH(this.config))).promise];
        case 19: f.sent(), f.label = 20;
        case 20:
            if (!eW(this.config.autocapture))
                return [3, 22];
            return this.config.loggerProvider.debug("Adding frustration interactions plugin"), [4, this.add(r1(eY(this.config))).promise];
        case 21: f.sent(), f.label = 22;
        case 22:
            if (!eK(this.config.autocapture))
                return [3, 24];
            return this.config.loggerProvider.debug("Adding network tracking plugin"), [4, this.add(is(eJ(this.config))).promise];
        case 23: f.sent(), f.label = 24;
        case 24:
            if ("object" != typeof (m = this.config.autocapture) || true !== m.webVitals)
                return [3, 26];
            return this.config.loggerProvider.debug("Adding web vitals plugin"), [4, this.add(iz()).promise];
        case 25: f.sent(), f.label = 26;
        case 26: return this.initializing = false, [4, this.runQueuedFunctions("dispatchQ")];
        case 27: return f.sent(), l.eventBridge.setEventReceiver(function (e) { d.track(e.eventType, e.eventProperties); }), [2];
    } }); }); }; t.prototype.getUserId = function () { var e; return null == (e = this.config) ? undefined : e.userId; }; t.prototype.setUserId = function (e) { this.config ? (this.config.loggerProvider.debug("function setUserId: ", e), (e !== this.config.userId || undefined === e) && (this.config.userId = e, this.timeline.onIdentityChanged({ userId: e }), eN(e, this.config.instanceName))) : this.q.push(this.setUserId.bind(this, e)); }; t.prototype.getDeviceId = function () { var e; return null == (e = this.config) ? undefined : e.deviceId; }; t.prototype.setDeviceId = function (e) { this.config ? (this.config.loggerProvider.debug("function setDeviceId: ", e), e !== this.config.deviceId && (this.config.deviceId = e, this.timeline.onIdentityChanged({ deviceId: e }), eU(e, this.config.instanceName))) : this.q.push(this.setDeviceId.bind(this, e)); }; t.prototype.reset = function () { this.setDeviceId(es()); this.setUserId(undefined); }; t.prototype.getIdentity = function () { var e, t; return { deviceId: null == (e = this.config) ? undefined : e.deviceId, userId: null == (t = this.config) ? undefined : t.userId, userProperties: this.userProperties }; }; t.prototype.getOptOut = function () { var e; return null == (e = this.config) ? undefined : e.optOut; }; t.prototype.getSessionId = function () { var e; return null == (e = this.config) ? undefined : e.sessionId; }; t.prototype.setSessionId = function (e) { var t, n = []; if (!this.config)
        return this.q.push(this.setSessionId.bind(this, e)), ed(Promise.resolve()); if (e === this.config.sessionId)
        return ed(Promise.resolve()); this.config.loggerProvider.debug("function setSessionId: ", e); var r = this.getSessionId(); if (r !== e) {
        this.timeline.onSessionIdChanged(e);
    } var i = this.config.lastEventTime, o = null != (t = this.config.lastEventId) ? t : -1; this.config.sessionId = e; this.config.lastEventTime = undefined; this.config.pageCounter = 0; if (ez(this.config.defaultTracking)) {
        (r && i && n.push(this.track(td, undefined, { device_id: this.previousSessionDeviceId, event_id: ++o, session_id: r, time: i + 1, user_id: this.previousSessionUserId }).promise), this.config.lastEventTime = this.config.sessionId);
    } var s = this.trackCampaignEventIfNeeded(++o, n); ez(this.config.defaultTracking) && n.push(this.track(tl, undefined, { event_id: s ? ++o : o, session_id: this.config.sessionId, time: this.config.lastEventTime }).promise); this.previousSessionDeviceId = this.config.deviceId; this.previousSessionUserId = this.config.userId; return ed(Promise.all(n)); }; t.prototype.extendSession = function () { this.config ? this.config.lastEventTime = Date.now() : this.q.push(this.extendSession.bind(this)); }; t.prototype.setTransport = function (e) { this.config ? this.config.transportProvider = tS(e) : this.q.push(this.setTransport.bind(this, e)); }; t.prototype.identify = function (t, n) { if (eZ(t)) {
        var r = t._q;
        t._q = [];
        t = eQ(new et, r);
    } (null == n ? undefined : n.user_id) && this.setUserId(n.user_id); (null == n ? undefined : n.device_id) && this.setDeviceId(n.device_id); return e.prototype.identify.call(this, t, n); }; t.prototype.groupIdentify = function (t, n, r, i) { if (eZ(r)) {
        var o = r._q;
        r._q = [];
        r = eQ(new et, o);
    } return e.prototype.groupIdentify.call(this, t, n, r, i); }; t.prototype.revenue = function (t, n) { if (eZ(t)) {
        var r = t._q;
        t._q = [];
        t = eQ(new eE, r);
    } return e.prototype.revenue.call(this, t, n); }; t.prototype.trackCampaignEventIfNeeded = function (e, t) { if (!this.webAttribution || !this.webAttribution.shouldTrackNewCampaign)
        return false; var n = this.webAttribution.generateCampaignEvent(e); t ? t.push(this.track(n).promise) : this.track(n); this.config.loggerProvider.log("Tracking attribution."); return true; }; t.prototype.process = function (t) { return (0, L.__awaiter)(this, undefined, undefined, function () { var n, r, i; return (0, L.__generator)(this, function (o) { n = Date.now(); r = eD(this.config.sessionTimeout, this.config.lastEventTime); i = this.webAttribution && this.webAttribution.shouldSetSessionIdOnNewCampaign(); t.event_type !== tl && t.event_type !== td && (!t.session_id || t.session_id === this.getSessionId()) && (r || i ? (this.setSessionId(n), i && this.config.loggerProvider.log("Created a new session for new campaign.")) : r || this.trackCampaignEventIfNeeded()); t.event_type === y.IDENTIFY && t.user_properties && (this.userProperties = this.getOperationAppliedUserProperties(t.user_properties)); return [2, e.prototype.process.call(this, t)]; }); }); }; t.prototype.logBrowserOptions = function (e) { try {
        var t = (0, L.__assign)((0, L.__assign)({}, e), { apiKey: e.apiKey.substring(0, 10) + "********" });
        this.config.loggerProvider.debug("Initialized Amplitude with BrowserConfig:", JSON.stringify(t));
    }
    catch (e) {
        this.config.loggerProvider.error("Error logging browser config", e);
    } }; return t; }(ef);
    e.s(["AmplitudeBrowser", 0, iG], 508320);
    var iQ = function () { var e = new iG; return { init: q(e.init.bind(e), "init", N(e), D(e, ["config"])), add: q(e.add.bind(e), "add", N(e), D(e, ["config.apiKey", "timeline.plugins"])), remove: q(e.remove.bind(e), "remove", N(e), D(e, ["config.apiKey", "timeline.plugins"])), track: q(e.track.bind(e), "track", N(e), D(e, ["config.apiKey", "timeline.queue.length"])), logEvent: q(e.logEvent.bind(e), "logEvent", N(e), D(e, ["config.apiKey", "timeline.queue.length"])), identify: q(e.identify.bind(e), "identify", N(e), D(e, ["config.apiKey", "timeline.queue.length"])), groupIdentify: q(e.groupIdentify.bind(e), "groupIdentify", N(e), D(e, ["config.apiKey", "timeline.queue.length"])), setGroup: q(e.setGroup.bind(e), "setGroup", N(e), D(e, ["config.apiKey", "timeline.queue.length"])), revenue: q(e.revenue.bind(e), "revenue", N(e), D(e, ["config.apiKey", "timeline.queue.length"])), flush: q(e.flush.bind(e), "flush", N(e), D(e, ["config.apiKey", "timeline.queue.length"])), getUserId: q(e.getUserId.bind(e), "getUserId", N(e), D(e, ["config", "config.userId"])), setUserId: q(e.setUserId.bind(e), "setUserId", N(e), D(e, ["config", "config.userId"])), getDeviceId: q(e.getDeviceId.bind(e), "getDeviceId", N(e), D(e, ["config", "config.deviceId"])), setDeviceId: q(e.setDeviceId.bind(e), "setDeviceId", N(e), D(e, ["config", "config.deviceId"])), reset: q(e.reset.bind(e), "reset", N(e), D(e, ["config", "config.userId", "config.deviceId"])), getSessionId: q(e.getSessionId.bind(e), "getSessionId", N(e), D(e, ["config"])), setSessionId: q(e.setSessionId.bind(e), "setSessionId", N(e), D(e, ["config"])), extendSession: q(e.extendSession.bind(e), "extendSession", N(e), D(e, ["config"])), setOptOut: q(e.setOptOut.bind(e), "setOptOut", N(e), D(e, ["config"])), setTransport: q(e.setTransport.bind(e), "setTransport", N(e), D(e, ["config"])), getIdentity: q(e.getIdentity.bind(e), "getIdentity", N(e), D(e, ["config"])), getOptOut: q(e.getOptOut.bind(e), "getOptOut", N(e), D(e, ["config"])) }; };
    let iZ = iQ();
    e.s(["createInstance", 0, iQ, "default", 0, iZ], 590057);
    e.s([], 356972);
    e.i(356972);
    (g = x || (x = {})).US = "US";
    g.EU = "EU";
    g.STAGING = "STAGING";
    e.s(["DEFAULT_ACTION_CLICK_ALLOWLIST", 0, t5, "DEFAULT_CSS_SELECTOR_ALLOWLIST", 0, t4, "DEFAULT_DATA_ATTRIBUTE_PREFIX", 0, t3, "IdentifyOperation", 0, m, "LogLevel", 0, _, "OfflineDisabled", 0, null, "RevenueProperty", 0, E, "ServerZone", 0, x, "SpecialEventType", 0, y], 907348);
    e.i(907348);
    var iX = iZ.add, i0 = iZ.extendSession, i1 = iZ.flush, i2 = iZ.getDeviceId, i4 = iZ.getSessionId, i3 = iZ.getUserId, i5 = iZ.groupIdentify, i6 = iZ.identify, i8 = iZ.init, i7 = iZ.logEvent, i9 = iZ.remove, oe = iZ.reset, ot = iZ.revenue, on = iZ.setDeviceId, or = iZ.setGroup, oi = iZ.setOptOut, oo = iZ.setSessionId, os = iZ.setTransport, oa = iZ.setUserId, ou = iZ.track;
    e.s(["add", 0, iX, "extendSession", 0, i0, "flush", 0, i1, "getDeviceId", 0, i2, "getSessionId", 0, i4, "getUserId", 0, i3, "groupIdentify", 0, i5, "identify", 0, i6, "init", 0, i8, "logEvent", 0, i7, "remove", 0, i9, "reset", 0, oe, "revenue", 0, ot, "setDeviceId", 0, on, "setGroup", 0, or, "setOptOut", 0, oi, "setSessionId", 0, oo, "setTransport", 0, os, "setUserId", 0, oa, "track", 0, ou], 456483);
};
