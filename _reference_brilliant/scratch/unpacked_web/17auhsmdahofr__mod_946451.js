// Chunk: 17auhsmdahofr.js
// Module IDs: 946451
const moduleFactory = t => {
    "use strict";
    var e = t.i(566806), i = t.i(833132), s = t.i(831853), n = t.i(985153), r = t.i(130197), a = t.i(357095), o = t.i(834248), l = t.i(365987);
    let u = false;
    class h extends r.Component {
        componentDidMount() { let { visualElement: t, layoutGroup: e, switchLayoutGroup: s, layoutId: n } = this.props, { projection: r } = t; if (r) {
            (e.group && e.group.add(r), s && s.register && n && s.register(r), u && r.root.didUpdate(), r.addEventListener("animationComplete", () => { this.safeToRemove(); }), r.setOptions({ ...r.options, layoutDependency: this.props.layoutDependency, onExitComplete: () => this.safeToRemove() }));
        } i.globalProjectionState.hasEverUpdated = true; }
        getSnapshotBeforeUpdate(t) { let { layoutDependency: e, visualElement: i, drag: n, isPresent: r } = this.props, { projection: a } = i; a && (a.isPresent = r, t.layoutDependency !== e && a.setOptions({ ...a.options, layoutDependency: e }), u = true, n || t.layoutDependency !== e || undefined === e || t.isPresent !== r ? a.willUpdate() : this.safeToRemove(), t.isPresent !== r && (r ? a.promote() : a.relegate() || s.frame.postRender(() => { let t = a.getStack(); t && t.members.length || this.safeToRemove(); }))); return null; }
        componentDidUpdate() { let { visualElement: t, layoutAnchor: e } = this.props, { projection: i } = t; if (i) {
            (i.options.layoutAnchor = e, i.root.didUpdate(), n.microtask.postRender(() => { if (!i.currentAnimation && i.isLead()) {
                this.safeToRemove();
            } }));
        } }
        componentWillUnmount() { let { visualElement: t, layoutGroup: e, switchLayoutGroup: i } = this.props, { projection: s } = t; u = true; if (s) {
            (s.scheduleCheckAfterUnmount(), e && e.group && e.group.remove(s), i && i.deregister && i.deregister(s));
        } }
        safeToRemove() { let { safeToRemove: t } = this.props; if (t) {
            t();
        } }
        render() { return null; }
    }
    t.s(["MeasureLayout", 0, function (t) { let [i, s] = (0, a.usePresence)(), n = (0, r.useContext)(o.LayoutGroupContext); return (0, e.jsx)(h, { ...t, layoutGroup: n, switchLayoutGroup: (0, r.useContext)(l.SwitchLayoutGroupContext), isPresent: i, safeToRemove: s }); }]);
};
