// Chunk: 17auhsmdahofr.js
// Module IDs: 32671, 255639
const moduleFactory = t => {
    "use strict";
    var e = t.i(809457), i = t.i(356887), s = t.i(281180), n = t.i(133902), r = t.i(470107), a = t.i(291901), o = t.i(537805), l = t.i(123693), u = t.i(25694), h = t.i(985153), c = t.i(539932), d = t.i(102180), m = t.i(629365), p = t.i(227604), f = t.i(782403), g = t.i(313301), y = t.i(831979), v = t.i(760290), x = t.i(706985), T = t.i(265032), b = t.i(853131), S = t.i(762638), w = t.i(80153), P = t.i(831853);
    let V = ["AnimationStart", "AnimationComplete", "Update", "BeforeLayoutMeasure", "LayoutMeasure", "LayoutAnimationStart", "LayoutAnimationComplete"], M = {};
    class A {
        scrapeMotionValuesFromProps(t, e, i) { return {}; }
        constructor({ parent: t, props: i, presenceContext: s, reducedMotionConfig: n, skipAnimations: r, blockInitialAnimation: a, visualState: l }, u = {}) { this.current = null; this.children = new Set; this.isVariantNode = false; this.isControllingVariants = false; this.shouldReduceMotion = null; this.shouldSkipAnimations = false; this.values = new Map; this.KeyframeResolver = o.KeyframeResolver; this.features = {}; this.valueSubscriptions = new Map; this.prevMotionValues = {}; this.hasBeenMounted = false; this.events = {}; this.propEventSubscriptions = {}; this.notifyUpdate = () => this.notify("Update", this.latestValues); this.render = () => { if (this.current) {
            (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
        } }; this.renderScheduledAt = 0; this.scheduleRender = () => { let t = c.time.now(); if (this.renderScheduledAt < t) {
            (this.renderScheduledAt = t, P.frame.render(this.render, false, true));
        } }; const { latestValues: h, renderState: d } = l; this.latestValues = h; this.baseTarget = { ...h }; this.initialValues = i.initial ? { ...h } : {}; this.renderState = d; this.parent = t; this.props = i; this.presenceContext = s; this.depth = t ? t.depth + 1 : 0; this.reducedMotionConfig = n; this.skipAnimationsConfig = r; this.options = u; this.blockInitialAnimation = !!a; this.isControllingVariants = (0, v.isControllingVariants)(i); this.isVariantNode = (0, v.isVariantNode)(i); if (this.isVariantNode) {
            (this.variantChildren = new Set);
        } this.manuallyAnimateOnMount = !!(t && t.current); const { willChange: m, ...p } = this.scrapeMotionValuesFromProps(i, {}, this); for (const t in p) {
            const i = p[t];
            if (undefined !== h[t] && (0, e.isMotionValue)(i)) {
                i.set(h[t]);
            }
        } }
        mount(t) { if (this.hasBeenMounted)
            for (let t in this.initialValues)
                this.values.get(t)?.jump(this.initialValues[t]), this.latestValues[t] = this.initialValues[t]; this.current = t; y.visualElementStore.set(t, this); if (this.projection && !this.projection.instance) {
            this.projection.mount(t);
        } if (this.parent && this.isVariantNode && !this.isControllingVariants) {
            (this.removeFromVariantTree = this.parent.addVariantChild(this));
        } this.values.forEach((t, e) => this.bindToMotionValue(e, t)); "never" === this.reducedMotionConfig ? this.shouldReduceMotion = false : "always" === this.reducedMotionConfig ? this.shouldReduceMotion = true : (w.hasReducedMotionListener.current || (0, b.initPrefersReducedMotion)(), this.shouldReduceMotion = w.prefersReducedMotion.current); this.shouldSkipAnimations = this.skipAnimationsConfig ?? false; this.parent?.addChild(this); this.update(this.props, this.presenceContext); this.hasBeenMounted = true; }
        unmount() { for (let t in this.projection && this.projection.unmount(), (0, P.cancelFrame)(this.notifyUpdate), (0, P.cancelFrame)(this.render), this.valueSubscriptions.forEach(t => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this), this.events)
            this.events[t].clear(); for (let t in this.features) {
            let e = this.features[t];
            if (e) {
                (e.unmount(), e.isMounted = false);
            }
        } this.current = null; }
        addChild(t) { this.children.add(t); this.enteringChildren ?? (this.enteringChildren = new Set); this.enteringChildren.add(t); }
        removeChild(t) { this.children.delete(t); if (this.enteringChildren) {
            this.enteringChildren.delete(t);
        } }
        bindToMotionValue(t, e) { let i; if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), e.accelerate && u.acceleratedValues.has(t) && this.current instanceof HTMLElement) {
            let { factory: i, keyframes: n, times: r, ease: a, duration: o } = e.accelerate, u = new l.NativeAnimation({ element: this.current, name: t, keyframes: n, times: r, ease: a, duration: (0, s.secondsToMilliseconds)(o) }), h = i(u);
            this.valueSubscriptions.set(t, () => { h(); u.cancel(); });
            return;
        } let n = x.transformProps.has(t); if (n && this.onBindTransform) {
            this.onBindTransform();
        } let r = e.on("change", e => { this.latestValues[t] = e; if (this.props.onUpdate) {
            P.frame.preRender(this.notifyUpdate);
        } if (n && this.projection) {
            (this.projection.isTransformDirty = true);
        } this.scheduleRender(); }); if ("u" > typeof window && window.MotionCheckAppearSync) {
            (i = window.MotionCheckAppearSync(this, t, e));
        } this.valueSubscriptions.set(t, () => { r(); if (i) {
            i();
        } if (e.owner) {
            e.stop();
        } }); }
        sortNodePosition(t) { return this.current && this.sortInstanceNodePosition && this.type === t.type ? this.sortInstanceNodePosition(this.current, t.current) : 0; }
        updateFeatures() { let t = "animation"; for (t in M) {
            let e = M[t];
            if (!e)
                continue;
            let { isEnabled: i, Feature: s } = e;
            if (!this.features[t] && s && i(this.props) && (this.features[t] = new s(this)), this.features[t]) {
                let e = this.features[t];
                e.isMounted ? e.update() : (e.mount(), e.isMounted = true);
            }
        } }
        triggerBuild() { this.build(this.renderState, this.latestValues, this.props); }
        measureViewportBox() { return this.current ? this.measureInstanceViewportBox(this.current, this.props) : (0, d.createBox)(); }
        getStaticValue(t) { return this.latestValues[t]; }
        setStaticValue(t, e) { this.latestValues[t] = e; }
        update(t, e) { if ((t.transformTemplate || this.props.transformTemplate)) {
            this.scheduleRender();
        } this.prevProps = this.props; this.props = t; this.prevPresenceContext = this.presenceContext; this.presenceContext = e; for (let e = 0; e < V.length; e++) {
            let i = V[e];
            if (this.propEventSubscriptions[i]) {
                (this.propEventSubscriptions[i](), delete this.propEventSubscriptions[i]);
            }
            let s = t["on" + i];
            if (s) {
                (this.propEventSubscriptions[i] = this.on(i, s));
            }
        } this.prevMotionValues = (0, T.updateMotionValuesFromProps)(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues); if (this.handleChildMotionValue) {
            this.handleChildMotionValue();
        } }
        getProps() { return this.props; }
        getVariant(t) { return this.props.variants ? this.props.variants[t] : undefined; }
        getDefaultTransition() { return this.props.transition; }
        getTransformPagePoint() { return this.props.transformPagePoint; }
        getClosestVariantNode() { return this.isVariantNode ? this : this.parent ? this.parent.getClosestVariantNode() : undefined; }
        addVariantChild(t) { let e = this.getClosestVariantNode(); if (e)
            return e.variantChildren && e.variantChildren.add(t), () => e.variantChildren.delete(t); }
        addValue(t, e) { let i = this.values.get(t); if (e !== i) {
            (i && this.removeValue(t), this.bindToMotionValue(t, e), this.values.set(t, e), this.latestValues[t] = e.get());
        } }
        removeValue(t) { this.values.delete(t); let e = this.valueSubscriptions.get(t); if (e) {
            (e(), this.valueSubscriptions.delete(t));
        } delete this.latestValues[t]; this.removeValueFromRenderState(t, this.renderState); }
        hasValue(t) { return this.values.has(t); }
        getValue(t, e) { if (this.props.values && this.props.values[t])
            return this.props.values[t]; let i = this.values.get(t); undefined === i && undefined !== e && (i = (0, m.motionValue)(null === e ? undefined : e, { owner: this }), this.addValue(t, i)); return i; }
        readValue(t, i) { let s = undefined === this.latestValues[t] && this.current ? this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options) : this.latestValues[t]; null != s && ("string" == typeof s && ((0, n.isNumericalString)(s) || (0, r.isZeroValueString)(s)) ? s = parseFloat(s) : !(0, g.findValueType)(s) && p.complex.test(i) && (s = (0, f.getAnimatableNone)(t, i)), this.setBaseTarget(t, (0, e.isMotionValue)(s) ? s.get() : s)); return (0, e.isMotionValue)(s) ? s.get() : s; }
        setBaseTarget(t, e) { this.baseTarget[t] = e; }
        getBaseTarget(t) { let i, { initial: s } = this.props; if ("string" == typeof s || "object" == typeof s) {
            let e = (0, S.resolveVariantFromProps)(this.props, s, this.presenceContext?.custom);
            if (e) {
                (i = e[t]);
            }
        } if (s && undefined !== i)
            return i; let n = this.getBaseTargetFromProps(this.props, t); return undefined === n || (0, e.isMotionValue)(n) ? undefined !== this.initialValues[t] && undefined === i ? undefined : this.baseTarget[t] : n; }
        on(t, e) { this.events[t] || (this.events[t] = new a.SubscriptionManager); return this.events[t].add(e); }
        notify(t, ...e) { if (this.events[t]) {
            this.events[t].notify(...e);
        } }
        scheduleRenderMicrotask() { h.microtask.render(this.render); }
    }
    t.s(["VisualElement", 0, A, "getFeatureDefinitions", 0, function () { return M; }, "setFeatureDefinitions", 0, function (t) { M = t; }], 255639);
    t.s(["DOMVisualElement", 0, class extends A {
            constructor() { super(...arguments); this.KeyframeResolver = i.DOMKeyframesResolver; }
            sortInstanceNodePosition(t, e) { return 2 & t.compareDocumentPosition(e) ? 1 : -1; }
            getBaseTargetFromProps(t, e) { let i = t.style; return i ? i[e] : undefined; }
            removeValueFromRenderState(t, { vars: e, style: i }) { delete e[t]; delete i[t]; }
            handleChildMotionValue() { if (this.childSubscription) {
                (this.childSubscription(), delete this.childSubscription);
            } let { children: t } = this.props; if ((0, e.isMotionValue)(t)) {
                (this.childSubscription = t.on("change", t => { if (this.current) {
                    (this.current.textContent = `${t}`);
                } }));
            } }
        }], 32671);
};
