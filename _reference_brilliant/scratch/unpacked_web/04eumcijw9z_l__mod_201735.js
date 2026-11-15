// Chunk: 04eumcijw9z_l.js
// Module IDs: 201735
const moduleFactory = e => {
    "use strict";
    var t = e.i(497894);
    e.s(["isClickLikeEvent", 0, function (e) { let t = e.type; return "click" === t || "mousedown" === t || "keydown" === t || "keyup" === t; }, "isMouseLikePointerType", 0, function (e, t) { let n = ["mouse", "pen"]; t || n.push("", undefined); return n.includes(e); }, "isReactEvent", 0, function (e) { return "nativeEvent" in e; }, "isVirtualClick", 0, function (e) { return "" === e.pointerType && !!e.isTrusted || (t.isAndroid && e.pointerType ? "click" === e.type && 1 === e.buttons : 0 === e.detail && !e.pointerType); }, "isVirtualPointerEvent", 0, function (e) { return !t.isJSDOM && (!t.isAndroid && 0 === e.width && 0 === e.height || t.isAndroid && 1 === e.width && 1 === e.height && 0 === e.pressure && 0 === e.detail && "mouse" === e.pointerType || e.width < 1 && e.height < 1 && 0 === e.pressure && 0 === e.detail && "touch" === e.pointerType); }, "stopEvent", 0, function (e) { e.preventDefault(); e.stopPropagation(); }]);
};
