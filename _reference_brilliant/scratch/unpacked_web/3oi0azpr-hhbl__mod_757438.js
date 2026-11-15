// Chunk: 3oi0azpr-hhbl.js
// Module IDs: 757438
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(165045), r = e.i(269925), o = e.i(779476), i = e.i(82876), s = e.i(842663), a = e.i(387592), u = e.i(989768);
    let l = "u" > typeof ResizeObserver, c = () => true;
    function p(e, t, n) { let r = e.style.getPropertyValue(t); e.style.setProperty(t, n); return () => { e.style.setProperty(t, r); }; }
    function d(e, t) { let n = []; for (let [r, o] of Object.entries(t))
        n.push(p(e, r, o)); return n.length ? () => { n.forEach(e => e()); } : a.NOOP; }
    function g(e, t) { let n = "auto" === t ? "auto" : `${t.width}px`, r = "auto" === t ? "auto" : `${t.height}px`; e.style.setProperty("--popup-width", n); e.style.setProperty("--popup-height", r); }
    function f(e, t) { let n = "max-content" === t ? "max-content" : `${t.width}px`, r = "max-content" === t ? "max-content" : `${t.height}px`; e.style.setProperty("--positioner-width", n); e.style.setProperty("--positioner-height", r); }
    var h = e.i(921624), S = e.i(566806);
    e.s(["usePopupViewport", 0, function (e) { let v, { store: m, side: R, cssVars: y, children: E } = e, C = (0, h.useDirection)(), O = m.useState("activeTriggerElement"), b = m.useState("activeTriggerId"), x = m.useState("open"), I = m.useState("payload"), T = m.useState("mounted"), P = m.useState("popupElement"), w = m.useState("positionerElement"), A = function (e) { let [n, r] = t.useState({ current: e, previous: null }); e !== n.current && r({ current: e, previous: n.current }); return n.previous; }(x ? O : null), M = function (e, n) { let [r, i] = t.useState(0), s = t.useRef(e), a = t.useRef(n), u = t.useRef(false); (0, o.useIsoLayoutEffect)(() => { let t = s.current, r = n !== a.current; e !== t ? (i(e => e + 1), u.current = !r) : u.current && r && (i(e => e + 1), u.current = false); s.current = e; a.current = n; }, [e, n]); return `${e ?? "current"}-${r}`; }(b, I), F = t.useRef(null), [k, N] = t.useState(null), [j, D] = t.useState(null), H = t.useRef(null), B = t.useRef(null), L = (0, s.useAnimationsFinished)(H, true, false), V = (0, r.useAnimationFrame)(), [$, U] = t.useState(null), [z, G] = t.useState(false); (0, o.useIsoLayoutEffect)(() => (m.set("hasViewport", true), () => { m.set("hasViewport", false); }), [m]); let _ = (0, i.useStableCallback)(() => { H.current?.style.setProperty("animation", "none"); H.current?.style.setProperty("transition", "none"); B.current?.style.setProperty("display", "none"); }), K = (0, i.useStableCallback)(e => { H.current?.style.removeProperty("animation"); H.current?.style.removeProperty("transition"); B.current?.style.removeProperty("display"); if (e) {
            U(e);
        } }), W = t.useRef(null); (0, o.useIsoLayoutEffect)(() => { var e, t; let n, r, o, i; if (O && A && O !== A && W.current !== O && F.current) {
            (N(F.current), G(true), D((e = A, t = O, n = e.getBoundingClientRect(), r = t.getBoundingClientRect(), o = { x: n.left + n.width / 2, y: n.top + n.height / 2 }, { horizontal: (i = { x: r.left + r.width / 2, y: r.top + r.height / 2 }).x - o.x, vertical: i.y - o.y })), V.request(() => { V.request(() => { G(false); L(() => { N(null); U(null); F.current = null; }); }); }), W.current = O);
        } }, [O, A, k, L, V]); (0, o.useIsoLayoutEffect)(() => { let e = H.current; if (!e)
            return; let t = document.createElement("div"); for (let n of Array.from(e.childNodes))
            t.appendChild(n.cloneNode(true)); F.current = t; }); let q = null != k; v = q ? (0, S.jsxs)(t.Fragment, { children: [(0, S.jsx)("div", { "data-previous": true, inert: (0, n.inertValue)(true), ref: B, style: { [y.popupWidth]: `${$?.width}px`, [y.popupHeight]: `${$?.height}px`, position: "absolute" }, "data-ending-style": z ? undefined : "" }, "previous"), (0, S.jsx)("div", { "data-current": true, ref: H, "data-starting-style": z ? "" : undefined, children: E }, M)] }) : (0, S.jsx)("div", { "data-current": true, ref: H, children: E }, M); (0, o.useIsoLayoutEffect)(() => { let e = B.current; if (e && k) {
            e.replaceChildren(...Array.from(k.childNodes));
        } }, [k]); !function (e) { let { popupElement: n, positionerElement: h, content: S, mounted: v, enabled: m = c, onMeasureLayout: R, onMeasureLayoutComplete: y, side: E, direction: C } = e, O = (0, s.useAnimationsFinished)(n, true, false), b = (0, r.useAnimationFrame)(), x = t.useRef(null), I = t.useRef(null), T = t.useRef(true), P = t.useRef(a.NOOP), w = (0, i.useStableCallback)(R), A = (0, i.useStableCallback)(y), M = t.useMemo(() => { let e = "top" === E, t = "left" === E; "rtl" === C ? (e = e || "inline-end" === E, t = t || "inline-end" === E) : (e = e || "inline-start" === E, t = t || "inline-start" === E); return e ? { position: "absolute", ["top" === E ? "bottom" : "top"]: "0", [t ? "right" : "left"]: "0" } : a.EMPTY_OBJECT; }, [E, C]); (0, o.useIsoLayoutEffect)(() => { if (!v || !m() || !l) {
            P.current = a.NOOP;
            T.current = true;
            x.current = null;
            I.current = null;
            return;
        } if (!n || !h)
            return; P.current = d(n, M); let e = new ResizeObserver(e => { let t = e[0]; if (t) {
            (I.current = { width: Math.ceil(t.borderBoxSize[0].inlineSize), height: Math.ceil(t.borderBoxSize[0].blockSize) });
        } }); e.observe(n); g(n, "auto"); let t = p(n, "position", "static"), r = p(n, "transform", "none"), o = p(n, "scale", "1"), i = d(h, { "--available-width": "max-content", "--available-height": "max-content" }); function s() { t(); r(); i(); o(); } if (w?.(), T.current || null === x.current) {
            f(h, "max-content");
            let t = (0, u.getCssDimensions)(n);
            x.current = t;
            f(h, t);
            s();
            A?.(null, t);
            T.current = false;
            return () => { e.disconnect(); P.current(); P.current = a.NOOP; };
        } g(n, "auto"); f(h, "max-content"); let c = x.current ?? I.current, S = (0, u.getCssDimensions)(n); if (x.current = S, !c)
            return f(h, S), s(), A?.(null, S), () => { e.disconnect(); b.cancel(); P.current(); P.current = a.NOOP; }; g(n, c); s(); A?.(c, S); f(h, S); let R = new AbortController; b.request(() => { g(n, S); O(() => { n.style.setProperty("--popup-width", "auto"); n.style.setProperty("--popup-height", "auto"); }, R.signal); }); return () => { e.disconnect(); R.abort(); b.cancel(); P.current(); P.current = a.NOOP; }; }, [S, n, h, O, b, m, v, w, A, M]); }({ popupElement: P, positionerElement: w, mounted: T, content: I, onMeasureLayout: _, onMeasureLayoutComplete: K, side: R, direction: C }); return { children: v, state: { activationDirection: function (e) { if (e) {
                    var t, n;
                    return `${(t = e.horizontal) > 5 ? "right" : t < -5 ? "left" : ""} ${(n = e.vertical) > 5 ? "down" : n < -5 ? "up" : ""}`;
                } }(j), transitioning: q } }; }], 757438);
};
