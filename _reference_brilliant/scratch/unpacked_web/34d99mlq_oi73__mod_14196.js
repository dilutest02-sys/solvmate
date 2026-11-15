// Chunk: 34d99mlq_oi73.js
// Module IDs: 14196
const moduleFactory = e => {
    "use strict";
    e.i(729310);
    var t = e.i(130197), i = e.i(98269), r = e.i(779476), n = e.i(82876), u = e.i(28774), l = e.i(667908), a = e.i(553123), s = e.i(387592), o = e.i(107323), d = e.i(873821), c = e.i(544741), f = e.i(719402), v = e.i(255371), h = e.i(527953), b = e.i(763666), p = e.i(75514), C = e.i(732669), g = e.i(930558), I = e.i(467045), R = e.i(189601), m = e.i(566030);
    let O = t.createContext(undefined);
    var E = e.i(566806);
    let x = t.forwardRef(function (e, m) { let { render: x, className: y, disabled: M = false, readOnly: T = false, required: A = false, value: L, inputRef: _, nativeButton: N = false, id: S, ...k } = e, P = (0, I.useRadioGroupContext)(), { disabled: D, readOnly: F, required: V, checkedValue: W, touched: w = false, validation: K, name: G } = P ?? {}, Y = P?.setCheckedValue ?? s.NOOP, B = P?.setTouched ?? s.NOOP, H = P?.registerControlRef ?? s.NOOP, U = P?.registerInputRef ?? s.NOOP, { setDirty: z, validityData: j, setTouched: q, setFilled: J, state: X, disabled: Z } = (0, b.useFieldRootContext)(), Q = (0, p.useFieldItemContext)(), { labelId: $, getDescriptionProps: ee } = (0, C.useLabelableContext)(), et = Z || Q.disabled || D || M, ei = F || T, er = V || A, en = P ? W === L : "" === L, eu = t.useMemo(() => (0, R.serializeValue)(L), [L]), el = t.useRef(null), ea = t.useRef(null), es = (0, n.useStableCallback)(e => { if (e) {
        H(e, et);
    } }), eo = (0, i.useMergedRefs)(_, ea, U); (0, r.useIsoLayoutEffect)(() => { if (ea.current?.checked) {
        J(true);
    } }, [J]); (0, r.useIsoLayoutEffect)(() => { if (ea.current) {
        if (et && en)
            return void U(null);
        if (el.current) {
            H(el.current, et);
        }
        U(ea.current);
    } }, [en, et, H, U]); let ed = (0, d.useBaseUiId)(), ec = (0, g.useLabelableId)({ id: S, implicit: false, controlRef: el }), ef = { role: "radio", "aria-checked": en, "aria-required": er || undefined, "aria-readonly": ei || undefined, "aria-labelledby": $, [v.ACTIVE_COMPOSITE_ITEM]: en ? "" : undefined, id: N ? ec : ed, onKeyDown(e) { if ("Enter" === e.key) {
            e.preventDefault();
        } }, onClick(e) { e.defaultPrevented || et || ei || (e.preventDefault(), ea.current?.dispatchEvent(new PointerEvent("click", { bubbles: true, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey }))); }, onFocus(e) { e.defaultPrevented || et || ei || !w || (ea.current?.click(), B(false)); } }, { getButtonProps: ev, buttonRef: eh } = (0, f.useButton)({ disabled: et, native: N }), eb = { type: "radio", ref: eo, id: N ? undefined : ec, name: G, tabIndex: -1, style: G ? u.visuallyHiddenInput : u.visuallyHidden, "aria-hidden": true, ...undefined !== L ? { value: eu } : s.EMPTY_OBJECT, disabled: et, checked: en, required: er, readOnly: ei, onChange(e) { if (e.nativeEvent.defaultPrevented || et || ei || undefined === L)
            return; let t = (0, l.createChangeEventDetails)(a.REASONS.none, e.nativeEvent); t.isCanceled || (q(true), z(L !== j.initialValue), J(true), Y(L, t)); }, onFocus() { el.current?.focus(); } }, ep = t.useMemo(() => ({ ...X, required: er, disabled: et, readOnly: ei, checked: en }), [X, et, ei, en, er]), eC = undefined !== P, eg = [m, el, eh, es], eI = [ef, ee, K?.getValidationProps ?? s.EMPTY_OBJECT, k, ev], eR = (0, c.useRenderElement)("span", e, { enabled: !eC, state: ep, ref: eg, props: eI, stateAttributesMapping: o.stateAttributesMapping }); return (0, E.jsxs)(O.Provider, { value: ep, children: [eC ? (0, E.jsx)(h.CompositeItem, { tag: "span", render: x, className: y, state: ep, refs: eg, props: eI, stateAttributesMapping: o.stateAttributesMapping }) : eR, (0, E.jsx)("input", { ...eb })] }); });
    var y = e.i(979373), M = e.i(850771);
    let T = t.forwardRef(function (e, i) { let { render: r, className: n, keepMounted: u = false, ...l } = e, a = function () { let e = t.useContext(O); if (undefined === e)
        throw Error((0, m.default)(52)); return e; }(), s = a.checked, { mounted: d, transitionStatus: f, setMounted: v } = (0, M.useTransitionStatus)(s), h = { ...a, transitionStatus: f }, b = t.useRef(null), p = (0, c.useRenderElement)("span", e, { ref: [i, b], state: h, props: l, stateAttributesMapping: o.stateAttributesMapping }); return ((0, y.useOpenChangeComplete)({ open: s, ref: b, onComplete() { s || v(false); } }), u || d) ? p : null; });
    e.s(["Indicator", 0, T, "Root", 0, x], 873627);
    var A = e.i(873627);
    e.s(["Radio", 0, A], 14196);
};
