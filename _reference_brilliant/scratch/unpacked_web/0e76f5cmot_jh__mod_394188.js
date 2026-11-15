// Chunk: 0e76f5cmot_jh.js
// Module IDs: 394188
const moduleFactory = e => {
    "use strict";
    var t = e.i(165807), r = e.i(995683), a = e.i(306129), n = e.i(901826), o = e.i(305872), i = e.i(706020), l = e.i(540766), s = e.i(363967);
    e.s(["useMutation", 0, function (e, u) { var c = (0, l.useApolloClient)(null == u ? undefined : u.client); (0, o.verifyDocumentType)(e, o.DocumentType.Mutation); var d = r.useState({ called: false, loading: false, client: c }), f = d[0], m = d[1], p = r.useRef({ result: f, mutationId: 0, isMounted: true, client: c, mutation: e, options: u }); (0, s.useIsomorphicLayoutEffect)(function () { Object.assign(p.current, { client: c, options: u, mutation: e }); }); var g = r.useCallback(function (e) { if (undefined === e) {
            (e = {});
        } var r = p.current, o = r.options, l = r.mutation, s = (0, t.__assign)((0, t.__assign)({}, o), { mutation: l }), u = e.client || p.current.client; p.current.result.loading || s.ignoreResults || !p.current.isMounted || m(p.current.result = { loading: true, error: undefined, data: undefined, called: true, client: u }); var c = ++p.current.mutationId, d = (0, a.mergeOptions)(s, e); return u.mutate(d).then(function (t) { var r, a, o = t.data, l = t.errors, s = l && l.length > 0 ? new i.ApolloError({ graphQLErrors: l }) : undefined, f = e.onError || (null == (r = p.current.options) ? undefined : r.onError); if (s && f && f(s, d), c === p.current.mutationId && !d.ignoreResults) {
            var g = { called: true, loading: false, data: o, error: s, client: u };
            if (p.current.isMounted && !(0, n.equal)(p.current.result, g)) {
                m(p.current.result = g);
            }
        } var v = e.onCompleted || (null == (a = p.current.options) ? undefined : a.onCompleted); s || null == v || v(t.data, d); return t; }, function (t) { if (c === p.current.mutationId && p.current.isMounted) {
            var r, a = { loading: false, error: t, data: undefined, called: true, client: u };
            (0, n.equal)(p.current.result, a) || m(p.current.result = a);
        } var o = e.onError || (null == (r = p.current.options) ? undefined : r.onError); if (o)
            return o(t, d), { data: undefined, errors: t }; throw t; }); }, []), v = r.useCallback(function () { if (p.current.isMounted) {
            var e = { called: false, loading: false, client: p.current.client };
            Object.assign(p.current, { mutationId: 0, result: e });
            m(e);
        } }, []); r.useEffect(function () { var e = p.current; e.isMounted = true; return function () { e.isMounted = false; }; }, []); return [g, (0, t.__assign)({ reset: v }, f)]; }]);
};
