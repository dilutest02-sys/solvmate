// Chunk: 04eumcijw9z_l.js
// Module IDs: 338124, 771704
const moduleFactory = e => {
    "use strict";
    var t = e.i(665399), n = e.i(497894);
    let r = "data-base-ui-focusable", i = "input:not([type='hidden']):not([disabled]),[contenteditable]:not([contenteditable='false']),textarea:not([disabled])";
    function s(e, n) { if (!e || !n)
        return false; let r = n.getRootNode?.(); if (e.contains(n))
        return true; if (r && (0, t.isShadowRoot)(r)) {
        let t = n;
        for (; t;) {
            if (e === t)
                return true;
            t = t.parentNode || t.host;
        }
    } return false; }
    function o(e) { return (0, t.isHTMLElement)(e) && e.matches(i); }
    e.s(["ACTIVE_KEY", 0, "active", "ARROW_DOWN", 0, "ArrowDown", "ARROW_LEFT", 0, "ArrowLeft", "ARROW_RIGHT", 0, "ArrowRight", "ARROW_UP", 0, "ArrowUp", "FOCUSABLE_ATTRIBUTE", 0, r, "SELECTED_KEY", 0, "selected", "TYPEABLE_SELECTOR", 0, i], 771704);
    e.s(["activeElement", 0, function (e) { let t = e.activeElement; for (; t?.shadowRoot?.activeElement != null;)
            t = t.shadowRoot.activeElement; return t; }, "contains", 0, s, "getFloatingFocusElement", 0, function (e) { return e ? e.hasAttribute(r) ? e : e.querySelector(`[${r}]`) || e : null; }, "getTarget", 0, function (e) { return "composedPath" in e ? e.composedPath()[0] : e.target; }, "isEventTargetWithin", 0, function (e, t) { return null != t && ("composedPath" in e ? e.composedPath().includes(t) : null != e.target && t.contains(e.target)); }, "isRootElement", 0, function (e) { return e.matches("html,body"); }, "isTargetInsideEnabledTrigger", 0, function (e, n) { if (!(0, t.isElement)(e))
            return false; if (n.hasElement(e))
            return !e.hasAttribute("data-trigger-disabled"); for (let [, t] of n.entries())
            if (s(t, e))
                return !t.hasAttribute("data-trigger-disabled"); return false; }, "isTypeableCombobox", 0, function (e) { return !!e && "combobox" === e.getAttribute("role") && o(e); }, "isTypeableElement", 0, o, "matchesFocusVisible", 0, function (e) { if (!e || n.isJSDOM)
            return true; try {
            return e.matches(":focus-visible");
        }
        catch (e) {
            return true;
        } }], 338124);
};
