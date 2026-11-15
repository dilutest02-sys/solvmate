// Chunk: 0w4c6n2k4130-.js
// Module IDs: 144980
const moduleFactory = e => {
    "use strict";
    function t(e, t) { if ((null == t || t > e.length)) {
        (t = e.length);
    } for (var r = 0, n = Array(t); r < t; r++)
        n[r] = e[r]; return n; }
    function r(e, t) { for (var r = 0; r < t.length; r++) {
        var n = t[r];
        n.enumerable = n.enumerable || false;
        n.configurable = true;
        if ("value" in n) {
            (n.writable = true);
        }
        Object.defineProperty(e, n.key, n);
    } }
    function n(e, t, n) { t && r(e.prototype, t); n && r(e, n); Object.defineProperty(e, "prototype", { writable: false }); return e; }
    var i = function () { return "function" == typeof Symbol; }, s = function (e) { return i() && !!Symbol[e]; }, o = function (e) { return s(e) ? Symbol[e] : "@@" + e; };
    if (i() && !s("observable")) {
        (Symbol.observable = Symbol("observable"));
    }
    var a = o("iterator"), l = o("observable"), u = o("species");
    function c(e, t) { var r = e[t]; if (null != r) {
        if ("function" != typeof r)
            throw TypeError(r + " is not a function");
        return r;
    } }
    function h(e) { var t = e.constructor; undefined !== t && null === (t = t[u]) && (t = undefined); return undefined !== t ? t : E; }
    function f(e) { f.log ? f.log(e) : setTimeout(function () { throw e; }); }
    function p(e) { Promise.resolve().then(function () { try {
        e();
    }
    catch (e) {
        f(e);
    } }); }
    function d(e) { var t = e._cleanup; if (undefined !== t && (e._cleanup = undefined, t))
        try {
            if ("function" == typeof t)
                t();
            else {
                var r = c(t, "unsubscribe");
                if (r) {
                    r.call(t);
                }
            }
        }
        catch (e) {
            f(e);
        } }
    function y(e) { e._observer = undefined; e._queue = undefined; e._state = "closed"; }
    function v(e, t, r) { e._state = "running"; var n = e._observer; try {
        var i = c(n, t);
        switch (t) {
            case "next":
                i && i.call(n, r);
                break;
            case "error":
                if (y(e), i)
                    i.call(n, r);
                else
                    throw r;
                break;
            case "complete": y(e), i && i.call(n);
        }
    }
    catch (e) {
        f(e);
    } "closed" === e._state ? d(e) : "running" === e._state && (e._state = "ready"); }
    function m(e, t, r) { if ("closed" !== e._state) {
        if ("buffering" === e._state)
            return void e._queue.push({ type: t, value: r });
        if ("ready" !== e._state) {
            e._state = "buffering";
            e._queue = [{ type: t, value: r }];
            p(function () { var t = e._queue; if (t) {
                e._queue = undefined;
                e._state = "ready";
                for (var r = 0; r < t.length && (v(e, t[r].type, t[r].value), "closed" !== e._state); ++r)
                    ;
            } });
            return;
        }
        v(e, t, r);
    } }
    var g = function () { function e(e, t) { this._cleanup = undefined; this._observer = e; this._queue = undefined; this._state = "initializing"; var r = new b(this); try {
        this._cleanup = t.call(undefined, r);
    }
    catch (e) {
        r.error(e);
    } if ("initializing" === this._state) {
        (this._state = "ready");
    } } e.prototype.unsubscribe = function () { if ("closed" !== this._state) {
        (y(this), d(this));
    } }; n(e, [{ key: "closed", get: function () { return "closed" === this._state; } }]); return e; }(), b = function () { function e(e) { this._subscription = e; } var t = e.prototype; t.next = function (e) { m(this._subscription, "next", e); }; t.error = function (e) { m(this._subscription, "error", e); }; t.complete = function () { m(this._subscription, "complete"); }; n(e, [{ key: "closed", get: function () { return "closed" === this._subscription._state; } }]); return e; }(), E = function () { function e(t) { if (!(this instanceof e))
        throw TypeError("Observable cannot be called as a function"); if ("function" != typeof t)
        throw TypeError("Observable initializer must be a function"); this._subscriber = t; } var r = e.prototype; r.subscribe = function (e) { ("object" != typeof e || null === e) && (e = { next: e, error: arguments[1], complete: arguments[2] }); return new g(e, this._subscriber); }; r.forEach = function (e) { var t = this; return new Promise(function (r, n) { if ("function" != typeof e)
        return void n(TypeError(e + " is not a function")); function i() { s.unsubscribe(); r(); } var s = t.subscribe({ next: function (t) { try {
            e(t, i);
        }
        catch (e) {
            n(e);
            s.unsubscribe();
        } }, error: n, complete: r }); }); }; r.map = function (e) { var t = this; if ("function" != typeof e)
        throw TypeError(e + " is not a function"); return new (h(this))(function (r) { return t.subscribe({ next: function (t) { try {
            t = e(t);
        }
        catch (e) {
            return r.error(e);
        } r.next(t); }, error: function (e) { r.error(e); }, complete: function () { r.complete(); } }); }); }; r.filter = function (e) { var t = this; if ("function" != typeof e)
        throw TypeError(e + " is not a function"); return new (h(this))(function (r) { return t.subscribe({ next: function (t) { try {
            if (!e(t))
                return;
        }
        catch (e) {
            return r.error(e);
        } r.next(t); }, error: function (e) { r.error(e); }, complete: function () { r.complete(); } }); }); }; r.reduce = function (e) { var t = this; if ("function" != typeof e)
        throw TypeError(e + " is not a function"); var r = h(this), n = arguments.length > 1, i = false, s = arguments[1], o = s; return new r(function (r) { return t.subscribe({ next: function (t) { var s = !i; if (i = true, !s || n)
            try {
                o = e(o, t);
            }
            catch (e) {
                return r.error(e);
            }
        else
            o = t; }, error: function (e) { r.error(e); }, complete: function () { if (!i && !n)
            return r.error(TypeError("Cannot reduce an empty sequence")); r.next(o); r.complete(); } }); }); }; r.concat = function () { for (var e = this, t = arguments.length, r = Array(t), n = 0; n < t; n++)
        r[n] = arguments[n]; var i = h(this); return new i(function (t) { var n, s = 0; !function e(o) { n = o.subscribe({ next: function (e) { t.next(e); }, error: function (e) { t.error(e); }, complete: function () { s === r.length ? (n = undefined, t.complete()) : e(i.from(r[s++])); } }); }(e); return function () { if (n) {
        (n.unsubscribe(), n = undefined);
    } }; }); }; r.flatMap = function (e) { var t = this; if ("function" != typeof e)
        throw TypeError(e + " is not a function"); var r = h(this); return new r(function (n) { var i = [], s = t.subscribe({ next: function (t) { if (e)
            try {
                t = e(t);
            }
            catch (e) {
                return n.error(e);
            } var s = r.from(t).subscribe({ next: function (e) { n.next(e); }, error: function (e) { n.error(e); }, complete: function () { var e = i.indexOf(s); if (e >= 0) {
                i.splice(e, 1);
            } o(); } }); i.push(s); }, error: function (e) { n.error(e); }, complete: function () { o(); } }); function o() { if (s.closed && 0 === i.length) {
        n.complete();
    } } return function () { i.forEach(function (e) { return e.unsubscribe(); }); s.unsubscribe(); }; }); }; r[l] = function () { return this; }; e.from = function (r) { var n = "function" == typeof this ? this : e; if (null == r)
        throw TypeError(r + " is not an object"); var i = c(r, l); if (i) {
        var o = i.call(r);
        if (Object(o) !== o)
            throw TypeError(o + " is not an object");
        return o instanceof E && o.constructor === n ? o : new n(function (e) { return o.subscribe(e); });
    } if (s("iterator") && (i = c(r, a)))
        return new n(function (e) { p(function () { if (!e.closed) {
            for (var n, s = function (e) { var r = "u" > typeof Symbol && e[Symbol.iterator] || e["@@iterator"]; if (r)
                return (r = r.call(e)).next.bind(r); if (Array.isArray(e) || (r = function (e) { if (e) {
                if ("string" == typeof e)
                    return t(e, undefined);
                var r = Object.prototype.toString.call(e).slice(8, -1);
                if ("Object" === r && e.constructor && (r = e.constructor.name), "Map" === r || "Set" === r)
                    return Array.from(e);
                if ("Arguments" === r || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r))
                    return t(e, undefined);
            } }(e))) {
                if (r) {
                    (e = r);
                }
                var n = 0;
                return function () { return n >= e.length ? { done: true } : { done: false, value: e[n++] }; };
            } throw TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }(i.call(r)); !(n = s()).done;) {
                var o = n.value;
                if (e.next(o), e.closed)
                    return;
            }
            e.complete();
        } }); }); if (Array.isArray(r))
        return new n(function (e) { p(function () { if (!e.closed) {
            for (var t = 0; t < r.length; ++t)
                if (e.next(r[t]), e.closed)
                    return;
            e.complete();
        } }); }); throw TypeError(r + " is not observable"); }; e.of = function () { for (var t = arguments.length, r = Array(t), n = 0; n < t; n++)
        r[n] = arguments[n]; return new ("function" == typeof this ? this : e)(function (e) { p(function () { if (!e.closed) {
        for (var t = 0; t < r.length; ++t)
            if (e.next(r[t]), e.closed)
                return;
        e.complete();
    } }); }); }; n(e, null, [{ key: u, get: function () { return this; } }]); return e; }();
    if (i()) {
        Object.defineProperty(E, Symbol("extensions"), { value: { symbol: l, hostReportError: f }, configurable: true });
    }
    e.s(["Observable", 0, E]);
};
