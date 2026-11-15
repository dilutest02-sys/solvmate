// Chunk: 17auhsmdahofr.js
// Module IDs: 84776
const moduleFactory = t => {
    "use strict";
    var e = t.i(809457);
    let i = new Set(["animate", "exit", "variants", "initial", "style", "values", "variants", "transition", "transformTemplate", "custom", "inherit", "onBeforeLayoutMeasure", "onAnimationStart", "onAnimationComplete", "onUpdate", "onDragStart", "onDrag", "onDragEnd", "onMeasureDragConstraints", "onDirectionLock", "onDragTransitionEnd", "_dragX", "_dragY", "onHoverStart", "onHoverEnd", "onViewportEnter", "onViewportLeave", "globalTapTarget", "propagate", "ignoreStrict", "viewport"]);
    function s(t) { return t.startsWith("while") || t.startsWith("drag") && "draggable" !== t || t.startsWith("layout") || t.startsWith("onTap") || t.startsWith("onPan") || t.startsWith("onLayout") || i.has(t); }
    let n = t => !s(t);
    function r(t) { if ("function" == typeof t) {
        (n = e => e.startsWith("on") ? !s(e) : t(e));
    } }
    try {
        r(t.r(893415).default);
    }
    catch { }
    t.s(["filterProps", 0, function (t, i, r) { let a = {}; for (let o in t)
            ("values" !== o || "object" != typeof t.values) && !(0, e.isMotionValue)(t[o]) && (n(o) || true === r && s(o) || !i && !s(o) || t.draggable && o.startsWith("onDrag")) && (a[o] = t[o]); return a; }, "loadExternalIsValidProp", 0, r], 84776);
};
