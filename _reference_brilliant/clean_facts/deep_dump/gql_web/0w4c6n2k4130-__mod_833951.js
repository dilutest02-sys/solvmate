// Chunk: 0w4c6n2k4130-.js
// Module IDs: 833951
const moduleFactory = e => {
    "use strict";
    var t = e.i(165807);
    e.i(961604);
    var r = e.i(568512);
    var n = e.i(901826);
    var i = e.i(212414);
    var s = e.i(98546);
    var o = e.i(554648);
    var a = e.i(891138);
    var l = e.i(144980);
    var u = e.i(277213);
    var c = e.i(349427);
    var h = e.i(675548);
    var f = e.i(706020);
    var p = e.i(489713);
    e.i(412253);
    var d = e.i(727870);
    var y = Object.assign;
    var v = Object.hasOwnProperty;
    var m = function (e) {
        function l(r) {
            var n = r.queryManager;
            var i = r.queryInfo;
            var s = r.options;
            var o = this;
            var u = l.inactiveOnCreation.getValue();
            (o = e.call(this, function (e) {
                o._getOrCreateQuery();
                try {
                    var t = e._subscription._observer;
                    if (t && !t.error) {
                        (t.error = g);
                    }
                }
                catch (e) { }
                var r = !o.observers.size;
                o.observers.add(e);
                var n = o.last;
                n && n.error ? e.error && e.error(n.error) : n && n.result && e.next && e.next(o.maskResult(n.result));
                r && o.reobserve().catch(function () { });
                return function () {
                    if (o.observers.delete(e) && !o.observers.size) {
                        o.tearDownQuery();
                    }
                };
            }) || this).observers = new Set;
            o.subscriptions = new Set;
            o.dirty = false;
            o._getOrCreateQuery = function () { u && (n.queries.set(o.queryId, i), u = false); return o.queryManager.getOrCreateQuery(o.queryId); };
            o.queryInfo = i;
            o.queryManager = n;
            o.waitForOwnResult = E(s.fetchPolicy);
            o.isTornDown = false;
            o.subscribeToMore = o.subscribeToMore.bind(o);
            o.maskResult = o.maskResult.bind(o);
            var c = n.defaultOptions.watchQuery;
            var h = (undefined === c ? {} : c).fetchPolicy;
            var f = undefined === h ? "cache-first" : h;
            var p = s.fetchPolicy;
            var d = undefined === p ? f : p;
            var y = s.initialFetchPolicy;
            var v = undefined === y ? "standby" === d ? f : d : y;
            o.options = (0, t.__assign)((0, t.__assign)({}, s), { initialFetchPolicy: v, fetchPolicy: d });
            o.queryId = i.queryId || n.generateQueryId();
            var m = (0, a.getOperationDefinition)(o.query);
            o.queryName = m && m.name && m.name.value;
            return o;
        }
        (0, t.__extends)(l, e);
        Object.defineProperty(l.prototype, "query", { get: function () { return this.lastQuery || this.options.query; }, enumerable: false, configurable: true });
        Object.defineProperty(l.prototype, "variables", { get: function () { return this.options.variables; }, enumerable: false, configurable: true });
        l.prototype.result = function () { var e = this; return new Promise(function (t, r) { var n = { next: function (r) { t(r); e.observers.delete(n); e.observers.size || e.queryManager.removeQuery(e.queryId); setTimeout(function () { i.unsubscribe(); }, 0); }, error: r }; var i = e.subscribe(n); }); };
        l.prototype.resetDiff = function () { this.queryInfo.resetDiff(); };
        l.prototype.getCurrentFullResult = function (e) {
            if (undefined === e) {
                (e = true);
            }
            var r = this.getLastResult(true);
            var s = this.queryInfo.networkStatus || r && r.networkStatus || i.NetworkStatus.ready;
            var o = (0, t.__assign)((0, t.__assign)({}, r), { loading: (0, i.isNetworkRequestInFlight)(s), networkStatus: s });
            var a = this.options.fetchPolicy;
            var l = undefined === a ? "cache-first" : a;
            if (E(l) || this.queryManager.getDocumentInfo(this.query).hasForcedResolvers)
                ;
            else if (this.waitForOwnResult)
                this.queryInfo.updateWatch();
            else {
                var u = this.queryInfo.getDiff();
                if ((u.complete || this.options.returnPartialData)) {
                    (o.data = u.result);
                }
                if ((0, n.equal)(o.data, {})) {
                    (o.data = undefined);
                }
                u.complete ? (delete o.partial, u.complete && o.networkStatus === i.NetworkStatus.loading && ("cache-first" === l || "cache-only" === l) && (o.networkStatus = i.NetworkStatus.ready, o.loading = false)) : o.partial = true;
                if (o.networkStatus === i.NetworkStatus.ready && (o.error || o.errors)) {
                    (o.networkStatus = i.NetworkStatus.error);
                }
                false === globalThis.__DEV__ || u.complete || this.options.partialRefetch || o.loading || o.data || o.error || b(u.missing);
            }
            e && this.updateLastResult(o);
            return o;
        };
        l.prototype.getCurrentResult = function (e) { undefined === e && (e = true); return this.maskResult(this.getCurrentFullResult(e)); };
        l.prototype.isDifferentFromLastResult = function (e, t) {
            if (!this.last)
                return true;
            var r = this.queryManager.getDocumentInfo(this.query);
            var i = this.queryManager.dataMasking;
            var s = i ? r.nonReactiveQuery : this.query;
            return (i || r.hasNonreactiveDirective ? !(0, p.equalByQuery)(s, this.last.result, e, this.variables) : !(0, n.equal)(this.last.result, e)) || t && !(0, n.equal)(this.last.variables, t);
        };
        l.prototype.getLast = function (e, t) {
            var r = this.last;
            if (r && r[e] && (!t || (0, n.equal)(r.variables, this.variables)))
                return r[e];
        };
        l.prototype.getLastResult = function (e) { return this.getLast("result", e); };
        l.prototype.getLastError = function (e) { return this.getLast("error", e); };
        l.prototype.resetLastResults = function () { delete this.last; this.isTornDown = false; };
        l.prototype.resetQueryStoreErrors = function () { this.queryManager.resetErrors(this.queryId); };
        l.prototype.refetch = function (e) {
            var s;
            var o = { pollInterval: 0 };
            if ("no-cache" === this.options.fetchPolicy ? o.fetchPolicy = "no-cache" : o.fetchPolicy = "network-only", false !== globalThis.__DEV__ && e && v.call(e, "variables")) {
                var l = (0, a.getQueryDefinition)(this.query);
                var u = l.variableDefinitions;
                u && u.some(function (e) { return "variables" === e.variable.name.value; }) || false === globalThis.__DEV__ || r.invariant.warn(21, e, (null == (s = l.name) ? undefined : s.value) || l);
            }
            e && !(0, n.equal)(this.options.variables, e) && (o.variables = this.options.variables = (0, t.__assign)((0, t.__assign)({}, this.options.variables), e));
            this.queryInfo.resetLastWrite();
            return this.reobserve(o, i.NetworkStatus.refetch);
        };
        l.prototype.fetchMore = function (e) {
            var n = this;
            var s = (0, t.__assign)((0, t.__assign)({}, e.query ? e : (0, t.__assign)((0, t.__assign)((0, t.__assign)((0, t.__assign)({}, this.options), { query: this.options.query }), e), { variables: (0, t.__assign)((0, t.__assign)({}, this.options.variables), e.variables) })), { fetchPolicy: "no-cache" });
            s.query = this.transformDocument(s.query);
            var o = this.queryManager.generateQueryId();
            this.lastQuery = e.query ? this.transformDocument(this.options.query) : s.query;
            var a = this.queryInfo;
            var l = a.networkStatus;
            a.networkStatus = i.NetworkStatus.fetchMore;
            if (s.notifyOnNetworkStatusChange) {
                this.observe();
            }
            var u = new Set;
            var c = null == e ? undefined : e.updateQuery;
            var h = "no-cache" !== this.options.fetchPolicy;
            h || (0, r.invariant)(c, 22);
            return this.queryManager.fetchQuery(o, s, i.NetworkStatus.fetchMore).then(function (r) {
                if (n.queryManager.removeQuery(o), a.networkStatus === i.NetworkStatus.fetchMore && (a.networkStatus = l), h)
                    n.queryManager.cache.batch({ update: function (t) { var i = e.updateQuery; i ? t.updateQuery({ query: n.query, variables: n.variables, returnPartialData: true, optimistic: false }, function (e) { return i(e, { fetchMoreResult: r.data, variables: s.variables }); }) : t.writeQuery({ query: s.query, variables: s.variables, data: r.data }); }, onWatchUpdated: function (e) { u.add(e.query); } });
                else {
                    var f = n.getLast("result");
                    var p = c(f.data, { fetchMoreResult: r.data, variables: s.variables });
                    n.reportResult((0, t.__assign)((0, t.__assign)({}, f), { networkStatus: l, loading: (0, i.isNetworkRequestInFlight)(l), data: p }), n.variables);
                }
                return n.maskResult(r);
            }).finally(function () {
                if (h && !u.has(n.query)) {
                    n.reobserveCacheFirst();
                }
            });
        };
        l.prototype.subscribeToMore = function (e) {
            var n = this;
            var i = this.queryManager.startGraphQLSubscription({ query: e.document, variables: e.variables, context: e.context }).subscribe({ next: function (r) {
                    var i = e.updateQuery;
                    if (i) {
                        n.updateQuery(function (e, n) { return i(e, (0, t.__assign)({ subscriptionData: r }, n)); });
                    }
                }, error: function (t) { e.onError ? e.onError(t) : false !== globalThis.__DEV__ && r.invariant.error(23, t); } });
            this.subscriptions.add(i);
            return function () {
                if (n.subscriptions.delete(i)) {
                    i.unsubscribe();
                }
            };
        };
        l.prototype.setOptions = function (e) { return this.reobserve(e); };
        l.prototype.silentSetOptions = function (e) { var t = (0, o.compact)(this.options, e || {}); y(this.options, t); };
        l.prototype.setVariables = function (e) { return (0, n.equal)(this.variables, e) ? this.observers.size ? this.result() : Promise.resolve() : (this.options.variables = e, this.observers.size) ? this.reobserve({ fetchPolicy: this.options.initialFetchPolicy, variables: e }, i.NetworkStatus.setVariables) : Promise.resolve(); };
        l.prototype.updateQuery = function (e) {
            var t = this.queryManager;
            var r = t.cache.diff({ query: this.options.query, variables: this.variables, returnPartialData: true, optimistic: false });
            var n = r.result;
            var i = r.complete;
            var s = e(n, { variables: this.variables, complete: !!i, previousData: n });
            if (s) {
                (t.cache.writeQuery({ query: this.options.query, data: s, variables: this.variables }), t.broadcastQueries());
            }
        };
        l.prototype.startPolling = function (e) { this.options.pollInterval = e; this.updatePolling(); };
        l.prototype.stopPolling = function () { this.options.pollInterval = 0; this.updatePolling(); };
        l.prototype.applyNextFetchPolicy = function (e, t) {
            if (t.nextFetchPolicy) {
                var r = t.fetchPolicy;
                var n = undefined === r ? "cache-first" : r;
                var i = t.initialFetchPolicy;
                var s = undefined === i ? n : i;
                "standby" === n || ("function" == typeof t.nextFetchPolicy ? t.fetchPolicy = t.nextFetchPolicy(n, { reason: e, options: t, observable: this, initialFetchPolicy: s }) : "variables-changed" === e ? t.fetchPolicy = s : t.fetchPolicy = t.nextFetchPolicy);
            }
            return t.fetchPolicy;
        };
        l.prototype.fetch = function (e, t, r) { var n = this._getOrCreateQuery(); n.setObservableQuery(this); return this.queryManager.fetchConcastWithInfo(n, e, t, r); };
        l.prototype.updatePolling = function () {
            var e = this;
            if (!this.queryManager.ssrMode) {
                var t = this.pollingInfo;
                var n = this.options.pollInterval;
                if (!n || !this.hasObservers()) {
                    if (t) {
                        (clearTimeout(t.timeout), delete this.pollingInfo);
                    }
                    return;
                }
                if (!t || t.interval !== n) {
                    (0, r.invariant)(n, 24);
                    (t || (this.pollingInfo = {})).interval = n;
                    var s = function () {
                        var t;
                        var r;
                        if (e.pollingInfo) {
                            ((0, i.isNetworkRequestInFlight)(e.queryInfo.networkStatus) || (null == (r = (t = e.options).skipPollAttempt) ? undefined : r.call(t)) ? o() : e.reobserve({ fetchPolicy: "no-cache" === e.options.initialFetchPolicy ? "no-cache" : "network-only" }, i.NetworkStatus.poll).then(o, o));
                        }
                    };
                    var o = function () {
                        var t = e.pollingInfo;
                        if (t) {
                            (clearTimeout(t.timeout), t.timeout = setTimeout(s, t.interval));
                        }
                    };
                    o();
                }
            }
        };
        l.prototype.updateLastResult = function (e, r) {
            if (undefined === r) {
                (r = this.variables);
            }
            var i = this.getLastError();
            i && this.last && !(0, n.equal)(r, this.last.variables) && (i = undefined);
            return this.last = (0, t.__assign)({ result: this.queryManager.assumeImmutableResults ? e : (0, s.cloneDeep)(e), variables: r }, i ? { error: i } : null);
        };
        l.prototype.reobserveAsConcast = function (e, r) {
            var s = this;
            this.isTornDown = false;
            var a = r === i.NetworkStatus.refetch || r === i.NetworkStatus.fetchMore || r === i.NetworkStatus.poll;
            var l = this.options.variables;
            var u = this.options.fetchPolicy;
            var c = (0, o.compact)(this.options, e || {});
            var h = a ? c : y(this.options, c);
            var p = this.transformDocument(h.query);
            this.lastQuery = p;
            if (!a) {
                (this.updatePolling(), e && e.variables && !(0, n.equal)(e.variables, l) && "standby" !== h.fetchPolicy && (h.fetchPolicy === u || "function" == typeof h.nextFetchPolicy) && (this.applyNextFetchPolicy("variables-changed", h), undefined === r && (r = i.NetworkStatus.setVariables)));
            }
            if (this.waitForOwnResult) {
                (this.waitForOwnResult = E(h.fetchPolicy));
            }
            var d = function () {
                if (s.concast === g) {
                    (s.waitForOwnResult = false);
                }
            };
            var v = h.variables && (0, t.__assign)({}, h.variables);
            var m = this.fetch(h, r, p);
            var g = m.concast;
            var b = m.fromLink;
            var _ = { next: function (e) {
                    if ((0, n.equal)(s.variables, v)) {
                        (d(), s.reportResult(e, v));
                    }
                }, error: function (e) {
                    if ((0, n.equal)(s.variables, v)) {
                        ((0, f.isApolloError)(e) || (e = new f.ApolloError({ networkError: e })), d(), s.reportError(e, v));
                    }
                } };
            a || !b && this.concast || (this.concast && this.observer && this.concast.removeObserver(this.observer), this.concast = g, this.observer = _);
            g.addObserver(_);
            return g;
        };
        l.prototype.reobserve = function (e, t) { return (0, h.preventUnhandledRejection)(this.reobserveAsConcast(e, t).promise.then(this.maskResult)); };
        l.prototype.resubscribeAfterError = function () {
            for (var e = [], t = 0; t < arguments.length; t++)
                e[t] = arguments[t];
            var r = this.last;
            this.resetLastResults();
            var n = this.subscribe.apply(this, e);
            this.last = r;
            return n;
        };
        l.prototype.observe = function () { this.reportResult(this.getCurrentFullResult(false), this.variables); };
        l.prototype.reportResult = function (e, t) {
            var r = this.getLastError();
            var n = this.isDifferentFromLastResult(e, t);
            if ((r || !e.partial || this.options.returnPartialData)) {
                this.updateLastResult(e, t);
            }
            if ((r || n)) {
                (0, u.iterateObserversSafely)(this.observers, "next", this.maskResult(e));
            }
        };
        l.prototype.reportError = function (e, r) { var n = (0, t.__assign)((0, t.__assign)({}, this.getLastResult()), { error: e, errors: e.graphQLErrors, networkStatus: i.NetworkStatus.error, loading: false }); this.updateLastResult(n, r); (0, u.iterateObserversSafely)(this.observers, "error", this.last.error = e); };
        l.prototype.hasObservers = function () { return this.observers.size > 0; };
        l.prototype.tearDownQuery = function () { this.isTornDown || (this.concast && this.observer && (this.concast.removeObserver(this.observer), delete this.concast, delete this.observer), this.stopPolling(), this.subscriptions.forEach(function (e) { return e.unsubscribe(); }), this.subscriptions.clear(), this.queryManager.stopQuery(this.queryId), this.observers.clear(), this.isTornDown = true); };
        l.prototype.transformDocument = function (e) { return this.queryManager.transform(e); };
        l.prototype.maskResult = function (e) { return e && "data" in e ? (0, t.__assign)((0, t.__assign)({}, e), { data: this.queryManager.maskOperation({ document: this.query, data: e.data, fetchPolicy: this.options.fetchPolicy, id: this.queryId }) }) : e; };
        l.prototype.resetNotifications = function () { this.cancelNotifyTimeout(); this.dirty = false; };
        l.prototype.cancelNotifyTimeout = function () {
            if (this.notifyTimeout) {
                (clearTimeout(this.notifyTimeout), this.notifyTimeout = undefined);
            }
        };
        l.prototype.scheduleNotify = function () {
            var e = this;
            if (!this.dirty) {
                (this.dirty = true, this.notifyTimeout || (this.notifyTimeout = setTimeout(function () { return e.notify(); }, 0)));
            }
        };
        l.prototype.notify = function () {
            this.cancelNotifyTimeout();
            if (this.dirty && ("cache-only" == this.options.fetchPolicy || "cache-and-network" == this.options.fetchPolicy || !(0, i.isNetworkRequestInFlight)(this.queryInfo.networkStatus))) {
                (this.queryInfo.getDiff().fromOptimisticTransaction ? this.observe() : this.reobserveCacheFirst());
            }
            this.dirty = false;
        };
        l.prototype.reobserveCacheFirst = function () { var e = this.options; var t = e.fetchPolicy; var r = e.nextFetchPolicy; return "cache-and-network" === t || "network-only" === t ? this.reobserve({ fetchPolicy: "cache-first", nextFetchPolicy: function (e, n) { return (this.nextFetchPolicy = r, "function" == typeof this.nextFetchPolicy) ? this.nextFetchPolicy(e, n) : t; } }) : this.reobserve(); };
        l.inactiveOnCreation = new d.Slot;
        return l;
    }(l.Observable);
    function g(e) {
        if (false !== globalThis.__DEV__) {
            r.invariant.error(25, e.message, e.stack);
        }
    }
    function b(e) {
        if (false !== globalThis.__DEV__ && e && false !== globalThis.__DEV__) {
            r.invariant.debug(26, e);
        }
    }
    function E(e) { return "network-only" === e || "no-cache" === e || "standby" === e; }
    (0, c.fixObservableSubclass)(m);
    e.s(["ObservableQuery", 0, m, "logMissingFieldErrors", 0, b]);
};
