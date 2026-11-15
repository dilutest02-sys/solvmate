// Chunk: 2v_5k01rcaskm.js
// Module IDs: 812644, 415217, 542971, 249669
const moduleFactory = e => {
    "use strict";
    e.s(["createLastPersistedValue", 0, function (e) { let t = e; return { get: () => t, resetForTests() { t = e; }, set(e) { t = e; } }; }], 812644);
    e.s(["createLatestWins", 0, function (e) { let t = null; return (...a) => new Promise((i, s) => { t?.abort(); let r = new AbortController; t = r; e(r.signal, ...a).then(e => { r.signal.aborted || i(e); }, e => { r.signal.aborted || s(e); }); }); }], 415217);
    var t, a = e.i(371298), i = e.i(606813), s = e.i(96116), r = ((t = {})[t.Default = 0] = "Default", t[t.LocalCache = 1] = "LocalCache", t[t.Backend = 2] = "Backend", t[t.User = 3] = "User", t);
    async function o(e, t) { let { baseDelayMs: a, retries: i, signal: s } = t, r = 0; for (;;)
        try {
            return await e(s);
        }
        catch (t) {
            if (s.aborted || r >= i)
                throw t;
            let e = a * 2 ** r;
            r += 1;
            await function (e, t) { return new Promise((a, i) => { let s, r = () => { clearTimeout(s); i(new DOMException("Aborted", "AbortError")); }; t.aborted ? r() : (s = setTimeout(() => { t.removeEventListener("abort", r); a(); }, e), t.addEventListener("abort", r, { once: true })); }); }(e, s);
        } }
    e.s(["PreferenceSource", () => r, "createPreferenceStore", 0, function (e) { let t = (0, s.createStore)()((0, i.subscribeWithSelector)(() => ({ source: 0, value: e }))); return { applySeed(e, a) { a <= t.getState().source || t.setState({ source: a, value: e }); }, getSource: () => t.getState().source, getValue: () => t.getState().value, isLoaded: () => 0 !== t.getState().source, setByUser(e) { t.setState({ source: 3, value: e }); }, resetForTests() { t.setState({ source: 0, value: e }); }, subscribe: e => t.subscribe(e => e.value, e), useValue: () => (0, a.useStore)(t, e => e.value), useIsLoaded: () => (0, a.useStore)(t, e => 0 !== e.source) }; }], 542971);
    e.s(["withRetry", 0, o], 249669);
};
