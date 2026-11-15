// Chunk: 17auhsmdahofr.js
// Module IDs: 487414, 425612, 234846, 792593, 352230, 436447, 723921
const moduleFactory = t => {
    "use strict";
    var e = t.i(799239), i = t.i(148480), s = t.i(444082);
    function n(t, e, i, s = 0, r = 1) { let a = Array.from(t).sort((t, e) => t.sortNodePosition(e)).indexOf(e), o = t.size, l = (o - 1) * s; return "function" == typeof i ? i(a, o) : 1 === r ? a * s : l - a * s; }
    function r(t, e, a = {}) { let o = (0, i.resolveVariant)(t, e, "exit" === a.type ? t.presenceContext?.custom : undefined), { transition: l = t.getDefaultTransition() || {} } = o || {}; if (a.transitionOverride) {
        (l = a.transitionOverride);
    } let u = o ? () => Promise.all((0, s.animateTarget)(t, o, a)) : () => Promise.resolve(), h = t.variantChildren && t.variantChildren.size ? (i = 0) => { let { delayChildren: s = 0, staggerChildren: o, staggerDirection: u } = l; return function (t, e, i = 0, s = 0, a = 0, o = 1, l) { let u = []; for (let h of t.variantChildren)
        h.notify("AnimationStart", e), u.push(r(h, e, { ...l, delay: i + ("function" == typeof s ? 0 : s) + n(t.variantChildren, h, s, a, o) }).then(() => h.notify("AnimationComplete", e))); return Promise.all(u); }(t, e, i, s, o, u, a); } : () => Promise.resolve(), { when: c } = l; if (!c)
        return Promise.all([u(), h(a.delay)]); {
        let [t, e] = "beforeChildren" === c ? [u, h] : [h, u];
        return t().then(() => e());
    } }
    function a(t, e, n = {}) { let o; if (t.notify("AnimationStart", e), Array.isArray(e))
        o = Promise.all(e.map(e => r(t, e, n)));
    else if ("string" == typeof e)
        o = r(t, e, n);
    else {
        let r = "function" == typeof e ? (0, i.resolveVariant)(t, e, n.custom) : e;
        o = Promise.all((0, s.animateTarget)(t, r, n));
    } return o.then(() => { t.notify("AnimationComplete", e); }); }
    t.s(["animateVisualElement", 0, a], 425612);
    var o = t.i(568551), l = t.i(411100);
    let u = l.variantProps.length;
    var h = t.i(922598), c = t.i(255632);
    function d(t, e) { if (!Array.isArray(e))
        return false; let i = e.length; if (i !== t.length)
        return false; for (let s = 0; s < i; s++)
        if (e[s] !== t[s])
            return false; return true; }
    let m = [...l.variantPriorityOrder].reverse(), p = l.variantPriorityOrder.length;
    function f(t = false) { return { isActive: t, protectedKeys: {}, needsAnimating: {}, prevResolvedValues: {} }; }
    function g() { return { animate: f(true), whileInView: f(), whileHover: f(), whileTap: f(), whileDrag: f(), whileFocus: f(), exit: f() }; }
    class y extends e.Feature {
        constructor(t) { super(t); t.animationState || (t.animationState = function (t) { let e = e => Promise.all(e.map(({ animation: e, options: i }) => a(t, e, i))), s = g(), r = true, f = false, y = e => (s, n) => { let r = (0, i.resolveVariant)(t, n, "exit" === e ? t.presenceContext?.custom : undefined); if (r) {
            let { transition: t, transitionEnd: e, ...i } = r;
            s = { ...s, ...i, ...e };
        } return s; }; function v(a) { let { props: g } = t, v = function t(e) { if (!e)
            return; if (!e.isControllingVariants) {
            let i = e.parent && t(e.parent) || {};
            undefined !== e.props.initial && (i.initial = e.props.initial);
            return i;
        } let i = {}; for (let t = 0; t < u; t++) {
            let s = l.variantProps[t], n = e.props[s];
            if (((0, o.isVariantLabel)(n) || false === n)) {
                (i[s] = n);
            }
        } return i; }(t.parent) || {}, x = [], T = new Set, b = {}, S = 1 / 0; for (let e = 0; e < p; e++) {
            var w, P;
            let l = m[e], u = s[l], p = undefined !== g[l] ? g[l] : v[l], V = (0, o.isVariantLabel)(p), M = l === a ? u.isActive : null;
            if (false === M) {
                (S = e);
            }
            let A = p === v[l] && p !== g[l] && V;
            if (A && (r || f) && t.manuallyAnimateOnMount && (A = false), u.protectedKeys = { ...b }, !u.isActive && null === M || !p && !u.prevProp || (0, h.isAnimationControls)(p) || "boolean" == typeof p)
                continue;
            if ("exit" === l && u.isActive && true !== M) {
                if (u.prevResolvedValues) {
                    (b = { ...b, ...u.prevResolvedValues });
                }
                continue;
            }
            let E = (w = u.prevProp, "string" == typeof (P = p) ? P !== w : !!Array.isArray(P) && !d(P, w)), C = E || l === a && u.isActive && !A && V || e > S && V, D = false, k = Array.isArray(p) ? p : [p], R = k.reduce(y(l), {});
            if (false === M) {
                (R = {});
            }
            let { prevResolvedValues: L = {} } = u, B = { ...L, ...R }, F = e => { C = true; if (T.has(e)) {
                (D = true, T.delete(e));
            } u.needsAnimating[e] = true; let i = t.getValue(e); if (i) {
                (i.liveStyle = false);
            } };
            for (let t in B) {
                let e = R[t], i = L[t];
                if (!b.hasOwnProperty(t))
                    ((0, c.isKeyframesTarget)(e) && (0, c.isKeyframesTarget)(i) ? d(e, i) : e === i) ? undefined !== e && T.has(t) ? F(t) : u.protectedKeys[t] = true : null != e ? F(t) : T.add(t);
            }
            u.prevProp = p;
            u.prevResolvedValues = R;
            if (u.isActive) {
                (b = { ...b, ...R });
            }
            if ((r || f) && t.blockInitialAnimation) {
                (C = false);
            }
            let O = A && E, I = !O || D;
            if (C && I) {
                x.push(...k.map(e => { let s = { type: l }; if ("string" == typeof e && (r || f) && !O && t.manuallyAnimateOnMount && t.parent) {
                    let { parent: r } = t, a = (0, i.resolveVariant)(r, e);
                    if (r.enteringChildren && a) {
                        let { delayChildren: e } = a.transition || {};
                        s.delay = n(r.enteringChildren, t, e);
                    }
                } return { animation: e, options: s }; }));
            }
        } if (T.size) {
            let e = {};
            if ("boolean" != typeof g.initial) {
                let s = (0, i.resolveVariant)(t, Array.isArray(g.initial) ? g.initial[0] : g.initial);
                if (s && s.transition) {
                    (e.transition = s.transition);
                }
            }
            T.forEach(i => { let s = t.getBaseTarget(i), n = t.getValue(i); if (n) {
                (n.liveStyle = true);
            } e[i] = s ?? null; });
            x.push({ animation: e });
        } let V = !!x.length; r && (false === g.initial || g.initial === g.animate) && !t.manuallyAnimateOnMount && (V = false); r = false; f = false; return V ? e(x) : Promise.resolve(); } return { animateChanges: v, setActive: function (e, i) { if (s[e].isActive === i)
                return Promise.resolve(); t.variantChildren?.forEach(t => t.animationState?.setActive(e, i)); s[e].isActive = i; let n = v(e); for (let t in s)
                s[t].protectedKeys = {}; return n; }, setAnimateFunction: function (i) { e = i(t); }, getState: () => s, reset: () => { s = g(); f = true; } }; }(t)); }
        updateAnimationControlsSubscription() { let { animate: t } = this.node.getProps(); if ((0, h.isAnimationControls)(t)) {
            (this.unmountControls = t.subscribe(this.node));
        } }
        mount() { this.updateAnimationControlsSubscription(); }
        update() { let { animate: t } = this.node.getProps(), { animate: e } = this.node.prevProps || {}; if (t !== e) {
            this.updateAnimationControlsSubscription();
        } }
        unmount() { this.node.animationState.reset(); this.unmountControls?.(); }
    }
    var v = e;
    let x = 0;
    class T extends v.Feature {
        constructor() { super(...arguments); this.id = x++; this.isExitComplete = false; }
        update() { if (!this.node.presenceContext)
            return; let { isPresent: t, onExitComplete: e } = this.node.presenceContext, { isPresent: s } = this.node.prevPresenceContext || {}; if (!this.node.animationState || t === s)
            return; if (t && false === s) {
            if (this.isExitComplete) {
                let { initial: t, custom: e } = this.node.getProps();
                if ("string" == typeof t) {
                    let s = (0, i.resolveVariant)(this.node, t, e);
                    if (s) {
                        let { transition: t, transitionEnd: e, ...i } = s;
                        for (let t in i)
                            this.node.getValue(t)?.jump(i[t]);
                    }
                }
                this.node.animationState.reset();
                this.node.animationState.animateChanges();
            }
            else
                this.node.animationState.setActive("exit", false);
            this.isExitComplete = false;
            return;
        } let n = this.node.animationState.setActive("exit", !t); if (e && !t) {
            n.then(() => { this.isExitComplete = true; e(this.id); });
        } }
        mount() { let { register: t, onExitComplete: e } = this.node.presenceContext || {}; if (e) {
            e(this.id);
        } if (t) {
            (this.unmount = t(this.id));
        } }
        unmount() { }
    }
    t.s(["animations", 0, { animation: { Feature: y }, exit: { Feature: T } }], 487414);
    t.s(["eachAxis", 0, function (t) { return [t("x"), t("y")]; }], 234846);
    t.s(["addDomEvent", 0, function (t, e, i, s = { passive: true }) { t.addEventListener(e, i, s); return () => t.removeEventListener(e, i); }], 792593);
    let b = { x: false, y: false };
    t.s(["isDragActive", 0, function () { return b.x || b.y; }, "isDragging", 0, b], 352230);
    t.s(["setDragLock", 0, function (t) { if ("x" === t || "y" === t)
            if (b[t])
                return null;
            else
                return b[t] = true, () => { b[t] = false; }; return b.x || b.y ? null : (b.x = b.y = true, () => { b.x = b.y = false; }); }], 436447);
    var S = t.i(672244);
    function w(t) { return t.max - t.min; }
    function P(t, e, i, s = .5) { t.origin = s; t.originPoint = (0, S.mixNumber)(e.min, e.max, t.origin); t.scale = w(i) / w(e); t.translate = (0, S.mixNumber)(i.min, i.max, t.origin) - t.originPoint; if ((t.scale >= .9999 && t.scale <= 1.0001 || isNaN(t.scale))) {
        (t.scale = 1);
    } if ((t.translate >= -.01 && t.translate <= .01 || isNaN(t.translate))) {
        (t.translate = 0);
    } }
    function V(t, e, i, s = 0) { t.min = (s ? (0, S.mixNumber)(i.min, i.max, s) : i.min) + e.min; t.max = t.min + w(e); }
    function M(t, e, i, s = 0) { let n = s ? (0, S.mixNumber)(i.min, i.max, s) : i.min; t.min = e.min - n; t.max = t.min + w(e); }
    t.s(["calcBoxDelta", 0, function (t, e, i, s) { P(t.x, e.x, i.x, s ? s.originX : undefined); P(t.y, e.y, i.y, s ? s.originY : undefined); }, "calcLength", 0, w, "calcRelativeBox", 0, function (t, e, i, s) { V(t.x, e.x, i.x, s?.x); V(t.y, e.y, i.y, s?.y); }, "calcRelativePosition", 0, function (t, e, i, s) { M(t.x, e.x, i.x, s?.x); M(t.y, e.y, i.y, s?.y); }, "isNear", 0, function (t, e, i) { return Math.abs(t - e) <= i; }], 723921);
};
