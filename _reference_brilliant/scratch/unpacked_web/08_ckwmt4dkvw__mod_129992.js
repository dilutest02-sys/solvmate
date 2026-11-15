// Chunk: 08_ckwmt4dkvw.js
// Module IDs: 129992
const moduleFactory = e => {
    "use strict";
    let t = "sounds", a = new Map, r = new Map, n = new Map;
    function i(e, a) { return new Promise((r, n) => { let i = e.transaction(t, "readonly").objectStore(t).get(a); i.onsuccess = () => { let { result: e } = i; e ? "object" == typeof e && null !== e && "entries" in e && Array.isArray(e.entries) ? r({ entries: e.entries }) : "object" == typeof e && null !== e && "blob" in e && "filename" in e ? r({ entries: [{ blob: e.blob, createdAt: Date.now(), filename: e.filename, id: `${a}-legacy` }] }) : r(null) : r(null); }; i.onerror = () => n(i.error); }); }
    function s(e, a, r) { return new Promise((n, i) => { let s = e.transaction(t, "readwrite").objectStore(t).put(r, a); s.onsuccess = () => n(); s.onerror = () => i(s.error); }); }
    function o(e, a) { return new Promise((r, n) => { let i = e.transaction(t, "readwrite").objectStore(t).delete(a); i.onsuccess = () => r(); i.onerror = () => n(i.error); }); }
    function l(e) { return new Promise((a, r) => { let n = e.transaction(t, "readonly").objectStore(t).getAllKeys(); n.onsuccess = () => { a(n.result.filter(e => "string" == typeof e)); }; n.onerror = () => r(n.error); }); }
    function c(e) { n.get(e)?.forEach(e => { URL.revokeObjectURL(e.url); }); }
    function u(e, t) { if (c(e), !t.length) {
        n.delete(e);
        a.delete(e);
        r.delete(e);
        return;
    } let i = t.map(e => ({ createdAt: e.createdAt, filename: e.filename, hapticPattern: e.hapticPattern, id: e.id, url: URL.createObjectURL(e.blob) })); n.set(e, i); a.set(e, i[0].url); r.set(e, i[0].filename); }
    let d = null, m = false;
    async function g() { if (m)
        return true; if ("u" < typeof indexedDB)
        return false; try {
        let e = await new Promise((e, a) => { let r = indexedDB.open("sound-testbed", 2); r.onupgradeneeded = () => { let e = r.result; e.objectStoreNames.contains(t) || e.createObjectStore(t); }; r.onsuccess = () => e(r.result); r.onerror = () => a(r.error); });
        d = e;
        let a = await l(e);
        await Promise.all(a.map(async (t) => { let a = await i(e, t); if (!a)
            return; let r = a.entries.slice().sort((e, t) => t.createdAt - e.createdAt).slice(0, 3); u(t, r); await s(e, t, { entries: r }); }));
        m = true;
        return true;
    }
    catch {
        m = false;
        return false;
    } }
    async function f(e, t, a, r) { d || await g(); let n = d; if (!n)
        return; let o = await i(n, e), l = [{ blob: t, createdAt: Date.now(), filename: a, hapticPattern: r, id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}` }, ...o?.entries ?? []].slice(0, 3); await s(n, e, { entries: l }); u(e, l); }
    async function p(e) { let t = d; if (t) {
        (await o(t, e), c(e), n.delete(e), a.delete(e), r.delete(e));
    } }
    async function h() { let e = d; if (!e)
        return; let t = await l(e); await Promise.all(t.map(t => o(e, t))); Array.from(n.keys()).forEach(e => { c(e); }); n.clear(); a.clear(); r.clear(); }
    e.s(["clearAllOverrides", 0, h, "getOverriddenActions", 0, function () { return new Set(a.keys()); }, "getRecentCustomSounds", 0, function (e) { return n.get(e) ?? []; }, "getSoundOverrideFilename", 0, function (e) { return r.get(e) ?? null; }, "getSoundOverrideUrl", 0, function (e) { return a.get(e) ?? null; }, "initSoundOverrides", 0, g, "removeSoundOverride", 0, p, "setSoundOverride", 0, f]);
};
