// Webpack Module Index: 98
const webpackModule_98 = function (e, t, n) {
    (function (t, n) {
        /*!
         * @overview es6-promise - a tiny implementation of Promises/A+.
         * @copyright Copyright (c) 2014 Yehuda Katz, Tom Dale, Stefan Penner and contributors (Conversion to ES6 API by Jake Archibald)
         * @license   Licensed under MIT license
         *            See https://raw.githubusercontent.com/stefanpenner/es6-promise/master/LICENSE
         * @version   v4.2.8+1e68dce6
         */ var r;
        r = function () {
            "use strict";
            function e(e) { return "function" == typeof e; }
            var r = Array.isArray ? Array.isArray : function (e) { return "[object Array]" === Object.prototype.toString.call(e); }, o = 0, i = undefined, c = undefined, a = function (e, t) { h[o] = e; h[o + 1] = t; if (2 === (o += 2)) {
                (c ? c(b) : _());
            } }, s = "undefined" != typeof window ? window : undefined, u = s || {}, l = u.MutationObserver || u.WebKitMutationObserver, f = "undefined" == typeof self && undefined !== t && "[object process]" === {}.toString.call(t), d = "undefined" != typeof Uint8ClampedArray && "undefined" != typeof importScripts && "undefined" != typeof MessageChannel;
            function p() { var e = setTimeout; return function () { return e(b, 1); }; }
            var h = new Array(1e3);
            function b() { for (var e = 0; e < o; e += 2)
                (0, h[e])(h[e + 1]), h[e] = undefined, h[e + 1] = undefined; o = 0; }
            var v, y, m, g, _ = undefined;
            function j(e, t) { var n = this, r = new this.constructor(x); if (undefined === r[w]) {
                M(r);
            } var o = n._state; if (o) {
                var i = arguments[o - 1];
                a((function () { return E(o, r, i, n._result); }));
            }
            else
                P(n, r, e, t); return r; }
            function O(e) { if (e && "object" == typeof e && e.constructor === this)
                return e; var t = new this(x); A(t, e); return t; }
            f ? _ = function () { return t.nextTick(b); } : l ? (y = 0, m = new l(b), g = document.createTextNode(""), m.observe(g, { characterData: true }), _ = function () { g.data = y = ++y % 2; }) : d ? ((v = new MessageChannel).port1.onmessage = b, _ = function () { return v.port2.postMessage(0); }) : _ = undefined === s ? function () { try {
                var e = Function("return this")().require("vertx");
                return undefined !== (i = e.runOnLoop || e.runOnContext) ? function () { i(b); } : p();
            }
            catch (e) {
                return p();
            } }() : p();
            var w = Math.random().toString(36).substring(2);
            function x() { }
            function S(t, n, r) { n.constructor === t.constructor && r === j && n.constructor.resolve === O ? function (e, t) { 1 === t._state ? k(e, t._result) : 2 === t._state ? T(e, t._result) : P(t, undefined, (function (t) { return A(e, t); }), (function (t) { return T(e, t); })); }(t, n) : undefined === r ? k(t, n) : e(r) ? function (e, t, n) { a((function (e) { var r = false, o = function (e, t, n, r) { try {
                e.call(t, n, r);
            }
            catch (e) {
                return e;
            } }(n, t, (function (n) { r || (r = true, t !== n ? A(e, n) : k(e, n)); }), (function (t) { r || (r = true, T(e, t)); }), e._label); if (!r && o) {
                (r = true, T(e, o));
            } }), e); }(t, n, r) : k(t, n); }
            function A(e, t) { if (e === t)
                T(e, new TypeError("You cannot resolve a promise with itself"));
            else if (o = typeof (r = t), null === r || "object" !== o && "function" !== o)
                k(e, t);
            else {
                var n = undefined;
                try {
                    n = t.then;
                }
                catch (t) {
                    return void T(e, t);
                }
                S(e, t, n);
            } var r, o; }
            function C(e) { if (e._onerror) {
                e._onerror(e._result);
            } R(e); }
            function k(e, t) { if (undefined === e._state) {
                (e._result = t, e._state = 1, 0 !== e._subscribers.length && a(R, e));
            } }
            function T(e, t) { if (undefined === e._state) {
                (e._state = 2, e._result = t, a(C, e));
            } }
            function P(e, t, n, r) { var o = e._subscribers, i = o.length; e._onerror = null; o[i] = t; o[i + 1] = n; o[i + 2] = r; if (0 === i && e._state) {
                a(R, e);
            } }
            function R(e) { var t = e._subscribers, n = e._state; if (0 !== t.length) {
                for (var r = undefined, o = undefined, i = e._result, c = 0; c < t.length; c += 3)
                    r = t[c], o = t[c + n], r ? E(n, r, o, i) : o(i);
                e._subscribers.length = 0;
            } }
            function E(t, n, r, o) { var i = e(r), c = undefined, a = undefined, s = true; if (i) {
                try {
                    c = r(o);
                }
                catch (e) {
                    s = false;
                    a = e;
                }
                if (n === c)
                    return void T(n, new TypeError("A promises callback cannot return that same promise."));
            }
            else
                c = o; undefined !== n._state || (i && s ? A(n, c) : false === s ? T(n, a) : 1 === t ? k(n, c) : 2 === t && T(n, c)); }
            var I = 0;
            function M(e) { e[w] = I++; e._state = undefined; e._result = undefined; e._subscribers = []; }
            var F = function () { function e(e, t) { this._instanceConstructor = e; this.promise = new e(x); this.promise[w] || M(this.promise); r(t) ? (this.length = t.length, this._remaining = t.length, this._result = new Array(this.length), 0 === this.length ? k(this.promise, this._result) : (this.length = this.length || 0, this._enumerate(t), 0 === this._remaining && k(this.promise, this._result))) : T(this.promise, new Error("Array Methods must be provided an Array")); } e.prototype._enumerate = function (e) { for (var t = 0; undefined === this._state && t < e.length; t++)
                this._eachEntry(e[t], t); }; e.prototype._eachEntry = function (e, t) { var n = this._instanceConstructor, r = n.resolve; if (r === O) {
                var o = undefined, i = undefined, c = false;
                try {
                    o = e.then;
                }
                catch (e) {
                    c = true;
                    i = e;
                }
                if (o === j && undefined !== e._state)
                    this._settledAt(e._state, t, e._result);
                else if ("function" != typeof o)
                    this._remaining--, this._result[t] = e;
                else if (n === D) {
                    var a = new n(x);
                    c ? T(a, i) : S(a, e, o);
                    this._willSettleAt(a, t);
                }
                else
                    this._willSettleAt(new n((function (t) { return t(e); })), t);
            }
            else
                this._willSettleAt(r(e), t); }; e.prototype._settledAt = function (e, t, n) { var r = this.promise; if (undefined === r._state) {
                (this._remaining--, 2 === e ? T(r, n) : this._result[t] = n);
            } if (0 === this._remaining) {
                k(r, this._result);
            } }; e.prototype._willSettleAt = function (e, t) { var n = this; P(e, undefined, (function (e) { return n._settledAt(1, t, e); }), (function (e) { return n._settledAt(2, t, e); })); }; return e; }(), D = function () { function t(e) { this[w] = I++; this._result = this._state = undefined; this._subscribers = []; if (x !== e) {
                ("function" != typeof e && function () { throw new TypeError("You must pass a resolver function as the first argument to the promise constructor"); }(), this instanceof t ? function (e, t) { try {
                    t((function (t) { A(e, t); }), (function (t) { T(e, t); }));
                }
                catch (t) {
                    T(e, t);
                } }(this, e) : function () { throw new TypeError("Failed to construct 'Promise': Please use the 'new' operator, this object constructor cannot be called as a function."); }());
            } } t.prototype.catch = function (e) { return this.then(null, e); }; t.prototype.finally = function (t) { var n = this.constructor; return e(t) ? this.then((function (e) { return n.resolve(t()).then((function () { return e; })); }), (function (e) { return n.resolve(t()).then((function () { throw e; })); })) : this.then(t, t); }; return t; }();
            D.prototype.then = j;
            D.all = function (e) { return new F(this, e).promise; };
            D.race = function (e) { var t = this; return r(e) ? new t((function (n, r) { for (var o = e.length, i = 0; i < o; i++)
                t.resolve(e[i]).then(n, r); })) : new t((function (e, t) { return t(new TypeError("You must pass an array to race.")); })); };
            D.resolve = O;
            D.reject = function (e) { var t = new this(x); T(t, e); return t; };
            D._setScheduler = function (e) { c = e; };
            D._setAsap = function (e) { a = e; };
            D._asap = a;
            D.polyfill = function () { var e = undefined; if (undefined !== n)
                e = n;
            else if ("undefined" != typeof self)
                e = self;
            else
                try {
                    e = Function("return this")();
                }
                catch (e) {
                    throw new Error("polyfill failed because global object is unavailable in this environment");
                } var t = e.Promise; if (t) {
                var r = null;
                try {
                    r = Object.prototype.toString.call(t.resolve());
                }
                catch (e) { }
                if ("[object Promise]" === r && !t.cast)
                    return;
            } e.Promise = D; };
            D.Promise = D;
            return D;
        };
        e.exports = r();
    }).call(this, n(47), n(11));
};
