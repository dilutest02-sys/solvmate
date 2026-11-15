// Chunk: 0gcsg2lnty846.js
// Module IDs: 795253
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(82876), r = e.i(779476), o = e.i(590065), i = e.i(338124), a = e.i(201735);
    e.s(["useTypeahead", 0, function (e, s) { let u = "rootStore" in e ? e.rootStore : e, l = u.context.dataRef, c = u.useState("open"), { listRef: d, activeIndex: p, onMatch: f, onTypingChange: g, enabled: v = true, resetMs: m = 750, selectedIndex: R = null } = s, E = (0, o.useTimeout)(), S = t.useRef(""), b = t.useRef(R ?? p ?? -1), h = t.useRef(null); (0, r.useIsoLayoutEffect)(() => { if ((c || null === R)) {
            (E.clear(), h.current = null, "" !== S.current && (S.current = ""));
        } }, [c, R, E]); (0, r.useIsoLayoutEffect)(() => { if (c && "" === S.current) {
            (b.current = R ?? p ?? -1);
        } }, [c, R, p]); let y = (0, n.useStableCallback)(e => { e ? l.current.typing || (l.current.typing = e, g?.(e)) : l.current.typing && (l.current.typing = e, g?.(e)); }), x = (0, n.useStableCallback)(e => { function t(e, t, n) { let r = t.find(e => e?.toLocaleLowerCase().indexOf(n.toLocaleLowerCase()) === 0); return r ? e.indexOf(r) : -1; } let n = d.current; if (S.current.length > 0 && " " !== S.current[0] && (-1 === t(n, n, S.current) ? y(false) : " " === e.key && (0, a.stopEvent)(e)), null == n || 1 !== e.key.length || e.ctrlKey || e.metaKey || e.altKey)
            return; if (c && " " !== e.key) {
            ((0, a.stopEvent)(e), y(true));
        } let r = "" === S.current; if (r) {
            (b.current = R ?? p ?? -1);
        } if (n.every(e => !e || e[0]?.toLocaleLowerCase() !== e[1]?.toLocaleLowerCase()) && S.current === e.key) {
            (S.current = "", b.current = h.current);
        } S.current += e.key; E.start(m, () => { S.current = ""; b.current = h.current; y(false); }); let o = r ? R ?? p ?? -1 : b.current, i = t(n, [...n.slice((o || 0) + 1), ...n.slice(0, (o || 0) + 1)], S.current); -1 !== i ? (f?.(i), h.current = i) : " " !== e.key && (S.current = "", y(false)); }), I = (0, n.useStableCallback)(e => { let t = e.relatedTarget, n = u.select("domReferenceElement"), r = u.select("floatingElement"), o = (0, i.contains)(n, t), a = (0, i.contains)(r, t); o || a || (E.clear(), S.current = "", b.current = h.current, y(false)); }), C = t.useMemo(() => ({ onKeyDown: x, onBlur: I }), [x, I]), O = t.useMemo(() => ({ onKeyDown: x, onKeyUp(e) { if (" " === e.key) {
                y(false);
            } }, onBlur: I }), [x, I, y]); return t.useMemo(() => v ? { reference: C, floating: O } : {}, [v, C, O]); }]);
};
