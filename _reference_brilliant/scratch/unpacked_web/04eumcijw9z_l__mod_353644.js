// Chunk: 04eumcijw9z_l.js
// Module IDs: 353644
const moduleFactory = e => {
    "use strict";
    var t = 'input:not([inert]):not([inert] *),select:not([inert]):not([inert] *),textarea:not([inert]):not([inert] *),a[href]:not([inert]):not([inert] *),button:not([inert]):not([inert] *),[tabindex]:not(slot):not([inert]):not([inert] *),audio[controls]:not([inert]):not([inert] *),video[controls]:not([inert]):not([inert] *),[contenteditable]:not([contenteditable="false"]):not([inert]):not([inert] *),details>summary:first-of-type:not([inert]):not([inert] *),details:not([inert]):not([inert] *)', n = "u" < typeof Element, r = n ? function () { } : Element.prototype.matches || Element.prototype.msMatchesSelector || Element.prototype.webkitMatchesSelector, i = !n && Element.prototype.getRootNode ? function (e) { var t; return null == e || null == (t = e.getRootNode) ? undefined : t.call(e); } : function (e) { return null == e ? undefined : e.ownerDocument; }, s = function (e, t) { if (undefined === t) {
        (t = true);
    } var n, r = null == e || null == (n = e.getAttribute) ? undefined : n.call(e, "inert"); return "" === r || "true" === r || t && e && ("function" == typeof e.closest ? e.closest("[inert]") : s(e.parentNode)); }, o = function (e) { var t, n = null == e || null == (t = e.getAttribute) ? undefined : t.call(e, "contenteditable"); return "" === n || "true" === n; }, a = function (e, n, i) { if (s(e))
        return []; var o = Array.prototype.slice.apply(e.querySelectorAll(t)); n && r.call(e, t) && o.unshift(e); return o = o.filter(i); }, u = function (e, n, i) { for (var o = [], a = Array.from(e); a.length;) {
        var l = a.shift();
        if (!s(l, false))
            if ("SLOT" === l.tagName) {
                var c = l.assignedElements(), d = u(c.length ? c : l.children, true, i);
                i.flatten ? o.push.apply(o, d) : o.push({ scopeParent: l, candidates: d });
            }
            else {
                if (r.call(l, t) && i.filter(l) && (n || !e.includes(l))) {
                    o.push(l);
                }
                var f = l.shadowRoot || "function" == typeof i.getShadowRoot && i.getShadowRoot(l), p = !s(f, false) && (!i.shadowRootFilter || i.shadowRootFilter(l));
                if (f && p) {
                    var h = u(true === f ? l.children : f.children, true, i);
                    i.flatten ? o.push.apply(o, h) : o.push({ scopeParent: l, candidates: h });
                }
                else
                    a.unshift.apply(a, l.children);
            }
    } return o; }, l = function (e) { return !isNaN(parseInt(e.getAttribute("tabindex"), 10)); }, c = function (e) { if (!e)
        throw Error("No node provided"); return e.tabIndex < 0 && (/^(AUDIO|VIDEO|DETAILS)$/.test(e.tagName) || o(e)) && !l(e) ? 0 : e.tabIndex; }, d = function (e, t) { var n = c(e); return n < 0 && t && !l(e) ? 0 : n; }, f = function (e, t) { return e.tabIndex === t.tabIndex ? e.documentOrder - t.documentOrder : e.tabIndex - t.tabIndex; }, p = function (e) { return "INPUT" === e.tagName; }, h = function (e, t) { for (var n = 0; n < e.length; n++)
        if (e[n].checked && e[n].form === t)
            return e[n]; }, g = function (e) { if (!e.name)
        return true; var t, n = e.form || i(e), r = function (e) { return n.querySelectorAll('input[type="radio"][name="' + e + '"]'); }; if ("u" > typeof window && undefined !== window.CSS && "function" == typeof window.CSS.escape)
        t = r(window.CSS.escape(e.name));
    else
        try {
            t = r(e.name);
        }
        catch (e) {
            console.error("Looks like you have a radio button with a name attribute containing invalid CSS selector characters and need the CSS.escape polyfill: %s", e.message);
            return false;
        } var s = h(t, e.form); return !s || s === e; }, v = function (e) { return p(e) && "radio" === e.type && !g(e); }, m = function (e) { var t, n, r, s, o, a, u, l = e && i(e), c = null == (t = l) ? undefined : t.host, d = false; if (l && l !== e)
        for (d = !!(null != (n = c) && null != (r = n.ownerDocument) && r.contains(c) || null != e && null != (s = e.ownerDocument) && s.contains(e)); !d && c;)
            d = !!(null != (a = c = null == (o = l = i(c)) ? undefined : o.host) && null != (u = a.ownerDocument) && u.contains(c)); return d; }, b = function (e) { var t = e.getBoundingClientRect(), n = t.width, r = t.height; return 0 === n && 0 === r; }, E = function (e, t) { var n = t.displayCheck, s = t.getShadowRoot; if ("full-native" === n && "checkVisibility" in e)
        return !e.checkVisibility({ checkOpacity: false, opacityProperty: false, contentVisibilityAuto: true, visibilityProperty: true, checkVisibilityCSS: true }); if ("hidden" === getComputedStyle(e).visibility)
        return true; var o = r.call(e, "details>summary:first-of-type") ? e.parentElement : e; if (r.call(o, "details:not([open]) *"))
        return true; if (n && "full" !== n && "full-native" !== n && "legacy-full" !== n) {
        if ("non-zero-area" === n)
            return b(e);
    }
    else {
        if ("function" == typeof s) {
            for (var a = e; e;) {
                var u = e.parentElement, l = i(e);
                if (u && !u.shadowRoot && true === s(u))
                    return b(e);
                e = e.assignedSlot ? e.assignedSlot : u || l === e.ownerDocument ? u : l.host;
            }
            e = a;
        }
        if (m(e))
            return !e.getClientRects().length;
        if ("legacy-full" !== n)
            return true;
    } return false; }, y = function (e) { if (/^(INPUT|BUTTON|SELECT|TEXTAREA)$/.test(e.tagName))
        for (var t = e.parentElement; t;) {
            if ("FIELDSET" === t.tagName && t.disabled) {
                for (var n = 0; n < t.children.length; n++) {
                    var i = t.children.item(n);
                    if ("LEGEND" === i.tagName)
                        return !!r.call(t, "fieldset[disabled] *") || !i.contains(e);
                }
                return true;
            }
            t = t.parentElement;
        } return false; }, S = function (e, t) { return !(t.disabled || p(t) && "hidden" === t.type || E(t, e) || "DETAILS" === t.tagName && Array.prototype.slice.apply(t.children).some(function (e) { return "SUMMARY" === e.tagName; }) || y(t)); }, T = function (e, t) { return !(v(t) || 0 > c(t)) && !!S(e, t); }, w = function (e) { var t = parseInt(e.getAttribute("tabindex"), 10); return !!isNaN(t) || !!(t >= 0); }, C = function (e) { var t = [], n = []; e.forEach(function (e, r) { var i = !!e.scopeParent, s = i ? e.scopeParent : e, o = d(s, i), a = i ? C(e.candidates) : s; 0 === o ? i ? t.push.apply(t, a) : t.push(s) : n.push({ documentOrder: r, tabIndex: o, item: e, isScope: i, content: a }); }); return n.sort(f).reduce(function (e, t) { t.isScope ? e.push.apply(e, t.content) : e.push(t.content); return e; }, []).concat(t); };
    e.s(["focusable", 0, function (e, t) { return (t = t || {}).getShadowRoot ? u([e], t.includeContainer, { filter: S.bind(null, t), flatten: true, getShadowRoot: t.getShadowRoot }) : a(e, t.includeContainer, S.bind(null, t)); }, "isTabbable", 0, function (e, n) { if (n = n || {}, !e)
            throw Error("No node provided"); return false !== r.call(e, t) && T(n, e); }, "tabbable", 0, function (e, t) { return C((t = t || {}).getShadowRoot ? u([e], t.includeContainer, { filter: T.bind(null, t), flatten: false, getShadowRoot: t.getShadowRoot, shadowRootFilter: w }) : a(e, t.includeContainer, T.bind(null, t))); }]);
};
