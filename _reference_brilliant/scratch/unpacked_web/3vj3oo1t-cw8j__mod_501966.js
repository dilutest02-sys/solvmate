// Chunk: 3vj3oo1t-cw8j.js
// Module IDs: 501966
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    e.s(["useScrollShadows", 0, (e, { observe: r = "firstChild" } = {}) => { let [a, n] = (0, t.useState)(false), [i, l] = (0, t.useState)(false); (0, t.useEffect)(() => { let t = e.current; if (!t)
            return; let a = () => { let e = window.getComputedStyle(t), { overflowY: r } = e; if ("visible" === r || "clip" === r) {
            let r = parseFloat(e.maxHeight);
            if (Number.isNaN(r) || t.clientHeight >= r - 1) {
                n(false);
                l(false);
                return;
            }
        } n(t.scrollTop > 0); l(t.scrollHeight - t.scrollTop - t.clientHeight > 1); }; a(); t.addEventListener("scroll", a, { passive: true }); let i = new ResizeObserver(a); i.observe(t); "allChildren" === r ? [...t.children].forEach(e => i.observe(e)) : t.firstElementChild && i.observe(t.firstElementChild); return () => { t.removeEventListener("scroll", a); i.disconnect(); }; }, [e, r]); return { resetScrollPosition: (0, t.useCallback)(() => { e.current?.scrollTo(0, 0); }, [e]), showFooterShadow: i, showHeaderShadow: a }; }]);
};
