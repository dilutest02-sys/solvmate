// Chunk: 04eumcijw9z_l.js
// Module IDs: 842663
const moduleFactory = e => {
    "use strict";
    var t = e.i(473832), n = e.i(269925), r = e.i(82876), i = e.i(563126), s = e.i(601727);
    e.s(["useAnimationsFinished", 0, function (e, o = false, a = true) { let u = (0, n.useAnimationFrame)(); return (0, r.useStableCallback)((n, r = null) => { function l() { t.flushSync(n); } u.cancel(); let c = (0, i.resolveRef)(e); if (null != c)
            if ("function" != typeof c.getAnimations || globalThis.BASE_UI_ANIMATIONS_DISABLED)
                n();
            else {
                function d() { Promise.all(c.getAnimations().map(e => e.finished)).then(() => { r?.aborted || l(); }).catch(() => { let e = c.getAnimations(); if (a) {
                    if (r?.aborted)
                        return;
                    l();
                }
                else
                    e.length > 0 && e.some(e => e.pending || "finished" !== e.playState) && d(); }); }
                if (o)
                    return void function () { let e = s.TransitionStatusDataAttributes.startingStyle; if (!c.hasAttribute(e))
                        return u.request(d); let t = new MutationObserver(() => { c.hasAttribute(e) || (t.disconnect(), d()); }); t.observe(c, { attributes: true, attributeFilter: [e] }); r?.addEventListener("abort", () => t.disconnect(), { once: true }); }();
                u.request(d);
            } }); }]);
};
