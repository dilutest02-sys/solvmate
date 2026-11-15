// Chunk: 17auhsmdahofr.js
// Module IDs: 989813, 576010, 80176, 532175, 735748
const moduleFactory = t => {
    "use strict";
    var e = t.i(535816), i = t.i(691278), s = t.i(946451), n = t.i(291901), r = t.i(143309), a = t.i(47788), o = t.i(340121), l = t.i(224040), u = t.i(363548), h = t.i(985153), c = t.i(539932), d = t.i(484791), m = t.i(624143), p = t.i(311109), f = t.i(979465), g = t.i(9583), y = t.i(427471), v = t.i(672244), x = t.i(629365), T = t.i(953145), b = t.i(880916), S = t.i(760759), w = t.i(751492);
    let P = ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomLeftRadius", "borderBottomRightRadius"], V = P.length, M = t => "string" == typeof t ? parseFloat(t) : t, A = t => "number" == typeof t || b.px.test(t);
    function E(t, e) { return undefined !== t[e] ? t[e] : t.borderRadius; }
    let C = k(0, .5, w.circOut), D = k(.5, .95, a.noop);
    function k(t, e, i) { return s => s < t ? 0 : s > e ? 1 : i((0, S.progress)(t, e, s)); }
    function R(t, e) { t.min = e.min; t.max = e.max; }
    function L(t, e) { R(t.x, e.x); R(t.y, e.y); }
    function B(t, e) { t.translate = e.translate; t.scale = e.scale; t.originPoint = e.originPoint; t.origin = e.origin; }
    var F = t.i(591569), O = t.i(723921);
    function I(t, e, i, s, n) { t -= e; t = (0, F.scalePoint)(t, 1 / i, s); undefined !== n && (t = (0, F.scalePoint)(t, 1 / n, s)); return t; }
    function j(t, e, [i, s, n], r, a) { !function (t, e = 0, i = 1, s = .5, n, r = t, a = t) { if (b.percent.test(e) && (e = parseFloat(e), e = (0, v.mixNumber)(a.min, a.max, e / 100) - a.min), "number" != typeof e)
        return; let o = (0, v.mixNumber)(r.min, r.max, s); if (t === r) {
        (o -= e);
    } t.min = I(t.min, e, i, o, n); t.max = I(t.max, e, i, o, n); }(t, e[i], e[s], e[n], e.scale, r, a); }
    let N = ["x", "scaleX", "originX"], U = ["y", "scaleY", "originY"];
    function W(t, e, i, s) { j(t.x, e, N, i ? i.x : undefined, s ? s.x : undefined); j(t.y, e, U, i ? i.y : undefined, s ? s.y : undefined); }
    var G = t.i(102180);
    function H(t) { return 0 === t.translate && 1 === t.scale; }
    function z(t) { return H(t.x) && H(t.y); }
    function $(t, e) { return t.min === e.min && t.max === e.max; }
    function K(t, e) { return Math.round(t.min) === Math.round(e.min) && Math.round(t.max) === Math.round(e.max); }
    function Y(t, e) { return K(t.x, e.x) && K(t.y, e.y); }
    function X(t) { return (0, O.calcLength)(t.x) / (0, O.calcLength)(t.y); }
    function q(t, e) { return t.translate === e.translate && t.scale === e.scale && t.originPoint === e.originPoint; }
    var Z = t.i(229949);
    class _ {
        constructor() { this.members = []; }
        add(t) { (0, Z.addUniqueItem)(this.members, t); for (let e = this.members.length - 1; e >= 0; e--) {
            let i = this.members[e];
            if (i === t || i === this.lead || i === this.prevLead)
                continue;
            let s = i.instance;
            s && false !== s.isConnected || i.snapshot || ((0, Z.removeItem)(this.members, i), i.unmount());
        } t.scheduleRender(); }
        remove(t) { if ((0, Z.removeItem)(this.members, t), t === this.prevLead && (this.prevLead = undefined), t === this.lead) {
            let t = this.members[this.members.length - 1];
            if (t) {
                this.promote(t);
            }
        } }
        relegate(t) { for (let e = this.members.indexOf(t) - 1; e >= 0; e--) {
            let t = this.members[e];
            if (false !== t.isPresent && t.instance?.isConnected !== false)
                return this.promote(t), true;
        } return false; }
        promote(t, e) { let i = this.lead; if (t !== i && (this.prevLead = i, this.lead = t, t.show(), i)) {
            i.updateSnapshot();
            t.scheduleRender();
            let { layoutDependency: s } = i.options, { layoutDependency: n } = t.options;
            if ((undefined === s || s !== n)) {
                (t.resumeFrom = i, e && (i.preserveOpacity = true), i.snapshot && (t.snapshot = i.snapshot, t.snapshot.latestValues = i.animationValues || i.latestValues), t.root?.isUpdating && (t.isLayoutDirty = true));
            }
            if (false === t.options.crossfade) {
                i.hide();
            }
        } }
        exitAnimationComplete() { this.members.forEach(t => { t.options.onExitComplete?.(); t.resumingFrom?.options.onExitComplete?.(); }); }
        scheduleRender() { this.members.forEach(t => t.instance && t.scheduleRender(false)); }
        removeLeadSnapshot() { if (this.lead?.snapshot) {
            (this.lead.snapshot = undefined);
        } }
    }
    var J = t.i(234846);
    let Q = (t, e) => t.depth - e.depth;
    class tt {
        constructor() { this.children = []; this.isDirty = false; }
        add(t) { (0, Z.addUniqueItem)(this.children, t); this.isDirty = true; }
        remove(t) { (0, Z.removeItem)(this.children, t); this.isDirty = true; }
        forEach(t) { if (this.isDirty) {
            this.children.sort(Q);
        } this.isDirty = false; this.children.forEach(t); }
    }
    var te = t.i(536228), ti = t.i(833132), ts = t.i(831853);
    let tn = { nodes: 0, calculatedTargetDeltas: 0, calculatedProjections: 0 }, tr = ["", "X", "Y", "Z"], ta = 0;
    function to(t, e, i, s) { let { latestValues: n } = e; if (n[t]) {
        (i[t] = n[t], e.setStaticValue(t, 0), s && (s[t] = 0));
    } }
    function tl({ attachResizeListener: t, defaultParent: e, measureScroll: i, checkIsScrollRoot: s, resetTransform: a }) { return class {
        constructor(t = {}, i = e?.()) { this.id = ta++; this.animationId = 0; this.animationCommitId = 0; this.children = new Set; this.options = {}; this.isTreeAnimating = false; this.isAnimationBlocked = false; this.isLayoutDirty = false; this.isProjectionDirty = false; this.isSharedProjectionDirty = false; this.isTransformDirty = false; this.updateManuallyBlocked = false; this.updateBlockedByResize = false; this.isUpdating = false; this.isSVG = false; this.needsReset = false; this.shouldResetTransform = false; this.hasCheckedOptimisedAppear = false; this.treeScale = { x: 1, y: 1 }; this.eventHandlers = new Map; this.hasTreeAnimated = false; this.layoutVersion = 0; this.updateScheduled = false; this.scheduleUpdate = () => this.update(); this.projectionUpdateScheduled = false; this.checkUpdateFailed = () => { if (this.isUpdating) {
            (this.isUpdating = false, this.clearAllSnapshots());
        } }; this.updateProjection = () => { this.projectionUpdateScheduled = false; if (p.statsBuffer.value) {
            (tn.nodes = tn.calculatedTargetDeltas = tn.calculatedProjections = 0);
        } this.nodes.forEach(tc); this.nodes.forEach(tT); this.nodes.forEach(tb); this.nodes.forEach(td); if (p.statsBuffer.addProjectionMetrics) {
            p.statsBuffer.addProjectionMetrics(tn);
        } }; this.resolvedRelativeTargetAt = 0; this.linkedParentVersion = 0; this.hasProjected = false; this.isVisible = true; this.animationProgress = 0; this.sharedNodes = new Map; this.latestValues = t; this.root = i ? i.root || i : this; this.path = i ? [...i.path, i] : []; this.parent = i; this.depth = i ? i.depth + 1 : 0; for (let t = 0; t < this.path.length; t++)
            this.path[t].shouldResetTransform = true; if (this.root === this) {
            (this.nodes = new tt);
        } }
        addEventListener(t, e) { this.eventHandlers.has(t) || this.eventHandlers.set(t, new n.SubscriptionManager); return this.eventHandlers.get(t).add(e); }
        notifyListeners(t, ...e) { let i = this.eventHandlers.get(t); if (i) {
            i.notify(...e);
        } }
        hasListeners(t) { return this.eventHandlers.has(t); }
        mount(e) { if (this.instance)
            return; this.isSVG = (0, g.isSVGElement)(e) && !(0, y.isSVGSVGElement)(e); this.instance = e; let { layoutId: i, layout: s, visualElement: n } = this.options; if (n && !n.current && n.mount(e), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (s || i) && (this.isLayoutDirty = true), t) {
            let i, s = 0, n = () => this.root.updateBlockedByResize = false;
            ts.frame.read(() => { s = window.innerWidth; });
            t(e, () => { let t = window.innerWidth; if (t !== s) {
                (s = t, this.root.updateBlockedByResize = true, i && i(), i = (0, f.delay)(n, 250), ti.globalProjectionState.hasAnimatedSinceResize && (ti.globalProjectionState.hasAnimatedSinceResize = false, this.nodes.forEach(tx)));
            } });
        } if (i) {
            this.root.registerSharedNode(i, this);
        } if (false !== this.options.animate && n && (i || s)) {
            this.addEventListener("didUpdate", ({ delta: t, hasLayoutChanged: e, hasRelativeLayoutChanged: i, layout: s }) => { if (this.isTreeAnimationBlocked()) {
                this.target = undefined;
                this.relativeTarget = undefined;
                return;
            } let r = this.options.transition || n.getDefaultTransition() || tA, { onLayoutAnimationStart: a, onLayoutAnimationComplete: o } = n.getProps(), l = !this.targetLayout || !Y(this.targetLayout, s), h = !e && i; if (this.options.layoutRoot || this.resumeFrom || h || e && (l || !this.currentAnimation)) {
                if (this.resumeFrom) {
                    (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = undefined);
                }
                let e = { ...(0, u.getValueTransition)(r, "layout"), onPlay: a, onComplete: o };
                if ((n.shouldReduceMotion || this.options.layoutRoot)) {
                    (e.delay = 0, e.type = false);
                }
                this.startAnimation(e);
                this.setAnimationOrigin(t, h);
            }
            else
                e || tx(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete(); this.targetLayout = s; });
        } }
        unmount() { if (this.options.layoutId) {
            this.willUpdate();
        } this.root.nodes.remove(this); let t = this.getStack(); if (t) {
            t.remove(this);
        } if (this.parent) {
            this.parent.children.delete(this);
        } this.instance = undefined; this.eventHandlers.clear(); (0, ts.cancelFrame)(this.updateProjection); }
        blockUpdate() { this.updateManuallyBlocked = true; }
        unblockUpdate() { this.updateManuallyBlocked = false; }
        isUpdateBlocked() { return this.updateManuallyBlocked || this.updateBlockedByResize; }
        isTreeAnimationBlocked() { return this.isAnimationBlocked || this.parent && this.parent.isTreeAnimationBlocked() || false; }
        startUpdate() { if (!this.isUpdateBlocked()) {
            (this.isUpdating = true, this.nodes && this.nodes.forEach(tS), this.animationId++);
        } }
        getTransformTemplate() { let { visualElement: t } = this.options; return t && t.getProps().transformTemplate; }
        willUpdate(t = true) { if (this.root.hasTreeAnimated = true, this.root.isUpdateBlocked()) {
            if (this.options.onExitComplete) {
                this.options.onExitComplete();
            }
            return;
        } if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && function t(e) { if (e.hasCheckedOptimisedAppear = true, e.root === e)
            return; let { visualElement: i } = e.options; if (!i)
            return; let s = (0, l.getOptimisedAppearId)(i); if (window.MotionHasOptimisedAnimation(s, "transform")) {
            let { layout: t, layoutId: i } = e.options;
            window.MotionCancelOptimisedAnimation(s, "transform", ts.frame, !(t || i));
        } let { parent: n } = e; if (n && !n.hasCheckedOptimisedAppear) {
            t(n);
        } }(this), this.root.isUpdating || this.root.startUpdate(), this.isLayoutDirty)
            return; this.isLayoutDirty = true; for (let t = 0; t < this.path.length; t++) {
            let e = this.path[t];
            e.shouldResetTransform = true;
            if (("string" == typeof e.latestValues.x || "string" == typeof e.latestValues.y)) {
                (e.isLayoutDirty = true);
            }
            e.updateScroll("snapshot");
            if (e.options.layoutRoot) {
                e.willUpdate(false);
            }
        } let { layoutId: e, layout: i } = this.options; if (undefined === e && !i)
            return; let s = this.getTransformTemplate(); this.prevTransformTemplateValue = s ? s(this.latestValues, "") : undefined; this.updateSnapshot(); if (t) {
            this.notifyListeners("willUpdate");
        } }
        update() { if (this.updateScheduled = false, this.isUpdateBlocked()) {
            let t = this.updateBlockedByResize;
            this.unblockUpdate();
            this.updateBlockedByResize = false;
            this.clearAllSnapshots();
            if (t) {
                this.nodes.forEach(tf);
            }
            this.nodes.forEach(tp);
            return;
        } if (this.animationId <= this.animationCommitId)
            return void this.nodes.forEach(tg); this.animationCommitId = this.animationId; this.isUpdating ? (this.isUpdating = false, this.nodes.forEach(ty), this.nodes.forEach(tv), this.nodes.forEach(tu), this.nodes.forEach(th)) : this.nodes.forEach(tg); this.clearAllSnapshots(); let t = c.time.now(); ts.frameData.delta = (0, r.clamp)(0, 1e3 / 60, t - ts.frameData.timestamp); ts.frameData.timestamp = t; ts.frameData.isProcessing = true; ts.frameSteps.update.process(ts.frameData); ts.frameSteps.preRender.process(ts.frameData); ts.frameSteps.render.process(ts.frameData); ts.frameData.isProcessing = false; }
        didUpdate() { this.updateScheduled || (this.updateScheduled = true, h.microtask.read(this.scheduleUpdate)); }
        clearAllSnapshots() { this.nodes.forEach(tm); this.sharedNodes.forEach(tw); }
        scheduleUpdateProjection() { this.projectionUpdateScheduled || (this.projectionUpdateScheduled = true, ts.frame.preRender(this.updateProjection, false, true)); }
        scheduleCheckAfterUnmount() { ts.frame.postRender(() => { this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed(); }); }
        updateSnapshot() { if (!this.snapshot && this.instance) {
            (this.snapshot = this.measure(), !this.snapshot || (0, O.calcLength)(this.snapshot.measuredBox.x) || (0, O.calcLength)(this.snapshot.measuredBox.y) || (this.snapshot = undefined));
        } }
        updateLayout() { if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
            return; if (this.resumeFrom && !this.resumeFrom.instance)
            for (let t = 0; t < this.path.length; t++)
                this.path[t].updateScroll(); let t = this.layout; this.layout = this.measure(false); this.layoutVersion++; this.layoutCorrected || (this.layoutCorrected = (0, G.createBox)()); this.isLayoutDirty = false; this.projectionDelta = undefined; this.notifyListeners("measure", this.layout.layoutBox); let { visualElement: e } = this.options; if (e) {
            e.notify("LayoutMeasure", this.layout.layoutBox, t ? t.layoutBox : undefined);
        } }
        updateScroll(t = "measure") { let e = !!(this.options.layoutScroll && this.instance); if (this.scroll && this.scroll.animationId === this.root.animationId && this.scroll.phase === t && (e = false), e && this.instance) {
            let e = s(this.instance);
            this.scroll = { animationId: this.root.animationId, phase: t, isRoot: e, offset: i(this.instance), wasRoot: this.scroll ? this.scroll.isRoot : e };
        } }
        resetTransform() { if (!a)
            return; let t = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, e = this.projectionDelta && !z(this.projectionDelta), i = this.getTransformTemplate(), s = i ? i(this.latestValues, "") : undefined, n = s !== this.prevTransformTemplateValue; if (t && this.instance && (e || (0, te.hasTransform)(this.latestValues) || n)) {
            (a(this.instance, s), this.shouldResetTransform = false, this.scheduleRender());
        } }
        measure(t = true) { var e; let i = this.measurePageBox(), s = this.removeElementScroll(i); t && (s = this.removeTransform(s)); tD((e = s).x); tD(e.y); return { animationId: this.root.animationId, measuredBox: i, layoutBox: s, latestValues: {}, source: this.id }; }
        measurePageBox() { let { visualElement: t } = this.options; if (!t)
            return (0, G.createBox)(); let e = t.measureViewportBox(); if (!(this.scroll?.wasRoot || this.path.some(tR))) {
            let { scroll: t } = this.root;
            if (t) {
                ((0, F.translateAxis)(e.x, t.offset.x), (0, F.translateAxis)(e.y, t.offset.y));
            }
        } return e; }
        removeElementScroll(t) { let e = (0, G.createBox)(); if (L(e, t), this.scroll?.wasRoot)
            return e; for (let i = 0; i < this.path.length; i++) {
            let s = this.path[i], { scroll: n, options: r } = s;
            if (s !== this.root && n && r.layoutScroll) {
                (n.wasRoot && L(e, t), (0, F.translateAxis)(e.x, n.offset.x), (0, F.translateAxis)(e.y, n.offset.y));
            }
        } return e; }
        applyTransform(t, e = false, i) { let s = i || (0, G.createBox)(); L(s, t); for (let t = 0; t < this.path.length; t++) {
            let i = this.path[t];
            if (!e && i.options.layoutScroll && i.scroll && i !== i.root) {
                ((0, F.translateAxis)(s.x, -i.scroll.offset.x), (0, F.translateAxis)(s.y, -i.scroll.offset.y));
            }
            if ((0, te.hasTransform)(i.latestValues)) {
                (0, F.transformBox)(s, i.latestValues, i.layout?.layoutBox);
            }
        } (0, te.hasTransform)(this.latestValues) && (0, F.transformBox)(s, this.latestValues, this.layout?.layoutBox); return s; }
        removeTransform(t) { let e = (0, G.createBox)(); L(e, t); for (let t = 0; t < this.path.length; t++) {
            let i, s = this.path[t];
            if ((0, te.hasTransform)(s.latestValues)) {
                (s.instance && ((0, te.hasScale)(s.latestValues) && s.updateSnapshot(), L(i = (0, G.createBox)(), s.measurePageBox())), W(e, s.latestValues, s.snapshot?.layoutBox, i));
            }
        } (0, te.hasTransform)(this.latestValues) && W(e, this.latestValues); return e; }
        setTargetDelta(t) { this.targetDelta = t; this.root.scheduleUpdateProjection(); this.isProjectionDirty = true; }
        setOptions(t) { this.options = { ...this.options, ...t, crossfade: undefined === t.crossfade || t.crossfade }; }
        clearMeasurements() { this.scroll = undefined; this.layout = undefined; this.snapshot = undefined; this.prevTransformTemplateValue = undefined; this.targetDelta = undefined; this.target = undefined; this.isLayoutDirty = false; }
        forceRelativeParentToResolveTarget() { if (this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== ts.frameData.timestamp) {
            this.relativeParent.resolveTargetDelta(true);
        } }
        resolveTargetDelta(t = false) { let e = this.getLead(); this.isProjectionDirty || (this.isProjectionDirty = e.isProjectionDirty); this.isTransformDirty || (this.isTransformDirty = e.isTransformDirty); this.isSharedProjectionDirty || (this.isSharedProjectionDirty = e.isSharedProjectionDirty); let i = !!this.resumingFrom || this !== e; if (!(t || i && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize))
            return; let { layout: s, layoutId: n } = this.options; if (!this.layout || !(s || n))
            return; this.resolvedRelativeTargetAt = ts.frameData.timestamp; let r = this.getClosestProjectingParent(); if (r && this.linkedParentVersion !== r.layoutVersion && !r.options.layoutRoot) {
            this.removeRelativeTarget();
        } this.targetDelta || this.relativeTarget || (false !== this.options.layoutAnchor && r && r.layout ? this.createRelativeTarget(r, this.layout.layoutBox, r.layout.layoutBox) : this.removeRelativeTarget()); if ((this.relativeTarget || this.targetDelta)) {
            (this.target || (this.target = (0, G.createBox)(), this.targetWithTransforms = (0, G.createBox)()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), (0, O.calcRelativeBox)(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || undefined)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, false, this.target) : L(this.target, this.layout.layoutBox), (0, F.applyBoxDelta)(this.target, this.targetDelta)) : L(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = false, false !== this.options.layoutAnchor && r && !!r.resumingFrom == !!this.resumingFrom && !r.options.layoutScroll && r.target && 1 !== this.animationProgress ? this.createRelativeTarget(r, this.target, r.target) : this.relativeParent = this.relativeTarget = undefined), p.statsBuffer.value && tn.calculatedTargetDeltas++);
        } }
        getClosestProjectingParent() { if (!(!this.parent || (0, te.hasScale)(this.parent.latestValues) || (0, te.has2DTranslate)(this.parent.latestValues)))
            if (this.parent.isProjecting())
                return this.parent;
            else
                return this.parent.getClosestProjectingParent(); }
        isProjecting() { return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout); }
        createRelativeTarget(t, e, i) { this.relativeParent = t; this.linkedParentVersion = t.layoutVersion; this.forceRelativeParentToResolveTarget(); this.relativeTarget = (0, G.createBox)(); this.relativeTargetOrigin = (0, G.createBox)(); (0, O.calcRelativePosition)(this.relativeTargetOrigin, e, i, this.options.layoutAnchor || undefined); L(this.relativeTarget, this.relativeTargetOrigin); }
        removeRelativeTarget() { this.relativeParent = this.relativeTarget = undefined; }
        calcProjection() { let t = this.getLead(), e = !!this.resumingFrom || this !== t, i = true; if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (i = false), e && (this.isSharedProjectionDirty || this.isTransformDirty) && (i = false), this.resolvedRelativeTargetAt === ts.frameData.timestamp && (i = false), i)
            return; let { layout: s, layoutId: n } = this.options; if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = undefined), !this.layout || !(s || n))
            return; L(this.layoutCorrected, this.layout.layoutBox); let r = this.treeScale.x, a = this.treeScale.y; (0, F.applyTreeDeltas)(this.layoutCorrected, this.treeScale, this.path, e); if (t.layout && !t.target && (1 !== this.treeScale.x || 1 !== this.treeScale.y)) {
            (t.target = t.layout.layoutBox, t.targetWithTransforms = (0, G.createBox)());
        } let { target: o } = t; if (!o) {
            if (this.prevProjectionDelta) {
                (this.createProjectionDeltas(), this.scheduleRender());
            }
            return;
        } this.projectionDelta && this.prevProjectionDelta ? (B(this.prevProjectionDelta.x, this.projectionDelta.x), B(this.prevProjectionDelta.y, this.projectionDelta.y)) : this.createProjectionDeltas(); (0, O.calcBoxDelta)(this.projectionDelta, this.layoutCorrected, o, this.latestValues); this.treeScale.x === r && this.treeScale.y === a && q(this.projectionDelta.x, this.prevProjectionDelta.x) && q(this.projectionDelta.y, this.prevProjectionDelta.y) || (this.hasProjected = true, this.scheduleRender(), this.notifyListeners("projectionUpdate", o)); if (p.statsBuffer.value) {
            tn.calculatedProjections++;
        } }
        hide() { this.isVisible = false; }
        show() { this.isVisible = true; }
        scheduleRender(t = true) { if (this.options.visualElement?.scheduleRender(), t) {
            let t = this.getStack();
            if (t) {
                t.scheduleRender();
            }
        } if (this.resumingFrom && !this.resumingFrom.instance) {
            (this.resumingFrom = undefined);
        } }
        createProjectionDeltas() { this.prevProjectionDelta = (0, G.createDelta)(); this.projectionDelta = (0, G.createDelta)(); this.projectionDeltaWithTransform = (0, G.createDelta)(); }
        setAnimationOrigin(t, e = false) { let i, s = this.snapshot, n = s ? s.latestValues : {}, r = { ...this.latestValues }, a = (0, G.createDelta)(); this.relativeParent && this.relativeParent.options.layoutRoot || (this.relativeTarget = this.relativeTargetOrigin = undefined); this.attemptToResolveRelativeTarget = !e; let o = (0, G.createBox)(), l = (s ? s.source : undefined) !== (this.layout ? this.layout.source : undefined), u = this.getStack(), h = !u || u.members.length <= 1, c = !!(l && !h && true === this.options.crossfade && !this.path.some(tM)); this.animationProgress = 0; this.mixTargetDelta = e => { let s = e / 1e3; if (tP(a.x, t.x, s), tP(a.y, t.y, s), this.setTargetDelta(a), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout) {
            var u, d, m, p, f, g;
            (0, O.calcRelativePosition)(o, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || undefined);
            m = this.relativeTarget;
            p = this.relativeTargetOrigin;
            f = o;
            g = s;
            tV(m.x, p.x, f.x, g);
            tV(m.y, p.y, f.y, g);
            if (i && (u = this.relativeTarget, d = i, $(u.x, d.x) && $(u.y, d.y))) {
                (this.isProjectionDirty = false);
            }
            i || (i = (0, G.createBox)());
            L(i, this.relativeTarget);
        } if (l) {
            (this.animationValues = r, function (t, e, i, s, n, r) { n ? (t.opacity = (0, v.mixNumber)(0, i.opacity ?? 1, C(s)), t.opacityExit = (0, v.mixNumber)(e.opacity ?? 1, 0, D(s))) : r && (t.opacity = (0, v.mixNumber)(e.opacity ?? 1, i.opacity ?? 1, s)); for (let n = 0; n < V; n++) {
                let r = P[n], a = E(e, r), o = E(i, r);
                if ((undefined !== a || undefined !== o)) {
                    (a || (a = 0), o || (o = 0), 0 === a || 0 === o || A(a) === A(o) ? (t[r] = Math.max((0, v.mixNumber)(M(a), M(o), s), 0), (b.percent.test(o) || b.percent.test(a)) && (t[r] += "%")) : t[r] = o);
                }
            } if ((e.rotate || i.rotate)) {
                (t.rotate = (0, v.mixNumber)(e.rotate || 0, i.rotate || 0, s));
            } }(r, n, this.latestValues, s, c, h));
        } this.root.scheduleUpdateProjection(); this.scheduleRender(); this.animationProgress = s; }; this.mixTargetDelta(1e3 * !!this.options.layoutRoot); }
        startAnimation(t) { this.notifyListeners("animationStart"); this.currentAnimation?.stop(); this.resumingFrom?.currentAnimation?.stop(); if (this.pendingAnimation) {
            ((0, ts.cancelFrame)(this.pendingAnimation), this.pendingAnimation = undefined);
        } this.pendingAnimation = ts.frame.update(() => { ti.globalProjectionState.hasAnimatedSinceResize = true; m.activeAnimations.layout++; this.motionValue || (this.motionValue = (0, x.motionValue)(0)); this.motionValue.jump(0, false); this.currentAnimation = (0, o.animateSingleValue)(this.motionValue, [0, 1e3], { ...t, velocity: 0, isSync: true, onUpdate: e => { this.mixTargetDelta(e); if (t.onUpdate) {
                t.onUpdate(e);
            } }, onStop: () => { m.activeAnimations.layout--; }, onComplete: () => { m.activeAnimations.layout--; if (t.onComplete) {
                t.onComplete();
            } this.completeAnimation(); } }); if (this.resumingFrom) {
            (this.resumingFrom.currentAnimation = this.currentAnimation);
        } this.pendingAnimation = undefined; }); }
        completeAnimation() { if (this.resumingFrom) {
            (this.resumingFrom.currentAnimation = undefined, this.resumingFrom.preserveOpacity = undefined);
        } let t = this.getStack(); if (t) {
            t.exitAnimationComplete();
        } this.resumingFrom = this.currentAnimation = this.animationValues = undefined; this.notifyListeners("animationComplete"); }
        finishAnimation() { if (this.currentAnimation) {
            (this.mixTargetDelta && this.mixTargetDelta(1e3), this.currentAnimation.stop());
        } this.completeAnimation(); }
        applyTransformsToTarget() { let t = this.getLead(), { targetWithTransforms: e, target: i, layout: s, latestValues: n } = t; if (e && i && s) {
            if (this !== t && this.layout && s && tk(this.options.animationType, this.layout.layoutBox, s.layoutBox)) {
                i = this.target || (0, G.createBox)();
                let e = (0, O.calcLength)(this.layout.layoutBox.x);
                i.x.min = t.target.x.min;
                i.x.max = i.x.min + e;
                let s = (0, O.calcLength)(this.layout.layoutBox.y);
                i.y.min = t.target.y.min;
                i.y.max = i.y.min + s;
            }
            L(e, i);
            (0, F.transformBox)(e, n);
            (0, O.calcBoxDelta)(this.projectionDeltaWithTransform, this.layoutCorrected, e, n);
        } }
        registerSharedNode(t, e) { this.sharedNodes.has(t) || this.sharedNodes.set(t, new _); this.sharedNodes.get(t).add(e); let i = e.options.initialPromotionConfig; e.promote({ transition: i ? i.transition : undefined, preserveFollowOpacity: i && i.shouldPreserveFollowOpacity ? i.shouldPreserveFollowOpacity(e) : undefined }); }
        isLead() { let t = this.getStack(); return !t || t.lead === this; }
        getLead() { let { layoutId: t } = this.options; return t && this.getStack()?.lead || this; }
        getPrevLead() { let { layoutId: t } = this.options; return t ? this.getStack()?.prevLead : undefined; }
        getStack() { let { layoutId: t } = this.options; if (t)
            return this.root.sharedNodes.get(t); }
        promote({ needsReset: t, transition: e, preserveFollowOpacity: i } = {}) { let s = this.getStack(); if (s) {
            s.promote(this, i);
        } if (t) {
            (this.projectionDelta = undefined, this.needsReset = true);
        } if (e) {
            this.setOptions({ transition: e });
        } }
        relegate() { let t = this.getStack(); return !!t && t.relegate(this); }
        resetSkewAndRotation() { let { visualElement: t } = this.options; if (!t)
            return; let e = false, { latestValues: i } = t; if ((i.z || i.rotate || i.rotateX || i.rotateY || i.rotateZ || i.skewX || i.skewY) && (e = true), !e)
            return; let s = {}; if (i.z) {
            to("z", t, s, this.animationValues);
        } for (let e = 0; e < tr.length; e++)
            to(`rotate${tr[e]}`, t, s, this.animationValues), to(`skew${tr[e]}`, t, s, this.animationValues); for (let e in t.render(), s)
            t.setStaticValue(e, s[e]), this.animationValues && (this.animationValues[e] = s[e]); t.scheduleRender(); }
        applyProjectionStyles(t, e) { if (!this.instance || this.isSVG)
            return; if (!this.isVisible) {
            t.visibility = "hidden";
            return;
        } let i = this.getTransformTemplate(); if (this.needsReset) {
            this.needsReset = false;
            t.visibility = "";
            t.opacity = "";
            t.pointerEvents = (0, T.resolveMotionValue)(e?.pointerEvents) || "";
            t.transform = i ? i(this.latestValues, "") : "none";
            return;
        } let s = this.getLead(); if (!this.projectionDelta || !this.layout || !s.target) {
            if (this.options.layoutId) {
                (t.opacity = undefined !== this.latestValues.opacity ? this.latestValues.opacity : 1, t.pointerEvents = (0, T.resolveMotionValue)(e?.pointerEvents) || "");
            }
            if (this.hasProjected && !(0, te.hasTransform)(this.latestValues)) {
                (t.transform = i ? i({}, "") : "none", this.hasProjected = false);
            }
            return;
        } t.visibility = ""; let n = s.animationValues || s.latestValues; this.applyTransformsToTarget(); let r = function (t, e, i) { let s = "", n = t.x.translate / e.x, r = t.y.translate / e.y, a = i?.z || 0; if ((n || r || a) && (s = `translate3d(${n}px, ${r}px, ${a}px) `), (1 !== e.x || 1 !== e.y) && (s += `scale(${1 / e.x}, ${1 / e.y}) `), i) {
            let { transformPerspective: t, rotate: e, rotateX: n, rotateY: r, skewX: a, skewY: o } = i;
            if (t) {
                (s = `perspective(${t}px) ${s}`);
            }
            if (e) {
                (s += `rotate(${e}deg) `);
            }
            if (n) {
                (s += `rotateX(${n}deg) `);
            }
            if (r) {
                (s += `rotateY(${r}deg) `);
            }
            if (a) {
                (s += `skewX(${a}deg) `);
            }
            if (o) {
                (s += `skewY(${o}deg) `);
            }
        } let o = t.x.scale * e.x, l = t.y.scale * e.y; (1 !== o || 1 !== l) && (s += `scale(${o}, ${l})`); return s || "none"; }(this.projectionDeltaWithTransform, this.treeScale, n); if (i) {
            (r = i(n, r));
        } t.transform = r; let { x: a, y: o } = this.projectionDelta; for (let e in t.transformOrigin = `${100 * a.origin}% ${100 * o.origin}% 0`, s.animationValues ? t.opacity = s === this ? n.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : n.opacityExit : t.opacity = s === this ? undefined !== n.opacity ? n.opacity : "" : undefined !== n.opacityExit ? n.opacityExit : 0, d.scaleCorrectors) {
            if (undefined === n[e])
                continue;
            let { correct: i, applyTo: a, isCSSVariable: o } = d.scaleCorrectors[e], l = "none" === r ? n[e] : i(n[e], s);
            if (a) {
                let e = a.length;
                for (let i = 0; i < e; i++)
                    t[a[i]] = l;
            }
            else
                o ? this.options.visualElement.renderState.vars[e] = l : t[e] = l;
        } if (this.options.layoutId) {
            (t.pointerEvents = s === this ? (0, T.resolveMotionValue)(e?.pointerEvents) || "" : "none");
        } }
        clearSnapshot() { this.resumeFrom = this.snapshot = undefined; }
        resetTree() { this.root.nodes.forEach(t => t.currentAnimation?.stop()); this.root.nodes.forEach(tp); this.root.sharedNodes.clear(); }
    }; }
    function tu(t) { t.updateLayout(); }
    function th(t) { let e = t.resumeFrom?.snapshot || t.snapshot; if (t.isLead() && t.layout && e && t.hasListeners("didUpdate")) {
        let { layoutBox: i, measuredBox: s } = t.layout, { animationType: n } = t.options, r = e.source !== t.layout.source;
        if ("size" === n)
            (0, J.eachAxis)(t => { let s = r ? e.measuredBox[t] : e.layoutBox[t], n = (0, O.calcLength)(s); s.min = i[t].min; s.max = s.min + n; });
        else if ("x" === n || "y" === n) {
            let t = "x" === n ? "y" : "x";
            R(r ? e.measuredBox[t] : e.layoutBox[t], i[t]);
        }
        else
            tk(n, e.layoutBox, i) && (0, J.eachAxis)(s => { let n = r ? e.measuredBox[s] : e.layoutBox[s], a = (0, O.calcLength)(i[s]); n.max = n.min + a; if (t.relativeTarget && !t.currentAnimation) {
                (t.isProjectionDirty = true, t.relativeTarget[s].max = t.relativeTarget[s].min + a);
            } });
        let a = (0, G.createDelta)();
        (0, O.calcBoxDelta)(a, i, e.layoutBox);
        let o = (0, G.createDelta)();
        r ? (0, O.calcBoxDelta)(o, t.applyTransform(s, true), e.measuredBox) : (0, O.calcBoxDelta)(o, i, e.layoutBox);
        let l = !z(a), u = false;
        if (!t.resumeFrom) {
            let s = t.getClosestProjectingParent();
            if (s && !s.resumeFrom) {
                let { snapshot: n, layout: r } = s;
                if (n && r) {
                    let a = t.options.layoutAnchor || undefined, o = (0, G.createBox)();
                    (0, O.calcRelativePosition)(o, e.layoutBox, n.layoutBox, a);
                    let l = (0, G.createBox)();
                    (0, O.calcRelativePosition)(l, i, r.layoutBox, a);
                    Y(o, l) || (u = true);
                    if (s.options.layoutRoot) {
                        (t.relativeTarget = l, t.relativeTargetOrigin = o, t.relativeParent = s);
                    }
                }
            }
        }
        t.notifyListeners("didUpdate", { layout: i, snapshot: e, delta: o, layoutDelta: a, hasLayoutChanged: l, hasRelativeLayoutChanged: u });
    }
    else if (t.isLead()) {
        let { onExitComplete: e } = t.options;
        if (e) {
            e();
        }
    } t.options.transition = undefined; }
    function tc(t) { if (p.statsBuffer.value) {
        tn.nodes++;
    } if (t.parent) {
        (t.isProjecting() || (t.isProjectionDirty = t.parent.isProjectionDirty), t.isSharedProjectionDirty || (t.isSharedProjectionDirty = !!(t.isProjectionDirty || t.parent.isProjectionDirty || t.parent.isSharedProjectionDirty)), t.isTransformDirty || (t.isTransformDirty = t.parent.isTransformDirty));
    } }
    function td(t) { t.isProjectionDirty = t.isSharedProjectionDirty = t.isTransformDirty = false; }
    function tm(t) { t.clearSnapshot(); }
    function tp(t) { t.clearMeasurements(); }
    function tf(t) { t.isLayoutDirty = true; t.updateLayout(); }
    function tg(t) { t.isLayoutDirty = false; }
    function ty(t) { if (t.isAnimationBlocked && t.layout && !t.isLayoutDirty) {
        (t.snapshot = t.layout, t.isLayoutDirty = true);
    } }
    function tv(t) { let { visualElement: e } = t.options; if (e && e.getProps().onBeforeLayoutMeasure) {
        e.notify("BeforeLayoutMeasure");
    } t.resetTransform(); }
    function tx(t) { t.finishAnimation(); t.targetDelta = t.relativeTarget = t.target = undefined; t.isProjectionDirty = true; }
    function tT(t) { t.resolveTargetDelta(); }
    function tb(t) { t.calcProjection(); }
    function tS(t) { t.resetSkewAndRotation(); }
    function tw(t) { t.removeLeadSnapshot(); }
    function tP(t, e, i) { t.translate = (0, v.mixNumber)(e.translate, 0, i); t.scale = (0, v.mixNumber)(e.scale, 1, i); t.origin = e.origin; t.originPoint = e.originPoint; }
    function tV(t, e, i, s) { t.min = (0, v.mixNumber)(e.min, i.min, s); t.max = (0, v.mixNumber)(e.max, i.max, s); }
    function tM(t) { return t.animationValues && undefined !== t.animationValues.opacityExit; }
    let tA = { duration: .45, ease: [.4, 0, .1, 1] }, tE = t => "u" > typeof navigator && navigator.userAgent && navigator.userAgent.toLowerCase().includes(t), tC = tE("applewebkit/") && !tE("chrome/") ? Math.round : a.noop;
    function tD(t) { t.min = tC(t.min); t.max = tC(t.max); }
    function tk(t, e, i) { return "position" === t || "preserve-aspect" === t && !(0, O.isNear)(X(e), X(i), .2); }
    function tR(t) { return t !== t.root && t.scroll?.wasRoot; }
    var tL = t.i(792593);
    let tB = tl({ attachResizeListener: (t, e) => (0, tL.addDomEvent)(t, "resize", e), measureScroll: () => ({ x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0, y: document.documentElement.scrollTop || document.body?.scrollTop || 0 }), checkIsScrollRoot: () => true }), tF = { current: undefined }, tO = tl({ measureScroll: t => ({ x: t.scrollLeft, y: t.scrollTop }), defaultParent: () => { if (!tF.current) {
            let t = new tB({});
            t.mount(window);
            t.setOptions({ layoutScroll: true });
            tF.current = t;
        } return tF.current; }, resetTransform: (t, e) => { t.style.transform = undefined !== e ? e : "none"; }, checkIsScrollRoot: t => "fixed" === window.getComputedStyle(t).position });
    t.s(["HTMLProjectionNode", 0, tO], 576010);
    let tI = { pan: { Feature: i.PanGesture }, drag: { Feature: e.DragGesture, ProjectionNode: tO, MeasureLayout: s.MeasureLayout } };
    t.s(["drag", 0, tI], 989813);
    var tj = t.i(799239), tN = t.i(352230), tU = t.i(642219);
    function tW(t, e) { let i = (0, tU.resolveElements)(t), s = new AbortController; return [i, { passive: true, ...e, signal: s.signal }, () => s.abort()]; }
    t.s(["setupGesture", 0, tW], 80176);
    var tG = t.i(988950);
    function tH(t, e, i) { let { props: s } = t; if (t.animationState && s.whileHover) {
        t.animationState.setActive("whileHover", "Start" === i);
    } let n = s["onHover" + i]; if (n) {
        ts.frame.postRender(() => n(e, (0, tG.extractEventInfo)(e)));
    } }
    class tz extends tj.Feature {
        mount() { let { current: t } = this.node; if (t) {
            (this.unmount = function (t, e, i = {}) { let [s, n, r] = tW(t, i); s.forEach(t => { let i, s = false, r = false, a = e => { if (i) {
                (i(e), i = undefined);
            } t.removeEventListener("pointerleave", l); }, o = t => { s = false; window.removeEventListener("pointerup", o); window.removeEventListener("pointercancel", o); if (r) {
                (r = false, a(t));
            } }, l = t => { if ("touch" !== t.pointerType) {
                if (s) {
                    r = true;
                    return;
                }
                a(t);
            } }; t.addEventListener("pointerenter", s => { if ("touch" === s.pointerType || (0, tN.isDragActive)())
                return; r = false; let a = e(t, s); if ("function" == typeof a) {
                (i = a, t.addEventListener("pointerleave", l, n));
            } }, n); t.addEventListener("pointerdown", () => { s = true; window.addEventListener("pointerup", o, n); window.addEventListener("pointercancel", o, n); }, n); }); return r; }(t, (t, e) => (tH(this.node, e, "Start"), t => tH(this.node, t, "End"))));
        } }
        unmount() { }
    }
    t.s(["HoverGesture", 0, tz], 532175);
    var t$ = tj, tK = t.i(504823);
    class tY extends t$.Feature {
        constructor() { super(...arguments); this.isActive = false; }
        onFocus() { let t = false; try {
            t = this.node.current.matches(":focus-visible");
        }
        catch (e) {
            t = true;
        } if (t && this.node.animationState) {
            (this.node.animationState.setActive("whileFocus", true), this.isActive = true);
        } }
        onBlur() { if (this.isActive && this.node.animationState) {
            (this.node.animationState.setActive("whileFocus", false), this.isActive = false);
        } }
        mount() { this.unmount = (0, tK.pipe)((0, tL.addDomEvent)(this.node.current, "focus", () => this.onFocus()), (0, tL.addDomEvent)(this.node.current, "blur", () => this.onBlur())); }
        unmount() { }
    }
    t.s(["FocusGesture", 0, tY], 735748);
};
