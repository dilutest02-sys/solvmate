// Chunk: 0a_ljp4ajq8em.js
// Module IDs: 812644, 415217, 542971, 249669
const moduleFactory = e => {
    "use strict";
    e.s(["createLastPersistedValue", 0, function (e) { let t = e; return { get: () => t, resetForTests() { t = e; }, set(e) { t = e; } }; }], 812644);
    e.s(["createLatestWins", 0, function (e) { let t = null; return (...r) => new Promise((n, i) => { t?.abort(); let a = new AbortController; t = a; e(a.signal, ...r).then(e => { a.signal.aborted || n(e); }, e => { a.signal.aborted || i(e); }); }); }], 415217);
    var t, r = e.i(371298), n = e.i(606813), i = e.i(96116), a = ((t = {})[t.Default = 0] = "Default", t[t.LocalCache = 1] = "LocalCache", t[t.Backend = 2] = "Backend", t[t.User = 3] = "User", t);
    async function o(e, t) { let { baseDelayMs: r, retries: n, signal: i } = t, a = 0; for (;;)
        try {
            return await e(i);
        }
        catch (t) {
            if (i.aborted || a >= n)
                throw t;
            let e = r * 2 ** a;
            a += 1;
            await function (e, t) { return new Promise((r, n) => { let i, a = () => { clearTimeout(i); n(new DOMException("Aborted", "AbortError")); }; t.aborted ? a() : (i = setTimeout(() => { t.removeEventListener("abort", a); r(); }, e), t.addEventListener("abort", a, { once: true })); }); }(e, i);
        } }
    e.s(["PreferenceSource", () => a, "createPreferenceStore", 0, function (e) { let t = (0, i.createStore)()((0, n.subscribeWithSelector)(() => ({ source: 0, value: e }))); return { applySeed(e, r) { r <= t.getState().source || t.setState({ source: r, value: e }); }, getSource: () => t.getState().source, getValue: () => t.getState().value, isLoaded: () => 0 !== t.getState().source, setByUser(e) { t.setState({ source: 3, value: e }); }, resetForTests() { t.setState({ source: 0, value: e }); }, subscribe: e => t.subscribe(e => e.value, e), useValue: () => (0, r.useStore)(t, e => e.value), useIsLoaded: () => (0, r.useStore)(t, e => 0 !== e.source) }; }], 542971);
    e.s(["withRetry", 0, o], 249669);
};
