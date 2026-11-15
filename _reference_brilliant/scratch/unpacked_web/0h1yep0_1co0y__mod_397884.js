// Chunk: 0h1yep0_1co0y.js
// Module IDs: 397884
const moduleFactory = e => {
    "use strict";
    e.i(391708);
    var t = e.i(690711);
    e.i(785155);
    var r = e.i(296361), n = e.i(178402), i = e.i(185322), o = e.i(940554), a = e.i(713088), s = e.i(318408);
    e.i(305826);
    var c = e.i(97693), u = e.i(574715), l = e.i(442776);
    let f = e => ({ ...e, fields: { path: (0, u.projectTelemetryUrl)(`${window.location.pathname}${window.location.search}`), ...e.fields } }), h = e => { let r = [(0, a.createNameFormatter)(e), f, e => { try {
            let t = (0, l.summonApollo)().cache.readQuery({ query: c.GetCommonDataDocument }), r = t?.session?.activeUser, n = t?.analytics?.analyticsIdentity;
            if (!r || !n)
                return e;
            return { ...e, fields: { user: { id: r.id, identity: n }, ...e.fields } };
        }
        catch {
            return e;
        } }, e => { try {
            return { ...e, fields: { transaction: i.default.pathname, ...e.fields } };
        }
        catch {
            return e;
        } }, (0, s.createPiiRedactionFormatter)(), (0, a.createSentryBreadcrumbFormatter)(), (0, a.createConsoleFormatter)()]; return new t.Logger({ formatters: r, transports: [new o.BufferedProxyTransport({ url: "/api/axiom/" })] }); }, p = (0, n.createWebVitalsComponent)(h("web-vitals"));
    e.s(["WebVitals", 0, p, "createLogger", 0, h, "createUseLogger", 0, e => (0, r.createUseLogger)(h(e))]);
};
