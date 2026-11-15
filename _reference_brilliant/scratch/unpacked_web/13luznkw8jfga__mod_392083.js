// Chunk: 13luznkw8jfga.js
// Module IDs: 392083
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(82876), r = e.i(497894);
    e.s(["useOpenInteractionType", 0, function (e) { let o, i, [l, s] = t.useState(null), u = (0, n.useStableCallback)((t, n) => { e || s(n || (r.isIOS ? "touch" : "")); }), a = t.useCallback(() => { s(null); }, []), { onClick: c, onPointerDown: f } = (o = t.useRef(""), i = t.useCallback(e => { e.defaultPrevented || (o.current = e.pointerType, u(e, e.pointerType)); }, [u]), { onClick: t.useCallback(e => { 0 === e.detail ? u(e, "keyboard") : (u(e, "pointerType" in e ? e.pointerType : o.current), o.current = ""); }, [u]), onPointerDown: i }); return t.useMemo(() => ({ openMethod: l, reset: a, triggerProps: { onClick: c, onPointerDown: f } }), [l, a, c, f]); }], 392083);
};
