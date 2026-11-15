// Chunk: 34d99mlq_oi73.js
// Module IDs: 201586
const moduleFactory = e => {
    "use strict";
    var t = e.i(473832), i = e.i(779476), r = e.i(82876), n = e.i(798776), u = e.i(794263), l = e.i(763666);
    e.s(["useField", 0, function (e) { let { enabled: a = true, value: s, id: o, name: d, controlRef: c, commit: f } = e, { formRef: v } = (0, u.useFormContext)(), { invalid: h, markedDirtyRef: b, validityData: p, setValidityData: C } = (0, l.useFieldRootContext)(), g = (0, r.useStableCallback)(e.getValue); (0, i.useIsoLayoutEffect)(() => { if (!a)
            return; let e = s; if (undefined === e) {
            (e = g());
        } if (null === p.initialValue && null !== e) {
            C(t => ({ ...t, initialValue: e }));
        } }, [a, C, s, p.initialValue, g]); (0, i.useIsoLayoutEffect)(() => { if (a && o) {
            v.current.fields.set(o, { getValue: g, name: d, controlRef: c, validityData: (0, n.getCombinedFieldValidityData)(p, h), validate(e = true) { let i = s; if (undefined === i) {
                    (i = g());
                } b.current = true; e ? t.flushSync(() => f(i)) : f(i); } });
        } }, [f, c, a, v, g, o, h, b, d, p, s]); (0, i.useIsoLayoutEffect)(() => { let e = v.current.fields; return () => { if (o) {
            e.delete(o);
        } }; }, [v, o]); }]);
};
