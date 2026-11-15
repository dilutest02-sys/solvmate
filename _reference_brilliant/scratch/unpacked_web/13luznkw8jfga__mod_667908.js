// Chunk: 13luznkw8jfga.js
// Module IDs: 667908
const moduleFactory = e => {
    "use strict";
    var t = e.i(387592);
    e.s(["createChangeEventDetails", 0, function (e, n, r, o) { let i = false, l = false, s = o ?? t.EMPTY_OBJECT; return { reason: e, event: n ?? new Event("base-ui"), cancel() { i = true; }, allowPropagation() { l = true; }, get isCanceled() { return i; }, get isPropagationAllowed() { return l; }, trigger: r, ...s }; }, "createGenericEventDetails", 0, function (e, n, r) { let o = r ?? t.EMPTY_OBJECT; return { reason: e, event: n ?? new Event("base-ui"), ...o }; }]);
};
