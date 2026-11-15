// Chunk: 18k8b6n_872i0.js
// Module IDs: 471001, 893033, 955992
const moduleFactory = e => {
    "use strict";
    var t = e.i(165807);
    var r = e.i(995683);
    var n = e.i(306129);
    var i = e.i(531384);
    var s = e.i(363967);
    var o = ["refetch", "reobserve", "fetchMore", "updateQuery", "startPolling", "stopPolling", "subscribeToMore"];
    e.s(["useLazyQuery", 0, function (e, a) {
            var u;
            var c = r.useRef(undefined);
            var l = r.useRef(undefined);
            var h = r.useRef(undefined);
            var f = (0, n.mergeOptions)(a, c.current || {});
            var p = null != (u = null == f ? undefined : f.query) ? u : e;
            l.current = a;
            h.current = p;
            var d = (0, t.__assign)((0, t.__assign)({}, f), { skip: !c.current });
            var v = (0, i.useQueryInternals)(p, d);
            var y = v.obsQueryFields;
            var b = v.result;
            var g = v.client;
            var m = v.resultData;
            var _ = v.observable;
            var O = v.onQueryExecuted;
            var P = _.options.initialFetchPolicy || (0, i.getDefaultFetchPolicy)(d.defaultOptions, g.defaultOptions);
            var k = r.useReducer(function (e) { return e + 1; }, 0)[1];
            var S = r.useMemo(function () {
                for (var e = {}, t = 0; t < o.length; t++)
                    !function (t) { var r = y[t]; e[t] = function () { c.current || (c.current = Object.create(null), k()); return r.apply(this, arguments); }; }(o[t]);
                return e;
            }, [k, y]);
            var D = !!c.current;
            var E = r.useMemo(function () { return (0, t.__assign)((0, t.__assign)((0, t.__assign)({}, b), S), { called: D }); }, [b, S, D]);
            var w = r.useCallback(function (e) { c.current = e ? (0, t.__assign)((0, t.__assign)({}, e), { fetchPolicy: e.fetchPolicy || P }) : { fetchPolicy: P }; var r; var s; var o; var a; var u; var f; var d; var v; var y; var b = (0, n.mergeOptions)(l.current, (0, t.__assign)({ query: h.current }, c.current)); var k = (r = m, s = _, o = g, a = p, u = (0, t.__assign)((0, t.__assign)({}, b), { skip: false }), f = O, d = u.query || a, v = (0, i.createMakeWatchQueryOptions)(o, d, u, false)(s), y = s.reobserveAsConcast((0, i.getObsQueryOptions)(s, o, u, v)), f(v), new Promise(function (e) { var t; y.subscribe({ next: function (e) { t = e; }, error: function () { e((0, i.toQueryResult)(s.getCurrentResult(), r.previousData, s, o)); }, complete: function () { e((0, i.toQueryResult)(s.maskResult(t), r.previousData, s, o)); } }); })).then(function (e) { return Object.assign(e, S); }); k.catch(function () { }); return k; }, [g, p, S, P, _, m, O]);
            var T = r.useRef(w);
            (0, s.useIsomorphicLayoutEffect)(function () { T.current = w; });
            return [r.useCallback(function () {
                    for (var e = [], t = 0; t < arguments.length; t++)
                        e[t] = arguments[t];
                    return T.current.apply(T, e);
                }, []), E];
        }], 471001);
    var a = Symbol.for("apollo.skipToken");
    e.s(["skipToken", 0, a], 893033);
    e.i(961604);
    var u = e.i(568512);
    var c = e.i(706020);
    var l = e.i(212414);
    var h = e.i(273401);
    var f = e.i(540766);
    var p = e.i(305872);
    function d(e) { var t = Promise.resolve(e); t.status = "fulfilled"; t.value = e; return t; }
    function v(e) {
        "status" in e || (e.status = "pending", e.then(function (t) {
            if ("pending" === e.status) {
                (e.status = "fulfilled", e.value = t);
            }
        }, function (t) {
            if ("pending" === e.status) {
                (e.status = "rejected", e.reason = t);
            }
        }));
        return e;
    }
    var y = r.use || function (e) {
        var t = v(e);
        switch (t.status) {
            case "pending": throw t;
            case "rejected": throw t.reason;
            case "fulfilled": return t.value;
        }
    };
    var b = e.i(901826);
    var g = e.i(941029);
    var m = e.i(288586);
    var _ = e.i(282472);
    Symbol.for("apollo.internal.queryRef");
    Symbol.for("apollo.internal.refPromise");
    var O = ["canonizeResults", "context", "errorPolicy", "fetchPolicy", "refetchWritePolicy", "returnPartialData"];
    var P = function () {
        function e(e, t) {
            var r = this;
            this.key = {};
            this.listeners = new Set;
            this.references = 0;
            this.softReferences = 0;
            this.handleNext = this.handleNext.bind(this);
            this.handleError = this.handleError.bind(this);
            this.dispose = this.dispose.bind(this);
            this.observable = e;
            if (t.onDispose) {
                (this.onDispose = t.onDispose);
            }
            this.setResult();
            this.subscribeToQuery();
            var n = function () { var e; r.references || (r.autoDisposeTimeoutId = setTimeout(r.dispose, null != (e = t.autoDisposeTimeoutMs) ? e : 3e4)); };
            this.promise.then(n, n);
        }
        Object.defineProperty(e.prototype, "disposed", { get: function () { return this.subscription.closed; }, enumerable: false, configurable: true });
        Object.defineProperty(e.prototype, "watchQueryOptions", { get: function () { return this.observable.options; }, enumerable: false, configurable: true });
        e.prototype.reinitialize = function () {
            var e = this.observable;
            var t = this.watchQueryOptions.fetchPolicy;
            var r = "no-cache" === t || "standby" === t;
            try {
                if (r ? e.silentSetOptions({ fetchPolicy: "standby" }) : (e.resetLastResults(), e.silentSetOptions({ fetchPolicy: "cache-first" })), this.subscribeToQuery(), r)
                    return;
                e.resetDiff();
                this.setResult();
            }
            finally {
                e.silentSetOptions({ fetchPolicy: t });
            }
        };
        e.prototype.retain = function () { var e = this; this.references++; clearTimeout(this.autoDisposeTimeoutId); var t = false; return function () { t || (t = true, e.references--, setTimeout(function () { e.references || e.dispose(); })); }; };
        e.prototype.softRetain = function () { var e = this; this.softReferences++; var t = false; return function () { t || (t = true, e.softReferences--, setTimeout(function () { e.softReferences || e.references || e.dispose(); })); }; };
        e.prototype.didChangeOptions = function (e) { var t = this; return O.some(function (r) { return r in e && !(0, b.equal)(t.watchQueryOptions[r], e[r]); }); };
        e.prototype.applyOptions = function (e) { var r = this.watchQueryOptions; var n = r.fetchPolicy; var i = r.canonizeResults; "standby" === n && n !== e.fetchPolicy ? this.initiateFetch(this.observable.reobserve(e)) : (this.observable.silentSetOptions(e), i !== e.canonizeResults && (this.result = (0, t.__assign)((0, t.__assign)({}, this.result), this.observable.getCurrentResult()), this.promise = d(this.result))); return this.promise; };
        e.prototype.listen = function (e) { var t = this; this.listeners.add(e); return function () { t.listeners.delete(e); }; };
        e.prototype.refetch = function (e) { return this.initiateFetch(this.observable.refetch(e)); };
        e.prototype.fetchMore = function (e) { return this.initiateFetch(this.observable.fetchMore(e)); };
        e.prototype.dispose = function () { this.subscription.unsubscribe(); this.onDispose(); };
        e.prototype.onDispose = function () { };
        e.prototype.handleNext = function (e) {
            var t;
            if ("pending" === this.promise.status)
                undefined === e.data && (e.data = this.result.data), this.result = e, null == (t = this.resolve) || t.call(this, e);
            else {
                if (e.data === this.result.data && e.networkStatus === this.result.networkStatus)
                    return;
                if (undefined === e.data) {
                    (e.data = this.result.data);
                }
                this.result = e;
                this.promise = d(e);
                this.deliver(this.promise);
            }
        };
        e.prototype.handleError = function (e) { var t; var r; (this.subscription.unsubscribe(), this.subscription = this.observable.resubscribeAfterError(this.handleNext, this.handleError), "pending" === this.promise.status) ? null == (t = this.reject) || t.call(this, e) : (this.promise = ((r = Promise.reject(e)).catch(function () { }), r.status = "rejected", r.reason = e, r), this.deliver(this.promise)); };
        e.prototype.deliver = function (e) { this.listeners.forEach(function (t) { return t(e); }); };
        e.prototype.initiateFetch = function (e) {
            var t = this;
            this.promise = this.createPendingPromise();
            this.promise.catch(function () { });
            e.then(function () {
                setTimeout(function () {
                    var e;
                    if ("pending" === t.promise.status) {
                        (t.result = t.observable.getCurrentResult(), null == (e = t.resolve) || e.call(t, t.result));
                    }
                });
            }).catch(function (e) { var r; return null == (r = t.reject) ? undefined : r.call(t, e); });
            return e;
        };
        e.prototype.subscribeToQuery = function () { var e = this; this.subscription = this.observable.filter(function (t) { return !(0, b.equal)(t.data, {}) && !(0, b.equal)(t, e.result); }).subscribe(this.handleNext, this.handleError); };
        e.prototype.setResult = function () { var e = this.observable.getCurrentResult(false); (0, b.equal)(e, this.result) || (this.result = e, this.promise = e.data && (!e.partial || this.watchQueryOptions.returnPartialData) ? d(e) : this.createPendingPromise()); };
        e.prototype.createPendingPromise = function () { var e = this; return v(new Promise(function (t, r) { e.resolve = t; e.reject = r; })); };
        return e;
    }();
    var k = function () {
        function e(e, t, r) {
            var n = this;
            this.key = {};
            this.listeners = new Set;
            this.references = 0;
            this.dispose = this.dispose.bind(this);
            this.handleNext = this.handleNext.bind(this);
            this.handleError = this.handleError.bind(this);
            this.observable = e.watchFragment(t);
            if (r.onDispose) {
                (this.onDispose = r.onDispose);
            }
            var i = this.getDiff(e, t);
            var s = function () { var e; n.references || (n.autoDisposeTimeoutId = setTimeout(n.dispose, null != (e = r.autoDisposeTimeoutMs) ? e : 3e4)); };
            this.promise = i.complete ? d(i.result) : this.createPendingPromise();
            this.subscribeToFragment();
            this.promise.then(s, s);
        }
        e.prototype.listen = function (e) { var t = this; this.listeners.add(e); return function () { t.listeners.delete(e); }; };
        e.prototype.retain = function () { var e = this; this.references++; clearTimeout(this.autoDisposeTimeoutId); var t = false; return function () { t || (t = true, e.references--, setTimeout(function () { e.references || e.dispose(); })); }; };
        e.prototype.dispose = function () { this.subscription.unsubscribe(); this.onDispose(); };
        e.prototype.onDispose = function () { };
        e.prototype.subscribeToFragment = function () { this.subscription = this.observable.subscribe(this.handleNext.bind(this), this.handleError.bind(this)); };
        e.prototype.handleNext = function (e) {
            var t;
            switch (this.promise.status) {
                case "pending":
                    if (e.complete)
                        return null == (t = this.resolve) ? undefined : t.call(this, e.data);
                    this.deliver(this.promise);
                    break;
                case "fulfilled":
                    if ((0, b.equal)(this.promise.value, e.data))
                        return;
                    this.promise = e.complete ? d(e.data) : this.createPendingPromise(), this.deliver(this.promise);
            }
        };
        e.prototype.handleError = function (e) { var t; null == (t = this.reject) || t.call(this, e); };
        e.prototype.deliver = function (e) { this.listeners.forEach(function (t) { return t(e); }); };
        e.prototype.createPendingPromise = function () { var e = this; return v(new Promise(function (t, r) { e.resolve = t; e.reject = r; })); };
        e.prototype.getDiff = function (e, r) { var n = e.cache; var i = r.from; var s = r.fragment; var o = r.fragmentName; var a = n.diff((0, t.__assign)((0, t.__assign)({}, r), { query: n.getFragmentDoc(s, o), returnPartialData: true, id: i, optimistic: true })); return (0, t.__assign)((0, t.__assign)({}, a), { result: e.queryManager.maskFragment({ fragment: s, fragmentName: o, data: a.result }) }); };
        return e;
    }();
    var S = function () {
        function e(e) {
            if (undefined === e) {
                (e = Object.create(null));
            }
            this.queryRefs = new m.Trie(_.canUseWeakMap);
            this.fragmentRefs = new m.Trie(_.canUseWeakMap);
            this.options = e;
        }
        e.prototype.getQueryRef = function (e, t) { var r = this.queryRefs.lookupArray(e); r.current || (r.current = new P(t(), { autoDisposeTimeoutMs: this.options.autoDisposeTimeoutMs, onDispose: function () { delete r.current; } })); return r.current; };
        e.prototype.getFragmentRef = function (e, t, r) { var n = this.fragmentRefs.lookupArray(e); n.current || (n.current = new k(t, r, { autoDisposeTimeoutMs: this.options.autoDisposeTimeoutMs, onDispose: function () { delete n.current; } })); return n.current; };
        e.prototype.add = function (e, t) { this.queryRefs.lookupArray(e).current = t; };
        return e;
    }();
    var D = Symbol.for("apollo.suspenseCache");
    var E = e.i(505409);
    function w(e, n) {
        var i;
        var s;
        var o;
        var c;
        var h;
        var d;
        var v;
        var g;
        var m = (0, f.useApolloClient)(n.client);
        var _ = (m[D] || (m[D] = new S(null == (g = m.defaultOptions.react) ? undefined : g.suspense)), m[D]);
        var O = (h = (i = { client: m, query: e, options: n }).client, d = i.query, v = i.options, s = function () {
            if (v === a)
                return { query: d, fetchPolicy: "standby" };
            var e;
            var r;
            var n;
            var i;
            var s;
            var o;
            var c;
            var l = v.fetchPolicy || (null == (c = h.defaultOptions.watchQuery) ? undefined : c.fetchPolicy) || "cache-first";
            var f = (0, t.__assign)((0, t.__assign)({}, v), { fetchPolicy: l, query: d, notifyOnNetworkStatusChange: false, nextFetchPolicy: undefined });
            false !== globalThis.__DEV__ && (i = f.query, s = f.fetchPolicy, o = f.returnPartialData, (0, p.verifyDocumentType)(i, p.DocumentType.Query), undefined === (e = s) && (e = "cache-first"), (0, u.invariant)(["cache-first", "network-only", "no-cache", "cache-and-network"].includes(e), 66, e), r = s, n = o, "no-cache" === r && n && false !== globalThis.__DEV__ && u.invariant.warn(67));
            v.skip && (f.fetchPolicy = "standby");
            return f;
        }, o = [h, v, d], (c = r.useRef(undefined)).current && (0, b.equal)(c.current.deps, o) || (c.current = { value: s(), deps: o }), c.current.value);
        var P = O.fetchPolicy;
        var k = O.variables;
        var w = n.queryKey;
        var R = (0, t.__spreadArray)([e, (0, E.canonicalStringify)(k)], [].concat(undefined === w ? [] : w), true);
        var C = _.getQueryRef(R, function () { return m.watchQuery(O); });
        var Q = r.useState([C.key, C.promise]);
        var N = Q[0];
        var M = Q[1];
        if (N[0] !== C.key) {
            (N[0] = C.key, N[1] = C.promise);
        }
        var A = N[1];
        if (C.didChangeOptions(O)) {
            (N[1] = A = C.applyOptions(O));
        }
        r.useEffect(function () { var e = C.retain(); var t = C.listen(function (e) { M([C.key, e]); }); return function () { t(); e(); }; }, [C]);
        var q = r.useMemo(function () { var e = T(C.result); return { loading: false, data: C.result.data, networkStatus: e ? l.NetworkStatus.error : l.NetworkStatus.ready, error: e }; }, [C.result]);
        var x = "standby" === P ? q : y(A);
        var j = r.useCallback(function (e) { var t = C.fetchMore(e); M([C.key, C.promise]); return t; }, [C]);
        var F = r.useCallback(function (e) { var t = C.refetch(e); M([C.key, C.promise]); return t; }, [C]);
        var L = C.observable.subscribeToMore;
        return r.useMemo(function () { return { client: m, data: x.data, error: T(x), networkStatus: x.networkStatus, fetchMore: j, refetch: F, subscribeToMore: L }; }, [m, j, F, x, L]);
    }
    function T(e) { return (0, h.isNonEmptyArray)(e.errors) ? new c.ApolloError({ graphQLErrors: e.errors }) : e.error; }
    e.s(["useSuspenseQuery", 0, function (e, t) { undefined === t && (t = Object.create(null)); return (0, g.wrapHook)("useSuspenseQuery", w, (0, f.useApolloClient)("object" == typeof t ? t.client : undefined))(e, t); }], 955992);
};
