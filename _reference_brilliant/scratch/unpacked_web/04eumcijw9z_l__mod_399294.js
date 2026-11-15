// Chunk: 04eumcijw9z_l.js
// Module IDs: 399294, 300133, 509871
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(951301), r = e.i(779476), i = e.i(571056);
    function s() { let e = new Map; return { emit(t, n) { e.get(t)?.forEach(e => e(n)); }, on(t, n) { e.has(t) || e.set(t, new Set); e.get(t).add(n); }, off(t, n) { e.get(t)?.delete(n); } }; }
    e.s(["createEventEmitter", 0, s], 300133);
    class o {
        nodesRef = { current: [] };
        events = s();
        addNode(e) { this.nodesRef.current.push(e); }
        removeNode(e) { let t = this.nodesRef.current.findIndex(t => t === e); if (-1 !== t) {
            this.nodesRef.current.splice(t, 1);
        } }
    }
    e.s(["FloatingTreeStore", 0, o], 509871);
    var a = e.i(566806);
    let u = t.createContext(null), l = t.createContext(null), c = () => t.useContext(u)?.id || null, d = e => { let n = t.useContext(l); return e ?? n; };
    e.s(["FloatingNode", 0, function (e) { let { children: n, id: r } = e, i = c(); return (0, a.jsx)(u.Provider, { value: t.useMemo(() => ({ id: r, parentId: i }), [r, i]), children: n }); }, "FloatingTree", 0, function (e) { let { children: t, externalTree: n } = e, r = (0, i.useRefWithInit)(() => n ?? new o).current; return (0, a.jsx)(l.Provider, { value: r, children: t }); }, "useFloatingNodeId", 0, function (e) { let t = (0, n.useId)(), i = d(e), s = c(); (0, r.useIsoLayoutEffect)(() => { if (!t)
            return; let e = { id: t, parentId: s }; i?.addNode(e); return () => { i?.removeNode(e); }; }, [i, t, s]); return t; }, "useFloatingParentNodeId", 0, c, "useFloatingTree", 0, d], 399294);
};
