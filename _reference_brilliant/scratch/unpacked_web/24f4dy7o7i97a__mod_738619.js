// Chunk: 24f4dy7o7i97a.js
// Module IDs: 738619
const moduleFactory = t => {
    "use strict";
    var e = t.i(130197), a = t.i(179215);
    function r(t) { let [a, r] = (0, e.useState)(!!t), n = (0, e.useCallback)(() => { r(true); }, []), o = (0, e.useCallback)(() => { r(false); }, []), s = (0, e.useCallback)(() => { r(t => !t); }, []); return { value: a, setValue: r, setTrue: n, setFalse: o, toggle: s }; }
    var n = "u" > typeof window ? e.useLayoutEffect : e.useEffect;
    function o(t, a, r, o) { let s = (0, e.useRef)(a); n(() => { s.current = a; }, [a]); (0, e.useEffect)(() => { let e = (null == r ? undefined : r.current) ?? window; if (!(e && e.addEventListener))
        return; let a = t => { s.current(t); }; e.addEventListener(t, a, o); return () => { e.removeEventListener(t, a, o); }; }, [t, r, o]); }
    function s(t) { let a = (0, e.useRef)(() => { throw Error("Cannot call an event handler while rendering."); }); n(() => { a.current = t; }, [t]); return (0, e.useCallback)((...t) => a.current(...t), [a]); }
    var i = "u" < typeof window, l = "u" < typeof window;
    function d(t, r = 500, n) { var o; let s, i = (0, e.useRef)(); o = () => { if (i.current) {
        i.current.cancel();
    } }; (s = (0, e.useRef)(o)).current = o; (0, e.useEffect)(() => () => { s.current(); }, []); let l = (0, e.useMemo)(() => { let e = (0, a.default)(t, r, n), o = (...t) => e(...t); o.cancel = () => { e.cancel(); }; o.isPending = () => !!i.current; o.flush = () => e.flush(); return o; }, [t, r, n]); (0, e.useEffect)(() => { i.current = (0, a.default)(t, r, n); }, [t, r, n]); return l; }
    var u = "u" < typeof window;
    t.s(["useBoolean", 0, r, "useCountdown", 0, function (t) { var a, o; let s, i, l, d, u, c = false; "seconds" in t ? (console.warn("[useCountdown:DEPRECATED] new interface is already available (see https://usehooks-ts.com/react-hook/use-countdown), the old version will retire on usehooks-ts@3."), c = true, i = t.seconds, l = t.interval, d = t.isIncrement) : { countStart: i, intervalMs: l, isIncrement: d, countStop: u } = t; l = l ?? 1e3; d = d ?? false; u = u ?? 0; let { count: f, increment: m, decrement: p, reset: g } = function (t) { let [a, r] = (0, e.useState)(t ?? 0); return { count: a, increment: () => { r(t => t + 1); }, decrement: () => { r(t => t - 1); }, reset: () => { r(t ?? 0); }, setCount: r }; }(i), { value: h, setTrue: v, setFalse: y } = r(false), b = () => { y(); g(); }; a = (0, e.useCallback)(() => { f === u ? y() : d ? m() : p(); }, [f, u, p, m, d, y]); o = h ? l : null; s = (0, e.useRef)(a); n(() => { s.current = a; }, [a]); (0, e.useEffect)(() => { if (null === o)
            return; let t = setInterval(() => { s.current(); }, o); return () => { clearInterval(t); }; }, [o]); return c ? [f, { start: v, stop: y, reset: b }] : [f, { startCountdown: v, stopCountdown: y, resetCountdown: b }]; }, "useDebounceCallback", 0, d, "useDebounceValue", 0, function (t, a, r) { let n = (null == r ? undefined : r.equalityFn) ?? ((t, e) => t === e), o = t instanceof Function ? t() : t, [s, i] = (0, e.useState)(o), l = (0, e.useRef)(o), u = d(i, a, r); n(l.current, o) || (u(o), l.current = o); return [s, u]; }, "useEventCallback", 0, s, "useEventListener", 0, o, "useFetch", 0, function (t, a) { let r = (0, e.useRef)({}), n = (0, e.useRef)(false), o = { error: undefined, data: undefined }, [s, i] = (0, e.useReducer)((t, e) => { switch (e.type) {
            case "loading": return { ...o };
            case "fetched": return { ...o, data: e.payload };
            case "error": return { ...o, error: e.payload };
            default: return t;
        } }, o); (0, e.useEffect)(() => { if (t)
            return n.current = false, (async () => { i({ type: "loading" }); let e = r.current[t]; if (e)
                return i({ type: "fetched", payload: e }); try {
                let e = await fetch(t, a);
                if (!e.ok)
                    throw Error(e.statusText);
                let o = await e.json();
                if (r.current[t] = o, n.current)
                    return;
                i({ type: "fetched", payload: o });
            }
            catch (t) {
                if (n.current)
                    return;
                i({ type: "error", payload: t });
            } })(), () => { n.current = true; }; }, [t]); return s; }, "useIntersectionObserver", 0, function (t, a) { var r; let n = "current" in t, o = n ? a : t, { threshold: s = 0, root: i = null, rootMargin: l = "0%", freezeOnceVisible: d = false, initialIsIntersecting: u = false } = o ?? {}, [c, f] = (0, e.useState)(null), m = n ? t.current : c, [p, g] = (0, e.useState)(() => ({ isIntersecting: u, entry: undefined })), h = (0, e.useRef)(); h.current = null == o ? undefined : o.onChange; let v = (null == (r = p.entry) ? undefined : r.isIntersecting) && d; (0, e.useEffect)(() => { let t; if (!m || !("IntersectionObserver" in window) || v)
            return; let e = new IntersectionObserver(a => { let r = Array.isArray(e.thresholds) ? e.thresholds : [e.thresholds]; a.forEach(e => { let a = e.isIntersecting && r.some(t => e.intersectionRatio >= t); g({ isIntersecting: a, entry: e }); if (h.current) {
            h.current(a, e);
        } if (a && d && t) {
            (t(), t = undefined);
        } }); }, { threshold: s, root: i, rootMargin: l }); e.observe(m); return () => { e.disconnect(); }; }, [m, JSON.stringify(s), i, l, v, d]); let y = (0, e.useRef)(null); if ((0, e.useEffect)(() => { var t; m || null == (t = p.entry) || !t.target || d || v || y.current === p.entry.target || (y.current = p.entry.target, g({ isIntersecting: u, entry: undefined })); }, [m, p.entry, d, v, u]), n)
            return p.entry; let b = [f, !!p.isIntersecting, p.entry]; b.ref = b[0]; b.isIntersecting = b[1]; b.entry = b[2]; return b; }, "useIsClient", 0, function () { let [t, a] = (0, e.useState)(false); (0, e.useEffect)(() => { a(true); }, []); return t; }, "useIsomorphicLayoutEffect", 0, n, "useLocalStorage", 0, function (t, a, r = {}) { let { initializeWithValue: n = true } = r, l = (0, e.useCallback)(t => r.serializer ? r.serializer(t) : JSON.stringify(t), [r]), d = (0, e.useCallback)(t => { let e; if (r.deserializer)
            return r.deserializer(t); if ("undefined" === t)
            return; let n = a instanceof Function ? a() : a; try {
            e = JSON.parse(t);
        }
        catch (t) {
            console.error("Error parsing JSON:", t);
            return n;
        } return e; }, [r, a]), u = (0, e.useCallback)(() => { let e = a instanceof Function ? a() : a; if (i)
            return e; try {
            let a = window.localStorage.getItem(t);
            return a ? d(a) : e;
        }
        catch (a) {
            console.warn(`Error reading localStorage key \u201C${t}\u201D:`, a);
            return e;
        } }, [a, t, d]), [c, f] = (0, e.useState)(() => n ? u() : a instanceof Function ? a() : a), m = s(e => { if (i) {
            console.warn(`Tried setting localStorage key \u201C${t}\u201D even though environment is not a client`);
        } try {
            let a = e instanceof Function ? e(u()) : e;
            window.localStorage.setItem(t, l(a));
            f(a);
            window.dispatchEvent(new StorageEvent("local-storage", { key: t }));
        }
        catch (e) {
            console.warn(`Error setting localStorage key \u201C${t}\u201D:`, e);
        } }); (0, e.useEffect)(() => { f(u()); }, [t]); let p = (0, e.useCallback)(e => { null != e && e.key && e.key !== t || f(u()); }, [t, u]); o("storage", p); o("local-storage", p); return [c, m]; }, "useMediaQuery", 0, function (t, a) { let r = "boolean" == typeof a ? a : (null == a ? undefined : a.defaultValue) ?? false, o = "boolean" == typeof a ? undefined : (null == a ? undefined : a.initializeWithValue) ?? undefined, s = t => l ? r : window.matchMedia(t).matches, [i, d] = (0, e.useState)(() => o ? s(t) : r); function u() { d(s(t)); } n(() => { let e = window.matchMedia(t); u(); e.addListener ? e.addListener(u) : e.addEventListener("change", u); return () => { e.removeListener ? e.removeListener(u) : e.removeEventListener("change", u); }; }, [t]); return i; }, "useWindowSize", 0, function (t = {}) { let { initializeWithValue: a = true } = t; if (u) {
            (a = false);
        } let [r, s] = (0, e.useState)(() => a ? { width: window.innerWidth, height: window.innerHeight } : { width: undefined, height: undefined }), i = d(s, null == t ? undefined : t.debounceDelay); function l() { ((null == t ? undefined : t.debounceDelay) ? i : s)({ width: window.innerWidth, height: window.innerHeight }); } o("resize", l); n(() => { l(); }, []); return r; }]);
};
