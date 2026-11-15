// Chunk: 18k8b6n_872i0.js
// Module IDs: 531384, 941029
const moduleFactory = e => {
    "use strict";
    var t = e.i(165807);
    e.i(961604);
    var r = e.i(568512), n = e.i(995683), i = e.i(485729), s = e.i(901826), o = e.i(306129), a = e.i(775219), u = e.i(706020), c = e.i(833951), l = e.i(212414), h = e.i(305872), f = e.i(540766), p = e.i(554648), d = e.i(273401), v = e.i(851960), y = Symbol.for("apollo.hook.wrappers");
    function b(e, t, r) { var n = r.queryManager, i = n && n[y], s = i && i[e]; return s ? s(t) : t; }
    e.s(["wrapHook", 0, b], 941029);
    var g = Object.prototype.hasOwnProperty;
    function m() { }
    var _ = Symbol();
    function O(e, r) { var i = P(e, r), s = i.result, o = i.obsQueryFields; return n.useMemo(function () { return (0, t.__assign)((0, t.__assign)({}, s), o); }, [s, o]); }
    function P(e, r) { var o, u, p, d, v, y, b, O, P, w, Q, N, M, A, q, x, j, F, L, U, I, z, W = (0, f.useApolloClient)(r.client), V = n.useContext((0, a.getApolloContext)()).renderPromises, H = !!V, B = W.disableNetworkFetches, G = false !== r.ssr && !r.skip, K = r.partialRefetch, Y = k(W, e, r, H), X = function (e, r, i, s, o) { function a(t) { var n; (0, h.verifyDocumentType)(r, h.DocumentType.Query); return { client: e, query: r, observable: s && s.getSSRObservable(o()) || c.ObservableQuery.inactiveOnCreation.withValue(!s, function () { return e.watchQuery(S(undefined, e, i, o())); }), resultData: { previousData: null == (n = null == t ? undefined : t.resultData.current) ? undefined : n.data } }; } var u = n.useState(a), l = u[0], f = u[1]; function p(e) { Object.assign(l.observable, ((r = {})[_] = e, r)); var r, n, i = l.resultData; f((0, t.__assign)((0, t.__assign)({}, l), { query: e.query, resultData: Object.assign(i, { previousData: (null == (n = i.current) ? undefined : n.data) || i.previousData, current: undefined }) })); } if (e !== l.client || r !== l.query) {
        var d = a(l);
        f(d);
        return [d, p];
    } return [l, p]; }(W, e, r, V, Y), J = X[0], Z = J.observable, $ = J.resultData, ee = X[1], et = Y(Z); o = $; u = Z; p = W; d = r; v = et; if (u[_] && !(0, s.equal)(u[_], v)) {
        (u.reobserve(S(u, p, d, v)), o.previousData = (null == (y = o.current) ? undefined : y.data) || o.previousData, o.current = undefined);
    } u[_] = v; var er = n.useMemo(function () { var e; return { refetch: (e = Z).refetch.bind(e), reobserve: e.reobserve.bind(e), fetchMore: e.fetchMore.bind(e), updateQuery: e.updateQuery.bind(e), startPolling: e.startPolling.bind(e), stopPolling: e.stopPolling.bind(e), subscribeToMore: e.subscribeToMore.bind(e) }; }, [Z]); b = Z; O = V; P = G; O && P && (O.registerSSRObservable(b), b.getCurrentResult().loading && O.addObservableQueryPromise(b)); return { result: (w = $, Q = Z, N = W, M = r, A = et, q = B, x = K, j = H, F = { onCompleted: r.onCompleted || m, onError: r.onError || m }, L = n.useRef(F), n.useEffect(function () { L.current = F; }), U = (j || q) && false === M.ssr && !M.skip ? R : M.skip || "standby" === A.fetchPolicy ? C : undefined, I = w.previousData, z = n.useMemo(function () { return U && T(U, I, Q, N); }, [N, Q, U, I]), (0, i.useSyncExternalStore)(n.useCallback(function (e) { if (j)
            return function () { }; var t = function () { var t = w.current, r = Q.getCurrentResult(); t && t.loading === r.loading && t.networkStatus === r.networkStatus && (0, s.equal)(t.data, r.data) || D(r, w, Q, N, x, e, L.current); }, r = function (i) { if (n.current.unsubscribe(), n.current = Q.resubscribeAfterError(t, r), !g.call(i, "graphQLErrors"))
            throw i; var o = w.current; if ((!o || o && o.loading || !(0, s.equal)(i, o.error))) {
            D({ data: o && o.data, error: i, loading: false, networkStatus: l.NetworkStatus.error }, w, Q, N, x, e, L.current);
        } }, n = { current: Q.subscribe(t, r) }; return function () { setTimeout(function () { return n.current.unsubscribe(); }); }; }, [q, j, Q, w, x, N]), function () { return z || E(w, Q, L.current, x, N); }, function () { return z || E(w, Q, L.current, x, N); })), obsQueryFields: er, observable: Z, resultData: $, client: W, onQueryExecuted: ee }; }
    function k(e, r, n, i) { if (undefined === n) {
        (n = {});
    } var s = n.skip, o = (n.ssr, n.onCompleted, n.onError, n.defaultOptions), a = (0, t.__rest)(n, ["skip", "ssr", "onCompleted", "onError", "defaultOptions"]); return function (t) { var n = Object.assign(a, { query: r }); i && ("network-only" === n.fetchPolicy || "cache-and-network" === n.fetchPolicy) && (n.fetchPolicy = "cache-first"); n.variables || (n.variables = {}); s ? (n.initialFetchPolicy = n.initialFetchPolicy || n.fetchPolicy || w(o, e.defaultOptions), n.fetchPolicy = "standby") : n.fetchPolicy || (n.fetchPolicy = (null == t ? undefined : t.options.initialFetchPolicy) || w(o, e.defaultOptions)); return n; }; }
    function S(e, t, r, n) { var i = [], s = t.defaultOptions.watchQuery; s && i.push(s); r.defaultOptions && i.push(r.defaultOptions); i.push((0, p.compact)(e && e.options, n)); return i.reduce(o.mergeOptions); }
    function D(e, n, i, s, o, a, c) { var h, f, p, v = n.current; if (v && v.data) {
        (n.previousData = v.data);
    } if (!e.error && (0, d.isNonEmptyArray)(e.errors)) {
        (e.error = new u.ApolloError({ graphQLErrors: e.errors }));
    } n.current = T((h = e, f = i, p = o, h.partial && p && !h.loading && (!h.data || 0 === Object.keys(h.data).length) && "cache-only" !== f.options.fetchPolicy ? (f.refetch(), (0, t.__assign)((0, t.__assign)({}, h), { loading: true, networkStatus: l.NetworkStatus.refetch })) : h), n.previousData, i, s); a(); (function (e, t, n) { if (!e.loading) {
        var i, s = (i = e, (0, d.isNonEmptyArray)(i.errors) ? new u.ApolloError({ graphQLErrors: i.errors }) : i.error);
        Promise.resolve().then(function () { s ? n.onError(s) : e.data && t !== e.networkStatus && e.networkStatus === l.NetworkStatus.ready && n.onCompleted(e.data); }).catch(function (e) { if (false !== globalThis.__DEV__) {
            r.invariant.warn(e);
        } });
    } })(e, null == v ? undefined : v.networkStatus, c); }
    function E(e, t, r, n, i) { e.current || D(t.getCurrentResult(), e, t, i, n, function () { }, r); return e.current; }
    function w(e, t) { var r; return (null == e ? undefined : e.fetchPolicy) || (null == (r = null == t ? undefined : t.watchQuery) ? undefined : r.fetchPolicy) || "cache-first"; }
    function T(e, r, n, i) { var s = e.data, o = (e.partial, (0, t.__rest)(e, ["data", "partial"])); return (0, t.__assign)((0, t.__assign)({ data: s }, o), { client: i, observable: n, variables: n.variables, called: e !== R && e !== C, previousData: r }); }
    var R = (0, v.maybeDeepFreeze)({ loading: true, data: undefined, error: undefined, networkStatus: l.NetworkStatus.loading }), C = (0, v.maybeDeepFreeze)({ loading: false, data: undefined, error: undefined, networkStatus: l.NetworkStatus.ready });
    e.s(["createMakeWatchQueryOptions", 0, k, "getDefaultFetchPolicy", 0, w, "getObsQueryOptions", 0, S, "toQueryResult", 0, T, "useQuery", 0, function (e, t) { undefined === t && (t = Object.create(null)); return b("useQuery", O, (0, f.useApolloClient)(t && t.client))(e, t); }, "useQueryInternals", 0, P], 531384);
};
