// Chunk: 2_plvgtoidanz.js
// Module IDs: 911451
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    let i = { delta: 10, preventScrollOnSwipe: false, rotationAngle: 0, trackMouse: false, trackTouch: true, swipeDuration: 1 / 0, touchEventOptions: { passive: true } }, s = { first: true, initial: [0, 0], start: 0, swiping: false, xy: [0, 0] }, r = "mousemove", a = "mouseup";
    function n(e, t) { if (0 === t)
        return e; let i = Math.PI / 180 * t; return [e[0] * Math.cos(i) + e[1] * Math.sin(i), e[1] * Math.cos(i) - e[0] * Math.sin(i)]; }
    e.s(["useSwipeable", 0, function (e) { var o, l, c; let u, { trackMouse: d } = e, p = t.useRef(Object.assign({}, s)), h = t.useRef(Object.assign({}, i)), m = t.useRef(Object.assign({}, h.current)); for (u in m.current = Object.assign({}, h.current), h.current = Object.assign(Object.assign({}, i), e), i)
            undefined === h.current[u] && (h.current[u] = i[u]); let [g, v] = t.useMemo(() => { var e, t; let o, l, c, u, m, g; e = e => p.current = e(p.current, h.current); t = { trackMouse: d }; o = t => { let i = "touches" in t; i && t.touches.length > 1 || e((e, o) => { if (o.trackMouse && !i) {
            (document.addEventListener(r, l), document.addEventListener(a, u));
        } let { clientX: c, clientY: d } = i ? t.touches[0] : t, p = n([c, d], o.rotationAngle); o.onTouchStartOrOnMouseDown && o.onTouchStartOrOnMouseDown({ event: t }); return Object.assign(Object.assign(Object.assign({}, e), s), { initial: p.slice(), xy: p, start: t.timeStamp || 0 }); }); }; l = t => { e((e, s) => { var r, a, o, l; let c = "touches" in t; if (c && t.touches.length > 1)
            return e; if (t.timeStamp - e.start > s.swipeDuration)
            return e.swiping ? Object.assign(Object.assign({}, e), { swiping: false }) : e; let { clientX: u, clientY: d } = c ? t.touches[0] : t, [p, h] = n([u, d], s.rotationAngle), m = p - e.xy[0], g = h - e.xy[1], v = Math.abs(m), b = Math.abs(g), f = (t.timeStamp || 0) - e.start, x = Math.sqrt(v * v + b * b) / (f || 1), y = [m / (f || 1), g / (f || 1)], w = (r = v, a = b, o = m, l = g, r > a ? o > 0 ? "Right" : "Left" : l > 0 ? "Down" : "Up"), j = "number" == typeof s.delta ? s.delta : s.delta[w.toLowerCase()] || i.delta; if (v < j && b < j && !e.swiping)
            return e; let S = { absX: v, absY: b, deltaX: m, deltaY: g, dir: w, event: t, first: e.first, initial: e.initial, velocity: x, vxvy: y }; if (S.first && s.onSwipeStart) {
            s.onSwipeStart(S);
        } if (s.onSwiping) {
            s.onSwiping(S);
        } let C = false; (s.onSwiping || s.onSwiped || s[`onSwiped${w}`]) && (C = true); C && s.preventScrollOnSwipe && s.trackTouch && t.cancelable && t.preventDefault(); return Object.assign(Object.assign({}, e), { first: false, eventData: S, swiping: true }); }); }; c = t => { e((e, i) => { let r; if (e.swiping && e.eventData) {
            if (t.timeStamp - e.start < i.swipeDuration) {
                r = Object.assign(Object.assign({}, e.eventData), { event: t });
                if (i.onSwiped) {
                    i.onSwiped(r);
                }
                let s = i[`onSwiped${r.dir}`];
                if (s) {
                    s(r);
                }
            }
        }
        else
            i.onTap && i.onTap({ event: t }); i.onTouchEndOrOnMouseUp && i.onTouchEndOrOnMouseUp({ event: t }); return Object.assign(Object.assign(Object.assign({}, e), s), { eventData: r }); }); }; u = e => { document.removeEventListener(r, l); document.removeEventListener(a, u); c(e); }; m = (e, t) => { let s = () => { }; if (e && e.addEventListener) {
            let r = Object.assign(Object.assign({}, i.touchEventOptions), t.touchEventOptions), a = [["touchstart", o, r], ["touchmove", l, Object.assign(Object.assign({}, r), t.preventScrollOnSwipe ? { passive: false } : {})], ["touchend", c, r]];
            a.forEach(([t, i, s]) => e.addEventListener(t, i, s));
            s = () => a.forEach(([t, i]) => e.removeEventListener(t, i));
        } return s; }; g = { ref: t => { if (null !== t) {
                e((e, i) => { if (e.el === t)
                    return e; let s = {}; e.el && e.el !== t && e.cleanUpTouch && (e.cleanUpTouch(), s.cleanUpTouch = undefined); i.trackTouch && t && (s.cleanUpTouch = m(t, i)); return Object.assign(Object.assign(Object.assign({}, e), { el: t }), s); });
            } } }; t.trackMouse && (g.onMouseDown = o); return [g, m]; }, [d]); o = p.current; l = h.current; c = m.current; p.current = l.trackTouch && o.el ? o.cleanUpTouch ? l.preventScrollOnSwipe !== c.preventScrollOnSwipe || l.touchEventOptions.passive !== c.touchEventOptions.passive ? (o.cleanUpTouch(), Object.assign(Object.assign({}, o), { cleanUpTouch: v(o.el, l) })) : o : Object.assign(Object.assign({}, o), { cleanUpTouch: v(o.el, l) }) : (o.cleanUpTouch && o.cleanUpTouch(), Object.assign(Object.assign({}, o), { cleanUpTouch: undefined })); return g; }]);
};
