// Chunk: 3vj3oo1t-cw8j.js
// Module IDs: 961296
const moduleFactory = e => {
    "use strict";
    e.s([], 229856);
    e.i(229856);
    var t, r, a, n = e.i(130197), i = e.i(874972), l = e.i(779476), s = e.i(82876), o = e.i(544741), u = e.i(341218), d = e.i(921624), c = e.i(566030);
    let p = n.createContext(undefined);
    function m() { let e = n.useContext(p); if (undefined === e)
        throw Error((0, c.default)(64)); return e; }
    let y = ((t = {}).activationDirection = "data-activation-direction", t.orientation = "data-orientation", t), f = { tabActivationDirection: e => ({ [y.activationDirection]: e }) };
    var g = e.i(566806);
    let h = n.forwardRef(function (e, t) { let { className: r, defaultValue: a = 0, onValueChange: c, orientation: m = "horizontal", render: y, value: h, ...v } = e, C = (0, d.useDirection)(), b = Object.hasOwn(e, "defaultValue"), w = n.useRef([]), [x, M] = n.useState(() => new Map), [F, T] = (0, i.useControlled)({ controlled: h, default: a, name: "Tabs", state: "value" }), I = undefined !== h, [_, A] = n.useState(() => new Map), [P, S] = n.useState("none"), E = (0, s.useStableCallback)((e, t) => { c?.(e, t); t.isCanceled || (T(e), S(t.activationDirection)); }), D = (0, s.useStableCallback)((e, t) => { M(r => { if (r.get(e) === t)
        return r; let a = new Map(r); a.set(e, t); return a; }); }), k = (0, s.useStableCallback)((e, t) => { M(r => { if (!r.has(e) || r.get(e) !== t)
        return r; let a = new Map(r); a.delete(e); return a; }); }), j = n.useCallback(e => x.get(e), [x]), L = n.useCallback(e => { for (let t of _.values())
        if (e === t?.value)
            return t?.id; }, [_]), R = n.useCallback(e => { if (undefined === e)
        return null; for (let [t, r] of _.entries())
        if (null != r && e === (r.value ?? r.index))
            return t; return null; }, [_]), B = n.useMemo(() => ({ direction: C, getTabElementBySelectedValue: R, getTabIdByPanelValue: L, getTabPanelIdByValue: j, onValueChange: E, orientation: m, registerMountedTabPanel: D, setTabMap: A, unregisterMountedTabPanel: k, tabActivationDirection: P, value: F }), [C, R, L, j, E, m, D, A, k, P, F]), q = n.useMemo(() => { for (let e of _.values())
        if (null != e && e.value === F)
            return e; }, [_, F]), O = n.useMemo(() => { for (let e of _.values())
        if (null != e && !e.disabled)
            return e.value; }, [_]); (0, l.useIsoLayoutEffect)(() => { if (I || 0 === _.size)
        return; let e = q?.disabled, t = null == q && null !== F; if (b && e && F === a || !e && !t)
        return; let r = O ?? null; if (F !== r) {
        (T(r), S("none"));
    } }, [a, O, b, I, q, S, T, _, F]); let N = (0, o.useRenderElement)("div", e, { state: { orientation: m, tabActivationDirection: P }, ref: t, props: v, stateAttributesMapping: f }); return (0, g.jsx)(p.Provider, { value: B, children: (0, g.jsx)(u.CompositeList, { elementsRef: w, children: N }) }); });
    var v = e.i(327123), C = e.i(873821), b = e.i(719402), w = e.i(255371), x = e.i(750260);
    let M = n.createContext(undefined);
    function F() { let e = n.useContext(M); if (undefined === e)
        throw Error((0, c.default)(65)); return e; }
    var T = e.i(667908), I = e.i(553123), _ = e.i(338124);
    let A = n.forwardRef(function (e, t) { let { className: r, disabled: a = false, render: i, value: s, id: u, nativeButton: d = true, ...c } = e, { value: p, getTabPanelIdByValue: y, orientation: f } = m(), { activateOnFocus: g, highlightedTabIndex: h, onTabActivation: M, setHighlightedTabIndex: A, tabsListElement: P } = F(), S = (0, C.useBaseUiId)(u), E = n.useMemo(() => ({ disabled: a, id: S, value: s }), [a, S, s]), { compositeProps: D, compositeRef: k, index: j } = (0, x.useCompositeItem)({ metadata: E }), L = s === p, R = n.useRef(false); (0, l.useIsoLayoutEffect)(() => { if (R.current) {
        R.current = false;
        return;
    } if (L && j > -1 && h !== j) {
        if (null != P) {
            let e = (0, _.activeElement)((0, v.ownerDocument)(P));
            if (e && (0, _.contains)(P, e))
                return;
        }
        a || A(j);
    } }, [L, j, h, A, a, P]); let { getButtonProps: B, buttonRef: q } = (0, b.useButton)({ disabled: a, native: d, focusableWhenDisabled: true }), O = y(s), N = n.useRef(false), U = n.useRef(false); return (0, o.useRenderElement)("button", e, { state: { disabled: a, active: L, orientation: f }, ref: [t, q, k], props: [D, { role: "tab", "aria-controls": O, "aria-selected": L, id: S, onClick: function (e) { L || a || M(s, (0, T.createChangeEventDetails)(I.REASONS.none, e.nativeEvent, undefined, { activationDirection: "none" })); }, onFocus: function (e) { L || (j > -1 && !a && A(j), !a && g && (!N.current || N.current && U.current) && M(s, (0, T.createChangeEventDetails)(I.REASONS.none, e.nativeEvent, undefined, { activationDirection: "none" }))); }, onPointerDown: function (e) { L || a || (N.current = true, e.button && 0 !== e.button || (U.current = true, (0, v.ownerDocument)(e.currentTarget).addEventListener("pointerup", function () { N.current = false; U.current = false; }, { once: true }))); }, [w.ACTIVE_COMPOSITE_ITEM]: L ? "" : undefined, onKeyDownCapture() { R.current = true; } }, c, B] }); });
    var P = e.i(769111), S = e.i(989768);
    let E = ((r = {}).activeTabLeft = "--active-tab-left", r.activeTabRight = "--active-tab-right", r.activeTabTop = "--active-tab-top", r.activeTabBottom = "--active-tab-bottom", r.activeTabWidth = "--active-tab-width", r.activeTabHeight = "--active-tab-height", r);
    var D = e.i(484931);
    let k = { ...f, activeTabPosition: () => null, activeTabSize: () => null }, j = n.forwardRef(function (e, t) { let { className: r, render: a, renderBeforeHydration: i = false, ...l } = e, { nonce: s } = (0, D.useCSPContext)(), { getTabElementBySelectedValue: u, orientation: d, tabActivationDirection: c, value: p } = m(), { tabsListElement: y } = F(), [f, h] = n.useState(false), { value: v } = m(); (0, P.useOnMount)(() => h(true)); let C = function () { let [, e] = n.useState({}); return n.useCallback(() => { e({}); }, []); }(); n.useEffect(() => { if (null != p && null != y && "u" > typeof ResizeObserver) {
        let e = new ResizeObserver(C);
        e.observe(y);
        return () => { e.disconnect(); };
    } }, [p, y, C]); let b = 0, w = 0, x = 0, M = 0, T = 0, I = 0, _ = false; if (null != p && null != y) {
        let e = u(p);
        if (_ = true, null != e) {
            let { width: t, height: r } = (0, S.getCssDimensions)(e), { width: a, height: n } = (0, S.getCssDimensions)(y), i = e.getBoundingClientRect(), l = y.getBoundingClientRect(), s = a > 0 ? l.width / a : 1, o = n > 0 ? l.height / n : 1;
            if (Math.abs(s) > Number.EPSILON && Math.abs(o) > Number.EPSILON) {
                let e = i.left - l.left, t = i.top - l.top;
                b = e / s + y.scrollLeft - y.clientLeft;
                x = t / o + y.scrollTop - y.clientTop;
            }
            else
                b = e.offsetLeft, x = e.offsetTop;
            T = t;
            I = r;
            w = y.scrollWidth - b - T;
            M = y.scrollHeight - x - I;
        }
    } let A = n.useMemo(() => _ ? { left: b, right: w, top: x, bottom: M } : null, [b, w, x, M, _]), j = n.useMemo(() => _ ? { width: T, height: I } : null, [T, I, _]), L = n.useMemo(() => { if (_)
        return { [E.activeTabLeft]: `${b}px`, [E.activeTabRight]: `${w}px`, [E.activeTabTop]: `${x}px`, [E.activeTabBottom]: `${M}px`, [E.activeTabWidth]: `${T}px`, [E.activeTabHeight]: `${I}px` }; }, [b, w, x, M, T, I, _]), R = _ && T > 0 && I > 0, B = (0, o.useRenderElement)("span", e, { state: { orientation: d, activeTabPosition: A, activeTabSize: j, tabActivationDirection: c }, ref: t, props: [{ role: "presentation", style: L, hidden: !R }, l, { suppressHydrationWarning: true }], stateAttributesMapping: k }); return null == v ? null : (0, g.jsxs)(n.Fragment, { children: [B, !f && i && (0, g.jsx)("script", { nonce: s, dangerouslySetInnerHTML: { __html: '!function(){const t=document.currentScript.previousElementSibling;if(!t)return;const e=t.closest(\'[role="tablist"]\');if(!e)return;const i=e.querySelector("[data-active]");if(!i)return;if(0===i.offsetWidth||0===e.offsetWidth)return;let o=0,n=0,h=0,l=0,r=0,f=0;function s(t){const e=getComputedStyle(t);let i=parseFloat(e.width)||0,o=parseFloat(e.height)||0;return(Math.round(i)!==t.offsetWidth||Math.round(o)!==t.offsetHeight)&&(i=t.offsetWidth,o=t.offsetHeight),{width:i,height:o}}if(null!=i&&null!=e){const{width:t,height:c}=s(i),{width:u,height:d}=s(e),a=i.getBoundingClientRect(),g=e.getBoundingClientRect(),p=u>0?g.width/u:1,b=d>0?g.height/d:1;if(Math.abs(p)>Number.EPSILON&&Math.abs(b)>Number.EPSILON){const t=a.left-g.left,i=a.top-g.top;o=t/p+e.scrollLeft-e.clientLeft,h=i/b+e.scrollTop-e.clientTop}else o=i.offsetLeft,h=i.offsetTop;r=t,f=c,n=e.scrollWidth-o-r,l=e.scrollHeight-h-f}function c(e,i){t.style.setProperty(`--active-tab-${e}`,`${i}px`)}c("left",o),c("right",n),c("top",h),c("bottom",l),c("width",r),c("height",f),r>0&&f>0&&t.removeAttribute("hidden")}();' }, suppressHydrationWarning: true })] }); });
    var L = e.i(165045), R = e.i(601727), B = e.i(979373), q = e.i(850771), O = e.i(619531);
    let N = ((a = {}).index = "data-index", a.activationDirection = "data-activation-direction", a.orientation = "data-orientation", a.hidden = "data-hidden", a), U = { ...f, ...R.transitionStatusMapping }, z = n.forwardRef(function (e, t) { let { className: r, value: a, render: i, keepMounted: s = false, ...u } = e, { value: d, getTabIdByPanelValue: c, orientation: p, tabActivationDirection: y, registerMountedTabPanel: f, unregisterMountedTabPanel: g } = m(), h = (0, C.useBaseUiId)(), v = n.useMemo(() => ({ id: h, value: a }), [h, a]), { ref: b, index: w } = (0, O.useCompositeListItem)({ metadata: v }), x = a === d, { mounted: M, transitionStatus: F, setMounted: T } = (0, q.useTransitionStatus)(x), I = !M, _ = c(a), A = n.useRef(null), P = (0, o.useRenderElement)("div", e, { state: { hidden: I, orientation: p, tabActivationDirection: y, transitionStatus: F }, ref: [t, b, A], props: [{ "aria-labelledby": _, hidden: I, id: h, role: "tabpanel", tabIndex: x ? 0 : -1, inert: (0, L.inertValue)(!x), [N.index]: w }, u], stateAttributesMapping: U }); return ((0, B.useOpenChangeComplete)({ open: x, ref: A, onComplete() { x || T(false); } }), (0, l.useIsoLayoutEffect)(() => { if ((!I || s) && null != h)
        return f(a, h), () => { g(a, h); }; }, [I, s, a, h, f, g]), s || M) ? P : null; });
    var H = e.i(751010), G = e.i(387592);
    let Z = n.forwardRef(function (e, t) { let { activateOnFocus: r = false, className: a, loopFocus: i = true, render: o, ...u } = e, { getTabElementBySelectedValue: d, onValueChange: c, orientation: p, value: y, setTabMap: h, tabActivationDirection: v } = m(), [C, b] = n.useState(0), [w, x] = n.useState(null), F = function (e, t, r, a) { let [i, s] = n.useState(null); (0, l.useIsoLayoutEffect)(() => { if (null == e || null == r)
        return void s(null); let n = a(e); if (null == n)
        return void s(null); let { left: i, top: l } = Y(n, r); s("horizontal" === t ? i : l); }, [t, a, r, e]); return n.useCallback(n => { if (n === e)
        return "none"; if (null == n)
        return s(null), "none"; if (null != n && null != r) {
        let e = a(n);
        if (null != e) {
            let { left: a, top: n } = Y(e, r);
            if (null == i)
                return s("horizontal" === t ? a : n), "none";
            if ("horizontal" === t) {
                if (a < i)
                    return s(a), "left";
                if (a > i)
                    return s(a), "right";
            }
            else if (n < i)
                return s(n), "up";
            else if (n > i)
                return s(n), "down";
        }
    } return "none"; }, [a, t, i, r, e]); }(y, p, w, d), T = (0, s.useStableCallback)((e, t) => { if (e !== y) {
        (t.activationDirection = F(e), c(e, t));
    } }), I = n.useMemo(() => ({ activateOnFocus: r, highlightedTabIndex: C, onTabActivation: T, setHighlightedTabIndex: b, tabsListElement: w, value: y }), [r, C, T, b, w, y]); return (0, g.jsx)(M.Provider, { value: I, children: (0, g.jsx)(H.CompositeRoot, { render: o, className: a, state: { orientation: p, tabActivationDirection: v }, refs: [t, x], props: [{ "aria-orientation": "vertical" === p ? "vertical" : undefined, role: "tablist" }, u], stateAttributesMapping: f, highlightedIndex: C, enableHomeAndEndKeys: true, loopFocus: i, orientation: p, onHighlightedIndexChange: b, onMapChange: h, disabledIndices: G.EMPTY_ARRAY }) }); });
    function Y(e, t) { let { left: r, top: a } = e.getBoundingClientRect(), { left: n, top: i } = t.getBoundingClientRect(); return { left: r - n, top: a - i }; }
    e.s(["Indicator", 0, j, "List", 0, Z, "Panel", 0, z, "Root", 0, h, "Tab", 0, A], 681652);
    var W = e.i(681652);
    e.s(["Tabs", 0, W], 961296);
};
