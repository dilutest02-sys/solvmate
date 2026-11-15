// Chunk: 17auhsmdahofr.js
// Module IDs: 535816, 596818, 383782, 988950, 691278, 833132
const moduleFactory = t => {
    "use strict";
    let e, i;
    var s = t.i(799239), n = t.i(47788), r = t.i(102180), a = t.i(831853), o = t.i(234846), l = t.i(815759), u = t.i(258890), h = t.i(407301), c = t.i(439253), d = t.i(672244), m = t.i(792593), p = t.i(436447), f = t.i(880916), g = t.i(723921), y = t.i(9583), v = t.i(642219);
    let x = new WeakMap, T = (t, e, i) => (s, n) => n && n[0] ? n[0][t + "Size"] : (0, y.isSVGElement)(s) && "getBBox" in s ? s.getBBox()[e] : s[i], b = T("inline", "width", "offsetWidth"), S = T("block", "height", "offsetHeight");
    function w({ target: t, borderBoxSize: e }) { x.get(t)?.forEach(i => { i(t, { get width() { return b(t, e); }, get height() { return S(t, e); } }); }); }
    function P(t) { t.forEach(w); }
    let V = new Set;
    function M(t, s) { let n; return "function" == typeof t ? (V.add(t), i || (i = () => { let t = { get width() { return window.innerWidth; }, get height() { return window.innerHeight; } }; V.forEach(e => e(t)); }, window.addEventListener("resize", i)), () => { V.delete(t); V.size || "function" != typeof i || (window.removeEventListener("resize", i), i = undefined); }) : (!e && "u" > typeof ResizeObserver && (e = new ResizeObserver(P)), (n = (0, v.resolveElements)(t)).forEach(t => { let i = x.get(t); i || (i = new Set, x.set(t, i)); i.add(s); e?.observe(t); }), () => { n.forEach(t => { let i = x.get(t); i?.delete(s); i?.size || e?.unobserve(t); }); }); }
    let A = new Set(["BUTTON", "INPUT", "SELECT", "TEXTAREA", "A"]), E = new Set(["INPUT", "SELECT", "TEXTAREA"]);
    function C(t) { return E.has(t.tagName) || true === t.isContentEditable; }
    t.s(["isElementKeyboardAccessible", 0, function (t) { return A.has(t.tagName) || true === t.isContentEditable; }, "isElementTextInput", 0, C], 596818);
    var D = t.i(527881);
    let k = t => "mouse" === t.pointerType ? "number" != typeof t.button || t.button <= 0 : false !== t.isPrimary;
    function R(t) { return { point: { x: t.pageX, y: t.pageY } }; }
    t.s(["isPrimaryPointer", 0, k], 383782);
    let L = t => e => k(e) && t(e, R(e));
    function B(t, e, i, s) { return (0, m.addDomEvent)(t, e, L(i), s); }
    t.s(["addPointerInfo", 0, L, "extractEventInfo", 0, R], 988950);
    let F = ({ current: t }) => t ? t.ownerDocument.defaultView : null;
    var O = t.i(856779), I = t.i(504823), j = t.i(281180);
    let N = (t, e) => Math.abs(t - e), U = new Set(["auto", "scroll"]);
    class W {
        constructor(t, e, { transformPagePoint: i, contextWindow: s = window, dragSnapToOrigin: n = false, distanceThreshold: r = 3, element: o } = {}) { if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = new Map, this.removeScrollListeners = null, this.onElementScroll = t => { this.handleScroll(t.target); }, this.onWindowScroll = () => { this.handleScroll(window); }, this.updatePoint = () => { var t, e; if (!(this.lastMoveEvent && this.lastMoveEventInfo))
            return; if (this.lastRawMoveEventInfo) {
            (this.lastMoveEventInfo = G(this.lastRawMoveEventInfo, this.transformPagePoint));
        } let i = z(this.lastMoveEventInfo, this.history), s = null !== this.startEvent, n = (t = i.offset, e = { x: 0, y: 0 }, Math.sqrt(N(t.x, e.x) ** 2 + N(t.y, e.y) ** 2) >= this.distanceThreshold); if (!s && !n)
            return; let { point: r } = i, { timestamp: o } = a.frameData; this.history.push({ ...r, timestamp: o }); let { onStart: l, onMove: u } = this.handlers; s || (l && l(this.lastMoveEvent, i), this.startEvent = this.lastMoveEvent); if (u) {
            u(this.lastMoveEvent, i);
        } }, this.handlePointerMove = (t, e) => { this.lastMoveEvent = t; this.lastRawMoveEventInfo = e; this.lastMoveEventInfo = G(e, this.transformPagePoint); a.frame.update(this.updatePoint, true); }, this.handlePointerUp = (t, e) => { this.end(); let { onEnd: i, onSessionEnd: s, resumeAnimation: n } = this.handlers; if ((this.dragSnapToOrigin || !this.startEvent) && n && n(), !(this.lastMoveEvent && this.lastMoveEventInfo))
            return; let r = z("pointercancel" === t.type ? this.lastMoveEventInfo : G(e, this.transformPagePoint), this.history); if (this.startEvent && i) {
            i(t, r);
        } if (s) {
            s(t, r);
        } }, !k(t))
            return; this.dragSnapToOrigin = n; this.handlers = e; this.transformPagePoint = i; this.distanceThreshold = r; this.contextWindow = s || window; const l = G(R(t), this.transformPagePoint), { point: u } = l, { timestamp: h } = a.frameData; this.history = [{ ...u, timestamp: h }]; const { onSessionStart: c } = e; if (c) {
            c(t, z(l, this.history));
        } this.removeListeners = (0, I.pipe)(B(this.contextWindow, "pointermove", this.handlePointerMove), B(this.contextWindow, "pointerup", this.handlePointerUp), B(this.contextWindow, "pointercancel", this.handlePointerUp)); if (o) {
            this.startScrollTracking(o);
        } }
        startScrollTracking(t) { let e = t.parentElement; for (; e;) {
            let t = getComputedStyle(e);
            if ((U.has(t.overflowX) || U.has(t.overflowY))) {
                this.scrollPositions.set(e, { x: e.scrollLeft, y: e.scrollTop });
            }
            e = e.parentElement;
        } this.scrollPositions.set(window, { x: window.scrollX, y: window.scrollY }); window.addEventListener("scroll", this.onElementScroll, { capture: true }); window.addEventListener("scroll", this.onWindowScroll); this.removeScrollListeners = () => { window.removeEventListener("scroll", this.onElementScroll, { capture: true }); window.removeEventListener("scroll", this.onWindowScroll); }; }
        handleScroll(t) { let e = this.scrollPositions.get(t); if (!e)
            return; let i = t === window, s = i ? { x: window.scrollX, y: window.scrollY } : { x: t.scrollLeft, y: t.scrollTop }, n = { x: s.x - e.x, y: s.y - e.y }; if ((0 !== n.x || 0 !== n.y)) {
            (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += n.x, this.lastMoveEventInfo.point.y += n.y) : this.history.length > 0 && (this.history[0].x -= n.x, this.history[0].y -= n.y), this.scrollPositions.set(t, s), a.frame.update(this.updatePoint, true));
        } }
        updateHandlers(t) { this.handlers = t; }
        end() { if (this.removeListeners) {
            this.removeListeners();
        } if (this.removeScrollListeners) {
            this.removeScrollListeners();
        } this.scrollPositions.clear(); (0, a.cancelFrame)(this.updatePoint); }
    }
    function G(t, e) { return e ? { point: e(t.point) } : t; }
    function H(t, e) { return { x: t.x - e.x, y: t.y - e.y }; }
    function z({ point: t }, e) { return { point: t, delta: H(t, $(e)), offset: H(t, e[0]), velocity: function (t) { if (t.length < 2)
            return { x: 0, y: 0 }; let e = t.length - 1, i = null, s = $(t); for (; e >= 0 && (i = t[e], !(s.timestamp - i.timestamp > (0, j.secondsToMilliseconds)(.1)));)
            e--; if (!i)
            return { x: 0, y: 0 }; if (i === t[0] && t.length > 2 && s.timestamp - i.timestamp > 2 * (0, j.secondsToMilliseconds)(.1)) {
            (i = t[1]);
        } let n = (0, j.millisecondsToSeconds)(s.timestamp - i.timestamp); if (0 === n)
            return { x: 0, y: 0 }; let r = { x: (s.x - i.x) / n, y: (s.y - i.y) / n }; r.x === 1 / 0 && (r.x = 0); r.y === 1 / 0 && (r.y = 0); return r; }(e) }; }
    function $(t) { return t[t.length - 1]; }
    var K = t.i(760759), Y = t.i(143309);
    function X(t, e, i) { return { min: undefined !== e ? t.min + e : undefined, max: undefined !== i ? t.max + i - (t.max - t.min) : undefined }; }
    function q(t, e) { let i = e.min - t.min, s = e.max - t.max; e.max - e.min < t.max - t.min && ([i, s] = [s, i]); return { min: i, max: s }; }
    function Z(t, e, i) { return { min: _(t, e), max: _(t, i) }; }
    function _(t, e) { return "number" == typeof t ? t : t[e] || 0; }
    let J = new WeakMap;
    class Q {
        constructor(t) { this.openDragLock = null; this.isDragging = false; this.currentDirection = null; this.originPoint = { x: 0, y: 0 }; this.constraints = false; this.hasMutatedConstraints = false; this.elastic = (0, r.createBox)(); this.latestPointerEvent = null; this.latestPanInfo = null; this.visualElement = t; }
        start(t, { snapToCursor: e = false, distanceThreshold: i } = {}) { let { presenceContext: s } = this.visualElement; if (s && false === s.isPresent)
            return; let n = t => { if (e) {
            this.snapToCursor(R(t).point);
        } this.stopAnimation(); }, r = (t, e) => { let { drag: i, dragPropagation: s, onDragStart: n } = this.getProps(); if (i && !s && (this.openDragLock && this.openDragLock(), this.openDragLock = (0, p.setDragLock)(i), !this.openDragLock))
            return; this.latestPointerEvent = t; this.latestPanInfo = e; this.isDragging = true; this.currentDirection = null; this.resolveConstraints(); if (this.visualElement.projection) {
            (this.visualElement.projection.isAnimationBlocked = true, this.visualElement.projection.target = undefined);
        } (0, o.eachAxis)(t => { let e = this.getAxisMotionValue(t).get() || 0; if (f.percent.test(e)) {
            let { projection: i } = this.visualElement;
            if (i && i.layout) {
                let s = i.layout.layoutBox[t];
                if (s) {
                    (e = (0, g.calcLength)(s) * (parseFloat(e) / 100));
                }
            }
        } this.originPoint[t] = e; }); if (n) {
            a.frame.update(() => n(t, e), false, true);
        } (0, h.addValueToWillChange)(this.visualElement, "transform"); let { animationState: r } = this.visualElement; if (r) {
            r.setActive("whileDrag", true);
        } }, l = (t, e) => { this.latestPointerEvent = t; this.latestPanInfo = e; let { dragPropagation: i, dragDirectionLock: s, onDirectionLock: n, onDrag: r } = this.getProps(); if (!i && !this.openDragLock)
            return; let { offset: o } = e; if (s && null === this.currentDirection) {
            this.currentDirection = function (t, e = 10) { let i = null; Math.abs(t.y) > e ? i = "y" : Math.abs(t.x) > e && (i = "x"); return i; }(o);
            if (null !== this.currentDirection && n) {
                n(this.currentDirection);
            }
            return;
        } this.updateAxis("x", e.point, o); this.updateAxis("y", e.point, o); this.visualElement.render(); if (r) {
            a.frame.update(() => r(t, e), false, true);
        } }, u = (t, e) => { this.latestPointerEvent = t; this.latestPanInfo = e; this.stop(t, e); this.latestPointerEvent = null; this.latestPanInfo = null; }, c = () => { let { dragSnapToOrigin: t } = this.getProps(); if ((t || this.constraints)) {
            this.startAnimation({ x: 0, y: 0 });
        } }, { dragSnapToOrigin: d } = this.getProps(); this.panSession = new W(t, { onSessionStart: n, onStart: r, onMove: l, onSessionEnd: u, resumeAnimation: c }, { transformPagePoint: this.visualElement.getTransformPagePoint(), dragSnapToOrigin: d, distanceThreshold: i, contextWindow: F(this.visualElement), element: this.visualElement.current }); }
        stop(t, e) { let i = t || this.latestPointerEvent, s = e || this.latestPanInfo, n = this.isDragging; if (this.cancel(), !n || !s || !i)
            return; let { velocity: r } = s; this.startAnimation(r); let { onDragEnd: o } = this.getProps(); if (o) {
            a.frame.postRender(() => o(i, s));
        } }
        cancel() { this.isDragging = false; let { projection: t, animationState: e } = this.visualElement; if (t) {
            (t.isAnimationBlocked = false);
        } this.endPanSession(); let { dragPropagation: i } = this.getProps(); if (!i && this.openDragLock) {
            (this.openDragLock(), this.openDragLock = null);
        } if (e) {
            e.setActive("whileDrag", false);
        } }
        endPanSession() { if (this.panSession) {
            this.panSession.end();
        } this.panSession = undefined; }
        updateAxis(t, e, i) { let { drag: s } = this.getProps(); if (!i || !te(t, s, this.currentDirection))
            return; let n = this.getAxisMotionValue(t), r = this.originPoint[t] + i[t]; if (this.constraints && this.constraints[t]) {
            (r = function (t, { min: e, max: i }, s) { undefined !== e && t < e ? t = s ? (0, d.mixNumber)(e, t, s.min) : Math.max(t, e) : undefined !== i && t > i && (t = s ? (0, d.mixNumber)(i, t, s.max) : Math.min(t, i)); return t; }(r, this.constraints[t], this.elastic[t]));
        } n.set(r); }
        resolveConstraints() { let { dragConstraints: t, dragElastic: e } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(false) : this.visualElement.projection?.layout, s = this.constraints; t && (0, O.isRefObject)(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = function (t, { top: e, left: i, bottom: s, right: n }) { return { x: X(t.x, i, n), y: X(t.y, e, s) }; }(i.layoutBox, t) : this.constraints = false; this.elastic = function (t = .35) { false === t ? t = 0 : true === t && (t = .35); return { x: Z(t, "left", "right"), y: Z(t, "top", "bottom") }; }(e); if (s !== this.constraints && !(0, O.isRefObject)(t) && i && this.constraints && !this.hasMutatedConstraints) {
            (0, o.eachAxis)(t => { var e, s; let n; if (false !== this.constraints && this.getAxisMotionValue(t)) {
                (this.constraints[t] = (e = i.layoutBox[t], s = this.constraints[t], n = {}, undefined !== s.min && (n.min = s.min - e.min), undefined !== s.max && (n.max = s.max - e.min), n));
            } });
        } }
        resolveRefConstraints() { var t; let { dragConstraints: e, onMeasureDragConstraints: i } = this.getProps(); if (!e || !(0, O.isRefObject)(e))
            return false; let s = e.current; (0, D.invariant)(null !== s, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref"); let { projection: n } = this.visualElement; if (!n || !n.layout)
            return false; let r = (0, l.measurePageBox)(s, n.root, this.visualElement.getTransformPagePoint()), a = (t = n.layout.layoutBox, { x: q(t.x, r.x), y: q(t.y, r.y) }); if (i) {
            let t = i((0, u.convertBoxToBoundingBox)(a));
            this.hasMutatedConstraints = !!t;
            if (t) {
                (a = (0, u.convertBoundingBoxToBox)(t));
            }
        } return a; }
        startAnimation(t) { let { drag: e, dragMomentum: i, dragElastic: s, dragTransition: n, dragSnapToOrigin: r, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}; return Promise.all((0, o.eachAxis)(a => { if (!te(a, e, this.currentDirection))
            return; let o = l && l[a] || {}; if ((true === r || r === a)) {
            (o = { min: 0, max: 0 });
        } let u = { type: "inertia", velocity: i ? t[a] : 0, bounceStiffness: s ? 200 : 1e6, bounceDamping: s ? 40 : 1e7, timeConstant: 750, restDelta: 1, restSpeed: 10, ...n, ...o }; return this.startAxisValueAnimation(a, u); })).then(a); }
        startAxisValueAnimation(t, e) { let i = this.getAxisMotionValue(t); (0, h.addValueToWillChange)(this.visualElement, t); return i.start((0, c.animateMotionValue)(t, i, 0, e, this.visualElement, false)); }
        stopAnimation() { (0, o.eachAxis)(t => this.getAxisMotionValue(t).stop()); }
        getAxisMotionValue(t) { let e = `_drag${t.toUpperCase()}`, i = this.visualElement.getProps(); return i[e] || this.visualElement.getValue(t, (i.initial ? i.initial[t] : undefined) || 0); }
        snapToCursor(t) { (0, o.eachAxis)(e => { let { drag: i } = this.getProps(); if (!te(e, i, this.currentDirection))
            return; let { projection: s } = this.visualElement, n = this.getAxisMotionValue(e); if (s && s.layout) {
            let { min: i, max: r } = s.layout.layoutBox[e], a = n.get() || 0;
            n.set(t[e] - (0, d.mixNumber)(i, r, .5) + a);
        } }); }
        scalePositionWithinConstraints() { if (!this.visualElement.current)
            return; let { drag: t, dragConstraints: e } = this.getProps(), { projection: i } = this.visualElement; if (!(0, O.isRefObject)(e) || !i || !this.constraints)
            return; this.stopAnimation(); let s = { x: 0, y: 0 }; (0, o.eachAxis)(t => { let e = this.getAxisMotionValue(t); if (e && false !== this.constraints) {
            var i, n;
            let r, a, o, l = e.get();
            s[t] = (i = { min: l, max: l }, n = this.constraints[t], r = .5, a = (0, g.calcLength)(i), (o = (0, g.calcLength)(n)) > a ? r = (0, K.progress)(n.min, n.max - a, i.min) : a > o && (r = (0, K.progress)(i.min, i.max - o, n.min)), (0, Y.clamp)(0, 1, r));
        } }); let { transformTemplate: n } = this.visualElement.getProps(); this.visualElement.current.style.transform = n ? n({}, "") : "none"; if (i.root) {
            i.root.updateScroll();
        } i.updateLayout(); this.constraints = false; this.resolveConstraints(); (0, o.eachAxis)(e => { if (!te(e, t, null))
            return; let i = this.getAxisMotionValue(e), { min: n, max: r } = this.constraints[e]; i.set((0, d.mixNumber)(n, r, s[e])); }); this.visualElement.render(); }
        addListeners() { let t; if (!this.visualElement.current)
            return; J.set(this.visualElement, this); let e = this.visualElement.current, i = B(e, "pointerdown", t => { let { drag: i, dragListener: s = true } = this.getProps(), n = t.target, r = n !== e && C(n); if (i && s && !r) {
            this.start(t);
        } }), s = () => { var i, s, n; let r, a, { dragConstraints: o } = this.getProps(); if ((0, O.isRefObject)(o) && o.current) {
            (this.constraints = this.resolveRefConstraints(), t || (i = e, s = o.current, r = M(i, tt(n = () => this.scalePositionWithinConstraints())), a = M(s, tt(n)), t = () => { r(); a(); }));
        } }, { projection: n } = this.visualElement, r = n.addEventListener("measure", s); if (n && !n.layout) {
            (n.root && n.root.updateScroll(), n.updateLayout());
        } a.frame.read(s); let l = (0, m.addDomEvent)(window, "resize", () => this.scalePositionWithinConstraints()), u = n.addEventListener("didUpdate", ({ delta: t, hasLayoutChanged: e }) => { if (this.isDragging && e) {
            ((0, o.eachAxis)(e => { let i = this.getAxisMotionValue(e); if (i) {
                (this.originPoint[e] += t[e].translate, i.set(i.get() + t[e].translate));
            } }), this.visualElement.render());
        } }); return () => { l(); i(); r(); if (u) {
            u();
        } if (t) {
            t();
        } }; }
        getProps() { let t = this.visualElement.getProps(), { drag: e = false, dragDirectionLock: i = false, dragPropagation: s = false, dragConstraints: n = false, dragElastic: r = .35, dragMomentum: a = true } = t; return { ...t, drag: e, dragDirectionLock: i, dragPropagation: s, dragConstraints: n, dragElastic: r, dragMomentum: a }; }
    }
    function tt(t) { let e = true; return () => { if (e) {
        e = false;
        return;
    } t(); }; }
    function te(t, e, i) { return (true === e || e === t) && (null === i || i === t); }
    class ti extends s.Feature {
        constructor(t) { super(t); this.removeGroupControls = n.noop; this.removeListeners = n.noop; this.controls = new Q(t); }
        mount() { let { dragControls: t } = this.node.getProps(); if (t) {
            (this.removeGroupControls = t.subscribe(this.controls));
        } this.removeListeners = this.controls.addListeners() || n.noop; }
        update() { let { dragControls: t } = this.node.getProps(), { dragControls: e } = this.node.prevProps || {}; if (t !== e) {
            (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
        } }
        unmount() { this.removeGroupControls(); this.removeListeners(); this.controls.isDragging || this.controls.endPanSession(); }
    }
    t.s(["DragGesture", 0, ti], 535816);
    var ts = s;
    let tn = t => (e, i) => { if (t) {
        a.frame.update(() => t(e, i), false, true);
    } };
    class tr extends ts.Feature {
        constructor() { super(...arguments); this.removePointerDownListener = n.noop; }
        onPointerDown(t) { this.session = new W(t, this.createPanHandlers(), { transformPagePoint: this.node.getTransformPagePoint(), contextWindow: F(this.node) }); }
        createPanHandlers() { let { onPanSessionStart: t, onPanStart: e, onPan: i, onPanEnd: s } = this.node.getProps(); return { onSessionStart: tn(t), onStart: tn(e), onMove: tn(i), onEnd: (t, e) => { delete this.session; if (s) {
                a.frame.postRender(() => s(t, e));
            } } }; }
        mount() { this.removePointerDownListener = B(this.node.current, "pointerdown", t => this.onPointerDown(t)); }
        update() { if (this.session) {
            this.session.updateHandlers(this.createPanHandlers());
        } }
        unmount() { this.removePointerDownListener(); if (this.session) {
            this.session.end();
        } }
    }
    t.s(["PanGesture", 0, tr], 691278);
    t.s(["globalProjectionState", 0, { hasAnimatedSinceResize: true, hasEverUpdated: false }], 833132);
};
