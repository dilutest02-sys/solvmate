// Chunk: 34d99mlq_oi73.js
// Module IDs: 183867
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), i = e.i(874972), r = e.i(82876), n = e.i(873821), u = e.i(338124), l = e.i(890554), a = e.i(751010), s = e.i(201586), o = e.i(763666), d = e.i(488786), c = e.i(472038), f = e.i(794263), v = e.i(732669), h = e.i(246159), b = e.i(467045), p = e.i(566806);
    let C = [l.SHIFT], g = t.forwardRef(function (e, l) { let { render: g, className: I, disabled: R, readOnly: m, required: O, onValueChange: E, value: x, defaultValue: y, name: M, inputRef: T, id: A, ...L } = e, { setTouched: _, setFocused: N, shouldValidateOnChange: S, validationMode: k, name: P, disabled: D, state: F, validation: V, setDirty: W, setFilled: w, validityData: K } = (0, o.useFieldRootContext)(), { labelId: G } = (0, v.useLabelableContext)(), { clearErrors: Y } = (0, f.useFormContext)(), B = (0, c.useFieldsetRootContext)(true), H = D || R, U = P ?? M, z = (0, n.useBaseUiId)(A), [j, q] = (0, i.useControlled)({ controlled: x, default: y, name: "RadioGroup", state: "value" }), J = (0, r.useStableCallback)(E), X = (0, r.useStableCallback)((e, t) => { J(e, t); t.isCanceled || q(e); }), Z = t.useRef(null), Q = t.useRef(null), $ = t.useRef(null); function ee(e) { let t; T && ("function" == typeof T ? t = T(e) : T.current = e); Q.current = e; V.inputRef.current = e; return t; } let et = (0, r.useStableCallback)((e, t = false) => { if (e) {
        if (t) {
            if (Z.current === e) {
                (Z.current = null);
            }
            return;
        }
        if (null == Z.current) {
            (Z.current = e);
        }
    } }), ei = (0, r.useStableCallback)(e => { if (!e || e.disabled)
        return; $.current || ($.current = e); let t = Q.current; if (e.checked || null == t || t.disabled)
        return ee(e); }); (0, s.useField)({ id: z, commit: V.commit, value: j, controlRef: Z, name: U, getValue: () => j ?? null }); (0, h.useValueChanged)(j, () => { Y(U); W(j !== K.initialValue); w(null != j); S() ? V.commit(j) : V.commit(j, true); let e = $.current; if (null == j && e && !e.disabled) {
        ee(e);
    } }); let [er, en] = t.useState(false), eu = L["aria-labelledby"] ?? G ?? B?.legendId, el = { ...F, disabled: H ?? false, required: O ?? false, readOnly: m ?? false }, ea = t.useMemo(() => ({ ...F, checkedValue: j, disabled: H, validation: V, name: U, onValueChange: J, readOnly: m, registerControlRef: et, registerInputRef: ei, required: O, setCheckedValue: X, setTouched: en, touched: er }), [j, H, V, F, U, J, m, et, ei, O, X, en, er]); return (0, p.jsx)(b.RadioGroupContext.Provider, { value: ea, children: (0, p.jsx)(a.CompositeRoot, { render: g, className: I, state: el, props: [{ role: "radiogroup", "aria-required": O || undefined, "aria-disabled": H || undefined, "aria-readonly": m || undefined, "aria-labelledby": eu, onFocus() { N(true); }, onBlur(e) { (0, u.contains)(e.currentTarget, e.relatedTarget) || (_(true), N(false), "onBlur" === k && V.commit(j)); }, onKeyDownCapture(e) { if (e.key.startsWith("Arrow")) {
                        (_(true), en(true), N(true));
                    } } }, V.getValidationProps, L], refs: [l], stateAttributesMapping: d.fieldValidityMapping, enableHomeAndEndKeys: false, modifierKeys: C }) }); });
    e.s(["RadioGroup", 0, g]);
};
