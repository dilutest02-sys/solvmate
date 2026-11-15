// Chunk: 08_ckwmt4dkvw.js
// Module IDs: 643497, 267397, 792196
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    let a = ["INPUT", "TEXTAREA", "CUSTOM-INTERACTIVE"];
    function r() { let { activeElement: e } = document; return a.includes(e?.tagName ?? ""); }
    function n(e, { code: t, key: a }) { return e.key === a || e.code === t; }
    e.s(["isTextInput", 0, r], 267397);
    e.s(["matchesKey", 0, n], 792196);
    var i = e.i(990409);
    e.s(["useKeyboardShortcut", 0, function ({ disable: e = false, ...a }) { let s = (0, t.useRef)(a); (0, t.useInsertionEffect)(() => { s.current = a; }, [a]); (0, t.useEffect)(() => { if (!e)
            return document.addEventListener("keydown", t), () => { document.removeEventListener("keydown", t); }; function t(e) { let { callback: t, code: a, disableInTextInput: o = false, key: l, modifiers: c = i.noModifiers, preventDefault: u = true } = s.current; if (!(o && r()) && n(e, { code: a, key: l }) && c(e)) {
            (u && e.preventDefault(), t(e));
        } } }, [e]); }, "useKeyboardShortcuts", 0, function ({ disableAll: e = false, shortcuts: a }) { let s = { shortcuts: a }, o = (0, t.useRef)(s); (0, t.useInsertionEffect)(() => { o.current = s; }, [s]); (0, t.useEffect)(() => { if (!e)
            return document.addEventListener("keydown", t), () => { document.removeEventListener("keydown", t); }; function t(e) { let t = o.current.shortcuts.find(t => n(e, t)); if (!t)
            return; let { callback: a, disable: s = false, disableInTextInput: l = false, modifiers: c = i.noModifiers, preventDefault: u = true } = t; if (!(s || l && r()) && c(e)) {
            (u && e.preventDefault(), a(e));
        } } }, [e]); }], 643497);
};
