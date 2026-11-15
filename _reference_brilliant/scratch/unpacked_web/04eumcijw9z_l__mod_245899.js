// Chunk: 04eumcijw9z_l.js
// Module IDs: 245899
const moduleFactory = e => {
    "use strict";
    var t = Symbol("NOT_FOUND"), n = e => Array.isArray(e) ? e : [e], r = 0, i = class {
        revision = r;
        _value;
        _lastValue;
        _isEqual = s;
        constructor(e, t = s) { this._value = this._lastValue = e; this._isEqual = t; }
        get value() { return this._value; }
        set value(e) { if (this.value !== e) {
            (this._value = e, this.revision = ++r);
        } }
    };
    function s(e, t) { return e === t; }
    function o(e) { e instanceof i || console.warn("Not a valid cell! ", e); return e.value; }
    var a = (e, t) => false;
    function u() { return function (e = s) { return new i(null, e); }(a); }
    var l = e => { let t = e.collectionTag; if (null === t) {
        (t = e.collectionTag = u());
    } o(t); };
    Symbol();
    var c = 0, d = Object.getPrototypeOf({}), f = class {
        constructor(e) { this.value = e; this.value = e; this.tag.value = e; }
        proxy = new Proxy(this, p);
        tag = u();
        tags = {};
        children = {};
        collectionTag = null;
        id = c++;
    }, p = { get: (e, t) => (function () { let { value: n } = e, r = Reflect.get(n, t); if ("symbol" == typeof t || t in d)
            return r; if ("object" == typeof r && null !== r) {
            var i;
            let n = e.children[t];
            undefined === n && (n = e.children[t] = Array.isArray(i = r) ? new h(i) : new f(i));
            n.tag && o(n.tag);
            return n.proxy;
        } {
            let n = e.tags[t];
            undefined === n && ((n = e.tags[t] = u()).value = r);
            o(n);
            return r;
        } })(), ownKeys: e => (l(e), Reflect.ownKeys(e.value)), getOwnPropertyDescriptor: (e, t) => Reflect.getOwnPropertyDescriptor(e.value, t), has: (e, t) => Reflect.has(e.value, t) }, h = class {
        constructor(e) { this.value = e; this.value = e; this.tag.value = e; }
        proxy = new Proxy([this], g);
        tag = u();
        tags = {};
        children = {};
        collectionTag = null;
        id = c++;
    }, g = { get: ([e], t) => ("length" === t && l(e), p.get(e, t)), ownKeys: ([e]) => p.ownKeys(e), getOwnPropertyDescriptor: ([e], t) => p.getOwnPropertyDescriptor(e, t), has: ([e], t) => p.has(e, t) }, v = (e, t) => e === t, m = "u" > typeof WeakRef ? WeakRef : class {
        constructor(e) { this.value = e; }
        deref() { return this.value; }
    };
    function b() { return { s: 0, v: undefined, o: null, p: null }; }
    function E(e, t = {}) { let n, r = b(), { resultEqualityCheck: i } = t, s = 0; function o() { let t, o = r, { length: a } = arguments; for (let e = 0; e < a; e++) {
        let t = arguments[e];
        if ("function" == typeof t || "object" == typeof t && null !== t) {
            let e = o.o;
            if (null === e) {
                (o.o = e = new WeakMap);
            }
            let n = e.get(t);
            undefined === n ? (o = b(), e.set(t, o)) : o = n;
        }
        else {
            let e = o.p;
            if (null === e) {
                (o.p = e = new Map);
            }
            let n = e.get(t);
            undefined === n ? (o = b(), e.set(t, o)) : o = n;
        }
    } let u = o; if (1 === o.s)
        t = o.v;
    else if (t = e.apply(null, arguments), s++, i) {
        let e = n?.deref?.() ?? n;
        if (null != e && i(e, t)) {
            (t = e, 0 !== s && s--);
        }
        n = "object" == typeof t && null !== t || "function" == typeof t ? new m(t) : t;
    } u.s = 1; u.v = t; return t; } o.clearCache = () => { r = b(); o.resetResultsCount(); }; o.resultsCount = () => s; o.resetResultsCount = () => { s = 0; }; return o; }
    function y(e, ...t) { let r = "function" == typeof e ? { memoize: e, memoizeOptions: t } : e, i = (...e) => { let t, i, s = 0, o = 0, a = {}, u = e.pop(); if ("object" == typeof u) {
        (a = u, u = e.pop());
    } (function (e, t = `expected a function, instead received ${typeof e}`) { if ("function" != typeof e)
        throw TypeError(t); })(u, `createSelector expects an output function after the inputs, but received: [${typeof u}]`); let { memoize: l, memoizeOptions: c = [], argsMemoize: d = E, argsMemoizeOptions: f = [], devModeChecks: p = {} } = { ...r, ...a }, h = n(c), g = n(f), v = (!function (e, t = "expected all items to be functions, instead received the following types: ") { if (!e.every(e => "function" == typeof e)) {
        let n = e.map(e => "function" == typeof e ? `function ${e.name || "unnamed"}()` : typeof e).join(", ");
        throw TypeError(`${t}[${n}]`);
    } }(t = Array.isArray(e[0]) ? e[0] : e, "createSelector expects all input-selectors to be functions, but received the following types: "), t), m = l(function () { s++; return u.apply(null, arguments); }, ...h); return Object.assign(d(function () { o++; let e = function (e, t) { let n = [], { length: r } = e; for (let i = 0; i < r; i++)
        n.push(e[i].apply(null, t)); return n; }(v, arguments); return i = m.apply(null, e); }, ...g), { resultFunc: u, memoizedResultFunc: m, dependencies: v, dependencyRecomputations: () => o, resetDependencyRecomputations: () => { o = 0; }, lastResult: () => i, recomputations: () => s, resetRecomputations: () => { s = 0; }, memoize: l, argsMemoize: d }); }; Object.assign(i, { withTypes: () => i }); return i; }
    var S = y(E), T = Object.assign((e, t = S) => { !function (e, t = `expected an object, instead received ${typeof e}`) { if ("object" != typeof e)
        throw TypeError(t); }(e, `createStructuredSelector expects first argument to be an object where each property is a selector, instead received a ${typeof e}`); let n = Object.keys(e); return t(n.map(t => e[t]), (...e) => e.reduce((e, t, r) => (e[n[r]] = t, e), {})); }, { withTypes: () => T });
    e.s(["createSelector", 0, S, "createSelectorCreator", 0, y, "lruMemoize", 0, function (e, n) { let r, { equalityCheck: i = v, maxSize: s = 1, resultEqualityCheck: o } = "object" == typeof n ? n : { equalityCheck: n }, a = function (e, t) { if (null === e || null === t || e.length !== t.length)
            return false; let { length: n } = e; for (let r = 0; r < n; r++)
            if (!i(e[r], t[r]))
                return false; return true; }, u = 0, l = s <= 1 ? { get: e => r && a(r.key, e) ? r.value : t, put(e, t) { r = { key: e, value: t }; }, getEntries: () => r ? [r] : [], clear() { r = undefined; } } : function (e, n) { let r = []; function i(e) { let i = r.findIndex(t => n(e, t.key)); if (i > -1) {
            let e = r[i];
            i > 0 && (r.splice(i, 1), r.unshift(e));
            return e.value;
        } return t; } return { get: i, put: function (n, s) { if (i(n) === t) {
                (r.unshift({ key: n, value: s }), r.length > e && r.pop());
            } }, getEntries: function () { return r; }, clear: function () { r = []; } }; }(s, a); function c() { let n = l.get(arguments); if (n === t) {
            if (n = e.apply(null, arguments), u++, o) {
                let e = l.getEntries().find(e => o(e.value, n));
                if (e) {
                    (n = e.value, 0 !== u && u--);
                }
            }
            l.put(arguments, n);
        } return n; } c.clearCache = () => { l.clear(); c.resetResultsCount(); }; c.resultsCount = () => u; c.resetResultsCount = () => { u = 0; }; return c; }, "weakMapMemoize", 0, E]);
};
