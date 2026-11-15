// Chunk: 0fr06-mqas8-j.js
// Module IDs: 69383
const moduleFactory = (e, r, o) => {
    "use strict";
    Object.defineProperty(o, "__esModule", { value: true });
    Object.defineProperty(o, "default", { enumerable: true, get: function () { return g; } });
    let a = e.r(840769)._(e.r(130197)), s = e.r(742221), l = [], n = [], t = false;
    function c(e) { let r = e(), o = { loading: true, loaded: null, error: null }; o.promise = r.then(e => (o.loading = false, o.loaded = e, e)).catch(e => { throw o.loading = false, o.error = e, e; }); return o; }
    class i {
        constructor(e, r) { this._loadFn = e; this._opts = r; this._callbacks = new Set; this._delay = null; this._timeout = null; this.retry(); }
        promise() { return this._res.promise; }
        retry() { this._clearTimeouts(); this._res = this._loadFn(this._opts.loader); this._state = { pastDelay: false, timedOut: false }; let { _res: e, _opts: r } = this; if (e.loading) {
            ("number" == typeof r.delay && (0 === r.delay ? this._state.pastDelay = true : this._delay = setTimeout(() => { this._update({ pastDelay: true }); }, r.delay)), "number" == typeof r.timeout && (this._timeout = setTimeout(() => { this._update({ timedOut: true }); }, r.timeout)));
        } this._res.promise.then(() => { this._update({}); this._clearTimeouts(); }).catch(e => { this._update({}); this._clearTimeouts(); }); this._update({}); }
        _update(e) { this._state = { ...this._state, error: this._res.error, loaded: this._res.loaded, loading: this._res.loading, ...e }; this._callbacks.forEach(e => e()); }
        _clearTimeouts() { clearTimeout(this._delay); clearTimeout(this._timeout); }
        getCurrentValue() { return this._state; }
        subscribe(e) { this._callbacks.add(e); return () => { this._callbacks.delete(e); }; }
    }
    function p(r) { return function (r, o) { let c = Object.assign({ loader: null, loading: null, delay: 200, timeout: null, webpack: null, modules: null }, o), p = null; function d() { if (!p) {
        let e = new i(r, c);
        p = { getCurrentValue: e.getCurrentValue.bind(e), subscribe: e.subscribe.bind(e), retry: e.retry.bind(e), promise: e.promise.bind(e) };
    } return p.promise(); } if ("u" < typeof window && l.push(d), !t && "u" > typeof window) {
        let r = c.webpack && "function" == typeof e.t.resolveWeak ? c.webpack() : c.modules;
        if (r) {
            n.push(e => { for (let o of r)
                if (e.includes(o))
                    return d(); });
        }
    } function g(e, r) { let o; d(); if ((o = a.default.useContext(s.LoadableContext)) && Array.isArray(c.modules)) {
        c.modules.forEach(e => { o(e); });
    } let l = a.default.useSyncExternalStore(p.subscribe, p.getCurrentValue, p.getCurrentValue); a.default.useImperativeHandle(r, () => ({ retry: p.retry }), []); return a.default.useMemo(() => { var r; return l.loading || l.error ? a.default.createElement(c.loading, { isLoading: l.loading, pastDelay: l.pastDelay, timedOut: l.timedOut, error: l.error, retry: p.retry }) : l.loaded ? a.default.createElement((r = l.loaded) && r.default ? r.default : r, e) : null; }, [e, l]); } g.preload = () => d(); g.displayName = "LoadableComponent"; return a.default.forwardRef(g); }(c, r); }
    function d(e, r) { let o = []; for (; e.length;) {
        let a = e.pop();
        o.push(a(r));
    } return Promise.all(o).then(() => { if (e.length)
        return d(e, r); }); }
    p.preloadAll = () => new Promise((e, r) => { d(l).then(e, r); });
    p.preloadReady = (e = []) => new Promise(r => { let o = () => (t = true, r()); d(n, e).then(o, o); });
    if ("u" > typeof window) {
        (window.__NEXT_PRELOADREADY = p.preloadReady);
    }
    let g = p;
};
