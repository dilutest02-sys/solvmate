// Chunk: 0_wxg5v1a5x6z.js
// Module IDs: 733373
const moduleFactory = (e, t, n) => {
    Object.defineProperty(n, "__esModule", { value: true });
    var r, i = e.r(130197), a = e.r(231931), o = i && "object" == typeof i && "default" in i ? i : { default: i };
    function s(e) {
        var t = e || l(), n = i.useState(t), r = n[0], a = n[1];
        i.useEffect(function () {
            if ("u" > typeof window && "matchMedia" in window) {
                var t = function () { a(e || l()); }, n = window.matchMedia("screen and (resolution: " + r + "dppx)");
                n.hasOwnProperty("addEventListener") ? n.addEventListener("change", t) : n.addListener(t);
                return function () { n.hasOwnProperty("removeEventListener") ? n.removeEventListener("change", t) : n.removeListener(t); };
            }
        }, [r, e]);
        return r;
    }
    function l() { return Math.min(Math.max(1, "u" > typeof window && "number" == typeof window.devicePixelRatio ? window.devicePixelRatio : 1), 3); }
    var u = function () { function e() { } var t = e.prototype; t.observe = function () { }; t.unobserve = function () { }; t.disconnect = function () { }; return e; }(), c = globalThis.ResizeObserver || u, d = undefined !== globalThis.ResizeObserver, h = !d, f = { useDevicePixelRatio: true, fitCanvasToArtboardHeight: false, useOffscreenRenderer: true, shouldResizeCanvasToContainer: true };
    function p(e) { return Object.assign({}, f, e); }
    function m(e, t) {
        try {
            t();
        }
        catch (t) {
            console.warn("[Rive] " + e + " threw while cleaning up Rive; contained. ", t);
        }
    }
    function v(e) {
        var t, n, r, a, o, l, u, f = e.riveLoaded, m = undefined !== f && f, v = e.canvasElem, b = e.containerRef, g = e.options, y = e.onCanvasHasResized, w = e.artboardBounds, _ = p(undefined === g ? {} : g), S = i.useState({ height: 0, width: 0 }), C = S[0], A = C.height, E = C.width, I = S[1], M = i.useState({ height: 0, width: 0 }), R = M[0], x = R.height, F = R.width, P = M[1], k = i.useState(true), T = k[0], L = k[1], O = _.fitCanvasToArtboardHeight, B = _.shouldResizeCanvasToContainer, j = _.useDevicePixelRatio, D = _.customDevicePixelRatio, V = (undefined === (t = B) && (t = true), r = (n = i.useState({ width: 0, height: 0 }))[0], a = n[1], i.useEffect(function () {
            if ("u" > typeof window && t) {
                var e = function () { a({ width: window.innerWidth, height: window.innerHeight }); };
                h && (e(), window.addEventListener("resize", e));
                return function () { return window.removeEventListener("resize", e); };
            }
        }, []), u = i.useRef(new c((o = function (e) {
            if (d) {
                a({ width: e[e.length - 1].contentRect.width, height: e[e.length - 1].contentRect.height });
            }
        }, l = 0, function () {
            for (var e = this, t = arguments.length, n = Array(t), r = 0; r < t; r++)
                n[r] = arguments[r];
            clearTimeout(l);
            l = window.setTimeout(function () { return o.apply(e, n); }, 0);
        }))), i.useEffect(function () {
            var e = u.current;
            if (!t)
                return void e.disconnect();
            var n = b.current;
            b.current && d && e.observe(b.current);
            return function () {
                e.disconnect();
                if (n && d) {
                    e.unobserve(n);
                }
            };
        }, [b, u]), r), N = s(D), U = null != w ? w : {}, W = U.maxX, G = U.maxY, z = i.useCallback(function () { var e, t, n, r, i = null != (e = null == (n = b.current) ? undefined : n.clientWidth) ? e : 0, a = null != (t = null == (r = b.current) ? undefined : r.clientHeight) ? t : 0; return O && w ? { width: i, height: w.maxY / w.maxX * i } : { width: i, height: a }; }, [b, O, W, G]);
        i.useEffect(function () {
            if (B && b.current && m) {
                var e = z(), t = e.width, n = e.height, r = false;
                if (v) {
                    var i = t !== E || n !== A;
                    if (_.fitCanvasToArtboardHeight && i && (b.current.style.height = n + "px", r = true), _.useDevicePixelRatio) {
                        var a = t * N !== F || n * N !== x;
                        if (i || a) {
                            var o = N * t, s = N * n;
                            v.width = o;
                            v.height = s;
                            v.style.width = t + "px";
                            v.style.height = n + "px";
                            P({ width: o, height: s });
                            r = true;
                        }
                    }
                    else
                        i && (v.width = t, v.height = n, P({ width: t, height: n }), r = true);
                    I({ width: t, height: n });
                }
                if (y && (T || r) && y) {
                    y();
                }
                if (T) {
                    L(false);
                }
            }
        }, [v, b, V, N, z, T, L, x, F, A, E, y, B, O, j, m]);
        i.useEffect(function () { P({ width: 0, height: 0 }); }, [v]);
    }
    var b = function () { function e() { } var t = e.prototype; t.observe = function () { }; t.unobserve = function () { }; t.disconnect = function () { }; return e; }(), g = globalThis.IntersectionObserver || b, y = function () {
        function e() {
            var e = this;
            this.elementsMap = new Map;
            this.onObserved = function (t) {
                t.forEach(function (t) {
                    var n = e.elementsMap.get(t.target);
                    if (n) {
                        n(t);
                    }
                });
            };
            this.observer = new g(this.onObserved);
        }
        var t = e.prototype;
        t.registerCallback = function (e, t) { this.observer.observe(e); this.elementsMap.set(e, t); };
        t.removeCallback = function (e) { this.observer.unobserve(e); this.elementsMap.delete(e); };
        return e;
    }(), w = function () { r || (r = new y); return r; };
    function _() {
        return (_ = Object.assign || function (e) {
            for (var t = 1; t < arguments.length; t++) {
                var n = arguments[t];
                for (var r in n)
                    Object.prototype.hasOwnProperty.call(n, r) && (e[r] = n[r]);
            }
            return e;
        }).apply(this, arguments);
    }
    function S(e, t) {
        if (null == e)
            return {};
        var n, r, i = {}, a = Object.getOwnPropertyNames(e);
        for (r = 0; r < a.length; r++)
            n = a[r], !(t.indexOf(n) >= 0) && Object.prototype.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
        return i;
    }
    function C(e) { var t = e.setContainerRef, n = e.setCanvasRef, r = e.className, i = undefined === r ? "" : r, a = e.style, s = e.children, l = S(e, ["setContainerRef", "setCanvasRef", "className", "style", "children"]), u = _({ width: "100%", height: "100%" }, a); return o.default.createElement("div", _({ ref: t, className: i }, !i && { style: u }), o.default.createElement("canvas", _({ ref: n, style: { verticalAlign: "top", width: 0, height: 0 } }, l), s)); }
    function A(e, t) {
        if (undefined === t) {
            (t = {});
        }
        var n, r, l = i.useState(null), u = l[0], c = l[1], d = i.useRef(null), h = i.useRef(null), b = i.useRef(null), g = i.useState(null), y = g[0], A = g[1], E = !!e, I = p(t), M = null != (n = null == e ? undefined : e.useOffscreenRenderer) ? n : t.useOffscreenRenderer, R = !!(null == e ? undefined : e.enableGPUCanvas) || !!(null == e || null == (r = e.riveFile) ? undefined : r.deferredRequested), x = null != M ? M : !R && f.useOffscreenRenderer;
        i.useEffect(function () {
            if (R && x) {
                console.warn("[Rive] GPU Canvas and `useOffscreenRenderer` cannot both be on. A GPU Canvas session records for a single <canvas>, while the offscreen renderer shares one context across every <canvas> on the page. This instance falls back to immediate rendering and GPU Canvas content will not draw — drop the explicit `useOffscreenRenderer: true` to use it.");
            }
        }, [R, x]);
        var F = s(), P = i.useCallback(function () {
            if (y) {
                if (y.layout && y.layout.fit === a.Fit.Layout && u) {
                    var e = F * y.layout.layoutScaleFactor;
                    y.devicePixelRatioUsed = F;
                    y.artboardWidth = (null == u ? undefined : u.width) / e;
                    y.artboardHeight = (null == u ? undefined : u.height) / e;
                }
                y.startRendering();
                y.resizeToCanvas();
            }
        }, [y, F]);
        v({ riveLoaded: !!y, canvasElem: u, containerRef: d, options: I, onCanvasHasResized: P, artboardBounds: null == y ? undefined : y.bounds });
        var k = i.useCallback(function (e) {
            var t = h.current;
            h.current = e;
            if (null === e && t) {
                queueMicrotask(function () {
                    if (h.current !== t) {
                        (t.height = 0, t.width = 0);
                    }
                });
            }
            c(e);
        }, []);
        i.useEffect(function () {
            if (u && e) {
                var t, n = null != y;
                if (null == y) {
                    var r = e.onRiveReady, i = S(e, ["onRiveReady"]);
                    t = new a.Rive(_({}, i, { useOffscreenRenderer: x, canvas: u }));
                    if (null != b.current) {
                        m("replacing a previous instance", function () { return b.current.cleanup(); });
                    }
                    b.current = t;
                    t.on(a.EventType.Load, function () {
                        n = true;
                        if (r) {
                            r(t);
                        }
                        u ? A(t) : m("unmounted before load", function () { return t.cleanup(); });
                    });
                }
                return function () { n || m("teardown before load", function () { return null == t ? undefined : t.cleanup(); }); };
            }
        }, [u, E, y]);
        var T = i.useCallback(function (e) { d.current = e; }, []), L = { observe: i.useCallback(function (e, t) { w().registerCallback(e, t); }, []), unobserve: i.useCallback(function (e) { w().removeCallback(e); }, []) }, O = L.observe, B = L.unobserve;
        i.useEffect(function () {
            var e, t = false, n = function () {
                if (u && t) {
                    var e = u.getBoundingClientRect();
                    if (e.width > 0 && e.height > 0 && e.top < (window.innerHeight || document.documentElement.clientHeight) && e.bottom > 0 && e.left < (window.innerWidth || document.documentElement.clientWidth) && e.right > 0) {
                        (null == y || y.startRendering(), t = false);
                    }
                }
            };
            u && false !== I.shouldUseIntersectionObserver && O(u, function (r) { r.isIntersecting ? y && y.startRendering() : y && y.stopRendering(); t = !r.isIntersecting; clearTimeout(e); r.isIntersecting || 0 !== r.boundingClientRect.width || (e = setTimeout(n, 10)); });
            return function () {
                clearTimeout(e);
                if (u) {
                    B(u);
                }
            };
        }, [O, B, y, u, I.shouldUseIntersectionObserver]);
        i.useEffect(function () {
            return function () {
                if (y) {
                    (m("unmount", function () { return y.cleanup(); }), A(null));
                }
            };
        }, [y, u]);
        i.useEffect(function () {
            return function () {
                if (null != b.current) {
                    m("final unmount", function () { return b.current.cleanup(); });
                }
            };
        }, []);
        var j = null == e ? undefined : e.animations;
        i.useEffect(function () {
            if (y && j) {
                (y.isPlaying ? (y.stop(y.animationNames), y.play(j)) : y.isPaused && (y.stop(y.animationNames), y.pause(j)));
            }
        }, [j, y]);
        var D = i.useCallback(function (e) { return o.default.createElement(C, _({ setContainerRef: T, setCanvasRef: k }, e)); }, [k, T]);
        return { canvas: u, container: d.current, setCanvasRef: k, setContainerRef: T, rive: y, RiveComponent: D };
    }
    function E() {
        return (E = Object.assign || function (e) {
            for (var t = 1; t < arguments.length; t++) {
                var n = arguments[t];
                for (var r in n)
                    Object.prototype.hasOwnProperty.call(n, r) && (e[r] = n[r]);
            }
            return e;
        }).apply(this, arguments);
    }
    var I = new WeakSet;
    function M(e) { I.has(e) || (I.add(e), queueMicrotask(function () { I.delete(e); e.bind(); })); }
    function R(e, t) { var n = t.name, r = t.useNew, i = t.instance; return undefined !== i ? i : e ? null != n ? e.instanceByName(n) || null : r ? (null == e.instance ? undefined : e.instance.call(e)) || null : (null == e.defaultInstance ? undefined : e.defaultInstance.call(e)) || null : null; }
    function x() {
        return (x = Object.assign || function (e) {
            for (var t = 1; t < arguments.length; t++) {
                var n = arguments[t];
                for (var r in n)
                    Object.prototype.hasOwnProperty.call(n, r) && (e[r] = n[r]);
            }
            return e;
        }).apply(this, arguments);
    }
    function F(e, t, n) {
        var r = i.useState(null), a = r[0], o = r[1], s = i.useState(n.defaultValue), l = s[0], u = s[1], c = i.useState(null), d = c[0], h = c[1], f = i.useRef(null), p = i.useRef(e), m = i.useRef(n);
        i.useEffect(function () { m.current = n; }, [n]);
        var v = i.useCallback(function () {
            var e = f.current, t = p.current, n = m.current;
            if (!e || !t)
                return o(null), u(n.defaultValue), h(null), function () { };
            var r = n.getProperty(e, t);
            if (r) {
                o(r);
                u(n.getValue(r));
                if (n.getExtendedData) {
                    h(n.getExtendedData(r));
                }
                var i = function () {
                    u(n.getValue(r));
                    if (n.getExtendedData) {
                        h(n.getExtendedData(r));
                    }
                    if (n.onPropertyEvent) {
                        n.onPropertyEvent();
                    }
                };
                r.on(i);
                return function () { r.off(i); };
            }
            return function () { };
        }, []);
        i.useEffect(function () { f.current = t; p.current = e; return v(); }, [t, e, v]);
        var b = i.useCallback(function (e) {
            if (a && f.current === t)
                try {
                    e(a);
                    if (m.current.getExtendedData) {
                        h(m.current.getExtendedData(a));
                    }
                    return;
                }
                catch (e) { }
            if (f.current)
                try {
                    var n = m.current.getProperty(f.current, p.current);
                    if (n) {
                        (o(n), e(n), m.current.getExtendedData && h(m.current.getExtendedData(n)));
                    }
                }
                catch (e) { }
        }, [a, t]), g = i.useMemo(function () { return m.current.buildPropertyOperations(b); }, [b]), y = x({ value: l }, g);
        n.getExtendedData && (y.extendedData = d);
        return y;
    }
    function P(e, t, n, r, i, a, o) {
        try {
            var s = e[a](o), l = s.value;
        }
        catch (e) {
            n(e);
            return;
        }
        s.done ? t(l) : Promise.resolve(l).then(r, i);
    }
    n.default = function (e) {
        var t = e.src, n = e.artboard, r = e.stateMachine, i = e.animations, a = e.stateMachines, s = e.layout, l = e.useOffscreenRenderer, u = e.enableGPUCanvas, c = e.shouldDisableRiveListeners, d = e.shouldResizeCanvasToContainer, h = e.automaticallyHandleEvents, f = e.children, p = function (e, t) {
            if (null == e)
                return {};
            var n, r, i = {}, a = Object.getOwnPropertyNames(e);
            for (r = 0; r < a.length; r++)
                !(t.indexOf(n = a[r]) >= 0) && Object.prototype.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
            return i;
        }(e, ["src", "artboard", "stateMachine", "animations", "stateMachines", "layout", "useOffscreenRenderer", "enableGPUCanvas", "shouldDisableRiveListeners", "shouldResizeCanvasToContainer", "automaticallyHandleEvents", "children"]), m = A({ src: t, artboard: n, stateMachine: r, animations: i, layout: s, stateMachines: a, autoplay: true, shouldDisableRiveListeners: undefined !== c && c, automaticallyHandleEvents: undefined !== h && h, enableGPUCanvas: u }, E({ shouldResizeCanvasToContainer: undefined === d || d }, undefined !== l && { useOffscreenRenderer: l })).RiveComponent;
        return o.default.createElement(m, p, f);
    };
    n.useGlobalViewModelInstance = function (e, t, n) {
        var r = null != n ? n : {}, a = r.instanceName, o = r.useNew, s = undefined !== o && o, l = r.instance, u = r.rive, c = i.useState(null), d = c[0], h = c[1];
        i.useEffect(function () {
            var n = R(e, { name: a, useNew: s, instance: l });
            h(n);
            if (u && t && n && u.setGlobalViewModelInstance(t, n)) {
                M(u);
            }
        }, [e, t, a, s, l, u]);
        return d;
    };
    n.useResizeCanvas = v;
    n.useRive = A;
    n.useRiveFile = function (e) {
        var t = i.useState(null), n = t[0], r = t[1], o = i.useState("idle"), s = o[0], l = o[1];
        i.useEffect(function () {
            var t, n = null;
            (t = function () {
                return function (e, t) {
                    var n, r, i, a = { label: 0, sent: function () {
                            if (1 & i[0])
                                throw i[1];
                            return i[1];
                        }, trys: [], ops: [] }, o = Object.create(("function" == typeof Iterator ? Iterator : Object).prototype), s = Object.defineProperty;
                    s(o, "next", { value: l(0) });
                    s(o, "throw", { value: l(1) });
                    s(o, "return", { value: l(2) });
                    "function" == typeof Symbol && s(o, Symbol.iterator, { value: function () { return this; } });
                    return o;
                    function l(s) {
                        return function (l) {
                            var u = [s, l];
                            if (n)
                                throw TypeError("Generator is already executing.");
                            for (; o && (o = 0, u[0] && (a = 0)), a;)
                                try {
                                    if (n = 1, r && (i = 2 & u[0] ? r.return : u[0] ? r.throw || ((i = r.return) && i.call(r), 0) : r.next) && !(i = i.call(r, u[1])).done)
                                        return i;
                                    switch ((r = 0, i && (u = [2 & u[0], i.value]), u[0])) {
                                        case 0:
                                        case 1:
                                            i = u;
                                            break;
                                        case 4: return a.label++, { value: u[1], done: false };
                                        case 5:
                                            a.label++, r = u[1], u = [0];
                                            continue;
                                        case 7:
                                            u = a.ops.pop(), a.trys.pop();
                                            continue;
                                        default:
                                            if (!(i = (i = a.trys).length > 0 && i[i.length - 1]) && (6 === u[0] || 2 === u[0])) {
                                                a = 0;
                                                continue;
                                            }
                                            if (3 === u[0] && (!i || u[1] > i[0] && u[1] < i[3])) {
                                                a.label = u[1];
                                                break;
                                            }
                                            if (6 === u[0] && a.label < i[1]) {
                                                a.label = i[1];
                                                i = u;
                                                break;
                                            }
                                            if (i && a.label < i[2]) {
                                                a.label = i[2];
                                                a.ops.push(u);
                                                break;
                                            }
                                            i[2] && a.ops.pop(), a.trys.pop();
                                            continue;
                                    }
                                    u = t.call(e, a);
                                }
                                catch (e) {
                                    u = [6, e];
                                    r = 0;
                                }
                                finally {
                                    n = i = 0;
                                }
                            if (5 & u[0])
                                throw u[1];
                            return { value: u[0] ? u[1] : undefined, done: true };
                        };
                    }
                }(this, function (t) {
                    try {
                        l("loading");
                        (n = new a.RiveFile(e)).init();
                        n.on(a.EventType.Load, function () { null == n || n.getInstance(); r(n); l("success"); });
                        n.on(a.EventType.LoadError, function () { l("failed"); });
                        r(n);
                    }
                    catch (e) {
                        console.error(e);
                        l("failed");
                    }
                    return [2];
                });
            }, function () { var e = this, n = arguments; return new Promise(function (r, i) { var a = t.apply(e, n); function o(e) { P(a, r, i, o, s, "next", e); } function s(e) { P(a, r, i, o, s, "throw", e); } o(undefined); }); })();
            return function () { m("RiveFile unmount", function () { return null == n ? undefined : n.cleanup(); }); };
        }, [e.src, e.buffer, e.enableGPUCanvas]);
        return { riveFile: n, status: s };
    };
    n.useStateMachineInput = function (e, t, n, r) {
        var o = i.useState(null), s = o[0], l = o[1];
        i.useEffect(function () {
            var i = function () {
                if (e && t && n || l(null), e && t && n) {
                    var i = e.stateMachineInputs(t);
                    if (i) {
                        var a = i.find(function (e) { return e.name === n; });
                        if (undefined !== r && a) {
                            (a.value = r);
                        }
                        l(a || null);
                    }
                }
                else
                    l(null);
            };
            i();
            if (e) {
                e.on(a.EventType.Load, function () { i(); });
            }
        }, [e]);
        return s;
    };
    n.useViewModel = function (e, t) {
        var n = null != t ? t : {}, r = n.name, o = n.useDefault, s = i.useState(null), l = s[0], u = s[1];
        i.useEffect(function () {
            var t = function () { e ? u(null != r ? (null == e.viewModelByName ? undefined : e.viewModelByName.call(e, r)) || null : e.defaultViewModel() || null) : u(null); };
            t();
            e && e.on(a.EventType.Load, t);
            return function () {
                if (e) {
                    e.off(a.EventType.Load, t);
                }
            };
        }, [e, r, undefined !== o && o]);
        return l;
    };
    n.useViewModelInstance = function (e, t) {
        var n = null != t ? t : {}, r = n.name, a = n.useDefault, o = n.useNew, s = undefined !== o && o, l = n.rive, u = i.useState(null), c = u[0], d = u[1];
        i.useEffect(function () {
            if (!e)
                return void d(null);
            var t = R(e, { name: r, useNew: s });
            d(t);
            if (l && t && l.viewModelInstance !== t) {
                (l.setViewModelInstance(t), M(l));
            }
        }, [e, r, undefined !== a && a, s, l]);
        return c;
    };
    n.useViewModelInstanceArtboard = function (e, t) { return { setValue: F(e, t, { getProperty: i.useCallback(function (e, t) { return e.artboard(t); }, []), getValue: i.useCallback(function () { }, []), defaultValue: null, buildPropertyOperations: i.useCallback(function (e) { return { setValue: function (t) { e(function (e) { e.value = t; }); } }; }, []) }).setValue }; };
    n.useViewModelInstanceBoolean = function (e, t) { var n = F(e, t, { getProperty: i.useCallback(function (e, t) { return e.boolean(t); }, []), getValue: i.useCallback(function (e) { return e.value; }, []), defaultValue: null, buildPropertyOperations: i.useCallback(function (e) { return { setValue: function (t) { e(function (e) { e.value = t; }); } }; }, []) }); return { value: n.value, setValue: n.setValue }; };
    n.useViewModelInstanceColor = function (e, t) { var n = F(e, t, { getProperty: i.useCallback(function (e, t) { return e.color(t); }, []), getValue: i.useCallback(function (e) { return e.value; }, []), defaultValue: null, buildPropertyOperations: i.useCallback(function (e) { return { setValue: function (t) { e(function (e) { e.value = t; }); }, setRgb: function (t, n, r) { e(function (e) { e.rgb(t, n, r); }); }, setRgba: function (t, n, r, i) { e(function (e) { e.rgba(t, n, r, i); }); }, setAlpha: function (t) { e(function (e) { e.alpha(t); }); }, setOpacity: function (t) { e(function (e) { e.opacity(t); }); } }; }, []) }); return { value: n.value, setValue: n.setValue, setRgb: n.setRgb, setRgba: n.setRgba, setAlpha: n.setAlpha, setOpacity: n.setOpacity }; };
    n.useViewModelInstanceEnum = function (e, t) { var n = F(e, t, { getProperty: i.useCallback(function (e, t) { return e.enum(t); }, []), getValue: i.useCallback(function (e) { return e.value; }, []), defaultValue: null, getExtendedData: i.useCallback(function (e) { return e.values; }, []), buildPropertyOperations: i.useCallback(function (e) { return { setValue: function (t) { e(function (e) { e.value = t; }); } }; }, []) }); return { value: n.value, values: n.extendedData || [], setValue: n.setValue }; };
    n.useViewModelInstanceFont = function (e, t) { return { setValue: F(e, t, { getProperty: i.useCallback(function (e, t) { return e.font(t); }, []), getValue: i.useCallback(function () { }, []), defaultValue: null, buildPropertyOperations: i.useCallback(function (e) { return { setValue: function (t) { e(function (e) { e.value = t; }); } }; }, []) }).setValue }; };
    n.useViewModelInstanceImage = function (e, t) { return { setValue: F(e, t, { getProperty: i.useCallback(function (e, t) { return e.image(t); }, []), getValue: i.useCallback(function () { }, []), defaultValue: null, buildPropertyOperations: i.useCallback(function (e) { return { setValue: function (t) { e(function (e) { e.value = t; }); } }; }, []) }).setValue }; };
    n.useViewModelInstanceList = function (e, t) { var n, r = i.useState(0)[1], a = F(e, t, { getProperty: i.useCallback(function (e, t) { return e.list(t); }, []), getValue: i.useCallback(function (e) { return e.length; }, []), defaultValue: null, onPropertyEvent: function () { r(function (e) { return e + 1; }); }, buildPropertyOperations: i.useCallback(function (e) { return { addInstance: function (t) { e(function (e) { return e.addInstance(t); }); }, addInstanceAt: function (t, n) { var r = false; e(function (e) { r = e.addInstanceAt(t, n); }); return r; }, removeInstance: function (t) { e(function (e) { return e.removeInstance(t); }); }, removeInstanceAt: function (t) { e(function (e) { return e.removeInstanceAt(t); }); }, getInstanceAt: function (t) { var n = null; e(function (e) { n = e.instanceAt(t); }); return n; }, swap: function (t, n) { e(function (e) { return e.swap(t, n); }); } }; }, []) }); return { length: null != (n = a.value) ? n : 0, addInstance: a.addInstance, addInstanceAt: a.addInstanceAt, removeInstance: a.removeInstance, removeInstanceAt: a.removeInstanceAt, getInstanceAt: a.getInstanceAt, swap: a.swap }; };
    n.useViewModelInstanceNumber = function (e, t) { var n = F(e, t, { getProperty: i.useCallback(function (e, t) { return e.number(t); }, []), getValue: i.useCallback(function (e) { return e.value; }, []), defaultValue: null, buildPropertyOperations: i.useCallback(function (e) { return { setValue: function (t) { e(function (e) { e.value = t; }); } }; }, []) }); return { value: n.value, setValue: n.setValue }; };
    n.useViewModelInstanceString = function (e, t) { var n = F(e, t, { getProperty: i.useCallback(function (e, t) { return e.string(t); }, []), getValue: i.useCallback(function (e) { return e.value; }, []), defaultValue: null, buildPropertyOperations: i.useCallback(function (e) { return { setValue: function (t) { e(function (e) { e.value = t; }); } }; }, []) }); return { value: n.value, setValue: n.setValue }; };
    n.useViewModelInstanceTrigger = function (e, t, n) { var r = (null != n ? n : {}).onTrigger; return { trigger: F(e, t, { getProperty: i.useCallback(function (e, t) { return e.trigger(t); }, []), getValue: i.useCallback(function () { }, []), defaultValue: null, onPropertyEvent: r, buildPropertyOperations: i.useCallback(function (e) { return { trigger: function () { e(function (e) { e.trigger(); }); } }; }, []) }).trigger }; };
    Object.keys(a).forEach(function (e) { "default" === e || n.hasOwnProperty(e) || Object.defineProperty(n, e, { enumerable: true, get: function () { return a[e]; } }); });
};
