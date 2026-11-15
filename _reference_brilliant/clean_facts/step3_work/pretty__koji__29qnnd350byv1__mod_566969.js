// Chunk: 29qnnd350byv1.js
// Module IDs: 566969, 602347
const moduleFactory = e => {
    "use strict";
    var t;
    var r;
    var n = e.i(165807);
    e.i(961604);
    var i = e.i(568512);
    var a = e.i(927717);
    var o = e.i(827562);
    var s = e.i(734190);
    var c = e.i(768990);
    var u = e.i(856245);
    var l = e.i(12483);
    var f = e.i(160939);
    var h = e.i(30319);
    var p = e.i(95979);
    var d = e.i(711087);
    var v = e.i(891138);
    var y = e.i(425543);
    var m = e.i(529341);
    var g = e.i(836971);
    var b = function () {
        function e(e) {
            var t = e.cache;
            var r = e.client;
            var n = e.resolvers;
            var i = e.fragmentMatcher;
            this.selectionsToResolveCache = new WeakMap;
            this.cache = t;
            if (r) {
                (this.client = r);
            }
            if (n) {
                this.addResolvers(n);
            }
            if (i) {
                this.setFragmentMatcher(i);
            }
        }
        e.prototype.addResolvers = function (e) { var t = this; this.resolvers = this.resolvers || {}; Array.isArray(e) ? e.forEach(function (e) { t.resolvers = (0, m.mergeDeep)(t.resolvers, e); }) : this.resolvers = (0, m.mergeDeep)(this.resolvers, e); };
        e.prototype.setResolvers = function (e) { this.resolvers = {}; this.addResolvers(e); };
        e.prototype.getResolvers = function () { return this.resolvers || {}; };
        e.prototype.runResolvers = function (e) { return (0, n.__awaiter)(this, arguments, undefined, function (e) { var t = e.document; var r = e.remoteResult; var i = e.context; var a = e.variables; var o = e.onlyRunForcedResolvers; var s = undefined !== o && o; return (0, n.__generator)(this, function (e) { return t ? [2, this.resolveDocument(t, r.data, i, a, this.fragmentMatcher, s).then(function (e) { return (0, n.__assign)((0, n.__assign)({}, r), { data: e.result }); })] : [2, r]; }); }); };
        e.prototype.setFragmentMatcher = function (e) { this.fragmentMatcher = e; };
        e.prototype.getFragmentMatcher = function () { return this.fragmentMatcher; };
        e.prototype.clientQuery = function (e) { return (0, y.hasDirectives)(["client"], e) && this.resolvers ? e : null; };
        e.prototype.serverQuery = function (e) { return (0, p.removeClientSetsFromDocument)(e); };
        e.prototype.prepareContext = function (e) { var t = this.cache; return (0, n.__assign)((0, n.__assign)({}, e), { cache: t, getCacheKey: function (e) { return t.identify(e); } }); };
        e.prototype.addExportedVariables = function (e) { return (0, n.__awaiter)(this, arguments, undefined, function (e, t, r) { undefined === t && (t = {}); undefined === r && (r = {}); return (0, n.__generator)(this, function (i) { return e ? [2, this.resolveDocument(e, this.buildRootValueFromCache(e, t) || {}, this.prepareContext(r), t).then(function (e) { return (0, n.__assign)((0, n.__assign)({}, t), e.exportedVariables); })] : [2, (0, n.__assign)({}, t)]; }); }); };
        e.prototype.shouldForceResolvers = function (e) {
            var t = false;
            (0, l.visit)(e, { Directive: { enter: function (e) {
                        if ("client" === e.name.value && e.arguments && (t = e.arguments.some(function (e) { return "always" === e.name.value && "BooleanValue" === e.value.kind && true === e.value.value; })))
                            return l.BREAK;
                    } } });
            return t;
        };
        e.prototype.buildRootValueFromCache = function (e, t) { return this.cache.diff({ query: (0, p.buildQueryFromSelectionSet)(e), variables: t, returnPartialData: true, optimistic: false }).result; };
        e.prototype.resolveDocument = function (e, t) { return (0, n.__awaiter)(this, arguments, undefined, function (e, t, r, i, a, o) { var s; var c; var u; var l; var f; var h; var p; var y; var m; var g; undefined === r && (r = {}); undefined === i && (i = {}); undefined === a && (a = function () { return true; }); undefined === o && (o = false); return (0, n.__generator)(this, function (b) { s = (0, v.getMainDefinition)(e); c = (0, v.getFragmentDefinitions)(e); u = (0, d.createFragmentMap)(c); l = this.collectSelectionsToResolve(s, u); h = (f = s.operation) ? f.charAt(0).toUpperCase() + f.slice(1) : "Query"; p = this; y = p.cache; m = p.client; g = { fragmentMap: u, context: (0, n.__assign)((0, n.__assign)({}, r), { cache: y, client: m }), variables: i, fragmentMatcher: a, defaultOperationType: h, exportedVariables: {}, selectionsToResolve: l, onlyRunForcedResolvers: o }; return [2, this.resolveSelectionSet(s.selectionSet, false, t, g).then(function (e) { return { result: e, exportedVariables: g.exportedVariables }; })]; }); }); };
        e.prototype.resolveSelectionSet = function (e, t, r, a) {
            return (0, n.__awaiter)(this, undefined, undefined, function () {
                var o;
                var s;
                var c;
                var u;
                var l;
                var f = this;
                return (0, n.__generator)(this, function (p) {
                    o = a.fragmentMap;
                    s = a.context;
                    c = a.variables;
                    u = [r];
                    l = function (e) {
                        return (0, n.__awaiter)(f, undefined, undefined, function () {
                            var l;
                            var f;
                            return (0, n.__generator)(this, function (n) {
                                return (t || a.selectionsToResolve.has(e)) && (0, y.shouldInclude)(e, c) ? (0, h.isField)(e) ? [2, this.resolveField(e, t, r, a).then(function (t) {
                                        var r;
                                        if (undefined !== t) {
                                            u.push(((r = {})[(0, h.resultKeyNameFromField)(e)] = t, r));
                                        }
                                    })] : ((0, h.isInlineFragment)(e) ? l = e : (l = o[e.name.value], (0, i.invariant)(l, 19, e.name.value)), l && l.typeCondition && (f = l.typeCondition.name.value, a.fragmentMatcher(r, f, s))) ? [2, this.resolveSelectionSet(l.selectionSet, t, r, a).then(function (e) { u.push(e); })] : [2] : [2];
                            });
                        });
                    };
                    return [2, Promise.all(e.selections.map(l)).then(function () { return (0, m.mergeDeepArray)(u); })];
                });
            });
        };
        e.prototype.resolveField = function (e, t, r, i) {
            return (0, n.__awaiter)(this, undefined, undefined, function () {
                var a;
                var o;
                var s;
                var c;
                var u;
                var l;
                var f;
                var p;
                var d;
                var v = this;
                return (0, n.__generator)(this, function (n) {
                    return r ? (a = i.variables, c = (o = e.name.value) !== (s = (0, h.resultKeyNameFromField)(e)), l = Promise.resolve(u = r[s] || r[o]), (!i.onlyRunForcedResolvers || this.shouldForceResolvers(e)) && (f = r.__typename || i.defaultOperationType, (p = this.resolvers && this.resolvers[f]) && (d = p[c ? o : s]) && (l = Promise.resolve(g.cacheSlot.withValue(this.cache, d, [r, (0, h.argumentsObjectFromField)(e, a), i.context, { field: e, fragmentMap: i.fragmentMap }])))), [2, l.then(function (r) {
                            if (undefined === r && (r = u), e.directives && e.directives.forEach(function (e) {
                                if ("export" === e.name.value && e.arguments) {
                                    e.arguments.forEach(function (e) {
                                        if ("as" === e.name.value && "StringValue" === e.value.kind) {
                                            (i.exportedVariables[e.value.value] = r);
                                        }
                                    });
                                }
                            }), !e.selectionSet || null == r)
                                return r;
                            var n;
                            var a;
                            var o = null != (a = null == (n = e.directives) ? undefined : n.some(function (e) { return "client" === e.name.value; })) && a;
                            return Array.isArray(r) ? v.resolveSubSelectedArray(e, t || o, r, i) : e.selectionSet ? v.resolveSelectionSet(e.selectionSet, t || o, r, i) : undefined;
                        })]) : [2, null];
                });
            });
        };
        e.prototype.resolveSubSelectedArray = function (e, t, r, n) { var i = this; return Promise.all(r.map(function (r) { return null === r ? null : Array.isArray(r) ? i.resolveSubSelectedArray(e, t, r, n) : e.selectionSet ? i.resolveSelectionSet(e.selectionSet, t, r, n) : undefined; })); };
        e.prototype.collectSelectionsToResolve = function (e, t) {
            var r = function (e) { return !Array.isArray(e); };
            var n = this.selectionsToResolveCache;
            return function e(a) {
                if (!n.has(a)) {
                    var o = new Set;
                    n.set(a, o);
                    (0, l.visit)(a, { Directive: function (e, t, n, i, a) {
                            if ("client" === e.name.value) {
                                a.forEach(function (e) {
                                    if (r(e) && (0, f.isSelectionNode)(e)) {
                                        o.add(e);
                                    }
                                });
                            }
                        }, FragmentSpread: function (n, a, s, c, u) {
                            var l = t[n.name.value];
                            (0, i.invariant)(l, 20, n.name.value);
                            var h = e(l);
                            if (h.size > 0) {
                                (u.forEach(function (e) {
                                    if (r(e) && (0, f.isSelectionNode)(e)) {
                                        o.add(e);
                                    }
                                }), o.add(n), h.forEach(function (e) { o.add(e); }));
                            }
                        } });
                }
                return n.get(a);
            }(e);
        };
        return e;
    }();
    var _ = e.i(306129);
    var O = e.i(928269);
    var S = false;
    var k = function () {
        function e(e) {
            var t;
            var r = this;
            if (this.resetStoreCallbacks = [], this.clearStoreCallbacks = [], !e.cache)
                throw (0, i.newInvariantError)(16);
            var o = e.uri;
            var l = e.credentials;
            var f = e.headers;
            var h = e.cache;
            var p = e.documentTransform;
            var d = e.ssrMode;
            var v = undefined !== d && d;
            var y = e.ssrForceFetchDelay;
            var m = undefined === y ? 0 : y;
            var g = e.connectToDevTools;
            var _ = e.queryDeduplication;
            var O = undefined === _ || _;
            var S = e.defaultOptions;
            var k = e.defaultContext;
            var w = e.assumeImmutableResults;
            var E = undefined === w ? h.assumeImmutableResults : w;
            var T = e.resolvers;
            var D = e.typeDefs;
            var R = e.fragmentMatcher;
            var F = e.name;
            var x = e.version;
            var I = e.devtools;
            var N = e.dataMasking;
            var C = e.link;
            C || (C = o ? new c.HttpLink({ uri: o, credentials: l, headers: f }) : a.ApolloLink.empty());
            this.link = C;
            this.cache = h;
            this.disableNetworkFetches = v || m > 0;
            this.queryDeduplication = O;
            this.defaultOptions = S || Object.create(null);
            this.typeDefs = D;
            this.devtoolsConfig = (0, n.__assign)((0, n.__assign)({}, I), { enabled: null != (t = null == I ? undefined : I.enabled) ? t : g });
            if (undefined === this.devtoolsConfig.enabled) {
                (this.devtoolsConfig.enabled = false !== globalThis.__DEV__);
            }
            if (m) {
                setTimeout(function () { return r.disableNetworkFetches = false; }, m);
            }
            this.watchQuery = this.watchQuery.bind(this);
            this.query = this.query.bind(this);
            this.mutate = this.mutate.bind(this);
            this.watchFragment = this.watchFragment.bind(this);
            this.resetStore = this.resetStore.bind(this);
            this.reFetchObservableQueries = this.reFetchObservableQueries.bind(this);
            this.version = s.version;
            this.localState = new b({ cache: h, client: this, resolvers: T, fragmentMatcher: R });
            this.queryManager = new u.QueryManager({ cache: this.cache, link: this.link, defaultOptions: this.defaultOptions, defaultContext: k, documentTransform: p, queryDeduplication: O, ssrMode: v, dataMasking: !!N, clientAwareness: { name: F, version: x }, localState: this.localState, assumeImmutableResults: E, onBroadcast: this.devtoolsConfig.enabled ? function () {
                    if (r.devToolsHookCb) {
                        r.devToolsHookCb({ action: {}, state: { queries: r.queryManager.getQueryStore(), mutations: r.queryManager.mutationStore || {} }, dataWithOptimisticResults: r.cache.extract(true) });
                    }
                } : undefined });
            if (this.devtoolsConfig.enabled) {
                this.connectToDevTools();
            }
        }
        e.prototype.connectToDevTools = function () {
            if ("u" > typeof window) {
                var e = window;
                var t = Symbol.for("apollo.devtools");
                (e[t] = e[t] || []).push(this);
                e.__APOLLO_CLIENT__ = this;
                if (!S && false !== globalThis.__DEV__) {
                    (S = true, window.document && window.top === window.self && /^(https?|file):$/.test(window.location.protocol) && setTimeout(function () {
                        if (!window.__APOLLO_DEVTOOLS_GLOBAL_HOOK__) {
                            var e = window.navigator;
                            var t = e && e.userAgent;
                            var r = undefined;
                            if ("string" == typeof t) {
                                (t.indexOf("Chrome/") > -1 ? r = "https://chrome.google.com/webstore/detail/apollo-client-developer-t/jdkknkkbebbapilgoeccciglkfbmbnfm" : t.indexOf("Firefox/") > -1 && (r = "https://addons.mozilla.org/en-US/firefox/addon/apollo-developer-tools/"));
                            }
                            if (r && false !== globalThis.__DEV__) {
                                i.invariant.log("Download the Apollo DevTools for a better development experience: %s", r);
                            }
                        }
                    }, 1e4));
                }
            }
        };
        Object.defineProperty(e.prototype, "documentTransform", { get: function () { return this.queryManager.documentTransform; }, enumerable: false, configurable: true });
        e.prototype.stop = function () { this.queryManager.stop(); };
        e.prototype.watchQuery = function (e) { this.defaultOptions.watchQuery && (e = (0, _.mergeOptions)(this.defaultOptions.watchQuery, e)); this.disableNetworkFetches && ("network-only" === e.fetchPolicy || "cache-and-network" === e.fetchPolicy) && (e = (0, n.__assign)((0, n.__assign)({}, e), { fetchPolicy: "cache-first" })); return this.queryManager.watchQuery(e); };
        e.prototype.query = function (e) { this.defaultOptions.query && (e = (0, _.mergeOptions)(this.defaultOptions.query, e)); (0, i.invariant)("cache-and-network" !== e.fetchPolicy, 17); this.disableNetworkFetches && "network-only" === e.fetchPolicy && (e = (0, n.__assign)((0, n.__assign)({}, e), { fetchPolicy: "cache-first" })); return this.queryManager.query(e); };
        e.prototype.mutate = function (e) { this.defaultOptions.mutate && (e = (0, _.mergeOptions)(this.defaultOptions.mutate, e)); return this.queryManager.mutate(e); };
        e.prototype.subscribe = function (e) { var t = this; var r = this.queryManager.generateQueryId(); return this.queryManager.startGraphQLSubscription(e).map(function (i) { return (0, n.__assign)((0, n.__assign)({}, i), { data: t.queryManager.maskOperation({ document: e.query, data: i.data, fetchPolicy: e.fetchPolicy, id: r }) }); }); };
        e.prototype.readQuery = function (e, t) { undefined === t && (t = false); return this.cache.readQuery(e, t); };
        e.prototype.watchFragment = function (e) { var t; return this.cache.watchFragment((0, n.__assign)((0, n.__assign)({}, e), ((t = {})[Symbol.for("apollo.dataMasking")] = this.queryManager.dataMasking, t))); };
        e.prototype.readFragment = function (e, t) { undefined === t && (t = false); return this.cache.readFragment(e, t); };
        e.prototype.writeQuery = function (e) { var t = this.cache.writeQuery(e); false !== e.broadcast && this.queryManager.broadcastQueries(); return t; };
        e.prototype.writeFragment = function (e) { var t = this.cache.writeFragment(e); false !== e.broadcast && this.queryManager.broadcastQueries(); return t; };
        e.prototype.__actionHookForDevTools = function (e) { this.devToolsHookCb = e; };
        e.prototype.__requestRaw = function (e) { return (0, o.execute)(this.link, e); };
        e.prototype.resetStore = function () { var e = this; return Promise.resolve().then(function () { return e.queryManager.clearStore({ discardWatches: false }); }).then(function () { return Promise.all(e.resetStoreCallbacks.map(function (e) { return e(); })); }).then(function () { return e.reFetchObservableQueries(); }); };
        e.prototype.clearStore = function () { var e = this; return Promise.resolve().then(function () { return e.queryManager.clearStore({ discardWatches: true }); }).then(function () { return Promise.all(e.clearStoreCallbacks.map(function (e) { return e(); })); }); };
        e.prototype.onResetStore = function (e) { var t = this; this.resetStoreCallbacks.push(e); return function () { t.resetStoreCallbacks = t.resetStoreCallbacks.filter(function (t) { return t !== e; }); }; };
        e.prototype.onClearStore = function (e) { var t = this; this.clearStoreCallbacks.push(e); return function () { t.clearStoreCallbacks = t.clearStoreCallbacks.filter(function (t) { return t !== e; }); }; };
        e.prototype.reFetchObservableQueries = function (e) { return this.queryManager.reFetchObservableQueries(e); };
        e.prototype.refetchQueries = function (e) {
            var t = this.queryManager.refetchQueries(e);
            var r = [];
            var n = [];
            t.forEach(function (e, t) { r.push(t); n.push(e); });
            var a = Promise.all(n);
            a.queries = r;
            a.results = n;
            a.catch(function (e) {
                if (false !== globalThis.__DEV__) {
                    i.invariant.debug(18, e);
                }
            });
            return a;
        };
        e.prototype.getObservableQueries = function (e) { undefined === e && (e = "active"); return this.queryManager.getObservableQueries(e); };
        e.prototype.extract = function (e) { return this.cache.extract(e); };
        e.prototype.restore = function (e) { return this.cache.restore(e); };
        e.prototype.addResolvers = function (e) { this.localState.addResolvers(e); };
        e.prototype.setResolvers = function (e) { this.localState.setResolvers(e); };
        e.prototype.getResolvers = function () { return this.localState.getResolvers(); };
        e.prototype.setLocalStateFragmentMatcher = function (e) { this.localState.setFragmentMatcher(e); };
        e.prototype.setLink = function (e) { this.link = this.queryManager.link = e; };
        Object.defineProperty(e.prototype, "defaultContext", { get: function () { return this.queryManager.defaultContext; }, enumerable: false, configurable: true });
        return e;
    }();
    if (false !== globalThis.__DEV__) {
        (k.prototype.getMemoryInternals = O.getApolloClientMemoryInternals);
    }
    e.s(["ApolloClient", 0, k], 566969);
    var w = e.i(412253);
    var E = e.i(901826);
    var T = e.i(144980);
    var D = e.i(25787);
    var R = e.i(939486);
    var F = e.i(489713);
    var x = e.i(801011);
    var I = function () {
        function e() { this.assumeImmutableResults = false; this.getFragmentDoc = (0, w.wrap)(d.getFragmentQueryDocument, { max: D.cacheSizes["cache.fragmentQueryDocuments"] || 1e3, cache: R.WeakCache }); }
        e.prototype.lookupFragment = function (e) { return null; };
        e.prototype.batch = function (e) { var t; var r = this; var n = "string" == typeof e.optimistic ? e.optimistic : false === e.optimistic ? null : undefined; this.performTransaction(function () { return t = e.update(r); }, n); return t; };
        e.prototype.recordOptimisticTransaction = function (e, t) { this.performTransaction(e, t); };
        e.prototype.transformDocument = function (e) { return e; };
        e.prototype.transformForLink = function (e) { return e; };
        e.prototype.identify = function (e) { };
        e.prototype.gc = function () { return []; };
        e.prototype.modify = function (e) { return false; };
        e.prototype.readQuery = function (e, t) { undefined === t && (t = !!e.optimistic); return this.read((0, n.__assign)((0, n.__assign)({}, e), { rootId: e.id || "ROOT_QUERY", optimistic: t })); };
        e.prototype.watchFragment = function (e) {
            var t;
            var r = this;
            var a = e.fragment;
            var o = e.fragmentName;
            var s = e.from;
            var c = e.optimistic;
            var u = (0, n.__rest)(e, ["fragment", "fragmentName", "from", "optimistic"]);
            var l = this.getFragmentDoc(a, o);
            var f = undefined === s || "string" == typeof s ? s : this.identify(s);
            var h = !!e[Symbol.for("apollo.dataMasking")];
            if (false !== globalThis.__DEV__) {
                var p = o || (0, v.getFragmentDefinition)(a).name.value;
                f || false === globalThis.__DEV__ || i.invariant.warn(1, p);
            }
            var d = (0, n.__assign)((0, n.__assign)({}, u), { returnPartialData: true, id: f, query: l, optimistic: undefined === c || c });
            return new T.Observable(function (i) {
                return r.watch((0, n.__assign)((0, n.__assign)({}, d), { immediate: true, callback: function (s) {
                        var c = h ? (0, x.maskFragment)(s.result, a, r, o) : s.result;
                        if (!(t && (0, F.equalByQuery)(l, { data: t.result }, { data: c }, e.variables))) {
                            var u = { data: c, complete: !!s.complete };
                            if (s.missing) {
                                (u.missing = (0, m.mergeDeepArray)(s.missing.map(function (e) { return e.missing; })));
                            }
                            t = (0, n.__assign)((0, n.__assign)({}, s), { result: c });
                            i.next(u);
                        }
                    } }));
            });
        };
        e.prototype.readFragment = function (e, t) { undefined === t && (t = !!e.optimistic); return this.read((0, n.__assign)((0, n.__assign)({}, e), { query: this.getFragmentDoc(e.fragment, e.fragmentName), rootId: e.id, optimistic: t })); };
        e.prototype.writeQuery = function (e) { var t = e.id; var r = e.data; var i = (0, n.__rest)(e, ["id", "data"]); return this.write(Object.assign(i, { dataId: t || "ROOT_QUERY", result: r })); };
        e.prototype.writeFragment = function (e) { var t = e.id; var r = e.data; var i = e.fragment; var a = e.fragmentName; var o = (0, n.__rest)(e, ["id", "data", "fragment", "fragmentName"]); return this.write(Object.assign(o, { query: this.getFragmentDoc(i, a), dataId: t, result: r })); };
        e.prototype.updateQuery = function (e, t) { return this.batch({ update: function (r) { var i = r.readQuery(e); var a = t(i); return null == a ? i : (r.writeQuery((0, n.__assign)((0, n.__assign)({}, e), { data: a })), a); } }); };
        e.prototype.updateFragment = function (e, t) { return this.batch({ update: function (r) { var i = r.readFragment(e); var a = t(i); return null == a ? i : (r.writeFragment((0, n.__assign)((0, n.__assign)({}, e), { data: a })), a); } }); };
        return e;
    }();
    if (false !== globalThis.__DEV__) {
        (I.prototype.getMemoryInternals = O.getApolloCacheMemoryInternals);
    }
    var N = function (e) {
        function t(r, n, i, a) {
            var o;
            var s = e.call(this, r) || this;
            if (s.message = r, s.path = n, s.query = i, s.variables = a, Array.isArray(s.path)) {
                s.missing = s.message;
                for (var c = s.path.length - 1; c >= 0; --c)
                    (o = {})[s.path[c]] = s.missing, s.missing = o;
            }
            else
                s.missing = s.path;
            s.__proto__ = t.prototype;
            return s;
        }
        (0, n.__extends)(t, e);
        return t;
    }(Error);
    var C = e.i(525622);
    var A = e.i(505409);
    var q = e.i(246794);
    var M = e.i(474779);
    var j = e.i(851960);
    var Q = e.i(333364);
    var P = e.i(282472);
    var V = e.i(554648);
    var L = e.i(675999);
    var W = e.i(288586);
    var z = e.i(273401);
    var B = Object.prototype.hasOwnProperty;
    function U(e) { return null == e; }
    function K(e, t) {
        var r = e.__typename;
        var n = e.id;
        var i = e._id;
        if ("string" == typeof r && (t && (t.keyObject = U(n) ? U(i) ? undefined : { _id: i } : { id: n }), U(n) && !U(i) && (n = i), !U(n)))
            return "".concat(r, ":").concat("number" == typeof n || "string" == typeof n ? n : JSON.stringify(n));
    }
    var G = { dataIdFromObject: K, addTypename: true, resultCaching: true, canonizeResults: false };
    function H(e) { var t = e.canonizeResults; return undefined === t ? G.canonizeResults : t; }
    var $ = /^[_a-z][_0-9a-z]*/i;
    function J(e) { var t = e.match($); return t ? t[0] : e; }
    function Y(e) { return (0, Q.isNonNullObject)(e) && !(0, h.isReference)(e) && !(0, z.isArray)(e); }
    function X(e, t) { var r = (0, d.createFragmentMap)((0, v.getFragmentDefinitions)(e)); return { fragmentMap: r, lookupFragment: function (e) { var n = r[e]; !n && t && (n = t.lookup(e)); return n || null; } }; }
    var Z = Object.create(null);
    var ee = function () { return Z; };
    var et = Object.create(null);
    var er = function () {
        function e(e, t) {
            var r = this;
            this.policies = e;
            this.group = t;
            this.data = Object.create(null);
            this.rootIds = Object.create(null);
            this.refs = Object.create(null);
            this.getFieldValue = function (e, t) { return (0, j.maybeDeepFreeze)((0, h.isReference)(e) ? r.get(e.__ref, t) : e && e[t]); };
            this.canRead = function (e) { return (0, h.isReference)(e) ? r.has(e.__ref) : "object" == typeof e; };
            this.toReference = function (e, t) {
                if ("string" == typeof e)
                    return (0, h.makeReference)(e);
                if ((0, h.isReference)(e))
                    return e;
                var n = r.policies.identify(e)[0];
                if (n) {
                    var i = (0, h.makeReference)(n);
                    t && r.merge(n, e);
                    return i;
                }
            };
        }
        e.prototype.toObject = function () { return (0, n.__assign)({}, this.data); };
        e.prototype.has = function (e) { return undefined !== this.lookup(e, true); };
        e.prototype.get = function (e, t) {
            if (this.group.depend(e, t), B.call(this.data, e)) {
                var r = this.data[e];
                if (r && B.call(r, t))
                    return r[t];
            }
            return "__typename" === t && B.call(this.policies.rootTypenamesById, e) ? this.policies.rootTypenamesById[e] : this instanceof ea ? this.parent.get(e, t) : undefined;
        };
        e.prototype.lookup = function (e, t) { return (t && this.group.depend(e, "__exists"), B.call(this.data, e)) ? this.data[e] : this instanceof ea ? this.parent.lookup(e, t) : this.policies.rootTypenamesById[e] ? Object.create(null) : undefined; };
        e.prototype.merge = function (e, t) {
            var r;
            var n = this;
            if ((0, h.isReference)(e)) {
                (e = e.__ref);
            }
            if ((0, h.isReference)(t)) {
                (t = t.__ref);
            }
            var a = "string" == typeof e ? this.lookup(r = e) : e;
            var o = "string" == typeof t ? this.lookup(r = t) : t;
            if (o) {
                (0, i.invariant)("string" == typeof r, 2);
                var s = new m.DeepMerger(es).merge(a, o);
                if (this.data[r] = s, s !== a && (delete this.refs[r], this.group.caching)) {
                    var c = Object.create(null);
                    a || (c.__exists = 1);
                    Object.keys(o).forEach(function (e) {
                        if (!a || a[e] !== s[e]) {
                            c[e] = 1;
                            var t = J(e);
                            t === e || n.policies.hasKeyArgs(s.__typename, t) || (c[t] = 1);
                            undefined !== s[e] || n instanceof ea || delete s[e];
                        }
                    });
                    if (c.__typename && !(a && a.__typename) && this.policies.rootTypenamesById[r] === s.__typename) {
                        delete c.__typename;
                    }
                    Object.keys(c).forEach(function (e) { return n.group.dirty(r, e); });
                }
            }
        };
        e.prototype.modify = function (e, t) {
            var r = this;
            var a = this.lookup(e);
            if (a) {
                var o = Object.create(null);
                var s = false;
                var c = true;
                var u = { DELETE: Z, INVALIDATE: et, isReference: h.isReference, toReference: this.toReference, canRead: this.canRead, readField: function (t, n) { return r.policies.readField("string" == typeof t ? { fieldName: t, from: n || (0, h.makeReference)(e) } : t, { store: r }); } };
                if (Object.keys(a).forEach(function (l) {
                    var f = J(l);
                    var p = a[l];
                    if (undefined !== p) {
                        var d = "function" == typeof t ? t : t[l] || t[f];
                        if (d) {
                            var v = d === ee ? Z : d((0, j.maybeDeepFreeze)(p), (0, n.__assign)((0, n.__assign)({}, u), { fieldName: f, storeFieldName: l, storage: r.getStorage(e, l) }));
                            if (v === et)
                                r.group.dirty(e, l);
                            else if (v === Z && (v = undefined), v !== p && (o[l] = v, s = true, p = v, false !== globalThis.__DEV__)) {
                                var y = function (e) {
                                    if (undefined === r.lookup(e.__ref))
                                        return false !== globalThis.__DEV__ && i.invariant.warn(3, e), true;
                                };
                                if ((0, h.isReference)(v))
                                    y(v);
                                else if (Array.isArray(v))
                                    for (var m = false, g = undefined, b = 0, _ = v; b < _.length; b++) {
                                        var O = _[b];
                                        if ((0, h.isReference)(O)) {
                                            if (m = true, y(O))
                                                break;
                                        }
                                        else
                                            "object" == typeof O && O && r.policies.identify(O)[0] && (g = O);
                                        if (m && undefined !== g) {
                                            if (false !== globalThis.__DEV__) {
                                                i.invariant.warn(4, g);
                                            }
                                            break;
                                        }
                                    }
                            }
                        }
                        if (undefined !== p) {
                            (c = false);
                        }
                    }
                }), s)
                    return this.merge(e, o), c && (this instanceof ea ? this.data[e] = undefined : delete this.data[e], this.group.dirty(e, "__exists")), true;
            }
            return false;
        };
        e.prototype.delete = function (e, t, r) {
            var n;
            var i = this.lookup(e);
            if (i) {
                var a = this.getFieldValue(i, "__typename");
                var o = t && r ? this.policies.getStoreFieldName({ typename: a, fieldName: t, args: r }) : t;
                return this.modify(e, o ? ((n = {})[o] = ee, n) : ee);
            }
            return false;
        };
        e.prototype.evict = function (e, t) { var r = false; e.id && (B.call(this.data, e.id) && (r = this.delete(e.id, e.fieldName, e.args)), this instanceof ea && this !== t && (r = this.parent.evict(e, t) || r), (e.fieldName || r) && this.group.dirty(e.id, e.fieldName || "__exists")); return r; };
        e.prototype.clear = function () { this.replace(null); };
        e.prototype.extract = function () { var e = this; var t = this.toObject(); var r = []; this.getRootIdSet().forEach(function (t) { B.call(e.policies.rootTypenamesById, t) || r.push(t); }); r.length && (t.__META = { extraRootIds: r.sort() }); return t; };
        e.prototype.replace = function (e) {
            var t = this;
            if (Object.keys(this.data).forEach(function (r) { e && B.call(e, r) || t.delete(r); }), e) {
                var r = e.__META;
                var i = (0, n.__rest)(e, ["__META"]);
                Object.keys(i).forEach(function (e) { t.merge(e, i[e]); });
                if (r) {
                    r.extraRootIds.forEach(this.retain, this);
                }
            }
        };
        e.prototype.retain = function (e) { return this.rootIds[e] = (this.rootIds[e] || 0) + 1; };
        e.prototype.release = function (e) {
            if (this.rootIds[e] > 0) {
                var t = --this.rootIds[e];
                t || delete this.rootIds[e];
                return t;
            }
            return 0;
        };
        e.prototype.getRootIdSet = function (e) { undefined === e && (e = new Set); Object.keys(this.rootIds).forEach(e.add, e); this instanceof ea ? this.parent.getRootIdSet(e) : Object.keys(this.policies.rootTypenamesById).forEach(e.add, e); return e; };
        e.prototype.gc = function () {
            var e = this;
            var t = this.getRootIdSet();
            var r = this.toObject();
            t.forEach(function (n) {
                if (B.call(r, n)) {
                    (Object.keys(e.findChildRefIds(n)).forEach(t.add, t), delete r[n]);
                }
            });
            var n = Object.keys(r);
            if (n.length) {
                for (var i = this; i instanceof ea;)
                    i = i.parent;
                n.forEach(function (e) { return i.delete(e); });
            }
            return n;
        };
        e.prototype.findChildRefIds = function (e) {
            if (!B.call(this.refs, e)) {
                var t = this.refs[e] = Object.create(null);
                var r = this.data[e];
                if (!r)
                    return t;
                var n = new Set([r]);
                n.forEach(function (e) {
                    if ((0, h.isReference)(e)) {
                        (t[e.__ref] = true);
                    }
                    if ((0, Q.isNonNullObject)(e)) {
                        Object.keys(e).forEach(function (t) {
                            var r = e[t];
                            if ((0, Q.isNonNullObject)(r)) {
                                n.add(r);
                            }
                        });
                    }
                });
            }
            return this.refs[e];
        };
        e.prototype.makeCacheKey = function () { return this.group.keyMaker.lookupArray(arguments); };
        return e;
    }();
    var en = function () {
        function e(e, t) {
            if (undefined === t) {
                (t = null);
            }
            this.caching = e;
            this.parent = t;
            this.d = null;
            this.resetCaching();
        }
        e.prototype.resetCaching = function () { this.d = this.caching ? (0, L.dep)() : null; this.keyMaker = new W.Trie(P.canUseWeakMap); };
        e.prototype.depend = function (e, t) {
            if (this.d) {
                this.d(t + "#" + e);
                var r = J(t);
                if (r !== t) {
                    this.d(r + "#" + e);
                }
                if (this.parent) {
                    this.parent.depend(e, t);
                }
            }
        };
        e.prototype.dirty = function (e, t) {
            if (this.d) {
                this.d.dirty(t + "#" + e, "__exists" === t ? "forget" : "setDirty");
            }
        };
        return e;
    }();
    function ei(e, t) {
        if (ec(e)) {
            e.group.depend(t, "__exists");
        }
    }
    r = function (e) { function t(t) { var r = t.policies; var n = t.resultCaching; var i = t.seed; var a = e.call(this, r, new en(undefined === n || n)) || this; a.stump = new eo(a); a.storageTrie = new W.Trie(P.canUseWeakMap); i && a.replace(i); return a; } (0, n.__extends)(t, e); t.prototype.addLayer = function (e, t) { return this.stump.addLayer(e, t); }; t.prototype.removeLayer = function () { return this; }; t.prototype.getStorage = function () { return this.storageTrie.lookupArray(arguments); }; return t; }(t = er || (er = {}));
    t.Root = r;
    var ea = function (e) {
        function t(t, r, n, i) { var a = e.call(this, r.policies, i) || this; a.id = t; a.parent = r; a.replay = n; a.group = i; n(a); return a; }
        (0, n.__extends)(t, e);
        t.prototype.addLayer = function (e, r) { return new t(e, this, r, this.group); };
        t.prototype.removeLayer = function (e) { var t = this; var r = this.parent.removeLayer(e); return e === this.id ? (this.group.caching && Object.keys(this.data).forEach(function (e) { var n = t.data[e]; var i = r.lookup(e); i ? n ? n !== i && Object.keys(n).forEach(function (r) { (0, E.equal)(n[r], i[r]) || t.group.dirty(e, r); }) : (t.group.dirty(e, "__exists"), Object.keys(i).forEach(function (r) { t.group.dirty(e, r); })) : t.delete(e); }), r) : r === this.parent ? this : r.addLayer(this.id, this.replay); };
        t.prototype.toObject = function () { return (0, n.__assign)((0, n.__assign)({}, this.parent.toObject()), this.data); };
        t.prototype.findChildRefIds = function (t) { var r = this.parent.findChildRefIds(t); return B.call(this.data, t) ? (0, n.__assign)((0, n.__assign)({}, r), e.prototype.findChildRefIds.call(this, t)) : r; };
        t.prototype.getStorage = function () {
            for (var e = this.parent; e.parent;)
                e = e.parent;
            return e.getStorage.apply(e, arguments);
        };
        return t;
    }(er);
    var eo = function (e) { function t(t) { return e.call(this, "EntityStore.Stump", t, function () { }, new en(t.group.caching, t.group)) || this; } (0, n.__extends)(t, e); t.prototype.removeLayer = function () { return this; }; t.prototype.merge = function (e, t) { return this.parent.merge(e, t); }; return t; }(ea);
    function es(e, t, r) { var n = e[r]; var i = t[r]; return (0, E.equal)(n, i) ? n : i; }
    function ec(e) { return !!(e instanceof er && e.group.caching); }
    var eu = function () {
        function e() { this.known = new (P.canUseWeakSet ? WeakSet : Set); this.pool = new W.Trie(P.canUseWeakMap); this.passes = new WeakMap; this.keysByJSON = new Map; this.empty = this.admit({}); }
        e.prototype.isKnown = function (e) { return (0, Q.isNonNullObject)(e) && this.known.has(e); };
        e.prototype.pass = function (e) {
            if ((0, Q.isNonNullObject)(e)) {
                var t = (0, Q.isNonNullObject)(e) ? (0, z.isArray)(e) ? e.slice(0) : (0, n.__assign)({ __proto__: Object.getPrototypeOf(e) }, e) : e;
                this.passes.set(t, e);
                return t;
            }
            return e;
        };
        e.prototype.admit = function (e) {
            var t = this;
            if ((0, Q.isNonNullObject)(e)) {
                var r = this.passes.get(e);
                if (r)
                    return r;
                switch (Object.getPrototypeOf(e)) {
                    case Array.prototype:
                        if (this.known.has(e))
                            break;
                        var n = e.map(this.admit, this);
                        var i = this.pool.lookupArray(n);
                        return i.array || (this.known.add(i.array = n), false !== globalThis.__DEV__ && Object.freeze(n)), i.array;
                    case null:
                    case Object.prototype:
                        if (this.known.has(e))
                            break;
                        var a = Object.getPrototypeOf(e);
                        var o = [a];
                        var s = this.sortedKeys(e);
                        o.push(s.json);
                        var c = o.length;
                        s.sorted.forEach(function (r) { o.push(t.admit(e[r])); });
                        var i = this.pool.lookupArray(o);
                        if (!i.object) {
                            var u = i.object = Object.create(a);
                            this.known.add(u);
                            s.sorted.forEach(function (e, t) { u[e] = o[c + t]; });
                            if (false !== globalThis.__DEV__) {
                                Object.freeze(u);
                            }
                        }
                        return i.object;
                }
            }
            return e;
        };
        e.prototype.sortedKeys = function (e) {
            var t = Object.keys(e);
            var r = this.pool.lookupArray(t);
            if (!r.keys) {
                t.sort();
                var n = JSON.stringify(t);
                (r.keys = this.keysByJSON.get(n)) || this.keysByJSON.set(n, r.keys = { sorted: t, json: n });
            }
            return r.keys;
        };
        return e;
    }();
    function el(e) { return [e.selectionSet, e.objectOrReference, e.context, e.context.canonizeResults]; }
    var ef = function () {
        function e(e) {
            var t = this;
            this.knownResults = new (P.canUseWeakMap ? WeakMap : Map);
            this.config = (0, V.compact)(e, { addTypename: false !== e.addTypename, canonizeResults: H(e) });
            this.canon = e.canon || new eu;
            this.executeSelectionSet = (0, w.wrap)(function (e) { var r; var i = e.context.canonizeResults; var a = el(e); a[3] = !i; var o = (r = t.executeSelectionSet).peek.apply(r, a); return o ? i ? (0, n.__assign)((0, n.__assign)({}, o), { result: t.canon.admit(o.result) }) : o : (ei(e.context.store, e.enclosingRef.__ref), t.execSelectionSetImpl(e)); }, { max: this.config.resultCacheMaxSize || D.cacheSizes["inMemoryCache.executeSelectionSet"] || 5e4, keyArgs: el, makeCacheKey: function (e, t, r, n) {
                    if (ec(r.store))
                        return r.store.makeCacheKey(e, (0, h.isReference)(t) ? t.__ref : t, r.varString, n);
                } });
            this.executeSubSelectedArray = (0, w.wrap)(function (e) { ei(e.context.store, e.enclosingRef.__ref); return t.execSubSelectedArrayImpl(e); }, { max: this.config.resultCacheMaxSize || D.cacheSizes["inMemoryCache.executeSubSelectedArray"] || 1e4, makeCacheKey: function (e) {
                    var t = e.field;
                    var r = e.array;
                    var n = e.context;
                    if (ec(n.store))
                        return n.store.makeCacheKey(t, r, n.varString);
                } });
        }
        e.prototype.resetCanon = function () { this.canon = new eu; };
        e.prototype.diffQueryAgainstStore = function (e) {
            var t;
            var r = e.store;
            var i = e.query;
            var a = e.rootId;
            var o = e.variables;
            var s = e.returnPartialData;
            var c = e.canonizeResults;
            var u = undefined === c ? this.config.canonizeResults : c;
            var l = this.config.cache.policies;
            o = (0, n.__assign)((0, n.__assign)({}, (0, v.getDefaultValues)((0, v.getQueryDefinition)(i))), o);
            var f = (0, h.makeReference)(undefined === a ? "ROOT_QUERY" : a);
            var p = this.executeSelectionSet({ selectionSet: (0, v.getMainDefinition)(i).selectionSet, objectOrReference: f, enclosingRef: f, context: (0, n.__assign)({ store: r, query: i, policies: l, variables: o, varString: (0, A.canonicalStringify)(o), canonizeResults: u }, X(i, this.config.fragments)) });
            if (p.missing && (t = [new N(function (e) {
                    try {
                        JSON.stringify(e, function (e, t) {
                            if ("string" == typeof t)
                                throw t;
                            return t;
                        });
                    }
                    catch (e) {
                        return e;
                    }
                }(p.missing), p.missing, i, o)], !(undefined === s || s)))
                throw t[0];
            return { result: p.result, complete: !t, missing: t };
        };
        e.prototype.isFresh = function (e, t, r, n) {
            if (ec(n.store) && this.knownResults.get(e) === r) {
                var i = this.executeSelectionSet.peek(r, t, n, this.canon.isKnown(e));
                if (i && e === i.result)
                    return true;
            }
            return false;
        };
        e.prototype.execSelectionSetImpl = function (e) {
            var t;
            var r = this;
            var n = e.selectionSet;
            var a = e.objectOrReference;
            var o = e.enclosingRef;
            var s = e.context;
            if ((0, h.isReference)(a) && !s.policies.rootTypenamesById[a.__ref] && !s.store.has(a.__ref))
                return { result: this.canon.empty, missing: "Dangling reference to missing ".concat(a.__ref, " object") };
            var c = s.variables;
            var u = s.policies;
            var l = s.store.getFieldValue(a, "__typename");
            var f = [];
            var v = new m.DeepMerger;
            function g(e, r) { var n; e.missing && (t = v.merge(t, ((n = {})[r] = e.missing, n))); return e.result; }
            if (this.config.addTypename && "string" == typeof l && !u.rootIdsByTypename[l]) {
                f.push({ __typename: l });
            }
            var b = new Set(n.selections);
            b.forEach(function (e) {
                var n;
                var m;
                if ((0, y.shouldInclude)(e, c))
                    if ((0, h.isField)(e)) {
                        var _ = u.readField({ fieldName: e.name.value, field: e, variables: s.variables, from: a }, s);
                        var O = (0, h.resultKeyNameFromField)(e);
                        undefined === _ ? p.addTypenameToDocument.added(e) || (t = v.merge(t, ((n = {})[O] = "Can't find field '".concat(e.name.value, "' on ").concat((0, h.isReference)(a) ? a.__ref + " object" : "object " + JSON.stringify(a, null, 2)), n))) : (0, z.isArray)(_) ? _.length > 0 && (_ = g(r.executeSubSelectedArray({ field: e, array: _, enclosingRef: o, context: s }), O)) : e.selectionSet ? null != _ && (_ = g(r.executeSelectionSet({ selectionSet: e.selectionSet, objectOrReference: _, enclosingRef: (0, h.isReference)(_) ? _ : o, context: s }), O)) : s.canonizeResults && (_ = r.canon.pass(_));
                        if (undefined !== _) {
                            f.push(((m = {})[O] = _, m));
                        }
                    }
                    else {
                        var S = (0, d.getFragmentFromSelection)(e, s.lookupFragment);
                        if (!S && e.kind === M.Kind.FRAGMENT_SPREAD)
                            throw (0, i.newInvariantError)(10, e.name.value);
                        if (S && u.fragmentMatches(S, l)) {
                            S.selectionSet.selections.forEach(b.add, b);
                        }
                    }
            });
            var _ = { result: (0, m.mergeDeepArray)(f), missing: t };
            var O = s.canonizeResults ? this.canon.admit(_) : (0, j.maybeDeepFreeze)(_);
            O.result && this.knownResults.set(O.result, n);
            return O;
        };
        e.prototype.execSubSelectedArrayImpl = function (e) {
            var t;
            var r = this;
            var n = e.field;
            var a = e.array;
            var o = e.enclosingRef;
            var s = e.context;
            var c = new m.DeepMerger;
            function u(e, r) { var n; e.missing && (t = c.merge(t, ((n = {})[r] = e.missing, n))); return e.result; }
            n.selectionSet && (a = a.filter(s.store.canRead));
            a = a.map(function (e, t) {
                return null === e ? null : (0, z.isArray)(e) ? u(r.executeSubSelectedArray({ field: n, array: e, enclosingRef: o, context: s }), t) : n.selectionSet ? u(r.executeSelectionSet({ selectionSet: n.selectionSet, objectOrReference: e, enclosingRef: (0, h.isReference)(e) ? e : o, context: s }), t) : (false !== globalThis.__DEV__ && function (e, t, r) {
                    if (!t.selectionSet) {
                        var n = new Set([r]);
                        n.forEach(function (r) {
                            if ((0, Q.isNonNullObject)(r)) {
                                ((0, i.invariant)(!(0, h.isReference)(r), 11, (0, h.isReference)(r) ? e.get(r.__ref, "__typename") : r && r.__typename, t.name.value), Object.values(r).forEach(n.add, n));
                            }
                        });
                    }
                }(s.store, n, e), e);
            });
            return { result: s.canonizeResults ? this.canon.admit(a) : a, missing: t };
        };
        return e;
    }();
    var eh = e.i(98546);
    var ep = e.i(611488);
    var ed = Object.create(null);
    function ev(e) { var t = JSON.stringify(e); return ed[t] || (ed[t] = Object.create(null)); }
    function ey(e) { var t = ev(e); return t.keyFieldsFn || (t.keyFieldsFn = function (t, r) { var n = function (e, t) { return r.readField(t, e); }; var a = r.keyObject = eg(e, function (e) { var a = e_(r.storeObject, e, n); undefined === a && t !== r.storeObject && B.call(t, e[0]) && (a = e_(t, e, eb)); (0, i.invariant)(undefined !== a, 5, e.join("."), t); return a; }); return "".concat(r.typename, ":").concat(JSON.stringify(a)); }); }
    function em(e) {
        var t = ev(e);
        return t.keyArgsFn || (t.keyArgsFn = function (t, r) {
            var n = r.field;
            var i = r.variables;
            var a = r.fieldName;
            var o = JSON.stringify(eg(e, function (e) {
                var r = e[0];
                var a = r.charAt(0);
                if ("@" === a) {
                    if (n && (0, z.isNonEmptyArray)(n.directives)) {
                        var o = r.slice(1);
                        var s = n.directives.find(function (e) { return e.name.value === o; });
                        var c = s && (0, h.argumentsObjectFromField)(s, i);
                        return c && e_(c, e.slice(1));
                    }
                    return;
                }
                if ("$" === a) {
                    var u = r.slice(1);
                    if (i && B.call(i, u)) {
                        var l = e.slice(0);
                        l[0] = u;
                        return e_(i, l);
                    }
                    return;
                }
                if (t)
                    return e_(t, e);
            }));
            (t || "{}" !== o) && (a += ":" + o);
            return a;
        });
    }
    function eg(e, t) {
        var r = new m.DeepMerger;
        return (function e(t) {
            var r = ev(t);
            if (!r.paths) {
                var n = r.paths = [];
                var i = [];
                t.forEach(function (r, a) { (0, z.isArray)(r) ? (e(r).forEach(function (e) { return n.push(i.concat(e)); }), i.length = 0) : (i.push(r), (0, z.isArray)(t[a + 1]) || (n.push(i.slice(0)), i.length = 0)); });
            }
            return r.paths;
        })(e).reduce(function (e, n) {
            var i;
            var a = t(n);
            if (undefined !== a) {
                for (var o = n.length - 1; o >= 0; --o)
                    (i = {})[n[o]] = a, a = i;
                e = r.merge(e, a);
            }
            return e;
        }, Object.create(null));
    }
    function eb(e, t) { return e[t]; }
    function e_(e, t, r) { r = r || eb; return function e(t) { return (0, Q.isNonNullObject)(t) ? (0, z.isArray)(t) ? t.map(e) : eg(Object.keys(t).sort(), function (e) { return e_(t, e); }) : t; }(t.reduce(function e(t, n) { return (0, z.isArray)(t) ? t.map(function (t) { return e(t, n); }) : t && r(t, n); }, e)); }
    var eO = e.i(869951);
    function eS(e) { return undefined !== e.args ? e.args : e.field ? (0, h.argumentsObjectFromField)(e.field, e.variables) : null; }
    var ek = function () { };
    var ew = function (e, t) { return t.fieldName; };
    var eE = function (e, t, r) { return (0, r.mergeObjects)(e, t); };
    var eT = function (e, t) { return t; };
    var eD = function () {
        function e(e) {
            this.config = e;
            this.typePolicies = Object.create(null);
            this.toBeAdded = Object.create(null);
            this.supertypeMap = new Map;
            this.fuzzySubtypes = new Map;
            this.rootIdsByTypename = Object.create(null);
            this.rootTypenamesById = Object.create(null);
            this.usingPossibleTypes = false;
            this.config = (0, n.__assign)({ dataIdFromObject: K }, e);
            this.cache = this.config.cache;
            this.setRootTypename("Query");
            this.setRootTypename("Mutation");
            this.setRootTypename("Subscription");
            if (e.possibleTypes) {
                this.addPossibleTypes(e.possibleTypes);
            }
            if (e.typePolicies) {
                this.addTypePolicies(e.typePolicies);
            }
        }
        e.prototype.identify = function (e, t) {
            var r;
            var i;
            var a = this;
            var o = t && (t.typename || (null == (r = t.storeObject) ? undefined : r.__typename)) || e.__typename;
            if (o === this.rootTypenamesById.ROOT_QUERY)
                return ["ROOT_QUERY"];
            var s = t && t.storeObject || e;
            var c = (0, n.__assign)((0, n.__assign)({}, t), { typename: o, storeObject: s, readField: t && t.readField || function () { var e = eF(arguments, s); return a.readField(e, { store: a.cache.data, variables: e.variables }); } });
            var u = o && this.getTypePolicy(o);
            var l = u && u.keyFn || this.config.dataIdFromObject;
            eO.disableWarningsSlot.withValue(true, function () {
                for (; l;) {
                    var t = l((0, n.__assign)((0, n.__assign)({}, e), s), c);
                    if ((0, z.isArray)(t))
                        l = ey(t);
                    else {
                        i = t;
                        break;
                    }
                }
            });
            i = i ? String(i) : undefined;
            return c.keyObject ? [i, c.keyObject] : [i];
        };
        e.prototype.addTypePolicies = function (e) {
            var t = this;
            Object.keys(e).forEach(function (r) {
                var i = e[r];
                var a = i.queryType;
                var o = i.mutationType;
                var s = i.subscriptionType;
                var c = (0, n.__rest)(i, ["queryType", "mutationType", "subscriptionType"]);
                if (a) {
                    t.setRootTypename("Query", r);
                }
                if (o) {
                    t.setRootTypename("Mutation", r);
                }
                if (s) {
                    t.setRootTypename("Subscription", r);
                }
                B.call(t.toBeAdded, r) ? t.toBeAdded[r].push(c) : t.toBeAdded[r] = [c];
            });
        };
        e.prototype.updateTypePolicy = function (e, t) {
            var r = this;
            var n = this.getTypePolicy(e);
            var i = t.keyFields;
            var a = t.fields;
            function o(e, t) { e.merge = "function" == typeof t ? t : true === t ? eE : false === t ? eT : e.merge; }
            o(n, t.merge);
            n.keyFn = false === i ? ek : (0, z.isArray)(i) ? ey(i) : "function" == typeof i ? i : n.keyFn;
            if (a) {
                Object.keys(a).forEach(function (t) {
                    var n = r.getFieldPolicy(e, t, true);
                    var i = a[t];
                    if ("function" == typeof i)
                        n.read = i;
                    else {
                        var s = i.keyArgs;
                        var c = i.read;
                        var u = i.merge;
                        n.keyFn = false === s ? ew : (0, z.isArray)(s) ? em(s) : "function" == typeof s ? s : n.keyFn;
                        if ("function" == typeof c) {
                            (n.read = c);
                        }
                        o(n, u);
                    }
                    if (n.read && n.merge) {
                        (n.keyFn = n.keyFn || ew);
                    }
                });
            }
        };
        e.prototype.setRootTypename = function (e, t) {
            if (undefined === t) {
                (t = e);
            }
            var r = "ROOT_" + e.toUpperCase();
            var n = this.rootTypenamesById[r];
            if (t !== n) {
                ((0, i.invariant)(!n || n === e, 6, e), n && delete this.rootIdsByTypename[n], this.rootIdsByTypename[t] = r, this.rootTypenamesById[r] = t);
            }
        };
        e.prototype.addPossibleTypes = function (e) { var t = this; this.usingPossibleTypes = true; Object.keys(e).forEach(function (r) { t.getSupertypeSet(r, true); e[r].forEach(function (e) { t.getSupertypeSet(e, true).add(r); var n = e.match($); n && n[0] === e || t.fuzzySubtypes.set(e, new RegExp(e)); }); }); };
        e.prototype.getTypePolicy = function (e) {
            var t = this;
            if (!B.call(this.typePolicies, e)) {
                var r = this.typePolicies[e] = Object.create(null);
                r.fields = Object.create(null);
                var i = this.supertypeMap.get(e);
                if (!i && this.fuzzySubtypes.size) {
                    (i = this.getSupertypeSet(e, true), this.fuzzySubtypes.forEach(function (r, n) {
                        if (r.test(e)) {
                            var a = t.supertypeMap.get(n);
                            if (a) {
                                a.forEach(function (e) { return i.add(e); });
                            }
                        }
                    }));
                }
                if (i && i.size) {
                    i.forEach(function (e) { var i = t.getTypePolicy(e); var a = i.fields; Object.assign(r, (0, n.__rest)(i, ["fields"])); Object.assign(r.fields, a); });
                }
            }
            var a = this.toBeAdded[e];
            a && a.length && a.splice(0).forEach(function (r) { t.updateTypePolicy(e, r); });
            return this.typePolicies[e];
        };
        e.prototype.getFieldPolicy = function (e, t, r) {
            if (e) {
                var n = this.getTypePolicy(e).fields;
                return n[t] || r && (n[t] = Object.create(null));
            }
        };
        e.prototype.getSupertypeSet = function (e, t) { var r = this.supertypeMap.get(e); !r && t && this.supertypeMap.set(e, r = new Set); return r; };
        e.prototype.fragmentMatches = function (e, t, r, n) {
            var a = this;
            if (!e.typeCondition)
                return true;
            if (!t)
                return false;
            var o = e.typeCondition.name.value;
            if (t === o)
                return true;
            if (this.usingPossibleTypes && this.supertypeMap.has(o))
                for (var s = this.getSupertypeSet(t, true), c = [s], u = function (e) {
                    var t = a.getSupertypeSet(e, false);
                    if (t && t.size && 0 > c.indexOf(t)) {
                        c.push(t);
                    }
                }, l = !!(r && this.fuzzySubtypes.size), f = false, p = 0; p < c.length; ++p) {
                    var d = c[p];
                    if (d.has(o))
                        return s.has(o) || (f && false !== globalThis.__DEV__ && i.invariant.warn(7, t, o), s.add(o)), true;
                    d.forEach(u);
                    if (l && p === c.length - 1 && function e(t, r, n) {
                        return !!(0, Q.isNonNullObject)(r) && ((0, z.isArray)(r) ? r.every(function (r) { return e(t, r, n); }) : t.selections.every(function (t) {
                            if ((0, h.isField)(t) && (0, y.shouldInclude)(t, n)) {
                                var i = (0, h.resultKeyNameFromField)(t);
                                return B.call(r, i) && (!t.selectionSet || e(t.selectionSet, r[i], n));
                            }
                            return true;
                        }));
                    }(e.selectionSet, r, n)) {
                        (l = false, f = true, this.fuzzySubtypes.forEach(function (e, r) {
                            var n = t.match(e);
                            if (n && n[0] === t) {
                                u(r);
                            }
                        }));
                    }
                }
            return false;
        };
        e.prototype.hasKeyArgs = function (e, t) { var r = this.getFieldPolicy(e, t, false); return !!(r && r.keyFn); };
        e.prototype.getStoreFieldName = function (e) {
            var t;
            var r = e.typename;
            var n = e.fieldName;
            var i = this.getFieldPolicy(r, n, false);
            var a = i && i.keyFn;
            if (a && r)
                for (var o = { typename: r, fieldName: n, field: e.field || null, variables: e.variables }, s = eS(e); a;) {
                    var c = a(s, o);
                    if ((0, z.isArray)(c))
                        a = em(c);
                    else {
                        t = c || n;
                        break;
                    }
                }
            return (undefined === t && (t = e.field ? (0, h.storeKeyNameFromField)(e.field, e.variables) : (0, h.getStoreKeyName)(n, eS(e))), false === t) ? n : n === J(t) ? t : n + ":" + t;
        };
        e.prototype.readField = function (e, t) {
            var r = e.from;
            if (r && (e.field || e.fieldName)) {
                if (undefined === e.typename) {
                    var n = t.store.getFieldValue(r, "__typename");
                    if (n) {
                        (e.typename = n);
                    }
                }
                var i = this.getStoreFieldName(e);
                var a = J(i);
                var o = t.store.getFieldValue(r, i);
                var s = this.getFieldPolicy(e.typename, a, false);
                var c = s && s.read;
                if (c) {
                    var u = eR(this, r, e, t, t.store.getStorage((0, h.isReference)(r) ? r.__ref : r, i));
                    return g.cacheSlot.withValue(this.cache, c, [o, u]);
                }
                return o;
            }
        };
        e.prototype.getReadFunction = function (e, t) { var r = this.getFieldPolicy(e, t, false); return r && r.read; };
        e.prototype.getMergeFunction = function (e, t, r) { var n = this.getFieldPolicy(e, t, false); var i = n && n.merge; !i && r && (i = (n = this.getTypePolicy(r)) && n.merge); return i; };
        e.prototype.runMergeFunction = function (e, t, r, n, i) { var a = r.field; var o = r.typename; var s = r.merge; return s === eE ? ex(n.store)(e, t) : s === eT ? t : (n.overwrite && (e = undefined), s(e, t, eR(this, undefined, { typename: o, fieldName: a.name.value, field: a, variables: n.variables }, n, i || Object.create(null)))); };
        return e;
    }();
    function eR(e, t, r, n, i) { var a = e.getStoreFieldName(r); var o = J(a); var s = r.variables || n.variables; var c = n.store; var u = c.toReference; var l = c.canRead; return { args: eS(r), field: r.field || null, fieldName: o, storeFieldName: a, variables: s, isReference: h.isReference, toReference: u, storage: i, cache: e.cache, canRead: l, readField: function () { return e.readField(eF(arguments, t, s), n); }, mergeObjects: ex(n.store) }; }
    function eF(e, t, r) { var a; var o = e[0]; var s = e[1]; var c = e.length; "string" == typeof o ? a = { fieldName: o, from: c > 1 ? s : t } : (a = (0, n.__assign)({}, o), B.call(a, "from") || (a.from = t)); false !== globalThis.__DEV__ && undefined === a.from && false !== globalThis.__DEV__ && i.invariant.warn(8, (0, ep.stringifyForDisplay)(Array.from(e))); undefined === a.variables && (a.variables = r); return a; }
    function ex(e) {
        return function (t, r) {
            if ((0, z.isArray)(t) || (0, z.isArray)(r))
                throw (0, i.newInvariantError)(9);
            if ((0, Q.isNonNullObject)(t) && (0, Q.isNonNullObject)(r)) {
                var a = e.getFieldValue(t, "__typename");
                var o = e.getFieldValue(r, "__typename");
                if (a && o && a !== o)
                    return r;
                if ((0, h.isReference)(t) && Y(r))
                    return e.merge(t.__ref, r), t;
                if (Y(t) && (0, h.isReference)(r))
                    return e.merge(t, r.__ref), r;
                if (Y(t) && Y(r))
                    return (0, n.__assign)((0, n.__assign)({}, t), r);
            }
            return r;
        };
    }
    function eI(e, t, r) { var i = "".concat(t).concat(r); var a = e.flavors.get(i); a || e.flavors.set(i, a = e.clientOnly === t && e.deferred === r ? e : (0, n.__assign)((0, n.__assign)({}, e), { clientOnly: t, deferred: r })); return a; }
    var eN = function () {
        function e(e, t, r) { this.cache = e; this.reader = t; this.fragments = r; }
        e.prototype.writeToStore = function (e, t) {
            var r = this;
            var a = t.query;
            var o = t.result;
            var s = t.dataId;
            var c = t.variables;
            var u = t.overwrite;
            var l = (0, v.getOperationDefinition)(a);
            var f = new m.DeepMerger;
            c = (0, n.__assign)((0, n.__assign)({}, (0, v.getDefaultValues)(l)), c);
            var p = (0, n.__assign)((0, n.__assign)({ store: e, written: Object.create(null), merge: function (e, t) { return f.merge(e, t); }, variables: c, varString: (0, A.canonicalStringify)(c) }, X(a, this.fragments)), { overwrite: !!u, incomingById: new Map, clientOnly: false, deferred: false, flavors: new Map });
            var d = this.processSelectionSet({ result: o || Object.create(null), dataId: s, selectionSet: l.selectionSet, mergeTree: { map: new Map }, context: p });
            if (!(0, h.isReference)(d))
                throw (0, i.newInvariantError)(12, o);
            p.incomingById.forEach(function (t, a) {
                var o = t.storeObject;
                var s = t.mergeTree;
                var c = t.fieldNodeSet;
                var u = (0, h.makeReference)(a);
                if (s && s.map.size) {
                    var l = r.applyMerges(s, u, o, p);
                    if ((0, h.isReference)(l))
                        return;
                    o = l;
                }
                if (false !== globalThis.__DEV__ && !p.overwrite) {
                    var f = Object.create(null);
                    c.forEach(function (e) {
                        if (e.selectionSet) {
                            (f[e.name.value] = true);
                        }
                    });
                    var d = function (e) { var t = s && s.map.get(e); return !!(t && t.info && t.info.merge); };
                    Object.keys(o).forEach(function (e) {
                        true !== f[J(e)] || d(e) || function (e, t, r, a) {
                            var o = function (e) { var t = a.getFieldValue(e, r); return "object" == typeof t && t; };
                            var s = o(e);
                            if (s) {
                                var c = o(t);
                                if (!(!c || (0, h.isReference)(s) || (0, E.equal)(s, c) || Object.keys(s).every(function (e) { return undefined !== a.getFieldValue(c, e); }))) {
                                    var u = a.getFieldValue(e, "__typename") || a.getFieldValue(t, "__typename");
                                    var l = J(r);
                                    var f = "".concat(u, ".").concat(l);
                                    if (!ej.has(f)) {
                                        ej.add(f);
                                        var p = [];
                                        (0, z.isArray)(s) || (0, z.isArray)(c) || [s, c].forEach(function (e) { var t = a.getFieldValue(e, "__typename"); "string" != typeof t || p.includes(t) || p.push(t); });
                                        if (false !== globalThis.__DEV__) {
                                            i.invariant.warn(15, l, u, p.length ? "either ensure all objects of type " + p.join(" and ") + " have an ID or a custom merge function, or " : "", f, (0, n.__assign)({}, s), (0, n.__assign)({}, c));
                                        }
                                    }
                                }
                            }
                        }(u, o, e, p.store);
                    });
                }
                e.merge(a, o);
            });
            e.retain(d.__ref);
            return d;
        };
        e.prototype.processSelectionSet = function (e) {
            var t = this;
            var r = e.dataId;
            var a = e.result;
            var o = e.selectionSet;
            var s = e.context;
            var c = e.mergeTree;
            var u = this.cache.policies;
            var l = Object.create(null);
            var f = r && u.rootTypenamesById[r] || (0, h.getTypenameFromResult)(a, o, s.fragmentMap) || r && s.store.get(r, "__typename");
            if ("string" == typeof f) {
                (l.__typename = f);
            }
            var d = function () {
                var e = eF(arguments, l, s.variables);
                if ((0, h.isReference)(e.from)) {
                    var t = s.incomingById.get(e.from.__ref);
                    if (t) {
                        var r = u.readField((0, n.__assign)((0, n.__assign)({}, e), { from: t.storeObject }), s);
                        if (undefined !== r)
                            return r;
                    }
                }
                return u.readField(e, s);
            };
            var v = new Set;
            this.flattenFields(o, a, s, f).forEach(function (e, r) {
                var n;
                var o = a[(0, h.resultKeyNameFromField)(r)];
                if (v.add(r), undefined !== o) {
                    var s = u.getStoreFieldName({ typename: f, fieldName: r.name.value, field: r, variables: e.variables });
                    var y = eA(c, s);
                    var m = t.processFieldValue(o, r, r.selectionSet ? eI(e, false, false) : e, y);
                    var g = undefined;
                    if (r.selectionSet && ((0, h.isReference)(m) || Y(m))) {
                        (g = d("__typename", m));
                    }
                    var b = u.getMergeFunction(f, r.name.value, g);
                    b ? y.info = { field: r, typename: f, merge: b } : eM(c, s);
                    l = e.merge(l, ((n = {})[s] = m, n));
                }
                else
                    false === globalThis.__DEV__ || e.clientOnly || e.deferred || p.addTypenameToDocument.added(r) || u.getReadFunction(f, r.name.value) || false === globalThis.__DEV__ || i.invariant.error(13, (0, h.resultKeyNameFromField)(r), a);
            });
            try {
                var y = u.identify(a, { typename: f, selectionSet: o, fragmentMap: s.fragmentMap, storeObject: l, readField: d });
                var m = y[0];
                var g = y[1];
                r = r || m;
                if (g) {
                    (l = s.merge(l, g));
                }
            }
            catch (e) {
                if (!r)
                    throw e;
            }
            if ("string" == typeof r) {
                var b = (0, h.makeReference)(r);
                var _ = s.written[r] || (s.written[r] = []);
                if (_.indexOf(o) >= 0 || (_.push(o), this.reader && this.reader.isFresh(a, b, o, s)))
                    return b;
                var O = s.incomingById.get(r);
                O ? (O.storeObject = s.merge(O.storeObject, l), O.mergeTree = function e(t, r) {
                    if (t === r || !r || eq(r))
                        return t;
                    if (!t || eq(t))
                        return r;
                    var i = t.info && r.info ? (0, n.__assign)((0, n.__assign)({}, t.info), r.info) : t.info || r.info;
                    var a = t.map.size && r.map.size;
                    var o = { info: i, map: a ? new Map : t.map.size ? t.map : r.map };
                    if (a) {
                        var s = new Set(r.map.keys());
                        t.map.forEach(function (t, n) { o.map.set(n, e(t, r.map.get(n))); s.delete(n); });
                        s.forEach(function (n) { o.map.set(n, e(r.map.get(n), t.map.get(n))); });
                    }
                    return o;
                }(O.mergeTree, c), v.forEach(function (e) { return O.fieldNodeSet.add(e); })) : s.incomingById.set(r, { storeObject: l, mergeTree: eq(c) ? undefined : c, fieldNodeSet: v });
                return b;
            }
            return l;
        };
        e.prototype.processFieldValue = function (e, t, r, n) { var i = this; return t.selectionSet && null !== e ? (0, z.isArray)(e) ? e.map(function (e, a) { var o = i.processFieldValue(e, t, r, eA(n, a)); eM(n, a); return o; }) : this.processSelectionSet({ result: e, selectionSet: t.selectionSet, context: r, mergeTree: n }) : false !== globalThis.__DEV__ ? (0, eh.cloneDeep)(e) : e; };
        e.prototype.flattenFields = function (e, t, r, n) {
            if (undefined === n) {
                (n = (0, h.getTypenameFromResult)(t, e, r.fragmentMap));
            }
            var a = new Map;
            var o = this.cache.policies;
            var s = new W.Trie(false);
            !function e(c, u) {
                var l = s.lookup(c, u.clientOnly, u.deferred);
                l.visited || (l.visited = true, c.selections.forEach(function (s) {
                    if ((0, y.shouldInclude)(s, r.variables)) {
                        var c = u.clientOnly;
                        var l = u.deferred;
                        if (!(c && l) && (0, z.isNonEmptyArray)(s.directives) && s.directives.forEach(function (e) {
                            var t = e.name.value;
                            if ("client" === t && (c = true), "defer" === t) {
                                var n = (0, h.argumentsObjectFromField)(e, r.variables);
                                n && false === n.if || (l = true);
                            }
                        }), (0, h.isField)(s)) {
                            var f = a.get(s);
                            if (f) {
                                (c = c && f.clientOnly, l = l && f.deferred);
                            }
                            a.set(s, eI(r, c, l));
                        }
                        else {
                            var p = (0, d.getFragmentFromSelection)(s, r.lookupFragment);
                            if (!p && s.kind === M.Kind.FRAGMENT_SPREAD)
                                throw (0, i.newInvariantError)(14, s.name.value);
                            if (p && o.fragmentMatches(p, n, t, r.variables)) {
                                e(p.selectionSet, eI(r, c, l));
                            }
                        }
                    }
                }));
            }(e, r);
            return a;
        };
        e.prototype.applyMerges = function (e, t, r, a, o) {
            var s = this;
            if (e.map.size && !(0, h.isReference)(r)) {
                var c;
                var u;
                var l = !(0, z.isArray)(r) && ((0, h.isReference)(t) || Y(t)) ? t : undefined;
                var f = r;
                if (l && !o) {
                    (o = [(0, h.isReference)(l) ? l.__ref : l]);
                }
                var p = function (e, t) { return (0, z.isArray)(e) ? "number" == typeof t ? e[t] : undefined : a.store.getFieldValue(e, String(t)); };
                e.map.forEach(function (e, t) {
                    var r = p(l, t);
                    var n = p(f, t);
                    if (undefined !== n) {
                        if (o) {
                            o.push(t);
                        }
                        var c = s.applyMerges(e, r, n, a, o);
                        if (c !== n) {
                            (u = u || new Map).set(t, c);
                        }
                        if (o) {
                            (0, i.invariant)(o.pop() === t);
                        }
                    }
                });
                if (u) {
                    (r = (0, z.isArray)(f) ? f.slice(0) : (0, n.__assign)({}, f), u.forEach(function (e, t) { r[t] = e; }));
                }
            }
            return e.info ? this.cache.policies.runMergeFunction(t, r, e.info, a, o && (c = a.store).getStorage.apply(c, o)) : r;
        };
        return e;
    }();
    var eC = [];
    function eA(e, t) { var r = e.map; r.has(t) || r.set(t, eC.pop() || { map: new Map }); return r.get(t); }
    function eq(e) { return !e || !(e.info || e.map.size); }
    function eM(e, t) {
        var r = e.map;
        var n = r.get(t);
        if (n && eq(n)) {
            (eC.push(n), r.delete(t));
        }
    }
    var ej = new Set;
    var eQ = function (e) {
        function t(t) {
            if (undefined === t) {
                (t = {});
            }
            var r;
            var n = e.call(this) || this;
            n.watches = new Set;
            n.addTypenameTransform = new C.DocumentTransform(p.addTypenameToDocument);
            n.assumeImmutableResults = true;
            n.makeVar = g.makeVar;
            n.txCount = 0;
            r = t;
            n.config = (0, V.compact)(G, r);
            n.addTypename = !!n.config.addTypename;
            n.policies = new eD({ cache: n, dataIdFromObject: n.config.dataIdFromObject, possibleTypes: n.config.possibleTypes, typePolicies: n.config.typePolicies });
            n.init();
            return n;
        }
        (0, n.__extends)(t, e);
        t.prototype.init = function () { var e = this.data = new er.Root({ policies: this.policies, resultCaching: this.config.resultCaching }); this.optimisticData = e.stump; this.resetResultCache(); };
        t.prototype.resetResultCache = function (e) {
            var t = this;
            var r = this.storeReader;
            var n = this.config.fragments;
            this.storeWriter = new eN(this, this.storeReader = new ef({ cache: this, addTypename: this.addTypename, resultCacheMaxSize: this.config.resultCacheMaxSize, canonizeResults: H(this.config), canon: e ? undefined : r && r.canon, fragments: n }), n);
            this.maybeBroadcastWatch = (0, w.wrap)(function (e, r) { return t.broadcastWatch(e, r); }, { max: this.config.resultCacheMaxSize || D.cacheSizes["inMemoryCache.maybeBroadcastWatch"] || 5e3, makeCacheKey: function (e) {
                    var r = e.optimistic ? t.optimisticData : t.data;
                    if (ec(r)) {
                        var n = e.optimistic;
                        var i = e.id;
                        var a = e.variables;
                        return r.makeCacheKey(e.query, e.callback, (0, A.canonicalStringify)({ optimistic: n, id: i, variables: a }));
                    }
                } });
            new Set([this.data.group, this.optimisticData.group]).forEach(function (e) { return e.resetCaching(); });
        };
        t.prototype.restore = function (e) { this.init(); e && this.data.replace(e); return this; };
        t.prototype.extract = function (e) { undefined === e && (e = false); return (e ? this.optimisticData : this.data).extract(); };
        t.prototype.read = function (e) {
            var t = e.returnPartialData;
            try {
                return this.storeReader.diffQueryAgainstStore((0, n.__assign)((0, n.__assign)({}, e), { store: e.optimistic ? this.optimisticData : this.data, config: this.config, returnPartialData: undefined !== t && t })).result || null;
            }
            catch (e) {
                if (e instanceof N)
                    return null;
                throw e;
            }
        };
        t.prototype.write = function (e) {
            try {
                ++this.txCount;
                return this.storeWriter.writeToStore(this.data, e);
            }
            finally {
                --this.txCount || false === e.broadcast || this.broadcastWatches();
            }
        };
        t.prototype.modify = function (e) {
            if (B.call(e, "id") && !e.id)
                return false;
            var t = e.optimistic ? this.optimisticData : this.data;
            try {
                ++this.txCount;
                return t.modify(e.id || "ROOT_QUERY", e.fields);
            }
            finally {
                --this.txCount || false === e.broadcast || this.broadcastWatches();
            }
        };
        t.prototype.diff = function (e) { return this.storeReader.diffQueryAgainstStore((0, n.__assign)((0, n.__assign)({}, e), { store: e.optimistic ? this.optimisticData : this.data, rootId: e.id || "ROOT_QUERY", config: this.config })); };
        t.prototype.watch = function (e) {
            var t = this;
            this.watches.size || (0, g.recallCache)(this);
            this.watches.add(e);
            e.immediate && this.maybeBroadcastWatch(e);
            return function () {
                if (t.watches.delete(e) && !t.watches.size) {
                    (0, g.forgetCache)(t);
                }
                t.maybeBroadcastWatch.forget(e);
            };
        };
        t.prototype.gc = function (e) { A.canonicalStringify.reset(); q.print.reset(); this.addTypenameTransform.resetCache(); null == (t = this.config.fragments) || t.resetCaches(); var t; var r = this.optimisticData.gc(); e && !this.txCount && (e.resetResultCache ? this.resetResultCache(e.resetResultIdentities) : e.resetResultIdentities && this.storeReader.resetCanon()); return r; };
        t.prototype.retain = function (e, t) { return (t ? this.optimisticData : this.data).retain(e); };
        t.prototype.release = function (e, t) { return (t ? this.optimisticData : this.data).release(e); };
        t.prototype.identify = function (e) {
            if ((0, h.isReference)(e))
                return e.__ref;
            try {
                return this.policies.identify(e)[0];
            }
            catch (e) {
                if (false !== globalThis.__DEV__) {
                    i.invariant.warn(e);
                }
            }
        };
        t.prototype.evict = function (e) {
            if (!e.id) {
                if (B.call(e, "id"))
                    return false;
                e = (0, n.__assign)((0, n.__assign)({}, e), { id: "ROOT_QUERY" });
            }
            try {
                ++this.txCount;
                return this.optimisticData.evict(e, this.data);
            }
            finally {
                --this.txCount || false === e.broadcast || this.broadcastWatches();
            }
        };
        t.prototype.reset = function (e) { var t = this; this.init(); A.canonicalStringify.reset(); e && e.discardWatches ? (this.watches.forEach(function (e) { return t.maybeBroadcastWatch.forget(e); }), this.watches.clear(), (0, g.forgetCache)(this)) : this.broadcastWatches(); return Promise.resolve(); };
        t.prototype.removeOptimistic = function (e) {
            var t = this.optimisticData.removeLayer(e);
            if (t !== this.optimisticData) {
                (this.optimisticData = t, this.broadcastWatches());
            }
        };
        t.prototype.batch = function (e) {
            var t;
            var r = this;
            var i = e.update;
            var a = e.optimistic;
            var o = undefined === a || a;
            var s = e.removeOptimistic;
            var c = e.onWatchUpdated;
            var u = function (e) {
                var n = r.data;
                var a = r.optimisticData;
                ++r.txCount;
                if (e) {
                    (r.data = r.optimisticData = e);
                }
                try {
                    return t = i(r);
                }
                finally {
                    --r.txCount;
                    r.data = n;
                    r.optimisticData = a;
                }
            };
            var l = new Set;
            c && !this.txCount && this.broadcastWatches((0, n.__assign)((0, n.__assign)({}, e), { onWatchUpdated: function (e) { l.add(e); return false; } }));
            "string" == typeof o ? this.optimisticData = this.optimisticData.addLayer(o, u) : false === o ? u(this.data) : u();
            "string" == typeof s && (this.optimisticData = this.optimisticData.removeLayer(s));
            c && l.size ? (this.broadcastWatches((0, n.__assign)((0, n.__assign)({}, e), { onWatchUpdated: function (e, t) { var r = c.call(this, e, t); false !== r && l.delete(e); return r; } })), l.size && l.forEach(function (e) { return r.maybeBroadcastWatch.dirty(e); })) : this.broadcastWatches(e);
            return t;
        };
        t.prototype.performTransaction = function (e, t) { return this.batch({ update: e, optimistic: t || null !== t }); };
        t.prototype.transformDocument = function (e) { return this.addTypenameToDocument(this.addFragmentsToDocument(e)); };
        t.prototype.fragmentMatches = function (e, t) { return this.policies.fragmentMatches(e, t); };
        t.prototype.lookupFragment = function (e) { var t; return (null == (t = this.config.fragments) ? undefined : t.lookup(e)) || null; };
        t.prototype.broadcastWatches = function (e) { var t = this; this.txCount || this.watches.forEach(function (r) { return t.maybeBroadcastWatch(r, e); }); };
        t.prototype.addFragmentsToDocument = function (e) { var t = this.config.fragments; return t ? t.transform(e) : e; };
        t.prototype.addTypenameToDocument = function (e) { return this.addTypename ? this.addTypenameTransform.transformDocument(e) : e; };
        t.prototype.broadcastWatch = function (e, t) {
            var r = e.lastDiff;
            var n = this.diff(e);
            if ((!t || (e.optimistic && "string" == typeof t.optimistic && (n.fromOptimisticTransaction = true), !t.onWatchUpdated || false !== t.onWatchUpdated.call(this, e, n, r)))) {
                (r && (0, E.equal)(r.result, n.result) || e.callback(e.lastDiff = n, r));
            }
        };
        return t;
    }(I);
    if (false !== globalThis.__DEV__) {
        (eQ.prototype.getMemoryInternals = O.getInMemoryCacheMemoryInternals);
    }
    e.s(["InMemoryCache", 0, eQ], 602347);
};
