// Chunk: 0w4c6n2k4130-.js
// Module IDs: 412253, 727870, 675999
const moduleFactory = e => {
    "use strict";
    let t;
    var r = e.i(288586);
    var n = e.i(844648);
    let i = null;
    let s = {};
    let o = 1;
    function a(e) {
        try {
            return e();
        }
        catch (e) { }
    }
    let l = "@wry/context:Slot";
    let u = a(() => globalThis) || a(() => e.g) || Object.create(null);
    let c = u[l] || Array[l] || function (e) {
        try {
            Object.defineProperty(u, l, { value: e, enumerable: false, writable: false, configurable: true });
        }
        finally {
            return e;
        }
    }(class {
        constructor() { this.id = ["slot", o++, Date.now(), Math.random().toString(36).slice(2)].join(":"); }
        hasValue() {
            for (let e = i; e; e = e.parent)
                if (this.id in e.slots) {
                    let t = e.slots[this.id];
                    if (t === s)
                        break;
                    e !== i && (i.slots[this.id] = t);
                    return true;
                }
            i && (i.slots[this.id] = s);
            return false;
        }
        getValue() {
            if (this.hasValue())
                return i.slots[this.id];
        }
        withValue(e, t, r, n) {
            let s = { __proto__: null, [this.id]: e };
            let o = i;
            i = { parent: o, slots: s };
            try {
                return t.apply(n, r);
            }
            finally {
                i = o;
            }
        }
        static bind(e) {
            let t = i;
            return function () {
                let r = i;
                try {
                    i = t;
                    return e.apply(this, arguments);
                }
                finally {
                    i = r;
                }
            };
        }
        static noContext(e, t, r) {
            if (!i)
                return e.apply(r, t);
            {
                let n = i;
                try {
                    i = null;
                    return e.apply(r, t);
                }
                finally {
                    i = n;
                }
            }
        }
    });
    e.s(["Slot", 0, c], 727870);
    let { bind: h, noContext: f } = c;
    let p = new c;
    let { hasOwnProperty: d } = Object.prototype;
    let y = Array.from || function (e) { let t = []; e.forEach(e => t.push(e)); return t; };
    function v(e) {
        let { unsubscribe: t } = e;
        if ("function" == typeof t) {
            (e.unsubscribe = undefined, t());
        }
    }
    let m = [];
    function g(e, t) {
        if (!e)
            throw Error(t || "assertion failure");
    }
    function b(e, t) { let r = e.length; return r > 0 && r === t.length && e[r - 1] === t[r - 1]; }
    function E(e) {
        switch (e.length) {
            case 0: throw Error("unknown value");
            case 1: return e[0];
            case 2: throw e[1];
        }
    }
    class _ {
        constructor(e) { this.fn = e; this.parents = new Set; this.childValues = new Map; this.dirtyChildren = null; this.dirty = true; this.recomputing = false; this.value = []; this.deps = null; ++_.count; }
        peek() {
            if (1 === this.value.length && !k(this))
                return T(this), this.value[0];
        }
        recompute(e) {
            var t;
            var r;
            var n;
            g(!this.recomputing, "already recomputing");
            T(this);
            return k(this) ? (t = this, r = e, S(t), p.withValue(t, N, [t, r]), function (e, t) {
                if ("function" == typeof e.subscribe)
                    try {
                        v(e);
                        e.unsubscribe = e.subscribe.apply(null, t);
                    }
                    catch (t) {
                        e.setDirty();
                        return false;
                    }
                return true;
            }(t, r) && ((n = t).dirty = false, k(n) || function (e) { O(e, A); }(n)), E(t.value)) : E(this.value);
        }
        setDirty() { var e; this.dirty || (this.dirty = true, e = this, O(e, I), v(this)); }
        dispose() { this.setDirty(); S(this); O(this, (e, t) => { e.setDirty(); w(e, this); }); }
        forget() { this.dispose(); }
        dependOn(e) { e.add(this); this.deps || (this.deps = m.pop() || new Set); this.deps.add(e); }
        forgetDeps() {
            if (this.deps) {
                (y(this.deps).forEach(e => e.delete(this)), this.deps.clear(), m.push(this.deps), this.deps = null);
            }
        }
    }
    function T(e) {
        let t = p.getValue();
        if (t)
            return e.parents.add(t), t.childValues.has(e) || t.childValues.set(e, []), k(e) ? I(t, e) : A(t, e), t;
    }
    function N(e, t) {
        let r;
        e.recomputing = true;
        let { normalizeResult: n } = e;
        if (n && 1 === e.value.length) {
            (r = e.value.slice(0));
        }
        e.value.length = 0;
        try {
            if (e.value[0] = e.fn.apply(null, t), n && r && !b(r, e.value))
                try {
                    e.value[0] = n(e.value[0], r[0]);
                }
                catch (e) { }
        }
        catch (t) {
            e.value[1] = t;
        }
        e.recomputing = false;
    }
    function k(e) { return e.dirty || !!(e.dirtyChildren && e.dirtyChildren.size); }
    _.count = 0;
    function O(e, t) {
        let r = e.parents.size;
        if (r) {
            let n = y(e.parents);
            for (let i = 0; i < r; ++i)
                t(n[i], e);
        }
    }
    function I(e, t) {
        g(e.childValues.has(t));
        g(k(t));
        let r = !k(e);
        if (e.dirtyChildren) {
            if (e.dirtyChildren.has(t))
                return;
        }
        else
            e.dirtyChildren = m.pop() || new Set;
        e.dirtyChildren.add(t);
        if (r) {
            O(e, I);
        }
    }
    function A(e, t) { g(e.childValues.has(t)); g(!k(t)); let r = e.childValues.get(t); 0 === r.length ? e.childValues.set(t, t.value.slice(0)) : b(r, t.value) || e.setDirty(); D(e, t); k(e) || O(e, A); }
    function D(e, t) {
        let r = e.dirtyChildren;
        if (r) {
            (r.delete(t), 0 === r.size && (m.length < 100 && m.push(r), e.dirtyChildren = null));
        }
    }
    function S(e) {
        if (e.childValues.size > 0) {
            e.childValues.forEach((t, r) => { w(e, r); });
        }
        e.forgetDeps();
        g(null === e.dirtyChildren);
    }
    function w(e, t) { t.parents.delete(e); e.childValues.delete(t); D(e, t); }
    let x = { setDirty: true, dispose: true, forget: true };
    function C(...e) { return (t || (t = new r.Trie("function" == typeof WeakMap))).lookupArray(e); }
    e.s(["dep", 0, function (e) {
            let t = new Map;
            let r = e && e.subscribe;
            function n(e) {
                let n = p.getValue();
                if (n) {
                    let i = t.get(e);
                    i || t.set(e, i = new Set);
                    n.dependOn(i);
                    if ("function" == typeof r) {
                        (v(i), i.unsubscribe = r(e));
                    }
                }
            }
            n.dirty = function (e, r) {
                let n = t.get(e);
                if (n) {
                    let i = r && d.call(x, r) ? r : "setDirty";
                    y(n).forEach(e => e[i]());
                    t.delete(e);
                    v(n);
                }
            };
            return n;
        }], 675999);
    let F = new Set;
    e.s(["wrap", 0, function (e, { max: t = 65536, keyArgs: r, makeCacheKey: i = C, normalizeResult: s, subscribe: o, cache: a = n.StrongCache } = Object.create(null)) {
            let l = "function" == typeof a ? new a(t, e => e.dispose()) : a;
            let u = function () {
                let t = i.apply(null, r ? r.apply(null, arguments) : arguments);
                if (undefined === t)
                    return e.apply(null, arguments);
                let n = l.get(t);
                n || (l.set(t, n = new _(e)), n.normalizeResult = s, n.subscribe = o, n.forget = () => l.delete(t));
                let a = n.recompute(Array.prototype.slice.call(arguments));
                l.set(t, n);
                F.add(l);
                p.hasValue() || (F.forEach(e => e.clean()), F.clear());
                return a;
            };
            function c(e) {
                let t = e && l.get(e);
                if (t) {
                    t.setDirty();
                }
            }
            function h(e) {
                let t = e && l.get(e);
                if (t)
                    return t.peek();
            }
            function f(e) { return !!e && l.delete(e); }
            Object.defineProperty(u, "size", { get: () => l.size, configurable: false, enumerable: false });
            Object.freeze(u.options = { max: t, keyArgs: r, makeCacheKey: i, normalizeResult: s, subscribe: o, cache: l });
            u.dirtyKey = c;
            u.dirty = function () { c(i.apply(null, arguments)); };
            u.peekKey = h;
            u.peek = function () { return h(i.apply(null, arguments)); };
            u.forgetKey = f;
            u.forget = function () { return f(i.apply(null, arguments)); };
            u.makeCacheKey = i;
            u.getKey = r ? function () { return i.apply(null, r.apply(null, arguments)); } : i;
            return Object.freeze(u);
        }], 412253);
};
