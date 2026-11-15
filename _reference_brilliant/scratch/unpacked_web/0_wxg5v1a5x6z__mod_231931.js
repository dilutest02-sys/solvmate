// Chunk: 0_wxg5v1a5x6z.js
// Module IDs: 231931
const moduleFactory = (e, t, n) => { e.e; t.exports = (() => {
    "use strict";
    var e, t, n, r, i, a, o, s, l, u, c, d, h, f, p, m, v, b, g, y, w, _, S, C, A, E, I, M, R, x, F, P, k, T, L, O, B, j, D, V, N, U, W, G, z, H, $, X, Y, q, K, Q, J, Z, ee, et, en, er, ei, ea, eo, es, el, eu, ec, ed, eh, ef, ep, em, ev, eb, eg, ey, ew, e_, eS, eC, eA, eE = [, (e, t, n) => { n.r(t); n.d(t, { Animation: () => r.Animation }); var r = n(2); }, (e, t, n) => { n.r(t); n.d(t, { Animation: () => r }); var r = function () { function e(e, t, n, r) { this.animation = e; this.artboard = t; this.playing = r; this.loopCount = 0; this.scrubTo = null; this.instance = new n.LinearAnimationInstance(e, t); } Object.defineProperty(e.prototype, "name", { get: function () { return this.animation.name; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "time", { get: function () { return this.instance.time; }, set: function (e) { this.instance.time = e; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "loopValue", { get: function () { return this.animation.loopValue; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "needsScrub", { get: function () { return null !== this.scrubTo; }, enumerable: false, configurable: true }); e.prototype.advance = function (e) { null === this.scrubTo ? this.instance.advance(e) : (this.instance.time = 0, this.instance.advance(this.scrubTo), this.scrubTo = null); }; e.prototype.apply = function (e) { this.instance.apply(e); }; e.prototype.cleanup = function () { this.instance.delete(); }; return e; }(); }, (e, t, n) => { n.r(t); n.d(t, { RuntimeLoader: () => o }); var r = n(4), i = n(5), a = function () { return (a = Object.assign || function (e) { for (var t, n = 1, r = arguments.length; n < r; n++)
            for (var i in t = arguments[n])
                Object.prototype.hasOwnProperty.call(t, i) && (e[i] = t[i]); return e; }).apply(this, arguments); }, o = function () { function e() { } e.notifyError = function (t) { var n; for (e.isLoading = false; e.errorCallbackQueue.length > 0;)
            null == (n = e.errorCallbackQueue.shift()) || n(t); e.callBackQueue = []; }; e.loadRuntime = function () { var t = e.wasmURL, n = e.wasmBinary; if (e.enablePerfMarks) {
            performance.mark("rive:wasm-init:start");
        } r.default(a({ locateFile: function () { return t; } }, n ? { wasmBinary: n } : {})).then(function (t) { var n; for (e.enablePerfMarks && (performance.mark("rive:wasm-init:end"), performance.measure("rive:wasm-init", "rive:wasm-init:start", "rive:wasm-init:end")), e.runtime = t, e.errorCallbackQueue = []; e.callBackQueue.length > 0;)
            null == (n = e.callBackQueue.shift()) || n(e.runtime); }).catch(function (n) { var r = { message: (null == n ? undefined : n.message) || "Unknown error", type: (null == n ? undefined : n.name) || "Error", wasmError: n instanceof WebAssembly.CompileError || n instanceof WebAssembly.RuntimeError, originalError: n }; console.debug("Rive WASM load error details:", r); var i = e.wasmFallbackURL, a = null !== i && t.toLowerCase() === i.toLowerCase(); if (null === i || a) {
            var o = a ? "the configured WASM URL or its fallback (".concat(i, ")") : t, s = ["Could not load Rive WASM file from ".concat(o, "."), "Possible reasons:\n- Network connection is down\n- WebAssembly is not supported in this environment\n- The WASM file is corrupted or incompatible\n\nError details:", "- Type: ".concat(r.type), "- Message: ".concat(r.message), "- WebAssembly-specific error: ".concat(r.wasmError), "\nTo resolve, you may need to:\n1. Check your network connection\n2. Set a new WASM source via RuntimeLoader.setWasmUrl()\n3. Call RuntimeLoader.awaitInstance() again"].join("\n");
            console.error(s);
            e.notifyError(Error(s));
        }
        else
            console.warn("Failed to load WASM from ".concat(t, " (").concat(r.message, "), trying fallback URL: ").concat(i)), e.wasmBinary = null, e.setWasmUrl(i), e.loadRuntime(); }); }; e.getInstance = function (t, n) { e.isLoading || (e.isLoading = true, e.loadRuntime()); e.runtime ? t(e.runtime) : (e.callBackQueue.push(t), n && e.errorCallbackQueue.push(n)); }; e.awaitInstance = function () { return new Promise(function (t, n) { return e.getInstance(t, n); }); }; e.setWasmUrl = function (t) { e.wasmURL = t; }; e.getWasmUrl = function () { return e.wasmURL; }; e.setWasmFallbackUrl = function (t) { e.wasmFallbackURL = t; }; e.getWasmFallbackUrl = function () { return e.wasmFallbackURL; }; e.setWasmBinary = function (t) { if (t instanceof ArrayBuffer || null === t) {
            e.wasmBinary = t;
            return;
        } console.error("setWasmBinary expects an ArrayBuffer or null"); }; e.getWasmBinary = function () { return e.wasmBinary; }; e.isLoading = false; e.callBackQueue = []; e.wasmURL = "https://unpkg.com/".concat(i.name, "@").concat(i.version, "/rive.wasm"); e.wasmFallbackURL = "https://cdn.jsdelivr.net/npm/".concat(i.name, "@").concat(i.version, "/rive_fallback.wasm"); e.wasmBinary = null; e.errorCallbackQueue = []; e.enablePerfMarks = false; return e; }(); }, (e, t, n) => { var r; n.r(t); n.d(t, { default: () => i }); let i = (r = globalThis.document?.currentScript?.src, async function (e = {}) { let t, n; var i, a = !!globalThis.window, o = !!globalThis.WorkerGlobalScope; function s() { function e(e) { let a = r; n = t = 0; r = new Map; a.forEach(t => { try {
            t(e);
        }
        catch (e) {
            console.error(e);
        } }); this.hb(); if (i) {
            i.Kb();
        } } let t = 0, n = 0, r = new Map, i = null, a = null; this.requestAnimationFrame = function (i) { t ||= requestAnimationFrame(e.bind(this)); let a = ++n; r.set(a, i); return a; }; this.cancelAnimationFrame = function (e) { r.delete(e); if (t && 0 == r.size) {
            (cancelAnimationFrame(t), t = 0);
        } }; this.Gb = function (e) { if (a) {
            (document.body.remove(a), a = null);
        } e || ((a = document.createElement("div")).style.backgroundColor = "black", a.style.position = "fixed", a.style.right = 0, a.style.top = 0, a.style.color = "white", a.style.padding = "4px", a.innerHTML = "RIVE FPS", e = function (e) { a.innerHTML = "RIVE FPS " + e.toFixed(1); }, document.body.appendChild(a)); i = new function () { let t = 0, n = 0; this.Kb = function () { var r = performance.now(); n ? (++t, 1e3 < (r -= n) && (e(1e3 * t / r), t = n = 0)) : (n = r, t = 0); }; }; }; this.hb = function () { }; } function l() { console.assert(true); let e = new Map, t = -1 / 0; this.push = function (n) { n = n + 255 >> 8; e.has(n) && clearTimeout(e.get(n)); e.set(n, setTimeout(function () { e.delete(n); 0 == e.length ? t = -1 / 0 : n == t && console.assert((t = Math.max(...e.keys())) < n); }, 1e3)); return (t = Math.max(n, t)) << 8; }; } let u = e.onRuntimeInitialized; e.onRuntimeInitialized = function () { if (u) {
            u();
        } let t = e.decodeAudio; e.decodeAudio = function (e, n, r = null) { n(e = t(e, r ?? null)); }; let n = e.decodeFont; e.decodeFont = function (e, t, r = null) { t(e = n(e, r ?? null)); }; let r = e.FileAsset.prototype.decode; e.FileAsset.prototype.decode = function (e, t) { return r.call(this, e, t ?? null); }; let i = e.setFallbackFontCb; e.setFallbackFontCallback = "function" == typeof i ? function (e) { i(e); } : function () { console.warn("Module.setFallbackFontCallback called, but text support is not enabled in this build."); }; let a = e.FileAssetLoader; e.ptrToAsset = t => { let n = e.ptrToFileAsset(t); return n.isImage ? e.ptrToImageAsset(t) : n.isFont ? e.ptrToFontAsset(t) : n.isAudio ? e.ptrToAudioAsset(t) : n; }; e.CustomFileAssetLoader = a.extend("CustomFileAssetLoader", { __construct: function ({ loadContents: e }) { this.__parent.__construct.call(this); this.vb = e; }, loadContents: function (t, n) { t = e.ptrToAsset(t); return this.vb(t, n); } }); e.CDNFileAssetLoader = a.extend("CDNFileAssetLoader", { __construct: function (e) { this.__parent.__construct.call(this); this.yb = e ?? null; }, loadContents: function (t) { var n, r, i; let a = e.ptrToAsset(t); if ("" === (t = a.cdnUuid))
                return false; let o = this.yb ?? null; n = a.cdnBaseUrl + "/" + t; r = e => { a.decode(new Uint8Array(e.response), o); }; (i = new XMLHttpRequest).responseType = "arraybuffer"; i.onreadystatechange = function () { if (4 == i.readyState && 200 == i.status) {
                r(i);
            } }; i.open("GET", n, true); i.send(null); return true; } }); e.FallbackFileAssetLoader = a.extend("FallbackFileAssetLoader", { __construct: function () { this.__parent.__construct.call(this); this.bb = []; }, addLoader: function (e) { this.bb.push(e); }, loadContents: function (e, t) { for (let n of this.bb)
                if (n.loadContents(e, t))
                    return true; return false; } }); let o = e.computeAlignment; e.computeAlignment = function (e, t, n, r, i = 1) { return o.call(this, e, t, n, r, i); }; }; let c = e.onRuntimeInitialized; e.onRuntimeInitialized = function () { function t(e) { this.G = e; this.ub = e.getContext("2d"); this.Wa = i; this.T = []; this.ja = 0; this.clear = function () { console.assert(0 == this.ja); this.T = []; a.delete(this); }; this.save = function () { ++this.ja; this.T.push(i.save.bind(i)); }; this.restore = function () { if (0 < this.ja) {
            (this.T.push(i.restore.bind(i)), --this.ja);
        } }; this.transform = function (e) { this.T.push(i.transform.bind(i, e)); }; this.align = function (e, t, n, r, a = 1) { this.T.push(i.align.bind(i, e, t, n, r, a)); }; this.flush = function () { console.assert(0 == this.ja); a.add(this); i.Va || r(); }; this.bindContext = function () { let e = this.Wa; if (e && e.ba) {
            t5(e.ba);
        } }; this.delete = function () { }; } function n(e, t = false) { var r = { alpha: true, depth: t, stencil: t, antialias: t, premultipliedAlpha: true, preserveDrawingBuffer: 0, powerPreference: "high-performance", failIfMajorPerformanceCaveat: 0, enableExtensionsByDefault: false, explicitSwapControl: 0, renderViaOffscreenBackBuffer: 0 }; if (!(t = e.getContext("webgl2", r)))
            return null; t5(r = t6(t, r)); let i = o(e.width, e.height); i.ba = r; i.G = e; i.Ja = e.width; i.Ia = e.height; i.U = t; i.Ab = function () { if (this.ba) {
            t5(this.ba);
        } }; var a = i.delete; i.delete = function () { this.Ab(); a.call(this); var e = this.ba; if (ty === tQ[e]) {
            (ty = null);
        } if ("object" == typeof JSEvents) {
            JSEvents.Ec(tQ[e].F.canvas);
        } if (tQ[e]?.F.canvas) {
            (tQ[e].F.canvas.tb = undefined);
        } this.ba = this.G = this.Ja = this.Ia = this.U = tQ[e] = null; }; return i; } function r() { if (i) {
            var t = i.xb, n = 0, r = 0, o = 0, s = Array(a.size), l = 0;
            for (var u of a)
                u.fa = Math.min(u.G.width, t), u.ea = Math.min(u.G.height, t), u.Ga = u.ea * u.fa, n = Math.max(n, u.fa), r = Math.max(r, u.ea), o += u.Ga, s[l++] = u;
            if (a.clear(), !(0 >= o)) {
                for (n = 1 << (0 >= n ? 0 : 32 - Math.clz32(n - 1)), r = 1 << (0 >= r ? 0 : 32 - Math.clz32(r - 1)); r * n < o;)
                    n <= r ? n *= 2 : r *= 2;
                for (n = Math.min(n, t), n = Math.min(r, t), s.sort((e, t) => t.Ga - e.Ga), o = new e.DynamicRectanizer(t), u = 0; u < s.length;) {
                    for (o.reset(n, r), l = u; l < s.length; ++l) {
                        var c = s[l], d = o.addRect(c.fa, c.ea);
                        if (0 > d) {
                            console.assert(l > u);
                            break;
                        }
                        c.qa = 65535 & d;
                        c.ra = d >> 16;
                    }
                    for (c = h.push(o.drawWidth()), d = f.push(o.drawHeight()), console.assert(c >= o.drawWidth()), console.assert(d >= o.drawHeight()), console.assert(c <= t), console.assert(d <= t), i.G.width != c && (i.G.width = c), i.G.height != d && (i.G.height = d), i.clear(), c = u; c < l; ++c) {
                        d = s[c];
                        i.saveClipRect(d.qa, d.ra, d.qa + d.fa, d.ra + d.ea);
                        let t = new e.Mat2D;
                        for (let e of (t.xx = d.fa / d.G.width, t.yy = d.ea / d.G.height, t.xy = t.yx = 0, t.tx = d.qa, t.ty = d.ra, i.transform(t), d.T))
                            e();
                        i.restoreClipRect();
                        d.T = [];
                    }
                    for (i.flush(); u < l; ++u)
                        (d = (c = s[u]).ub).globalCompositeOperation = "copy", d.drawImage(i.G, c.qa, c.ra, c.fa, c.ea, 0, 0, c.G.width, c.G.height);
                    u = l;
                }
            }
        } } if (c) {
            c();
        } let i = null, a = new Set, o = e.makeRenderer; e.makeRenderer = function (e, r) { if (!i) {
            function a(e) { var t = document.createElement("canvas"); return (t.width = 1, t.height = 1, i = n(t, e)) ? (i.Va = !!i.U.getExtension("WEBGL_shader_pixel_local_storage"), i.xb = Math.min(i.U.getParameter(i.U.MAX_RENDERBUFFER_SIZE), i.U.getParameter(i.U.MAX_TEXTURE_SIZE)), i.Ha = !i.Va, (e = i.U.getExtension("WEBGL_debug_renderer_info")) && (t = i.U.getParameter(e.UNMASKED_RENDERER_WEBGL), i.U.getParameter(e.UNMASKED_VENDOR_WEBGL).includes("Google") && t.includes("ANGLE Metal Renderer") && (i.Ha = false)), i) : null; }
            if (!(i = a(true)))
                throw "Unable to create WebGL context, your environment may not support WebGL. Try out @rive-app/canvas as an alternative.";
            i.Ha || (i = a(false));
        } return r ? new t(e) : n(e, i.Ha); }; let u = e.Artboard.prototype.delete; e.Artboard.prototype.delete = function () { this.zb = true; u.call(this); }; let d = e.Artboard.prototype.draw; e.Artboard.prototype.draw = function (e) { e.T ? e.T.push(() => { this.zb || d.call(this, e.Wa); }) : d.call(this, e); }; let h = new l, f = new l, p = new s; e.requestAnimationFrame = p.requestAnimationFrame.bind(p); e.cancelAnimationFrame = p.cancelAnimationFrame.bind(p); e.enableFPSCounter = p.Gb.bind(p); p.hb = r; e.resolveAnimationFrame = r; let m = e.load; e.load = function (t, n, r = true, i = null) { let a = new e.FallbackFileAssetLoader; undefined !== n && a.addLoader(n); r && (n = new e.CDNFileAssetLoader(i), a.addLoader(n)); return Promise.resolve(m(t, a, i ?? null)); }; let v = e.WebGL2Renderer.prototype.clear; e.WebGL2Renderer.prototype.clear = function () { t5(this.ba); let e = this.G; if ((this.Ja != e.width || this.Ia != e.height)) {
            (this.resize(e.width, e.height), this.Ja = e.width, this.Ia = e.height);
        } v.call(this); }; e.decodeImage = function (t, n, r = null) { n(t = e.decodeWebGL2Image(t, r ?? null)); }; let b = e.Renderer.prototype.align; e.Renderer.prototype.align = function (e, t, n, r, i = 1) { b.call(this, e, t, n, r, i); }; }; var d = "./this.program"; if (o) {
            (r = self.location.href);
        } var h, f, p = ""; if (a || o) {
            try {
                p = new URL(".", r).href;
            }
            catch { }
            if (o) {
                (f = e => { var t = new XMLHttpRequest; t.open("GET", e, false); t.responseType = "arraybuffer"; t.send(null); return new Uint8Array(t.response); });
            }
            h = async (e) => { if (x(e))
                return new Promise((t, n) => { var r = new XMLHttpRequest; r.open("GET", e, true); r.responseType = "arraybuffer"; r.onload = () => { 200 == r.status || 0 == r.status && r.response ? t(r.response) : n(r.status); }; r.onerror = n; r.send(null); }); var t = await fetch(e, { credentials: "same-origin" }); if (t.ok)
                return t.arrayBuffer(); throw Error(t.status + " : " + t.url); };
        } var m, v, b, g, y, w, _, S, C, A, E, I = console.log.bind(console), M = console.error.bind(console), R = false, x = e => e.startsWith("file://"), F = false; function P() { var t = ng.buffer; e.HEAP8 = g = new Int8Array(t); w = new Int16Array(t); e.HEAPU8 = y = new Uint8Array(t); e.HEAPU16 = _ = new Uint16Array(t); e.HEAP32 = S = new Int32Array(t); e.HEAPU32 = C = new Uint32Array(t); e.HEAPF32 = A = new Float32Array(t); E = new Float64Array(t); } function k(t) { throw e.onAbort?.(t), M(t = "Aborted(" + t + ")"), R = true, t = new WebAssembly.RuntimeError(t + ". Build with -sASSERTIONS for more info."), b?.(t), t; } async function T(e) { if (!m)
            try {
                var t = await h(e);
                return new Uint8Array(t);
            }
            catch { } if (e == B && m)
            e = new Uint8Array(m);
        else if (f)
            e = f(e);
        else
            throw "both async and sync fetching of the wasm failed"; return e; } async function L(e, t) { try {
            var n = await T(e);
            return await WebAssembly.instantiate(n, t);
        }
        catch (e) {
            M(`failed to asynchronously prepare wasm: ${e}`);
            k(e);
        } } async function O(e) { if (!m && !x(B))
            try {
                var t = fetch(B, { credentials: "same-origin" });
                return await WebAssembly.instantiateStreaming(t, e);
            }
            catch (e) {
                M(`wasm streaming compile failed: ${e}`);
                M("falling back to ArrayBuffer instantiation");
            } return L(B, e); } var B, j, D, V = t => { for (; 0 < t.length;)
            t.shift()(e); }, N = [], U = [], W = () => { var t = e.preRun.shift(); U.push(t); }, G = () => { var e = S[eO >> 2]; eO += 4; return e; }, z = (e, t) => { for (var n = 0, r = e.length - 1; 0 <= r; r--) {
            var i = e[r];
            "." === i ? e.splice(r, 1) : ".." === i ? (e.splice(r, 1), n++) : n && (e.splice(r, 1), n--);
        } if (t)
            for (; n; n--)
                e.unshift(".."); return e; }, H = e => { var t = "/" === e.charAt(0), n = "/" === e.slice(-1); (e = z(e.split("/").filter(e => !!e), !t).join("/")) || t || (e = "."); e && n && (e += "/"); return (t ? "/" : "") + e; }, $ = e => { var t = /^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/.exec(e).slice(1); return (e = t[0], t = t[1], e || t) ? e + (t &&= t.slice(0, -1)) : "."; }, X = e => { (X = e => crypto.getRandomValues(e))(e); }, Y = globalThis.TextDecoder && new TextDecoder, q = (e, t, n, r) => { if (n = t + n, r)
            return n; for (; e[t] && !(t >= n);)
            ++t; return t; }, K = (e, t = 0, n, r) => { if (16 < (n = q(e, t, n, r)) - t && e.buffer && Y)
            return Y.decode(e.subarray(t, n)); for (r = ""; t < n;) {
            var i = e[t++];
            if (128 & i) {
                var a = 63 & e[t++];
                if (192 == (224 & i))
                    r += String.fromCharCode((31 & i) << 6 | a);
                else {
                    var o = 63 & e[t++];
                    65536 > (i = 224 == (240 & i) ? (15 & i) << 12 | a << 6 | o : (7 & i) << 18 | a << 12 | o << 6 | 63 & e[t++]) ? r += String.fromCharCode(i) : (i -= 65536, r += String.fromCharCode(55296 | i >> 10, 56320 | 1023 & i));
                }
            }
            else
                r += String.fromCharCode(i);
        } return r; }, Q = [], J = e => { for (var t = 0, n = 0; n < e.length; ++n) {
            var r = e.charCodeAt(n);
            127 >= r ? t++ : 2047 >= r ? t += 2 : 55296 <= r && 57343 >= r ? (t += 4, ++n) : t += 3;
        } return t; }, Z = (e, t, n, r) => { if (!(0 < r))
            return 0; var i = n; r = n + r - 1; for (var a = 0; a < e.length; ++a) {
            var o = e.codePointAt(a);
            if (127 >= o) {
                if (n >= r)
                    break;
                t[n++] = o;
            }
            else if (2047 >= o) {
                if (n + 1 >= r)
                    break;
                t[n++] = 192 | o >> 6;
                t[n++] = 128 | 63 & o;
            }
            else if (65535 >= o) {
                if (n + 2 >= r)
                    break;
                t[n++] = 224 | o >> 12;
                t[n++] = 128 | o >> 6 & 63;
                t[n++] = 128 | 63 & o;
            }
            else {
                if (n + 3 >= r)
                    break;
                t[n++] = 240 | o >> 18;
                t[n++] = 128 | o >> 12 & 63;
                t[n++] = 128 | o >> 6 & 63;
                t[n++] = 128 | 63 & o;
                a++;
            }
        } t[n] = 0; return n - i; }, ee = []; function et(e, t) { var n, r; ee[e] = { input: [], output: [], X: t }; n = e; r = en; ea[n] = { i: r }; } var en = { open(e) { var t = ee[e.node.Da]; if (!t)
                throw new eh(43); e.s = t; e.seekable = false; }, close(e) { e.s.X.sa(e.s); }, sa(e) { e.s.X.sa(e.s); }, read(e, t, n, r) { if (!e.s || !e.s.X.ab)
                throw new eh(60); for (var i = 0, a = 0; a < r; a++) {
                try {
                    var o = e.s.X.ab(e.s);
                }
                catch (e) {
                    throw new eh(29);
                }
                if (undefined === o && 0 === i)
                    throw new eh(6);
                if (null == o)
                    break;
                i++;
                t[n + a] = o;
            } i && (e.node.ca = Date.now()); return i; }, write(e, t, n, r) { if (!e.s || !e.s.X.Ra)
                throw new eh(60); try {
                for (var i = 0; i < r; i++)
                    e.s.X.Ra(e.s, t[n + i]);
            }
            catch (e) {
                throw new eh(29);
            } r && (e.node.M = e.node.I = Date.now()); return i; } }, er = { P: null, W: () => er.createNode(null, "/", 16895, 0), createNode(e, t, n, r) { if (24576 == (61440 & n) || 4096 == (61440 & n))
                throw new eh(63); er.P || (er.P = { dir: { node: { $: er.l.$, S: er.l.S, la: er.l.la, Aa: er.l.Aa, mb: er.l.mb, rb: er.l.rb, ob: er.l.ob, Ta: er.l.Ta, Fa: er.l.Fa }, stream: { O: er.i.O } }, file: { node: { $: er.l.$, S: er.l.S }, stream: { O: er.i.O, read: er.i.read, write: er.i.write, eb: er.i.eb, gb: er.i.gb } }, link: { node: { $: er.l.$, S: er.l.S, ma: er.l.ma }, stream: {} }, Xa: { node: { $: er.l.$, S: er.l.S }, stream: eE } }); 16384 == (61440 & (n = eg(e, t, n, r)).mode) ? (n.l = er.P.dir.node, n.i = er.P.dir.stream, n.j = {}) : 32768 == (61440 & n.mode) ? (n.l = er.P.file.node, n.i = er.P.file.stream, n.B = 0, n.j = null) : 40960 == (61440 & n.mode) ? (n.l = er.P.link.node, n.i = er.P.link.stream) : 8192 == (61440 & n.mode) && (n.l = er.P.Xa.node, n.i = er.P.Xa.stream); n.ca = n.M = n.I = Date.now(); e && (e.j[t] = n, e.ca = e.M = e.I = n.ca); return n; }, wc: e => e.j ? e.j.subarray ? e.j.subarray(0, e.B) : new Uint8Array(e.j) : new Uint8Array(0), l: { $(e) { var t = {}; t.sc = 8192 == (61440 & e.mode) ? e.id : 1; t.yc = e.id; t.mode = e.mode; t.Cc = 1; t.uid = 0; t.xc = 0; t.Da = e.Da; 16384 == (61440 & e.mode) ? t.size = 4096 : 32768 == (61440 & e.mode) ? t.size = e.B : 40960 == (61440 & e.mode) ? t.size = e.link.length : t.size = 0; t.ca = new Date(e.ca); t.M = new Date(e.M); t.I = new Date(e.I); t.Bb = 4096; t.mc = Math.ceil(t.size / t.Bb); return t; }, S(e, t) { for (var n of ["mode", "atime", "mtime", "ctime"])
                    null != t[n] && (e[n] = t[n]); if (undefined !== t.size) {
                    (t = t.size, e.B != t && (0 == t ? (e.j = null, e.B = 0) : (n = e.j, e.j = new Uint8Array(t), n && e.j.set(n.subarray(0, Math.min(t, e.B))), e.B = t)));
                } }, la() { throw er.La || (er.La = new eh(44), er.La.stack = "<generic error, no stack>"), er.La; }, Aa: (e, t, n, r) => er.createNode(e, t, n, r), mb(e, t, n) { try {
                    var r = eb(t, n);
                }
                catch (e) { } if (r) {
                    if (16384 == (61440 & e.mode))
                        for (var i in r.j)
                            throw new eh(55);
                    if (el[i = ev(r.parent.id, r.name)] === r)
                        el[i] = r.ha;
                    else
                        for (i = el[i]; i;) {
                            if (i.ha === r) {
                                i.ha = r.ha;
                                break;
                            }
                            i = i.ha;
                        }
                } delete e.parent.j[e.name]; t.j[n] = e; e.name = n; t.I = t.M = e.parent.I = e.parent.M = Date.now(); }, rb(e, t) { delete e.j[t]; e.I = e.M = Date.now(); }, ob(e, t) { var n, r = eb(e, t); for (n in r.j)
                    throw new eh(55); delete e.j[t]; e.I = e.M = Date.now(); }, Ta: e => [".", "..", ...Object.keys(e.j)], Fa: (e, t, n) => ((e = er.createNode(e, t, 41471, 0)).link = n, e), ma(e) { if (40960 != (61440 & e.mode))
                    throw new eh(28); return e.link; } }, i: { read(e, t, n, r, i) { var a = e.node.j; if (i >= e.node.B)
                    return 0; if (8 < (e = Math.min(e.node.B - i, r)) && a.subarray)
                    t.set(a.subarray(i, i + e), n);
                else
                    for (r = 0; r < e; r++)
                        t[n + r] = a[i + r]; return e; }, write(e, t, n, r, i, a) { if (t.buffer === g.buffer && (a = false), !r)
                    return 0; if ((e = e.node).M = e.I = Date.now(), t.subarray && (!e.j || e.j.subarray)) {
                    if (a)
                        return e.j = t.subarray(n, n + r), e.B = r;
                    if (0 === e.B && 0 === i)
                        return e.j = t.slice(n, n + r), e.B = r;
                    if (i + r <= e.B)
                        return e.j.set(t.subarray(n, n + r), i), r;
                } a = i + r; var o = e.j ? e.j.length : 0; if (o >= a || (a = Math.max(a, o * (1048576 > o ? 2 : 1.125) >>> 0), 0 != o && (a = Math.max(a, 256)), o = e.j, e.j = new Uint8Array(a), 0 < e.B && e.j.set(o.subarray(0, e.B), 0)), e.j.subarray && t.subarray)
                    e.j.set(t.subarray(n, n + r), i);
                else
                    for (a = 0; a < r; a++)
                        e.j[i + a] = t[n + a]; e.B = Math.max(e.B, i + r); return r; }, O(e, t, n) { if (1 === n ? t += e.position : 2 === n && 32768 == (61440 & e.node.mode) && (t += e.node.B), 0 > t)
                    throw new eh(28); return t; }, eb(e, t, n, r, i) { if (32768 != (61440 & e.node.mode))
                    throw new eh(43); if (e = e.node.j, 2 & i || !e || e.buffer !== g.buffer)
                    throw r = true, k(), i = undefined, new eh(48); r = false; i = e.byteOffset; return { m: i, lc: r }; }, gb: (e, t, n, r) => (er.i.write(e, t, 0, r, n, false), 0) } }, ei = null, ea = {}, eo = [], es = 1, el = null, eu = false, ec = true, ed = {}, eh = class {
            name = "ErrnoError";
            constructor(e) { this.Y = e; }
        }, ef = class {
            ta = {};
            node = null;
            get flags() { return this.ta.flags; }
            set flags(e) { this.ta.flags = e; }
            get position() { return this.ta.position; }
            set position(e) { this.ta.position = e; }
        }, ep = class {
            l = {};
            i = {};
            Ba = null;
            constructor(e, t, n, r) { e ||= this; this.parent = e; this.W = e.W; this.id = es++; this.name = t; this.mode = n; this.Da = r; this.ca = this.M = this.I = Date.now(); }
            get read() { return 365 == (365 & this.mode); }
            set read(e) { e ? this.mode |= 365 : this.mode &= -366; }
            get write() { return 146 == (146 & this.mode); }
            set write(e) { e ? this.mode |= 146 : this.mode &= -147; }
        }; function em(e, t = {}) { if (!e)
            throw new eh(44); t.Na ?? (t.Na = true); "/" === e.charAt(0) || (e = "//" + e); var n = 0; e: for (; 40 > n; n++) {
            e = e.split("/").filter(e => !!e);
            for (var r = ei, i = "/", a = 0; a < e.length; a++) {
                var o = a === e.length - 1;
                if (o && t.parent)
                    break;
                if ("." !== e[a])
                    if (".." === e[a])
                        if (i = $(i), r === r.parent) {
                            e = i + "/" + e.slice(a + 1).join("/");
                            n--;
                            continue e;
                        }
                        else
                            r = r.parent;
                    else {
                        i = H(i + "/" + e[a]);
                        try {
                            r = eb(r, e[a]);
                        }
                        catch (e) {
                            if (44 === e?.Y && o && t.Zb)
                                return { path: i };
                            throw e;
                        }
                        if (r.Ba && (!o || t.Na) && (r = r.Ba.root), 40960 == (61440 & r.mode) && (!o || t.Ma)) {
                            if (!r.l.ma)
                                throw new eh(52);
                            "/" === (r = r.l.ma(r)).charAt(0) || (r = $(i) + "/" + r);
                            e = r + "/" + e.slice(a + 1).join("/");
                            continue e;
                        }
                    }
            }
            return { path: i, node: r };
        } throw new eh(32); } function ev(e, t) { for (var n = 0, r = 0; r < t.length; r++)
            n = (n << 5) - n + t.charCodeAt(r) | 0; return (e + n >>> 0) % el.length; } function eb(e, t) { var n = 16384 == (61440 & e.mode) ? (n = ew(e, "x")) ? n : 2 * !e.l.la : 54; if (n)
            throw new eh(n); for (n = el[ev(e.id, t)]; n; n = n.ha) {
            var r = n.name;
            if (n.parent.id === e.id && r === t)
                return n;
        } return e.l.la(e, t); } function eg(e, t, n, r) { t = ev((e = new ep(e, t, n, r)).parent.id, e.name); e.ha = el[t]; return el[t] = e; } function ey(e) { var t = ["r", "w", "rw"][3 & e]; 512 & e && (t += "w"); return t; } function ew(e, t) { return ec ? 0 : t.includes("r") && !(292 & e.mode) || t.includes("w") && !(146 & e.mode) || t.includes("x") && !(73 & e.mode) ? 2 : 0; } function e_(e, t) { if (16384 != (61440 & e.mode))
            return 54; try {
            eb(e, t);
            return 20;
        }
        catch (e) { } return ew(e, "wx"); } function eS(e) { if (!(e = eo[e]))
            throw new eh(8); return e; } function eC(e, t = -1) { if (e = Object.assign(new ef, e), -1 == t)
            e: {
                for (t = 0; 4096 >= t; t++)
                    if (!eo[t])
                        break e;
                throw new eh(33);
            } e.Z = t; return eo[t] = e; } function eA(e, t) { var n = undefined, r = n ? null : e; if (!(n ??= e.l.S))
            throw new eh(63); n(r, t); } var eE = { open(e) { e.i = ea[e.node.Da].i; e.i.open?.(e); }, O() { throw new eh(70); } }; function eI(e, t) { var n = "/" === t; if (n && ei)
            throw new eh(10); if (!n && t) {
            var r = em(t, { Na: false });
            if (t = r.path, (r = r.node).Ba)
                throw new eh(10);
            if (16384 != (61440 & r.mode))
                throw new eh(54);
        } t = { type: e, Dc: {}, fb: t, Xb: [] }; (e = e.W(t)).W = t; t.root = e; n ? ei = e : r && (r.Ba = t, r.W && r.W.Xb.push(t)); } function eM(e, t, n) { var r = em(e, { parent: true }).node; if (!(e = e && e.match(/([^\/]+|\/)\/*$/)[1]))
            throw new eh(28); if ("." === e || ".." === e)
            throw new eh(20); var i = e_(r, e); if (i)
            throw new eh(i); if (!r.l.Aa)
            throw new eh(63); return r.l.Aa(r, e, t, n); } function eR(e) { return eM(e, 16895, 0); } function ex(e, t, n) { if (undefined === n) {
            (n = t, t = 438);
        } eM(e, 8192 | t, n); } function eF(e, t) { if (!((...e) => { for (var t = "", n = false, r = e.length - 1; -1 <= r && !n; r--) {
            if ("string" != typeof (n = 0 <= r ? e[r] : "/"))
                throw TypeError("Arguments to path.resolve must be strings");
            if (!n)
                return "";
            t = n + "/" + t;
            n = "/" === n.charAt(0);
        } t = z(t.split("/").filter(e => !!e), !n).join("/"); return (n ? "/" : "") + t || "."; })(e))
            throw new eh(44); var n = em(t, { parent: true }).node; if (!n)
            throw new eh(44); var r = e_(n, t = t && t.match(/([^\/]+|\/)\/*$/)[1]); if (r)
            throw new eh(r); if (!n.l.Fa)
            throw new eh(63); n.l.Fa(n, t, e); } function eP(t, n, r = 438) { if ("" === t)
            throw new eh(44); if ("string" == typeof n) {
            var i = { r: 0, "r+": 2, w: 577, "w+": 578, a: 1089, "a+": 1090 }[n];
            if (undefined === i)
                throw Error(`Unknown file open mode: ${n}`);
            n = i;
        } if (r = 64 & n ? 4095 & r | 32768 : 0, "object" == typeof t)
            i = t;
        else {
            var a = t.endsWith("/");
            i = (t = em(t, { Ma: !(131072 & n), Zb: true })).node;
            t = t.path;
        } var o = false; if (64 & n)
            if (i) {
                if (128 & n)
                    throw new eh(20);
            }
            else {
                if (a)
                    throw new eh(31);
                i = eM(t, 511 | r, 0);
                o = true;
            } if (!i)
            throw new eh(44); if (8192 == (61440 & i.mode) && (n &= -513), 65536 & n && 16384 != (61440 & i.mode))
            throw new eh(54); if (!o && (a = i ? 40960 == (61440 & i.mode) ? 32 : 16384 == (61440 & i.mode) && ("r" !== ey(n) || 576 & n) ? 31 : ew(i, ey(n)) : 44))
            throw new eh(a); if (512 & n && !o) {
            if (16384 == (61440 & (a = "string" == typeof (a = i) ? em(a, { Ma: true }).node : a).mode))
                throw new eh(31);
            if (32768 != (61440 & a.mode))
                throw new eh(28);
            var s = ew(a, "w");
            if (s)
                throw new eh(s);
            eA(a, { size: 0, timestamp: Date.now() });
        } for (n &= -131713, a = i;;) {
            if (a === a.parent) {
                a = a.W.fb;
                var l = l ? "/" !== a[a.length - 1] ? `${a}/${l}` : a + l : a;
                break;
            }
            l = l ? `${a.name}/${l}` : a.name;
            a = a.parent;
        } (l = eC({ node: i, path: l, flags: n, seekable: true, position: 0, i: i.i, fc: [], error: false })).i.open && l.i.open(l); o && (r &= 511, eA(i = "string" == typeof i ? em(i, { Ma: true }).node : i, { mode: 4095 & r | -4096 & i.mode, I: Date.now(), uc: undefined })); !e.logReadFiles || 1 & n || t in ed || (ed[t] = 1); return l; } function ek(e, t, n) { if (null === e.Z)
            throw new eh(8); if (!e.seekable || !e.i.O)
            throw new eh(70); if (0 != n && 1 != n && 2 != n)
            throw new eh(28); e.position = e.i.O(e, t, n); e.fc = []; } function eT(e, t, n) { e = H("/dev/" + e); var r, i = (r = 0, t && (r |= 365), n && (r |= 146), r); eT.cb ?? (eT.cb = 64); var a = eT.cb++ << 8; ea[a] = { i: { open(e) { e.seekable = false; }, close() { if (n?.buffer?.length) {
                    n(10);
                } }, read(e, n, r, i) { for (var a = 0, o = 0; o < i; o++) {
                    try {
                        var s = t();
                    }
                    catch (e) {
                        throw new eh(29);
                    }
                    if (undefined === s && 0 === a)
                        throw new eh(6);
                    if (null == s)
                        break;
                    a++;
                    n[r + o] = s;
                } a && (e.node.ca = Date.now()); return a; }, write(e, t, r, i) { for (var a = 0; a < i; a++)
                    try {
                        n(t[r + a]);
                    }
                    catch (e) {
                        throw new eh(29);
                    } i && (e.node.M = e.node.I = Date.now()); return a; } } }; ex(e, i, a); } var eL = {}, eO = undefined, eB = (e, t) => Object.defineProperty(t, "name", { value: e }), ej = [], eD = [0, 1, , 1, null, 1, true, 1, false, 1], eV = class extends Error {
            constructor(e) { super(e); this.name = "BindingError"; }
        }, eN = e => { if (!e)
            throw new eV(`Cannot use deleted val. handle = ${e}`); return eD[e]; }, eU = e => { switch (e) {
            case undefined: return 2;
            case null: return 4;
            case true: return 6;
            case false: return 8;
            default:
                let t = ej.pop() || eD.length;
                return eD[t] = e, eD[t + 1] = 1, t;
        } }; class eW extends Error {
        } var eG = e => { for (var t = "";;) {
            var n = y[e++];
            if (!n)
                return t;
            t += String.fromCharCode(n);
        } }, ez = {}, eH = (e, t) => { if (undefined === t)
            throw new eV("ptr should not be undefined"); for (; e.C;)
            t = e.oa(t), e = e.C; return t; }, e$ = {}, eX = e => { var t = eG(e = nd(e)); nu(e); return t; }, eY = (e, t) => { var n = e$[e]; if (undefined === n)
            throw new eV(e = `${t} has unknown type ${eX(e)}`); return n; }, eq = () => { }, eK = false, eQ = e => globalThis.FinalizationRegistry ? (eK = new FinalizationRegistry(e => { e = e.g; --e.count.value; if (0 === e.count.value) {
            (e.D ? e.K.R(e.D) : e.u.h.R(e.m));
        } }), eQ = e => { var t = e.g; t.D && eK.register(e, { g: t }, e); return e; }, eq = e => { eK.unregister(e); }, eQ(e)) : (eQ = e => e, e), eJ = {}, eZ = e => { for (; e.length;) {
            var t = e.pop();
            e.pop()(t);
        } }; function e0(e) { return this.o(C[e >> 2]); } var e1 = {}, e2 = {}, e3 = class extends Error {
            constructor(e) { super(e); this.name = "InternalError"; }
        }, e4 = (e, t, n) => { function r(t) { if ((t = n(t)).length !== e.length)
            throw new e3("Mismatched type converter count"); for (var r = 0; r < e.length; ++r)
            e6(e[r], t[r]); } e.forEach(e => e2[e] = t); var i = Array(t.length), a = [], o = 0; for (let [e, n] of t.entries())
            e$.hasOwnProperty(n) ? i[e] = e$[n] : (a.push(n), e1.hasOwnProperty(n) || (e1[n] = []), e1[n].push(() => { i[e] = e$[n]; if (++o === a.length) {
                r(i);
            } })); if (0 === a.length) {
            r(i);
        } }; function e6(e, t, n = {}) { return function (e, t, n = {}) { var r = t.name; if (!e)
            throw new eV(`type "${r}" must have a positive integer typeid pointer`); if (e$.hasOwnProperty(e)) {
            if (n.Qb)
                return;
            throw new eV(`Cannot register type '${r}' twice`);
        } e$[e] = t; delete e2[e]; if (e1.hasOwnProperty(e)) {
            (t = e1[e], delete e1[e], t.forEach(e => e()));
        } }(e, t, n); } var e5 = e => { throw new eV(e.g.u.h.name + " instance already deleted"); }, e8 = []; function e9() { } var e7 = {}, te = (e, t, n) => { if (undefined === e[t].v) {
            var r = e[t];
            e[t] = function (...r) { if (!e[t].v.hasOwnProperty(r.length))
                throw new eV(`Function '${n}' called with an invalid number of arguments (${r.length}) - expects one of (${e[t].v})!`); return e[t].v[r.length].apply(this, r); };
            e[t].v = [];
            e[t].v[r.V] = r;
        } }, tt = (t, n, r) => { if (e.hasOwnProperty(t)) {
            if (undefined === r || undefined !== e[t].v && undefined !== e[t].v[r])
                throw new eV(`Cannot register public name '${t}' twice`);
            if (te(e, t, t), e[t].v.hasOwnProperty(r))
                throw new eV(`Cannot register multiple overloads of a function with the same number of arguments (${r})!`);
            e[t].v[r] = n;
        }
        else
            e[t] = n, e[t].V = r; }; function tn(e, t, n, r, i, a, o, s) { this.name = e; this.constructor = t; this.N = n; this.R = r; this.C = i; this.Lb = a; this.oa = o; this.Eb = s; this.jb = []; } var tr = (e, t, n) => { for (; t !== n;) {
            if (!t.oa)
                throw new eV(`Expected null or instance of ${n.name}, got an instance of ${t.name}`);
            e = t.oa(e);
            t = t.C;
        } return e; }, ti = e => { if (null === e)
            return "null"; var t = typeof e; return "object" === t || "array" === t || "function" === t ? e.toString() : "" + e; }; function ta(e, t) { if (null === t) {
            if (this.Pa)
                throw new eV(`null is not a valid ${this.name}`);
            return 0;
        } if (!t.g)
            throw new eV(`Cannot pass "${ti(t)}" as a ${this.name}`); if (!t.g.m)
            throw new eV(`Cannot pass deleted object as a pointer of type ${this.name}`); return tr(t.g.m, t.g.u.h, this.h); } function to(e, t) { if (null === t) {
            if (this.Pa)
                throw new eV(`null is not a valid ${this.name}`);
            if (this.wa) {
                var n = this.Sa();
                null !== e && e.push(this.R, n);
                return n;
            }
            return 0;
        } if (!t || !t.g)
            throw new eV(`Cannot pass "${ti(t)}" as a ${this.name}`); if (!t.g.m)
            throw new eV(`Cannot pass deleted object as a pointer of type ${this.name}`); if (!this.va && t.g.u.va)
            throw new eV(`Cannot convert argument of type ${t.g.K ? t.g.K.name : t.g.u.name} to parameter type ${this.name}`); if (n = tr(t.g.m, t.g.u.h, this.h), this.wa) {
            if (undefined === t.g.D)
                throw new eV("Passing raw pointer to smart pointer is illegal");
            switch (this.ec) {
                case 0:
                    if (t.g.K === this)
                        n = t.g.D;
                    else
                        throw new eV(`Cannot convert argument of type ${t.g.K ? t.g.K.name : t.g.u.name} to parameter type ${this.name}`);
                    break;
                case 1:
                    n = t.g.D;
                    break;
                case 2:
                    if (t.g.K === this)
                        n = t.g.D;
                    else {
                        var r = t.clone();
                        n = this.ac(n, eU(() => r.delete()));
                        if (null !== e) {
                            e.push(this.R, n);
                        }
                    }
                    break;
                default: throw new eV("Unsupported sharing policy");
            }
        } return n; } function ts(e, t) { if (null === t) {
            if (this.Pa)
                throw new eV(`null is not a valid ${this.name}`);
            return 0;
        } if (!t.g)
            throw new eV(`Cannot pass "${ti(t)}" as a ${this.name}`); if (!t.g.m)
            throw new eV(`Cannot pass deleted object as a pointer of type ${this.name}`); if (t.g.u.va)
            throw new eV(`Cannot convert argument of type ${t.g.u.name} to parameter type ${this.name}`); return tr(t.g.m, t.g.u.h, this.h); } var tl = (e, t, n) => t === n ? e : undefined === n.C || null === (e = tl(e, t, n.C)) ? null : n.Eb(e), tu = (e, t) => { if (!t.u || !t.m)
            throw new e3("makeClassHandle requires ptr and ptrType"); if (!!t.K != !!t.D)
            throw new e3("Both smartPtrType and smartPtr must be specified"); t.count = { value: 1 }; return eQ(Object.create(e, { g: { value: t, writable: true } })); }; function tc(e, t, n, r, i, a, o, s, l, u, c) { this.name = e; this.h = t; this.Pa = n; this.va = r; this.wa = i; this.$b = a; this.ec = o; this.lb = s; this.Sa = l; this.ac = u; this.R = c; i || undefined !== t.C ? this.A = to : (this.A = r ? ta : ts, this.H = null); } var td = (t, n, r) => { if (!e.hasOwnProperty(t))
            throw new e3("Replacing nonexistent public symbol"); undefined !== e[t].v && undefined !== r ? e[t].v[r] = n : (e[t] = n, e[t].V = r); }, th = {}, tf = (e, t) => { let n; var r = (e = eG(e)).includes("j") ? (n = e, (...e) => ((e, t, n = []) => e.includes("j") ? (0, th[e = e.replace(/p/g, "i")])(t, ...n) : ny.get(t)(...n))(n, t, e)) : ny.get(t); if ("function" != typeof r)
            throw new eV(`unknown function pointer with signature ${e}: ${t}`); return r; }; class tp extends Error {
        } var tm = (e, t) => { var n = [], r = {}; throw t.forEach(function e(t) { r[t] || e$[t] || (e2[t] ? e2[t].forEach(e) : (n.push(t), r[t] = true)); }), new tp(`${e}: ` + n.map(eX).join([", "])); }; function tv(e, t, n, r, i) { var a = t.length; if (2 > a)
            throw new eV("argTypes array size mismatch! Must at least get return value and 'this' types!"); var o = null !== t[1] && null !== n, s = function (e) { for (var t = 1; t < e.length; ++t)
            if (null !== e[t] && undefined === e[t].H)
                return true; return false; }(t), l = !t[0].Wb, u = a - 2, c = Array(u), d = [], h = []; return eB(e, function (...e) { if (h.length = 0, d.length = o ? 2 : 1, d[0] = i, o) {
            var n = t[1].A(h, this);
            d[1] = n;
        } for (var a = 0; a < u; ++a)
            c[a] = t[a + 2].A(h, e[a]), d.push(c[a]); if (e = r(...d), s)
            eZ(h);
        else
            for (a = o ? 1 : 2; a < t.length; a++) {
                var f = 1 === a ? n : c[a - 2];
                if (null !== t[a].H) {
                    t[a].H(f);
                }
            } return l ? t[0].o(e) : undefined; }); } var tb, tg, ty, tw, t_ = (e, t) => { for (var n = [], r = 0; r < e; r++)
            n.push(C[t + 4 * r >> 2]); return n; }, tS = e => { let t = (e = e.trim()).indexOf("("); return -1 === t ? e : e.slice(0, t); }, tC = (e, t, n) => { if (!(e instanceof Object))
            throw new eV(`${n} with invalid "this": ${e}`); if (!(e instanceof t.h.constructor))
            throw new eV(`${n} incompatible with "this" of type ${e.constructor.name}`); if (!e.g.m)
            throw new eV(`cannot call emscripten binding method ${n} on deleted object`); return tr(e.g.m, e.g.u.h, t.h); }, tA = e => { if (9 < e && 0 == --eD[e + 1]) {
            (eD[e] = undefined, ej.push(e));
        } }, tE = { name: "emscripten::val", o: e => { var t = eN(e); tA(e); return t; }, A: (e, t) => eU(t), J: e0, H: null }, tI = (e, t, n) => { switch (t) {
            case 1: return n ? function (e) { return this.o(g[e]); } : function (e) { return this.o(y[e]); };
            case 2: return n ? function (e) { return this.o(w[e >> 1]); } : function (e) { return this.o(_[e >> 1]); };
            case 4: return n ? function (e) { return this.o(S[e >> 2]); } : function (e) { return this.o(C[e >> 2]); };
            default: throw TypeError(`invalid integer width (${t}): ${e}`);
        } }, tM = globalThis.TextDecoder ? new TextDecoder("utf-16le") : undefined, tR = (e, t, n) => { if (e >>= 1, 16 < (t = q(_, e, t / 2, n)) - e && tM)
            return tM.decode(_.subarray(e, t)); for (n = ""; e < t; ++e)
            n += String.fromCharCode(_[e]); return n; }, tx = (e, t, n) => { if (2 > (n ??= 0x7fffffff))
            return 0; n -= 2; var r = t; n = n < 2 * e.length ? n / 2 : e.length; for (var i = 0; i < n; ++i)
            w[t >> 1] = e.charCodeAt(i), t += 2; w[t >> 1] = 0; return t - r; }, tF = e => 2 * e.length, tP = (e, t, n) => { var r = ""; e >>= 2; for (var i = 0; !(i >= t / 4); i++) {
            var a = C[e + i];
            if (!a && !n)
                break;
            r += String.fromCodePoint(a);
        } return r; }, tk = (e, t, n) => { if (4 > (n ??= 0x7fffffff))
            return 0; var r = t; n = r + n - 4; for (var i = 0; i < e.length; ++i) {
            var a = e.codePointAt(i);
            if (65535 < a && i++, S[t >> 2] = a, (t += 4) + 4 > n)
                break;
        } S[t >> 2] = 0; return t - r; }, tT = e => { for (var t = 0, n = 0; n < e.length; ++n)
            65535 < e.codePointAt(n) && n++, t += 4; return t; }, tL = [], tO = {}, tB = e => { var t = tO[e]; return undefined === t ? eG(e) : t; }, tj = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335], tD = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334], tV = [], tN = e => { e.tc = e.getExtension("WEBGL_draw_instanced_base_vertex_base_instance"); }, tU = e => { e.Bc = e.getExtension("WEBGL_multi_draw_instanced_base_vertex_base_instance"); }, tW = e => { var t = "EXT_color_buffer_float EXT_conservative_depth EXT_disjoint_timer_query_webgl2 EXT_texture_norm16 NV_shader_noperspective_interpolation WEBGL_clip_cull_distance EXT_clip_control EXT_color_buffer_half_float EXT_depth_clamp EXT_float_blend EXT_polygon_offset_clamp EXT_texture_compression_bptc EXT_texture_compression_rgtc EXT_texture_filter_anisotropic KHR_parallel_shader_compile OES_texture_float_linear WEBGL_blend_func_extended WEBGL_compressed_texture_astc WEBGL_compressed_texture_etc WEBGL_compressed_texture_etc1 WEBGL_compressed_texture_s3tc WEBGL_compressed_texture_s3tc_srgb WEBGL_debug_renderer_info WEBGL_debug_shaders WEBGL_lose_context WEBGL_multi_draw WEBGL_polygon_mode".split(" "); return (e.getSupportedExtensions() || []).filter(e => t.includes(e)); }, tG = 1, tz = [], tH = [], t$ = [], tX = [], tY = [], tq = [], tK = [], tQ = [], tJ = [], tZ = {}, t0 = {}, t1 = 4, t2 = 0, t3 = e => { for (var t = tG++, n = e.length; n < t; n++)
            e[n] = null; return t; }, t4 = (e, t, n, r) => { for (var i = 0; i < e; i++) {
            var a = tb[n](), o = a && t3(r);
            a ? (a.name = o, r[o] = a) : tg ||= 1282;
            S[t + 4 * i >> 2] = o;
        } }, t6 = (e, t) => { var n = t3(tQ), r = { handle: n, attributes: t, version: t.Ac, F: e }; if (e.canvas && (e.canvas.tb = r), tQ[n] = r, (undefined === t.Fb || t.Fb) && ((e = r) || (e = ty), !e.Rb))
            for (var i of (e.Rb = true, (t = e.F).Yb = t.getExtension("WEBGL_multi_draw"), t.Ib = t.getExtension("EXT_polygon_offset_clamp"), t.Hb = t.getExtension("EXT_clip_control"), t.hc = t.getExtension("WEBGL_polygon_mode"), tN(t), tU(t), 2 <= e.version && (t.Za = t.getExtension("EXT_disjoint_timer_query_webgl2")), (2 > e.version || !t.Za) && (t.Za = t.getExtension("EXT_disjoint_timer_query")), tW(t)))
                i.includes("lose_context") || i.includes("debug") || t.getExtension(i); return n; }, t5 = t => (ty = tQ[t], e.ctx = tb = ty?.F, !(t && !tb)), t8 = {}, t9 = () => { if (!tw) {
            var e, t = { USER: "web_user", LOGNAME: "web_user", PATH: "/", PWD: "/", HOME: "/home/web_user", LANG: (globalThis.navigator?.language ?? "C").replace("-", "_") + ".UTF-8", _: d || "./this.program" };
            for (e in t8)
                undefined === t8[e] ? delete t[e] : t[e] = t8[e];
            var n = [];
            for (e in t)
                n.push(`${e}=${t[e]}`);
            tw = n;
        } return tw; }, t7 = [], ne = () => { var e = tW(tb); return e.concat(e.map(e => "GL_" + e)); }, nt = (e, t, n) => { if (t) {
            var r = undefined;
            switch (e) {
                case 36346:
                    r = 1;
                    break;
                case 36344:
                    0 != n && 1 != n && (tg ||= 1280);
                    return;
                case 34814:
                case 36345:
                    r = 0;
                    break;
                case 34466:
                    var i = tb.getParameter(34467);
                    r = i ? i.length : 0;
                    break;
                case 33309:
                    if (2 > ty.version) {
                        tg ||= 1282;
                        return;
                    }
                    r = ne().length;
                    break;
                case 33307:
                case 33308:
                    if (2 > ty.version) {
                        tg ||= 1280;
                        return;
                    }
                    r = 3 * (33307 == e);
            }
            if (undefined === r)
                switch (typeof (i = tb.getParameter(e))) {
                    case "number":
                        r = i;
                        break;
                    case "boolean":
                        r = +!!i;
                        break;
                    case "string":
                        tg ||= 1280;
                        return;
                    case "object":
                        if (null === i)
                            switch (e) {
                                case 34964:
                                case 35725:
                                case 34965:
                                case 36006:
                                case 36007:
                                case 32873:
                                case 34229:
                                case 36662:
                                case 36663:
                                case 35053:
                                case 35055:
                                case 36010:
                                case 35097:
                                case 35869:
                                case 32874:
                                case 36389:
                                case 35983:
                                case 35368:
                                case 34068:
                                    r = 0;
                                    break;
                                default:
                                    tg ||= 1280;
                                    return;
                            }
                        else {
                            if (i instanceof Float32Array || i instanceof Uint32Array || i instanceof Int32Array || i instanceof Array) {
                                for (e = 0; e < i.length; ++e)
                                    switch (n) {
                                        case 0:
                                            S[t + 4 * e >> 2] = i[e];
                                            break;
                                        case 2:
                                            A[t + 4 * e >> 2] = i[e];
                                            break;
                                        case 4: g[t + e] = +!!i[e];
                                    }
                                return;
                            }
                            try {
                                r = 0 | i.name;
                            }
                            catch (t) {
                                tg ||= 1280;
                                M(`GL_INVALID_ENUM in glGet${n}v: Unknown object returned from WebGL getParameter(${e})! (error: ${t})`);
                                return;
                            }
                        }
                        break;
                    default:
                        tg ||= 1280, M(`GL_INVALID_ENUM in glGet${n}v: Native code calling glGet${n}v(${e}) and it returns ${i} of type ${typeof i}!`);
                        return;
                }
            switch (n) {
                case 1:
                    n = r, C[t >> 2] = n, C[t + 4 >> 2] = (n - C[t >> 2]) / 0x100000000;
                    break;
                case 0:
                    S[t >> 2] = r;
                    break;
                case 2:
                    A[t >> 2] = r;
                    break;
                case 4: g[t] = +!!r;
            }
        }
        else
            tg ||= 1281; }, nn = e => { var t = J(e) + 1, n = nc(t); n && Z(e, y, n, t); return n; }, nr = e => "]" == e.slice(-1) && e.lastIndexOf("["), ni = e => 0 == (e -= 5120) ? g : 1 == e ? y : 2 == e ? w : 4 == e ? S : 6 == e ? A : 5 == e || 28922 == e || 28520 == e || 30779 == e || 30782 == e ? C : _; el = Array(4096); eI(er, "/"); eR("/tmp"); eR("/home"); eR("/home/web_user"); eR("/dev"); ea[259] = { i: { read: () => 0, write: (e, t, n, r) => r, O: () => 0 } }; ex("/dev/null", 259); et(1280, { ab() { e: {
                if (!Q.length) {
                    var e = null;
                    if (globalThis.window?.prompt && null !== (e = window.prompt("Input: ")) && (e += "\n"), !e) {
                        var t = null;
                        break e;
                    }
                    t = Array(J(e) + 1);
                    e = Z(e, t, 0, t.length);
                    t.length = e;
                    Q = t;
                }
                t = Q.shift();
            } return t; }, Ra(e, t) { null === t || 10 === t ? (I(K(e.output)), e.output = []) : 0 != t && e.output.push(t); }, sa(e) { if (0 < e.output?.length) {
                (I(K(e.output)), e.output = []);
            } }, Tb: () => ({ pc: 25856, rc: 5, oc: 191, qc: 35387, nc: [3, 28, 127, 21, 4, 0, 1, 0, 17, 19, 26, 0, 18, 15, 23, 22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }), Ub: () => 0, Vb: () => [24, 80] }); et(1536, { Ra(e, t) { null === t || 10 === t ? (M(K(e.output)), e.output = []) : 0 != t && e.output.push(t); }, sa(e) { if (0 < e.output?.length) {
                (M(K(e.output)), e.output = []);
            } } }); ex("/dev/tty", 1280); ex("/dev/tty1", 1536); na = new Uint8Array(1024); no = 0; eT("random", ns = () => (0 === no && (X(na), no = na.byteLength), na[--no])); eT("urandom", ns); eR("/dev/shm"); eR("/dev/shm/tmp"); eR("/proc"); nl = eR("/proc/self"); eR("/proc/self/fd"); eI({ W() { var e = eg(nl, "fd", 16895, 73); e.i = { O: er.i.O }; e.l = { la(e, t) { var n = eS(e = +t); return (e = { parent: null, W: { fb: "fake" }, l: { ma: () => n.path }, id: e + 1 }).parent = e; }, Ta: () => Array.from(eo.entries()).filter(([, e]) => e).map(([e]) => e.toString()) }; return e; } }, "/proc/self/fd"); Object.assign(t = e9.prototype, { isAliasOf: function (e) { if (!(this instanceof e9 && e instanceof e9))
                return false; var t = this.g.u.h, n = this.g.m; e.g = e.g; var r = e.g.u.h; for (e = e.g.m; t.C;)
                n = t.oa(n), t = t.C; for (; r.C;)
                e = r.oa(e), r = r.C; return t === r && n === e; }, clone: function () { if (this.g.m || e5(this), this.g.ia)
                return this.g.count.value += 1, this; var e = eQ, t = Object, n = t.create, r = Object.getPrototypeOf(this), i = this.g; e = e(n.call(t, r, { g: { value: { count: i.count, ka: i.ka, ia: i.ia, m: i.m, u: i.u, D: i.D, K: i.K } } })); e.g.count.value += 1; e.g.ka = false; return e; }, delete() { if (this.g.m || e5(this), this.g.ka && !this.g.ia)
                throw new eV("Object already scheduled for deletion"); eq(this); var e = this.g; --e.count.value; if (0 === e.count.value) {
                (e.D ? e.K.R(e.D) : e.u.h.R(e.m));
            } this.g.ia || (this.g.D = undefined, this.g.m = undefined); }, isDeleted: function () { return !this.g.m; }, deleteLater: function () { if (this.g.m || e5(this), this.g.ka && !this.g.ia)
                throw new eV("Object already scheduled for deletion"); e8.push(this); this.g.ka = true; return this; } }); if ((n = Symbol.dispose)) {
            (t[n] = t.delete);
        } Object.assign(tc.prototype, { Mb(e) { this.lb && (e = this.lb(e)); return e; }, Ya(e) { this.R?.(e); }, J: e0, o: function (e) { function t() { return this.wa ? tu(this.h.N, { u: this.$b, m: n, K: this, D: e }) : tu(this.h.N, { u: this, m: e }); } var n = this.Mb(e); if (!n)
                return this.Ya(e), null; var r = ez[eH(this.h, n)]; if (undefined !== r)
                return 0 === r.g.count.value ? (r.g.m = n, r.g.D = e, r.clone()) : (r = r.clone(), this.Ya(e), r); if (!(r = e7[r = this.h.Lb(n)]))
                return t.call(this); r = this.va ? r.Cb : r.pointerType; var i = tl(n, this.h, r.h); return null === i ? t.call(this) : this.wa ? tu(r.h.N, { u: r, m: i, K: this, D: e }) : tu(r.h.N, { u: r, m: i }); } }); for (let e = 0; 32 > e; ++e)
            t7.push(Array(e)); if (e.print && (I = e.print), e.printErr && (M = e.printErr), e.wasmBinary && (m = e.wasmBinary), e.thisProgram && (d = e.thisProgram), e.preInit)
            for ("function" == typeof e.preInit && (e.preInit = [e.preInit]); 0 < e.preInit.length;)
                e.preInit.shift()(); var na, no, ns, nl, nu, nc, nd, nh, nf, np, nm, nv, nb, ng, ny, nw = { 362437: (e, t, n, r, i) => { if ("u" < typeof window || undefined === (window.AudioContext || window.webkitAudioContext))
                return 0; if (undefined === window.miniaudio) {
                window.miniaudio = { referenceCount: 0 };
                window.miniaudio.device_type = {};
                window.miniaudio.device_type.playback = e;
                window.miniaudio.device_type.capture = t;
                window.miniaudio.device_type.duplex = n;
                window.miniaudio.device_state = {};
                window.miniaudio.device_state.stopped = r;
                window.miniaudio.device_state.started = i;
                let a = window.miniaudio;
                a.devices = [];
                a.track_device = function (e) { for (var t = 0; t < a.devices.length; ++t)
                    if (null == a.devices[t])
                        return a.devices[t] = e, t; a.devices.push(e); return a.devices.length - 1; };
                a.untrack_device_by_index = function (e) { for (a.devices[e] = null; 0 < a.devices.length;)
                    if (null == a.devices[a.devices.length - 1])
                        a.devices.pop();
                    else
                        break; };
                a.untrack_device = function (e) { for (var t = 0; t < a.devices.length; ++t)
                    if (a.devices[t] == e)
                        return a.untrack_device_by_index(t); };
                a.get_device_by_index = function (e) { return a.devices[e]; };
                a.unlock_event_types = ["touchend", "click"];
                a.unlock = function () { for (var e = 0; e < a.devices.length; ++e) {
                    var t = a.devices[e];
                    if (null != t && null != t.L && t.state === a.device_state.started) {
                        t.L.resume().then(() => { nh(t.ib); }, e => { console.error("Failed to resume audiocontext", e); });
                    }
                } a.unlock_event_types.map(function (e) { document.removeEventListener(e, a.unlock, true); }); };
                a.unlock_event_types.map(function (e) { document.addEventListener(e, a.unlock, true); });
            } window.miniaudio.referenceCount += 1; return 1; }, 364615: () => { if (undefined !== window.miniaudio) {
                (window.miniaudio.unlock_event_types.map(function (e) { document.removeEventListener(e, window.miniaudio.unlock, true); }), --window.miniaudio.referenceCount, 0 === window.miniaudio.referenceCount && delete window.miniaudio);
            } }, 364919: () => undefined !== navigator.mediaDevices && undefined !== navigator.mediaDevices.getUserMedia, 365023: () => { try {
                var e = new (window.AudioContext || window.webkitAudioContext), t = e.sampleRate;
                e.close();
                return t;
            }
            catch (e) {
                return 0;
            } }, 365194: (e, t, n, r, i, a) => { if (undefined === window.miniaudio)
                return -1; var o = {}, s = {}; e == window.miniaudio.device_type.playback && 0 != n && (s.sampleRate = n); o.L = new (window.AudioContext || window.webkitAudioContext)(s); o.L.suspend(); o.state = window.miniaudio.device_state.stopped; n = 0; e != window.miniaudio.device_type.playback && (n = t); o.aa = o.L.createScriptProcessor(r, n, t); o.aa.onaudioprocess = function (n) { if ((null == o.ua || 0 == o.ua.length) && (o.ua = new Float32Array(A.buffer, i, r * t)), e == window.miniaudio.device_type.capture || e == window.miniaudio.device_type.duplex) {
                for (var s = 0; s < t; s += 1)
                    for (var l = n.inputBuffer.getChannelData(s), u = o.ua, c = 0; c < r; c += 1)
                        u[c * t + s] = l[c];
                nf(a, r, i);
            } if (e == window.miniaudio.device_type.playback || e == window.miniaudio.device_type.duplex)
                for (np(a, r, i), s = 0; s < n.outputBuffer.numberOfChannels; ++s)
                    for (l = n.outputBuffer.getChannelData(s), u = o.ua, c = 0; c < r; c += 1)
                        l[c] = u[c * t + s];
            else
                for (s = 0; s < n.outputBuffer.numberOfChannels; ++s)
                    n.outputBuffer.getChannelData(s).fill(0); }; e != window.miniaudio.device_type.capture && e != window.miniaudio.device_type.duplex || navigator.mediaDevices.getUserMedia({ audio: true, video: false }).then(function (e) { o.Ea = o.L.createMediaStreamSource(e); o.Ea.connect(o.aa); o.aa.connect(o.L.destination); }).catch(function (e) { console.log("Failed to get user media: " + e); }); e == window.miniaudio.device_type.playback && o.aa.connect(o.L.destination); o.ib = a; return window.miniaudio.track_device(o); }, 368071: e => window.miniaudio.get_device_by_index(e).L.sampleRate, 368144: e => { if (undefined !== (e = window.miniaudio.get_device_by_index(e)).aa) {
                (e.aa.onaudioprocess = function () { }, e.aa.disconnect(), e.aa = undefined);
            } if (undefined !== e.Ea) {
                (e.Ea.disconnect(), e.Ea = undefined);
            } e.L.close(); e.L = undefined; e.ib = undefined; }, 368544: e => { window.miniaudio.untrack_device_by_index(e); }, 368594: e => { (e = window.miniaudio.get_device_by_index(e)).L.resume(); e.state = window.miniaudio.device_state.started; }, 368733: e => { (e = window.miniaudio.get_device_by_index(e)).L.suspend(); e.state = window.miniaudio.device_state.stopped; } }, n_ = { __syscall_fcntl64: function (e, t, n) { eO = n; try {
                var r = eS(e);
                switch (t) {
                    case 0:
                        var i = G();
                        if (0 > i)
                            break;
                        for (; eo[i];)
                            i++;
                        return function (e, t = -1) { e = eC(e, t); e.i?.vc?.(e); return e; }(r, i).Z;
                    case 1:
                    case 2:
                    case 13:
                    case 14: return 0;
                    case 3: return r.flags;
                    case 4: return i = G(), r.flags |= i, 0;
                    case 12: return w[(i = G()) + 0 >> 1] = 2, 0;
                }
                return -28;
            }
            catch (e) {
                if (undefined === eL || "ErrnoError" !== e.name)
                    throw e;
                return -e.Y;
            } }, __syscall_ioctl: function (e, t, n) { eO = n; try {
                var r = eS(e);
                switch (t) {
                    case 21509:
                    case 21510:
                    case 21511:
                    case 21512:
                    case 21524:
                    case 21515: return r.s ? 0 : -59;
                    case 21505:
                        if (!r.s)
                            return -59;
                        if (r.s.X.Tb) {
                            e = [3, 28, 127, 21, 4, 0, 1, 0, 17, 19, 26, 0, 18, 15, 23, 22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
                            var i = G();
                            S[i >> 2] = 25856;
                            S[i + 4 >> 2] = 5;
                            S[i + 8 >> 2] = 191;
                            S[i + 12 >> 2] = 35387;
                            for (var a = 0; 32 > a; a++)
                                g[i + a + 17] = e[a] || 0;
                        }
                        return 0;
                    case 21506:
                    case 21507:
                    case 21508:
                        if (!r.s)
                            return -59;
                        if (r.s.X.Ub)
                            for (i = G(), e = [], a = 0; 32 > a; a++)
                                e.push(g[i + a + 17]);
                        return 0;
                    case 21519:
                        if (!r.s)
                            return -59;
                        return S[(i = G()) >> 2] = 0;
                    case 21520: return r.s ? -28 : -59;
                    case 21537:
                    case 21531:
                        if (i = G(), !r.i.Sb)
                            throw new eh(59);
                        return r.i.Sb(r, t, i);
                    case 21523:
                        if (!r.s)
                            return -59;
                        return r.s.X.Vb && (a = [24, 80], w[(i = G()) >> 1] = a[0], w[i + 2 >> 1] = a[1]), 0;
                    default: return -28;
                }
            }
            catch (e) {
                if (undefined === eL || "ErrnoError" !== e.name)
                    throw e;
                return -e.Y;
            } }, __syscall_openat: function (e, t, n, r) { eO = r; try {
                var i = t = t ? K(y, t) : "";
                if ("/" === i.charAt(0))
                    t = i;
                else {
                    var a = -100 === e ? "/" : eS(e).path;
                    if (0 == i.length)
                        throw new eh(44);
                    t = a + "/" + i;
                }
                var o = r ? G() : 0;
                return eP(t, n, o).Z;
            }
            catch (e) {
                if (undefined === eL || "ErrnoError" !== e.name)
                    throw e;
                return -e.Y;
            } }, _abort_js: () => k(""), _embind_create_inheriting_constructor: (e, t, n) => { e = eG(e); t = eY(t, "wrapper"); n = eN(n); var r = t.h, i = r.N, a = r.C.N, o = r.C.constructor; e = eB(e, function (...e) { for (var t of r.C.jb)
                if (this[t] === a[t])
                    throw new eW(`Pure virtual function ${t} must be implemented in JavaScript`); Object.defineProperty(this, "__parent", { value: i }); this.__construct(...e); }); i.__construct = function (...e) { if (this === i)
                throw new eV("Pass correct 'this' to __construct"); e = o.implement(this, ...e); eq(e); var t = e.g; if (e.notifyOnDestruction(), t.ia = true, Object.defineProperties(this, { g: { value: t } }), eQ(this), e = eH(r, e = t.m), ez.hasOwnProperty(e))
                throw new eV(`Tried to register registered instance: ${e}`); ez[e] = this; }; i.__destruct = function () { if (this === i)
                throw new eV("Pass correct 'this' to __destruct"); eq(this); var e = this.g.m; if (e = eH(r, e), ez.hasOwnProperty(e))
                delete ez[e];
            else
                throw new eV(`Tried to unregister unregistered instance: ${e}`); }; e.prototype = Object.create(i); Object.assign(e.prototype, n); return eU(e); }, _embind_finalize_value_object: e => { var t = eJ[e]; delete eJ[e]; var n = t.Sa, r = t.R, i = t.$a; e4([e], i.map(e => e.Pb).concat(i.map(e => e.cc)), e => { var a, o, s = {}; for ([a, o] of i.entries()) {
                let t = e[a], n = o.Nb, r = o.Ob, l = e[a + i.length], u = o.bc, c = o.dc;
                s[o.Jb] = { read: e => t.o(n(r, e)), write: (e, t) => { var n = []; u(c, e, l.A(n, t)); eZ(n); }, optional: t.optional };
            } return [{ name: t.name, o: e => { var t, n = {}; for (t in s)
                        n[t] = s[t].read(e); r(e); return n; }, A: (e, t) => { for (var i in s)
                        if (!(i in t || s[i].optional))
                            throw TypeError(`Missing field: "${i}"`); var a = n(); for (i in s)
                        s[i].write(a, t[i]); null !== e && e.push(r, a); return a; }, J: e0, H: r }]; }); }, _embind_register_bigint: () => { }, _embind_register_bool: (e, t, n, r) => { e6(e, { name: t = eG(t), o: function (e) { return !!e; }, A: function (e, t) { return t ? n : r; }, J: function (e) { return this.o(y[e]); }, H: null }); }, _embind_register_class: (e, t, n, r, i, a, o, s, l, u, c, d, h) => { c = eG(c); a = tf(i, a); s &&= tf(o, s); u &&= tf(l, u); h = tf(d, h); var f, p, m = 48 <= (p = (f = (f = c).replace(/[^a-zA-Z0-9_]/g, "$")).charCodeAt(0)) && 57 >= p ? `_${f}` : f; tt(m, function () { tm(`Cannot construct ${c} due to unbound types`, [r]); }); e4([e, t, n], r ? [r] : [], t => { if (t = t[0], r)
                var n, i = t.h, o = i.N;
            else
                o = e9.prototype; var l = Object.create(o, { constructor: { value: t = eB(c, function (...e) { if (Object.getPrototypeOf(this) !== l)
                        throw new eV(`Use 'new' to construct ${c}`); if (undefined === d.da)
                        throw new eV(`${c} has no accessible constructor`); var t = d.da[e.length]; if (undefined === t)
                        throw new eV(`Tried to invoke ctor of ${c} with invalid number of parameters (${e.length}) - expected (${Object.keys(d.da).toString()}) parameters instead!`); return t.apply(this, e); }) } }); t.prototype = l; var d = new tn(c, t, l, h, i, a, s, u); d.C && ((n = d.C).pa ?? (n.pa = []), d.C.pa.push(d)); i = new tc(c, d, true, false, false); n = new tc(c + "*", d, false, false, false); o = new tc(c + " const*", d, false, true, false); e7[e] = { pointerType: n, Cb: o }; td(m, t); return [i, n, o]; }); }, _embind_register_class_class_function: (e, t, n, r, i, a, o) => { var s = t_(n, r); t = tS(t = eG(t)); a = tf(i, a); e4([], [e], e => { function r() { tm(`Cannot call ${i} due to unbound types`, s); } e = e[0]; var i = `${e.name}.${t}`; if (t.startsWith("@@")) {
                (t = Symbol[t.substring(2)]);
            } var l = e.h.constructor; undefined === l[t] ? (r.V = n - 1, l[t] = r) : (te(l, t, i), l[t].v[n - 1] = r); e4([], s, r => { if (r = tv(i, [r[0], null].concat(r.slice(1)), null, a, o), undefined === l[t].v ? (r.V = n - 1, l[t] = r) : l[t].v[n - 1] = r, e.h.pa)
                for (let n of e.h.pa)
                    n.constructor.hasOwnProperty(t) || (n.constructor[t] = r); return []; }); return []; }); }, _embind_register_class_class_property: (e, t, n, r, i, a, o, s) => { t = eG(t); a = tf(i, a); e4([], [e], e => { e = e[0]; var i = `${e.name}.${t}`, l = { get() { tm(`Cannot access ${i} due to unbound types`, [n]); }, enumerable: true, configurable: true }; l.set = s ? () => { tm(`Cannot access ${i} due to unbound types`, [n]); } : () => { throw new eV(`${i} is a read-only property`); }; Object.defineProperty(e.h.constructor, t, l); e4([], [n], n => { n = n[0]; var i = { get: () => n.o(a(r)), enumerable: true }; s && (s = tf(o, s), i.set = e => { var t = []; s(r, n.A(t, e)); eZ(t); }); Object.defineProperty(e.h.constructor, t, i); return []; }); return []; }); }, _embind_register_class_constructor: (e, t, n, r, i, a) => { var o = t_(t, n); i = tf(r, i); e4([], [e], e => { e = e[0]; var n = `constructor ${e.name}`; if (undefined === e.h.da && (e.h.da = []), undefined !== e.h.da[t - 1])
                throw new eV(`Cannot register multiple constructors with identical number of parameters (${t - 1}) for class '${e.name}'! Overload resolution is currently only performed using the parameter count, not actual type info!`); e.h.da[t - 1] = () => { tm(`Cannot construct ${e.name} due to unbound types`, o); }; e4([], o, r => (r.splice(1, 0, null), e.h.da[t - 1] = tv(n, r, null, i, a), [])); return []; }); }, _embind_register_class_function: (e, t, n, r, i, a, o, s) => { var l = t_(n, r); t = tS(t = eG(t)); a = tf(i, a); e4([], [e], e => { function r() { tm(`Cannot call ${i} due to unbound types`, l); } e = e[0]; var i = `${e.name}.${t}`; if (t.startsWith("@@")) {
                (t = Symbol[t.substring(2)]);
            } if (s) {
                e.h.jb.push(t);
            } var u = e.h.N, c = u[t]; undefined === c || undefined === c.v && c.className !== e.name && c.V === n - 2 ? (r.V = n - 2, r.className = e.name, u[t] = r) : (te(u, t, i), u[t].v[n - 2] = r); e4([], l, r => (r = tv(i, r, e, a, o), undefined === u[t].v ? (r.V = n - 2, u[t] = r) : u[t].v[n - 2] = r, [])); return []; }); }, _embind_register_class_property: (e, t, n, r, i, a, o, s, l, u) => { t = eG(t); i = tf(r, i); e4([], [e], e => { e = e[0]; var r = `${e.name}.${t}`, c = { get() { tm(`Cannot access ${r} due to unbound types`, [n, o]); }, enumerable: true, configurable: true }; c.set = l ? () => tm(`Cannot access ${r} due to unbound types`, [n, o]) : () => { throw new eV(r + " is a read-only property"); }; Object.defineProperty(e.h.N, t, c); e4([], l ? [n, o] : [n], n => { var o = n[0], c = { get() { var t = tC(this, e, r + " getter"); return o.o(i(a, t)); }, enumerable: true }; if (l) {
                l = tf(s, l);
                var d = n[1];
                c.set = function (t) { var n = tC(this, e, r + " setter"), i = []; l(u, n, d.A(i, t)); eZ(i); };
            } Object.defineProperty(e.h.N, t, c); return []; }); return []; }); }, _embind_register_emval: e => e6(e, tE), _embind_register_enum: (t, n, r, i, a) => { switch ((n = eG(n), a = 0 === a ? "object" : 1 === a ? "number" : "string")) {
                case "object":
                    function o() { }
                    o.values = {}, e6(t, { name: n, constructor: o, valueType: a, o: function (e) { return this.constructor.values[e]; }, A: (e, t) => t.value, J: tI(n, r, i), H: null }), tt(n, o);
                    break;
                case "number":
                    var s = {};
                    e6(t, { name: n, Qa: s, valueType: a, o: e => e, A: (e, t) => t, J: tI(n, r, i), H: null }), tt(n, s), delete e[n].V;
                    break;
                case "string": e6(t, { name: n, sb: {}, nb: {}, Qa: s = {}, valueType: a, o: function (e) { return this.nb[e]; }, A: function (e, t) { return this.sb[t]; }, J: tI(n, r, i), H: null }), tt(n, s), delete e[n].V;
            } }, _embind_register_enum_value: (e, t, n) => { var r = eY(e, "enum"); switch ((t = eG(t), r.valueType)) {
                case "object":
                    e = r.constructor, r = Object.create(r.constructor.prototype, { value: { value: n }, constructor: { value: eB(`${r.name}_${t}`, function () { }) } }), e.values[n] = r, e[t] = r;
                    break;
                case "number":
                    r.Qa[t] = n;
                    break;
                case "string": r.sb[t] = n, r.nb[n] = t, r.Qa[t] = t;
            } }, _embind_register_float: (e, t, n) => { e6(e, { name: t = eG(t), o: e => e, A: (e, t) => t, J: ((e, t) => { switch (t) {
                    case 4: return function (e) { return this.o(A[e >> 2]); };
                    case 8: return function (e) { return this.o(E[e >> 3]); };
                    default: throw TypeError(`invalid float width (${t}): ${e}`);
                } })(t, n), H: null }); }, _embind_register_function: (e, t, n, r, i, a) => { var o = t_(t, n); e = tS(e = eG(e)); i = tf(r, i); tt(e, function () { tm(`Cannot call ${e} due to unbound types`, o); }, t - 1); e4([], o, n => (td(e, tv(e, [n[0], null].concat(n.slice(1)), null, i, a), t - 1), [])); }, _embind_register_integer: (e, t, n, r, i) => { t = eG(t); let a = e => e; if (0 === r) {
                var o = 32 - 8 * n;
                i = (a = e => e << o >>> o)(i);
            } e6(e, { name: t, o: a, A: (e, t) => t, J: ((e, t, n) => { switch (t) {
                    case 1: return n ? e => g[e] : e => y[e];
                    case 2: return n ? e => w[e >> 1] : e => _[e >> 1];
                    case 4: return n ? e => S[e >> 2] : e => C[e >> 2];
                    default: throw TypeError(`invalid integer width (${t}): ${e}`);
                } })(t, n, 0 !== r), H: null }); }, _embind_register_memory_view: (e, t, n) => { function r(e) { return new i(g.buffer, C[e + 4 >> 2], C[e >> 2]); } var i = [Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array][t]; e6(e, { name: n = eG(n), o: r, J: r }, { Qb: true }); }, _embind_register_std_string: (e, t) => { e6(e, { name: t = eG(t), o(e) { var t = (t = e + 4) ? K(y, t, C[e >> 2], true) : ""; nu(e); return t; }, A(e, t) { if (t instanceof ArrayBuffer) {
                    (t = new Uint8Array(t));
                } var n = "string" == typeof t; if (!(n || ArrayBuffer.isView(t) && 1 == t.BYTES_PER_ELEMENT))
                    throw new eV("Cannot pass non-string to std::string"); var r = n ? J(t) : t.length, i = nc(4 + r + 1), a = i + 4; C[i >> 2] = r; n ? Z(t, y, a, r + 1) : y.set(t, a); null !== e && e.push(nu, i); return i; }, J: e0, H(e) { nu(e); } }); }, _embind_register_std_wstring: (e, t, n) => { if (n = eG(n), 2 === t)
                var r = tR, i = tx, a = tF;
            else
                r = tP, i = tk, a = tT; e6(e, { name: n, o: e => { var n = r(e + 4, C[e >> 2] * t, true); nu(e); return n; }, A: (e, r) => { if ("string" != typeof r)
                    throw new eV(`Cannot pass non-string to C++ string type ${n}`); var o = a(r), s = nc(4 + o + t); C[s >> 2] = o / t; i(r, s + 4, o + t); null !== e && e.push(nu, s); return s; }, J: e0, H(e) { nu(e); } }); }, _embind_register_value_object: (e, t, n, r, i, a) => { eJ[e] = { name: eG(t), Sa: tf(n, r), R: tf(i, a), $a: [] }; }, _embind_register_value_object_field: (e, t, n, r, i, a, o, s, l, u) => { eJ[e].$a.push({ Jb: eG(t), Pb: n, Nb: tf(r, i), Ob: a, cc: o, bc: tf(s, l), dc: u }); }, _embind_register_void: (e, t) => { e6(e, { Wb: true, name: t = eG(t), o: () => { }, A: () => { } }); }, _emscripten_throw_longjmp: () => { throw 1 / 0; }, _emval_create_invoker: (e, t, n) => { var r, i, [a, ...o] = ((e, t) => { for (var n = Array(e), r = 0; r < e; ++r)
                n[r] = eY(C[t + 4 * r >> 2], `parameter ${r}`); return n; })(e, t), s = a.A.bind(a), l = o.map(e => e.J.bind(e)), u = Array(--e); r = eB(t = `methodCaller<(${o.map(e => e.name)}) => ${a.name}>`, (t, r, i, a) => { for (var o = 0, c = 0; c < e; ++c)
                u[c] = l[c](a + o), o += 8; switch (n) {
                case 0:
                    var d = eN(t).apply(null, u);
                    break;
                case 2:
                    d = Reflect.construct(eN(t), u);
                    break;
                case 3:
                    d = u[0];
                    break;
                case 1: d = eN(t)[tB(r)](...u);
            } d = s(t = [], d); t.length && (C[i >> 2] = eU(t)); return d; }); i = tL.length; tL.push(r); return i; }, _emval_decref: tA, _emval_get_property: (e, t) => eU((e = eN(e))[t = eN(t)]), _emval_incref: e => { if (9 < e) {
                (eD[e + 1] += 1);
            } }, _emval_invoke: (e, t, n, r, i) => tL[e](t, n, r, i), _emval_new_array: () => eU([]), _emval_new_cstring: e => eU(tB(e)), _emval_new_object: () => eU({}), _emval_run_destructors: e => { eZ(eN(e)); tA(e); }, _emval_set_property: (e, t, n) => { e = eN(e); t = eN(t); n = eN(n); e[t] = n; }, _gmtime_js: function (e, t, n) { e = new Date(1e3 * (t + 2097152 >>> 0 < 4194305 - !!e ? (e >>> 0) + 0x100000000 * t : NaN)); S[n >> 2] = e.getUTCSeconds(); S[n + 4 >> 2] = e.getUTCMinutes(); S[n + 8 >> 2] = e.getUTCHours(); S[n + 12 >> 2] = e.getUTCDate(); S[n + 16 >> 2] = e.getUTCMonth(); S[n + 20 >> 2] = e.getUTCFullYear() - 1900; S[n + 24 >> 2] = e.getUTCDay(); S[n + 28 >> 2] = (e.getTime() - Date.UTC(e.getUTCFullYear(), 0, 1, 0, 0, 0, 0)) / 864e5 | 0; }, _localtime_js: function (e, t, n) { e = new Date(1e3 * (t + 2097152 >>> 0 < 4194305 - !!e ? (e >>> 0) + 0x100000000 * t : NaN)); S[n >> 2] = e.getSeconds(); S[n + 4 >> 2] = e.getMinutes(); S[n + 8 >> 2] = e.getHours(); S[n + 12 >> 2] = e.getDate(); S[n + 16 >> 2] = e.getMonth(); S[n + 20 >> 2] = e.getFullYear() - 1900; S[n + 24 >> 2] = e.getDay(); t = e.getFullYear(); S[n + 28 >> 2] = (0 != t % 4 || 0 == t % 100 && 0 != t % 400 ? tD : tj)[e.getMonth()] + e.getDate() - 1 | 0; S[n + 36 >> 2] = -(60 * e.getTimezoneOffset()); t = new Date(e.getFullYear(), 6, 1).getTimezoneOffset(); var r = new Date(e.getFullYear(), 0, 1).getTimezoneOffset(); S[n + 32 >> 2] = 0 | (t != r && e.getTimezoneOffset() == Math.min(r, t)); }, _tzset_js: (e, t, n, r) => { var i = (new Date).getFullYear(), a = new Date(i, 0, 1).getTimezoneOffset(); i = new Date(i, 6, 1).getTimezoneOffset(); C[e >> 2] = 60 * Math.max(a, i); S[t >> 2] = Number(a != i); e = (t = e => { var t = Math.abs(e); return `UTC${0 <= e ? "-" : "+"}${String(Math.floor(t / 60)).padStart(2, "0")}${String(t % 60).padStart(2, "0")}`; })(a); t = t(i); i < a ? (Z(e, y, n, 17), Z(t, y, r, 17)) : (Z(e, y, r, 17), Z(t, y, n, 17)); }, beginPixelLocalStorageWEBGL: function (e, t, n) { if ((e = tQ[e].F.Ca)) {
                e.beginPixelLocalStorageWEBGL(new Uint32Array(ng.buffer, 4 * n, t));
            } }, clock_time_get: function (e, t, n, r) { return 0 <= e && 3 >= e ? (D = [(e = Math.round(1e6 * (0 === e ? Date.now() : performance.now()))) >>> 0, 1 <= +Math.abs(j = e) ? 0 < j ? Math.floor(j / 0x100000000) >>> 0 : ~~Math.ceil((j - (~~j >>> 0)) / 0x100000000) >>> 0 : 0], S[r >> 2] = D[0], S[r + 4 >> 2] = D[1], 0) : 28; }, decode_image: function (t, n, r) { var i = e.images; i || (e.images = i = new Map); var a = new Image; i.set(t, a); n = e.HEAP8.subarray(n, n + r); (r = new Uint8Array(r)).set(n); a.src = URL.createObjectURL(new Blob([r], { type: "image/png" })); a.onload = function () { e._setWebImage(t, a.width, a.height); }; }, delete_image: function (t) { var n = e.images; if (n && n.get(t)) {
                n.delete(t);
            } }, emscripten_asm_const_int: (e, t, n) => { tV.length = 0; for (var r; r = y[t++];) {
                var i = 105 != r;
                i &= 112 != r;
                n += i && n % 8 ? 4 : 0;
                tV.push(112 == r ? C[n >> 2] : 105 == r ? S[n >> 2] : E[n >> 3]);
                n += i ? 8 : 4;
            } return nw[e](...tV); }, emscripten_date_now: () => Date.now(), emscripten_get_now: () => performance.now(), emscripten_resize_heap: e => { var t = y.length; if (0x80000000 < (e >>>= 0))
                return false; for (var n = 1; 4 >= n; n *= 2) {
                var r = t * (1 + .2 / n);
                r = Math.min(r, e + 0x6000000);
                e: {
                    r = (Math.min(0x80000000, 65536 * Math.ceil(Math.max(e, r) / 65536)) - ng.buffer.byteLength + 65535) / 65536 | 0;
                    try {
                        ng.grow(r);
                        P();
                        var i = 1;
                        break e;
                    }
                    catch (e) { }
                    i = undefined;
                }
                if (i)
                    return true;
            } return false; }, emscripten_webgl_enable_extension: (e, t) => (e = tQ[e], (t = t ? K(y, t) : "").startsWith("GL_") && (t = t.slice(3)), "WEBGL_draw_instanced_base_vertex_base_instance" == t && tN(tb), "WEBGL_multi_draw_instanced_base_vertex_base_instance" == t && tU(tb), "WEBGL_multi_draw" == t && (tb.Yb = tb.getExtension("WEBGL_multi_draw")), "EXT_polygon_offset_clamp" == t && (tb.Ib = tb.getExtension("EXT_polygon_offset_clamp")), "EXT_clip_control" == t && (tb.Hb = tb.getExtension("EXT_clip_control")), "WEBGL_polygon_mode" == t && (tb.hc = tb.getExtension("WEBGL_polygon_mode")), !!e.F.getExtension(t)), emscripten_webgl_get_current_context: () => ty ? ty.handle : 0, emscripten_webgl_make_context_current: e => t5(e) ? 0 : -5, enable_WEBGL_provoking_vertex: function (e) { (e = tQ[e].F).kb = e.getExtension("WEBGL_provoking_vertex"); return !!e.kb; }, enable_WEBGL_shader_pixel_local_storage_coherent: function (e) { let t = (e = tQ[e].F).getExtension("WEBGL_shader_pixel_local_storage"); if (t && t.isCoherent()) {
                if (5 == t.framebufferTexturePixelLocalStorageWEBGL.length)
                    return e.Ca = t, true;
                console.warn("WEBGL_shader_pixel_local_storage is advertised, but a deprecated version has been detected. Disabling.");
            } return false; }, endPixelLocalStorageWEBGL: function (e, t, n) { if ((e = tQ[e].F.Ca)) {
                e.endPixelLocalStorageWEBGL(new Uint32Array(ng.buffer, 4 * n, t));
            } }, environ_get: (e, t) => { var n, r = 0, i = 0; for (n of t9()) {
                var a = t + r;
                C[e + i >> 2] = a;
                r += Z(n, y, a, 1 / 0) + 1;
                i += 4;
            } return 0; }, environ_sizes_get: (e, t) => { var n = t9(); for (var r of (C[e >> 2] = n.length, e = 0, n))
                e += J(r) + 1; C[t >> 2] = e; return 0; }, fd_close: function (e) { try {
                var t = eS(e);
                if (null === t.Z)
                    throw new eh(8);
                if (t.Oa) {
                    (t.Oa = null);
                }
                try {
                    if (t.i.close) {
                        t.i.close(t);
                    }
                }
                catch (e) {
                    throw e;
                }
                finally {
                    eo[t.Z] = null;
                }
                t.Z = null;
                return 0;
            }
            catch (e) {
                if (undefined === eL || "ErrnoError" !== e.name)
                    throw e;
                return e.Y;
            } }, fd_read: function (e, t, n, r) { try {
                e: {
                    var i = eS(e);
                    e = t;
                    for (var a, o = t = 0; o < n; o++) {
                        var s = C[e >> 2], l = C[e + 4 >> 2];
                        e += 8;
                        var u = a, c = g;
                        if (0 > l || 0 > u)
                            throw new eh(28);
                        if (null === i.Z || 1 == (2097155 & i.flags))
                            throw new eh(8);
                        if (16384 == (61440 & i.node.mode))
                            throw new eh(31);
                        if (!i.i.read)
                            throw new eh(28);
                        var d = undefined !== u;
                        if (d) {
                            if (!i.seekable)
                                throw new eh(70);
                        }
                        else
                            u = i.position;
                        var h = i.i.read(i, c, s, l, u);
                        if (d || (i.position += h), 0 > h) {
                            var f = -1;
                            break e;
                        }
                        if (t += h, h < l)
                            break;
                        if (undefined !== a) {
                            (a += h);
                        }
                    }
                    f = t;
                }
                C[r >> 2] = f;
                return 0;
            }
            catch (e) {
                if (undefined === eL || "ErrnoError" !== e.name)
                    throw e;
                return e.Y;
            } }, fd_seek: function (e, t, n, r, i) { t = n + 2097152 >>> 0 < 4194305 - !!t ? (t >>> 0) + 0x100000000 * n : NaN; try {
                if (isNaN(t))
                    return 61;
                var a = eS(e);
                ek(a, t, r);
                D = [a.position >>> 0, (j = a.position, 1 <= +Math.abs(j) ? 0 < j ? Math.floor(j / 0x100000000) >>> 0 : ~~Math.ceil((j - (~~j >>> 0)) / 0x100000000) >>> 0 : 0)];
                S[i >> 2] = D[0];
                S[i + 4 >> 2] = D[1];
                a.Oa && 0 === t && 0 === r && (a.Oa = null);
                return 0;
            }
            catch (e) {
                if (undefined === eL || "ErrnoError" !== e.name)
                    throw e;
                return e.Y;
            } }, fd_write: function (e, t, n, r) { try {
                e: {
                    var i = eS(e);
                    e = t;
                    for (var a, o = t = 0; o < n; o++) {
                        var s = C[e >> 2], l = C[e + 4 >> 2];
                        e += 8;
                        var u = a, c = g;
                        if (0 > l || 0 > u)
                            throw new eh(28);
                        if (null === i.Z || 0 == (2097155 & i.flags))
                            throw new eh(8);
                        if (16384 == (61440 & i.node.mode))
                            throw new eh(31);
                        if (!i.i.write)
                            throw new eh(28);
                        if (i.seekable && 1024 & i.flags) {
                            ek(i, 0, 2);
                        }
                        var d = undefined !== u;
                        if (d) {
                            if (!i.seekable)
                                throw new eh(70);
                        }
                        else
                            u = i.position;
                        var h = i.i.write(i, c, s, l, u, undefined);
                        if (d || (i.position += h), 0 > h) {
                            var f = -1;
                            break e;
                        }
                        if (t += h, h < l)
                            break;
                        if (undefined !== a) {
                            (a += h);
                        }
                    }
                    f = t;
                }
                C[r >> 2] = f;
                return 0;
            }
            catch (e) {
                if (undefined === eL || "ErrnoError" !== e.name)
                    throw e;
                return e.Y;
            } }, framebufferPixelLocalClearValuefvWEBGL: function (e, t, n, r, i, a) { if ((e = tQ[e].F.Ca)) {
                e.framebufferPixelLocalClearValuefvWEBGL(t, [n, r, i, a]);
            } }, framebufferTexturePixelLocalStorageWEBGL: function (e, t, n, r, i, a) { if ((e = tQ[e].F.Ca)) {
                e.framebufferTexturePixelLocalStorageWEBGL(t, tY[n], r, i, a);
            } }, glActiveTexture: e => tb.activeTexture(e), glAttachShader: (e, t) => { tb.attachShader(tH[e], tq[t]); }, glBindAttribLocation: (e, t, n) => { tb.bindAttribLocation(tH[e], t, n ? K(y, n) : ""); }, glBindBuffer: (e, t) => { 35051 == e ? tb.Ka = t : 35052 == e && (tb.ga = t); tb.bindBuffer(e, tz[t]); }, glBindBufferRange: (e, t, n, r, i) => { tb.bindBufferRange(e, t, tz[n], r, i); }, glBindFramebuffer: (e, t) => { tb.bindFramebuffer(e, t$[t]); }, glBindRenderbuffer: (e, t) => { tb.bindRenderbuffer(e, tX[t]); }, glBindSampler: (e, t) => { tb.bindSampler(e, tJ[t]); }, glBindTexture: (e, t) => { tb.bindTexture(e, tY[t]); }, glBindVertexArray: e => { tb.bindVertexArray(tK[e]); }, glBlendColor: (e, t, n, r) => tb.blendColor(e, t, n, r), glBlendEquation: e => tb.blendEquation(e), glBlendEquationSeparate: (e, t) => tb.blendEquationSeparate(e, t), glBlendFunc: (e, t) => tb.blendFunc(e, t), glBlendFuncSeparate: (e, t, n, r) => tb.blendFuncSeparate(e, t, n, r), glBlitFramebuffer: (e, t, n, r, i, a, o, s, l, u) => tb.blitFramebuffer(e, t, n, r, i, a, o, s, l, u), glBufferData: (e, t, n, r) => { n && t ? tb.bufferData(e, y, r, n, t) : tb.bufferData(e, t, r); }, glBufferSubData: (e, t, n, r) => { if (n) {
                tb.bufferSubData(e, t, y, r, n);
            } }, glCheckFramebufferStatus: e => tb.checkFramebufferStatus(e), glClear: e => tb.clear(e), glClearBufferfi: (e, t, n, r) => tb.clearBufferfi(e, t, n, r), glClearBufferfv: (e, t, n) => { tb.clearBufferfv(e, t, A, n >> 2); }, glClearBufferiv: (e, t, n) => { tb.clearBufferiv(e, t, S, n >> 2); }, glClearBufferuiv: (e, t, n) => { tb.clearBufferuiv(e, t, C, n >> 2); }, glClearColor: (e, t, n, r) => tb.clearColor(e, t, n, r), glClearDepthf: e => tb.clearDepth(e), glClearStencil: e => tb.clearStencil(e), glColorMask: (e, t, n, r) => { tb.colorMask(!!e, !!t, !!n, !!r); }, glCompileShader: e => { tb.compileShader(tq[e]); }, glCompressedTexSubImage2D: (e, t, n, r, i, a, o, s, l) => { tb.ga || !s ? tb.compressedTexSubImage2D(e, t, n, r, i, a, o, s, l) : tb.compressedTexSubImage2D(e, t, n, r, i, a, o, y, l, s); }, glCompressedTexSubImage3D: (e, t, n, r, i, a, o, s, l, u, c) => { tb.ga ? tb.compressedTexSubImage3D(e, t, n, r, i, a, o, s, l, u, c) : tb.compressedTexSubImage3D(e, t, n, r, i, a, o, s, l, y, c, u); }, glCreateProgram: () => { var e = t3(tH), t = tb.createProgram(); t.name = e; t.za = t.xa = t.ya = 0; t.Ua = 1; tH[e] = t; return e; }, glCreateShader: e => { var t = t3(tq); tq[t] = tb.createShader(e); return t; }, glCullFace: e => tb.cullFace(e), glDeleteBuffers: (e, t) => { for (var n = 0; n < e; n++) {
                var r = S[t + 4 * n >> 2], i = tz[r];
                if (i) {
                    (tb.deleteBuffer(i), i.name = 0, tz[r] = null, r == tb.Ka && (tb.Ka = 0), r == tb.ga && (tb.ga = 0));
                }
            } }, glDeleteFramebuffers: (e, t) => { for (var n = 0; n < e; ++n) {
                var r = S[t + 4 * n >> 2], i = t$[r];
                if (i) {
                    (tb.deleteFramebuffer(i), i.name = 0, t$[r] = null);
                }
            } }, glDeleteProgram: e => { if (e) {
                var t = tH[e];
                t ? (tb.deleteProgram(t), t.name = 0, tH[e] = null) : tg ||= 1281;
            } }, glDeleteRenderbuffers: (e, t) => { for (var n = 0; n < e; n++) {
                var r = S[t + 4 * n >> 2], i = tX[r];
                if (i) {
                    (tb.deleteRenderbuffer(i), i.name = 0, tX[r] = null);
                }
            } }, glDeleteSamplers: (e, t) => { for (var n = 0; n < e; n++) {
                var r = S[t + 4 * n >> 2], i = tJ[r];
                if (i) {
                    (tb.deleteSampler(i), i.name = 0, tJ[r] = null);
                }
            } }, glDeleteShader: e => { if (e) {
                var t = tq[e];
                t ? (tb.deleteShader(t), tq[e] = null) : tg ||= 1281;
            } }, glDeleteTextures: (e, t) => { for (var n = 0; n < e; n++) {
                var r = S[t + 4 * n >> 2], i = tY[r];
                if (i) {
                    (tb.deleteTexture(i), i.name = 0, tY[r] = null);
                }
            } }, glDeleteVertexArrays: (e, t) => { for (var n = 0; n < e; n++) {
                var r = S[t + 4 * n >> 2];
                tb.deleteVertexArray(tK[r]);
                tK[r] = null;
            } }, glDepthFunc: e => tb.depthFunc(e), glDepthMask: e => { tb.depthMask(!!e); }, glDepthRangef: (e, t) => tb.depthRange(e, t), glDisable: e => tb.disable(e), glDisableVertexAttribArray: e => { tb.disableVertexAttribArray(e); }, glDrawArrays: (e, t, n) => { tb.drawArrays(e, t, n); }, glDrawArraysInstanced: (e, t, n, r) => { tb.drawArraysInstanced(e, t, n, r); }, glDrawBuffers: (e, t) => { for (var n = t7[e], r = 0; r < e; r++)
                n[r] = S[t + 4 * r >> 2]; tb.drawBuffers(n); }, glDrawElements: (e, t, n, r) => { tb.drawElements(e, t, n, r); }, glDrawElementsInstanced: (e, t, n, r, i) => { tb.drawElementsInstanced(e, t, n, r, i); }, glEnable: e => tb.enable(e), glEnableVertexAttribArray: e => { tb.enableVertexAttribArray(e); }, glFinish: () => tb.finish(), glFlush: () => tb.flush(), glFramebufferRenderbuffer: (e, t, n, r) => { tb.framebufferRenderbuffer(e, t, n, tX[r]); }, glFramebufferTexture2D: (e, t, n, r, i) => { tb.framebufferTexture2D(e, t, n, tY[r], i); }, glFramebufferTextureLayer: (e, t, n, r, i) => { tb.framebufferTextureLayer(e, t, tY[n], r, i); }, glFrontFace: e => tb.frontFace(e), glGenBuffers: (e, t) => { t4(e, t, "createBuffer", tz); }, glGenFramebuffers: (e, t) => { t4(e, t, "createFramebuffer", t$); }, glGenRenderbuffers: (e, t) => { t4(e, t, "createRenderbuffer", tX); }, glGenSamplers: (e, t) => { t4(e, t, "createSampler", tJ); }, glGenTextures: (e, t) => { t4(e, t, "createTexture", tY); }, glGenVertexArrays: (e, t) => { t4(e, t, "createVertexArray", tK); }, glGenerateMipmap: e => tb.generateMipmap(e), glGetFloatv: (e, t) => nt(e, t, 2), glGetFramebufferAttachmentParameteriv: (e, t, n, r) => { if (((e = tb.getFramebufferAttachmentParameter(e, t, n)) instanceof WebGLRenderbuffer || e instanceof WebGLTexture)) {
                (e = 0 | e.name);
            } S[r >> 2] = e; }, glGetIntegerv: (e, t) => nt(e, t, 0), glGetProgramInfoLog: (e, t, n, r) => { if (null === (e = tb.getProgramInfoLog(tH[e]))) {
                (e = "(unknown error)");
            } t = 0 < t && r ? Z(e, y, r, t) : 0; if (n) {
                (S[n >> 2] = t);
            } }, glGetProgramiv: (e, t, n) => { if (n)
                if (e >= tG)
                    tg ||= 1281;
                else if (e = tH[e], 35716 == t)
                    null === (e = tb.getProgramInfoLog(e)) && (e = "(unknown error)"), S[n >> 2] = e.length + 1;
                else if (35719 == t) {
                    if (!e.za) {
                        var r = tb.getProgramParameter(e, 35718);
                        for (t = 0; t < r; ++t)
                            e.za = Math.max(e.za, tb.getActiveUniform(e, t).name.length + 1);
                    }
                    S[n >> 2] = e.za;
                }
                else if (35722 == t) {
                    if (!e.xa)
                        for (r = tb.getProgramParameter(e, 35721), t = 0; t < r; ++t)
                            e.xa = Math.max(e.xa, tb.getActiveAttrib(e, t).name.length + 1);
                    S[n >> 2] = e.xa;
                }
                else if (35381 == t) {
                    if (!e.ya)
                        for (r = tb.getProgramParameter(e, 35382), t = 0; t < r; ++t)
                            e.ya = Math.max(e.ya, tb.getActiveUniformBlockName(e, t).length + 1);
                    S[n >> 2] = e.ya;
                }
                else
                    S[n >> 2] = tb.getProgramParameter(e, t);
            else
                tg ||= 1281; }, glGetShaderInfoLog: (e, t, n, r) => { if (null === (e = tb.getShaderInfoLog(tq[e]))) {
                (e = "(unknown error)");
            } t = 0 < t && r ? Z(e, y, r, t) : 0; if (n) {
                (S[n >> 2] = t);
            } }, glGetShaderiv: (e, t, n) => { n ? 35716 == t ? (null === (e = tb.getShaderInfoLog(tq[e])) && (e = "(unknown error)"), S[n >> 2] = e ? e.length + 1 : 0) : 35720 == t ? (e = tb.getShaderSource(tq[e]), S[n >> 2] = e ? e.length + 1 : 0) : S[n >> 2] = tb.getShaderParameter(tq[e], t) : tg ||= 1281; }, glGetString: e => { var t = tZ[e]; if (!t) {
                switch (e) {
                    case 7939:
                        t = nn(ne().join(" "));
                        break;
                    case 7936:
                    case 7937:
                    case 37445:
                    case 37446:
                        (t = tb.getParameter(e)) || (tg ||= 1280), t = t ? nn(t) : 0;
                        break;
                    case 7938:
                        t = nn(`OpenGL ES 3.0 (${tb.getParameter(7938)})`);
                        break;
                    case 35724:
                        var n = (t = tb.getParameter(35724)).match(/^WebGL GLSL ES ([0-9]\.[0-9][0-9]?)(?:$| .*)/);
                        null !== n && (3 == n[1].length && (n[1] += "0"), t = `OpenGL ES GLSL ES ${n[1]} (${t})`), t = nn(t);
                        break;
                    default: tg ||= 1280;
                }
                tZ[e] = t;
            } return t; }, glGetStringi: (e, t) => { if (2 > ty.version)
                return tg ||= 1282, 0; var n = t0[e]; return n ? 0 > t || t >= n.length ? (tg ||= 1281, 0) : n[t] : 7939 === e ? (n = ne().map(nn), n = t0[e] = n, 0 > t || t >= n.length ? (tg ||= 1281, 0) : n[t]) : (tg ||= 1280, 0); }, glGetUniformBlockIndex: (e, t) => tb.getUniformBlockIndex(tH[e], t ? K(y, t) : ""), glGetUniformLocation: (e, t) => { if (t = t ? K(y, t) : "", e = tH[e]) {
                var n, r = e, i = r.na, a = r.qb;
                if (!i) {
                    r.na = i = {};
                    r.pb = {};
                    var o = tb.getProgramParameter(r, 35718);
                    for (n = 0; n < o; ++n) {
                        var s = tb.getActiveUniform(r, n), l = s.name;
                        s = s.size;
                        var u = nr(l);
                        u = 0 < u ? l.slice(0, u) : l;
                        var c = r.Ua;
                        for (r.Ua += s, a[u] = [s, c], l = 0; l < s; ++l)
                            i[c] = l, r.pb[c++] = u;
                    }
                }
                if (r = e.na, i = 0, a = t, 0 < (n = nr(t)) && (i = parseInt(t.slice(n + 1)) >>> 0, a = t.slice(0, n)), (a = e.qb[a]) && i < a[0] && (r[i += a[1]] = r[i] || tb.getUniformLocation(e, t)))
                    return i;
            }
            else
                tg ||= 1281; return -1; }, glInvalidateFramebuffer: (e, t, n) => { for (var r = t7[t], i = 0; i < t; i++)
                r[i] = S[n + 4 * i >> 2]; tb.invalidateFramebuffer(e, r); }, glIsBuffer: e => (e = tz[e]) ? tb.isBuffer(e) : 0, glIsFramebuffer: e => (e = t$[e]) ? tb.isFramebuffer(e) : 0, glIsProgram: e => (e = tH[e]) ? tb.isProgram(e) : 0, glIsVertexArray: e => (e = tK[e]) ? tb.isVertexArray(e) : 0, glLinkProgram: e => { e = tH[e]; tb.linkProgram(e); e.na = 0; e.qb = {}; }, glPixelStorei: (e, t) => { 3317 == e ? t1 = t : 3314 == e && (t2 = t); tb.pixelStorei(e, t); }, glPolygonOffset: (e, t) => tb.polygonOffset(e, t), glReadBuffer: e => tb.readBuffer(e), glReadPixels: (e, t, n, r, i, a, o) => { if (tb.Ka)
                tb.readPixels(e, t, n, r, i, a, o);
            else {
                var s = ni(a);
                o >>>= 31 - Math.clz32(s.BYTES_PER_ELEMENT);
                tb.readPixels(e, t, n, r, i, a, s, o);
            } }, glRenderbufferStorage: (e, t, n, r) => tb.renderbufferStorage(e, t, n, r), glRenderbufferStorageMultisample: (e, t, n, r, i) => tb.renderbufferStorageMultisample(e, t, n, r, i), glSamplerParameterf: (e, t, n) => { tb.samplerParameterf(tJ[e], t, n); }, glSamplerParameteri: (e, t, n) => { tb.samplerParameteri(tJ[e], t, n); }, glScissor: (e, t, n, r) => tb.scissor(e, t, n, r), glShaderSource: (e, t, n, r) => { for (var i = "", a = 0; a < t; ++a) {
                var o = (o = C[n + 4 * a >> 2]) ? K(y, o, r ? C[r + 4 * a >> 2] : undefined) : "";
                i += o;
            } tb.shaderSource(tq[e], i); }, glStencilFunc: (e, t, n) => tb.stencilFunc(e, t, n), glStencilFuncSeparate: (e, t, n, r) => tb.stencilFuncSeparate(e, t, n, r), glStencilMask: e => tb.stencilMask(e), glStencilMaskSeparate: (e, t) => tb.stencilMaskSeparate(e, t), glStencilOp: (e, t, n) => tb.stencilOp(e, t, n), glStencilOpSeparate: (e, t, n, r) => tb.stencilOpSeparate(e, t, n, r), glTexParameteri: (e, t, n) => tb.texParameteri(e, t, n), glTexStorage2D: (e, t, n, r, i) => tb.texStorage2D(e, t, n, r, i), glTexStorage3D: (e, t, n, r, i, a) => tb.texStorage3D(e, t, n, r, i, a), glTexSubImage2D: (e, t, n, r, i, a, o, s, l) => { if (tb.ga)
                tb.texSubImage2D(e, t, n, r, i, a, o, s, l);
            else if (l) {
                var u = ni(s);
                tb.texSubImage2D(e, t, n, r, i, a, o, s, u, l >>> 31 - Math.clz32(u.BYTES_PER_ELEMENT));
            }
            else {
                if (l) {
                    u = ni(s);
                    var c = a * ((t2 || i) * (({ 5: 3, 6: 4, 8: 2, 29502: 3, 29504: 4, 26917: 2, 26918: 2, 29846: 3, 29847: 4 })[o - 6402] || 1) * u.BYTES_PER_ELEMENT + t1 - 1 & -t1);
                    l = u.subarray(l >>> 31 - Math.clz32(u.BYTES_PER_ELEMENT), l + c >>> 31 - Math.clz32(u.BYTES_PER_ELEMENT));
                }
                else
                    l = null;
                tb.texSubImage2D(e, t, n, r, i, a, o, s, l);
            } }, glTexSubImage3D: (e, t, n, r, i, a, o, s, l, u, c) => { if (tb.ga)
                tb.texSubImage3D(e, t, n, r, i, a, o, s, l, u, c);
            else if (c) {
                var d = ni(u);
                tb.texSubImage3D(e, t, n, r, i, a, o, s, l, u, d, c >>> 31 - Math.clz32(d.BYTES_PER_ELEMENT));
            }
            else
                tb.texSubImage3D(e, t, n, r, i, a, o, s, l, u, null); }, glUniform1i: (e, t) => { var n = tb, r = n.uniform1i, i = tb.Db; if (i) {
                var a = i.na[e];
                if ("number" == typeof a) {
                    (i.na[e] = a = tb.getUniformLocation(i, i.pb[e] + (0 < a ? `[${a}]` : "")));
                }
                e = a;
            }
            else
                tg ||= 1282, e = undefined; r.call(n, e, t); }, glUniformBlockBinding: (e, t, n) => { e = tH[e]; tb.uniformBlockBinding(e, t, n); }, glUseProgram: e => { e = tH[e]; tb.useProgram(e); tb.Db = e; }, glVertexAttribDivisor: (e, t) => { tb.vertexAttribDivisor(e, t); }, glVertexAttribIPointer: (e, t, n, r, i) => { tb.vertexAttribIPointer(e, t, n, r, i); }, glVertexAttribPointer: (e, t, n, r, i, a) => { tb.vertexAttribPointer(e, t, n, !!r, i, a); }, glViewport: (e, t, n, r) => tb.viewport(e, t, n, r), invoke_vii: function (e, t, n) { var r = nb(); try {
                ny.get(e)(t, n);
            }
            catch (e) {
                if (nv(r), e !== e + 0)
                    throw e;
                nm(1, 0);
            } }, isWindowsBrowser: function () { return -1 < navigator.platform.indexOf("Win"); }, provokingVertexWEBGL: function (e, t) { if ((e = tQ[e].F.kb)) {
                e.provokingVertexWEBGL(t);
            } }, upload_image: function (t, n) { var r = e.images; if (r && (n = r.get(n))) {
                ((t = tQ[t].F).pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true), t.texImage2D(t.TEXTURE_2D, 0, t.RGBA, t.RGBA, t.UNSIGNED_BYTE, n), t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false));
            } }, wasm_start_image_decode: function (t, n, r) { n = new Uint8Array(ng.buffer, n, r); (r = new Uint8Array(r)).set(n); createImageBitmap(new Blob([r])).then(function (n) { var r = new OffscreenCanvas(n.width, n.height).getContext("2d"); r.drawImage(n, 0, 0); var i = (r = r.getImageData(0, 0, n.width, n.height)).data.length, a = e.wb(i); new Uint8Array(ng.buffer, a, i).set(r.data); e.jc(t, n.width, n.height, a, i); }).catch(function (n) { n = n.message || "decode failed"; var r = e.zc(n) + 1, i = e.wb(r); e.Fc(n, i, r); e.kc(t, i); e.ic(i); }); } }; function nS() { if (e.calledRun = true, !R) {
            if (F = true, !e.noFSInit && !eu) {
                var t, n;
                eu = true;
                t ??= e.stdin;
                n ??= e.stdout;
                r ??= e.stderr;
                t ? eT("stdin", t) : eF("/dev/tty", "/dev/stdin");
                n ? eT("stdout", null, n) : eF("/dev/tty", "/dev/stdout");
                r ? eT("stderr", null, r) : eF("/dev/tty1", "/dev/stderr");
                eP("/dev/stdin", 0);
                eP("/dev/stdout", 1);
                eP("/dev/stderr", 1);
            }
            if (i.__wasm_call_ctors(), ec = false, v?.(e), e.onRuntimeInitialized?.(), e.postRun)
                for ("function" == typeof e.postRun && (e.postRun = [e.postRun]); e.postRun.length;) {
                    var r = e.postRun.shift();
                    N.push(r);
                }
            V(N);
        } } if (i = await async function () { function t(t) { nu = (t = i = t.exports).free; nc = t.malloc; e._setWebImage = t.setWebImage; nd = t.__getTypeName; e._wasm_image_decode_complete = t.wasm_image_decode_complete; e._wasm_image_decode_error = t.wasm_image_decode_error; nh = e._ma_device__on_notification_unlocked = t.ma_device__on_notification_unlocked; e._ma_malloc_emscripten = t.ma_malloc_emscripten; e._ma_free_emscripten = t.ma_free_emscripten; nf = e._ma_device_process_pcm_frames_capture__webaudio = t.ma_device_process_pcm_frames_capture__webaudio; np = e._ma_device_process_pcm_frames_playback__webaudio = t.ma_device_process_pcm_frames_playback__webaudio; nm = t.setThrew; nv = t._emscripten_stack_restore; nb = t.emscripten_stack_get_current; th.vij = t.dynCall_vij; th.iij = t.dynCall_iij; th.ji = t.dynCall_ji; th.iijii = t.dynCall_iijii; th.iiiji = t.dynCall_iiiji; th.iiji = t.dynCall_iiji; th.jii = t.dynCall_jii; th.vijj = t.dynCall_vijj; th.jiji = t.dynCall_jiji; th.viijii = t.dynCall_viijii; th.iiiiij = t.dynCall_iiiiij; th.iiiiijj = t.dynCall_iiiiijj; th.iiiiiijj = t.dynCall_iiiiiijj; ng = t.memory; ny = t.__indirect_function_table; P(); return i; } var n = { env: n_, wasi_snapshot_preview1: n_ }; return e.instantiateWasm ? new Promise(r => { e.instantiateWasm(n, (e, n) => { r(t(e)); }); }) : (B ??= e.locateFile ? e.locateFile("webgl2_advanced.wasm", p) : p + "webgl2_advanced.wasm", t((await O(n)).instance)); }(), e.preRun)
            for ("function" == typeof e.preRun && (e.preRun = [e.preRun]); e.preRun.length;)
                W(); V(U); e.setStatus ? (e.setStatus("Running..."), setTimeout(() => { setTimeout(() => e.setStatus(""), 1); nS(); }, 1)) : nS(); return F ? e : new Promise((e, t) => { v = e; b = t; }); }); }, e => { e.exports = JSON.parse('{"name":"@rive-app/webgl2","version":"2.43.0","description":"Rive\'s webgl2 based web api.","main":"rive.js","homepage":"https://rive.app","repository":{"type":"git","url":"https://github.com/rive-app/rive-wasm/tree/master/js"},"keywords":["rive","animation"],"author":"Rive","contributors":["Luigi Rosso <luigi@rive.app> (https://rive.app)","Maxwell Talbot <max@rive.app> (https://rive.app)","Arthur Vivian <arthur@rive.app> (https://rive.app)","Umberto Sonnino <umberto@rive.app> (https://rive.app)","Matthew Sullivan <matt.j.sullivan@gmail.com> (mailto:matt.j.sullivan@gmail.com)","Chris Dalton <chris@rive.app> (https://rive.app)"],"license":"MIT","files":["rive.js","rive.wasm","rive_fallback.wasm","rive.js.map","rive.d.ts","rive_advanced.mjs.d.ts","runtimeLoader.d.ts","utils","semantics"],"typings":"rive.d.ts","dependencies":{},"browser":{"fs":false,"path":false}}'); }, (e, t, n) => { n.r(t); n.d(t, { AccessibilityOverlay: () => i.AccessibilityOverlay, CHECK_STATE_MASK: () => a.CHECK_STATE_MASK, CHECK_STATE_OFFSET: () => a.CHECK_STATE_OFFSET, SemanticActionType: () => a.SemanticActionType, SemanticCheckState: () => a.SemanticCheckState, SemanticMode: () => a.SemanticMode, SemanticRole: () => a.SemanticRole, SemanticState: () => a.SemanticState, SemanticTrait: () => a.SemanticTrait, SemanticTreeModel: () => r.SemanticTreeModel, checkStateOf: () => a.checkStateOf, hasState: () => a.hasState, hasTrait: () => a.hasTrait, roleName: () => a.roleName, stateNames: () => a.stateNames, traitNames: () => a.traitNames }); var r = n(7), i = n(9), a = n(8); }, (e, t, n) => { n.r(t); n.d(t, { SemanticTreeModel: () => a }); var r = n(8), i = function (e, t, n) { if (n || 2 == arguments.length)
            for (var r, i = 0, a = t.length; i < a; i++)
                !r && i in t || (r || (r = Array.prototype.slice.call(t, 0, i)), r[i] = t[i]); return e.concat(r || Array.prototype.slice.call(t)); }, a = function () { function e() { this._nodesById = new Map; this._roots = []; this._semanticVersion = 0; this._geometryVersion = 0; this._geometryChangedIds = new Set; this._semanticChangedIds = new Set; this._debug = false; } Object.defineProperty(e.prototype, "nodeCount", { get: function () { return this._nodesById.size; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "semanticVersion", { get: function () { return this._semanticVersion; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "geometryVersion", { get: function () { return this._geometryVersion; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "geometryChangedIds", { get: function () { return this._geometryChangedIds; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "semanticChangedIds", { get: function () { return this._semanticChangedIds; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "roots", { get: function () { return this._roots; }, enumerable: false, configurable: true }); e.prototype.nodeById = function (e) { return this._nodesById.get(e); }; e.prototype.siblingIndexOf = function (e) { var t = this._nodesById.get(e); if (!t)
            return -1; if (t.parentId < 0)
            return this._roots.indexOf(e); var n = this._nodesById.get(t.parentId); return n ? n.children.indexOf(e) : -1; }; e.prototype.detach = function (e) { var t = this._nodesById.get(e); if (t)
            if (t.parentId < 0) {
                var n = this._roots.indexOf(e);
                if (-1 !== n) {
                    this._roots.splice(n, 1);
                }
            }
            else {
                var r = this._nodesById.get(t.parentId);
                if (r) {
                    var n = r.children.indexOf(e);
                    if (-1 !== n) {
                        r.children.splice(n, 1);
                    }
                }
            } }; e.prototype.attach = function (e, t, n) { var r = this._nodesById.get(e); if (r)
            if (t < 0) {
                r.parentId = -1;
                var i, a, o = (i = n, a = this._roots.length, i < 0 ? 0 : i > a ? a : i);
                this._roots.splice(o, 0, e);
            }
            else {
                var s = this._nodesById.get(t);
                if (s) {
                    r.parentId = t;
                    var l, u, o = (l = n, u = s.children.length, l < 0 ? 0 : l > u ? u : l);
                    s.children.splice(o, 0, e);
                }
                else
                    r.parentId = -1, this._roots.push(e);
            } }; e.prototype.removeSubtree = function (e) { var t = this._nodesById.get(e); if (t) {
            for (var n = i([], t.children, true), r = 0; r < n.length; r++) {
                var a = n[r];
                this.removeSubtree(a);
            }
            this.detach(e);
            this._nodesById.delete(e);
        } }; e.prototype.applyDiff = function (e) { var t, n, r = this; this._geometryChangedIds.clear(); this._semanticChangedIds.clear(); for (var i = false, a = false, d = function () { i = true; }, h = function (e) { i = true; r._semanticChangedIds.add(e); }, f = function (e) { a = true; r._geometryChangedIds.add(e); }, p = 0, m = e.removed; p < m.length; p++) {
            var v = m[p];
            if (this._nodesById.has(v)) {
                (this.removeSubtree(v), d());
            }
        } for (var b = 0, g = e.added; b < g.length; b++) {
            var y, w = g[b], _ = this._nodesById.get(w.id);
            _ ? (s(_, w) && (u(_, w), h(w.id)), l(_, w) && (c(_, w), f(w.id))) : (this._nodesById.set(w.id, { id: (y = w).id, parentId: -1, role: y.role, label: y.label, value: y.value, hint: y.hint, stateFlags: y.stateFlags, traitFlags: y.traitFlags, headingLevel: y.headingLevel, minX: y.minX, minY: y.minY, maxX: y.maxX, maxY: y.maxY, children: [] }), h(w.id), f(w.id));
            this.detach(w.id);
            this.attach(w.id, w.parentId, w.siblingIndex);
        } for (var S = 0, C = e.moved; S < C.length; S++) {
            var w = C[S], _ = this._nodesById.get(w.id);
            if (_) {
                var A = _.parentId !== w.parentId, E = this.siblingIndexOf(w.id);
                if (l(_, w)) {
                    (c(_, w), f(w.id));
                }
                this.detach(w.id);
                this.attach(w.id, w.parentId, w.siblingIndex);
                if ((A || this.siblingIndexOf(w.id) !== E)) {
                    d();
                }
            }
        } for (var I = 0, M = e.childrenUpdated; I < M.length; I++) {
            var R = M[I];
            if (R.parentId < 0) {
                var x = R.childIds.filter(function (e) { return r._nodesById.has(e); });
                if (!o(this._roots, x)) {
                    this._roots.length = 0;
                    (t = this._roots).push.apply(t, x);
                    for (var F = 0, P = this._roots; F < P.length; F++) {
                        var v = P[F], k = this._nodesById.get(v);
                        if (k) {
                            (k.parentId = -1);
                        }
                    }
                    d();
                }
            }
            else {
                var T = this._nodesById.get(R.parentId);
                if (!T)
                    continue;
                var x = R.childIds.filter(function (e) { return r._nodesById.has(e); });
                if (!o(T.children, x)) {
                    T.children.length = 0;
                    (n = T.children).push.apply(n, x);
                    for (var L = 0, O = T.children; L < O.length; L++) {
                        var v = O[L], k = this._nodesById.get(v);
                        if (k) {
                            (k.parentId = R.parentId);
                        }
                    }
                    d();
                }
            }
        } for (var B = 0, j = e.updatedSemantic; B < j.length; B++) {
            var w = j[B], _ = this._nodesById.get(w.id);
            if (_ && s(_, w)) {
                (u(_, w), h(w.id));
            }
        } for (var D = 0, V = e.updatedGeometry; D < V.length; D++) {
            var w = V[D], _ = this._nodesById.get(w.id);
            if (_ && l(_, w)) {
                (c(_, w), f(w.id));
            }
        } if ((i || a)) {
            (i && this._semanticVersion++, a && this._geometryVersion++, this._debug && this.logDiff(e, i, a));
        } }; Object.defineProperty(e.prototype, "debug", { set: function (e) { this._debug = e; }, enumerable: false, configurable: true }); e.prototype.logDiff = function (e, t, n) { for (var i = ["[rive:semantics] semantic v".concat(this._semanticVersion) + (n ? " geometry v".concat(this._geometryVersion) : "") + (t ? "" : " (geometry-only)")], a = 0, o = e.removed; a < o.length; a++) {
            var s = o[a];
            i.push("  - removed #".concat(s));
        } for (var l = 0, u = e.added; l < u.length; l++) {
            var c = u[l];
            i.push("  + added #".concat(c.id, " ").concat((0, r.roleName)(c.role)) + (c.label ? ' "'.concat(c.label, '"') : "") + " bounds:(".concat(c.minX.toFixed(1), ",").concat(c.minY.toFixed(1), ")-(").concat(c.maxX.toFixed(1), ",").concat(c.maxY.toFixed(1), ")") + " states=[".concat((0, r.stateNames)(c.stateFlags), "]") + " traits=[".concat((0, r.traitNames)(c.traitFlags), "]"));
        } for (var d = 0, h = e.moved; d < h.length; d++) {
            var c = h[d];
            i.push("  ~ moved #".concat(c.id, " → parent=").concat(c.parentId, " idx=").concat(c.siblingIndex) + " bounds:(".concat(c.minX.toFixed(1), ",").concat(c.minY.toFixed(1), ")-(").concat(c.maxX.toFixed(1), ",").concat(c.maxY.toFixed(1), ")"));
        } for (var f = 0, p = e.childrenUpdated; f < p.length; f++) {
            var m = p[f];
            i.push("  ↕ children of ".concat(m.parentId < 0 ? "root" : "#" + m.parentId, ": [").concat(m.childIds.join(", "), "]"));
        } for (var v = 0, b = e.updatedSemantic; v < b.length; v++) {
            var c = b[v];
            i.push("  ✎ semantic #".concat(c.id, " ").concat((0, r.roleName)(c.role)) + (c.label ? ' "'.concat(c.label, '"') : "") + " states=[".concat((0, r.stateNames)(c.stateFlags), "]") + " traits=[".concat((0, r.traitNames)(c.traitFlags), "]"));
        } for (var g = 0, y = e.updatedGeometry; g < y.length; g++) {
            var c = y[g];
            i.push("  ⊞ geometry #".concat(c.id, " (").concat(c.minX.toFixed(1), ",").concat(c.minY.toFixed(1), ")-(").concat(c.maxX.toFixed(1), ",").concat(c.maxY.toFixed(1), ")"));
        } console.log(i.join("\n")); }; e.prototype.flattened = function () { for (var e = this, t = [], n = function (r, i) { var a = e._nodesById.get(r); if (a) {
            t.push({ depth: i, node: a });
            for (var o = 0, s = a.children; o < s.length; o++)
                n(s[o], i + 1);
        } }, r = 0, i = this._roots; r < i.length; r++)
            n(i[r], 0); return t; }; return e; }(); function o(e, t) { if (e.length !== t.length)
            return false; for (var n = 0; n < e.length; n++)
            if (e[n] !== t[n])
                return false; return true; } function s(e, t) { return e.role !== t.role || e.label !== t.label || e.value !== t.value || e.hint !== t.hint || e.stateFlags !== t.stateFlags || e.traitFlags !== t.traitFlags || e.headingLevel !== t.headingLevel; } function l(e, t) { return e.minX !== t.minX || e.minY !== t.minY || e.maxX !== t.maxX || e.maxY !== t.maxY; } function u(e, t) { e.role = t.role; e.label = t.label; e.value = t.value; e.hint = t.hint; e.stateFlags = t.stateFlags; e.traitFlags = t.traitFlags; e.headingLevel = t.headingLevel; } function c(e, t) { e.minX = t.minX; e.minY = t.minY; e.maxX = t.maxX; e.maxY = t.maxY; } }, (e, t, n) => { n.r(t); n.d(t, { CHECK_STATE_MASK: () => l, CHECK_STATE_OFFSET: () => s, SemanticActionType: () => f, SemanticCheckState: () => o, SemanticMode: () => c, SemanticRole: () => r, SemanticState: () => i, SemanticTrait: () => d, checkStateOf: () => u, hasState: () => a, hasTrait: () => h, roleName: () => _, stateNames: () => S, traitNames: () => C }); var r = { none: 0, button: 1, link: 2, checkbox: 3, switchControl: 4, slider: 5, textField: 6, text: 7, image: 8, group: 9, list: 10, listItem: 11, tab: 12, tabList: 13, dialog: 14, alertDialog: 15, radioGroup: 16, radioButton: 17 }, i = { None: 0, Expanded: 1, Selected: 2, Toggled: 16, Required: 32, Disabled: 64, Focused: 128, Hidden: 256, LiveRegion: 512, ReadOnly: 1024, Modal: 2048, Obscured: 4096, Multiline: 8192 }; function a(e, t) { return (e & t) != 0; } var o = { Unchecked: 0, Checked: 1, Mixed: 2 }, s = 2, l = 12; function u(e) { var t = (e & l) >> s; return t >= o.Mixed ? o.Mixed : t; } var c = { Disabled: "disabled", Enabled: "enabled" }, d = { None: 0, Expandable: 1, Selectable: 2, Checkable: 4, Toggleable: 8, Requirable: 16, Enablable: 32, Focusable: 64 }; function h(e, t) { return (e & t) != 0; } for (var f = { tap: 0, increase: 1, decrease: 2 }, p = {}, m = 0, v = Object.entries(r); m < v.length; m++) {
            var b = v[m], g = b[0];
            p[b[1]] = g;
        } var y = Object.entries(i).filter(function (e) { return 0 !== e[1]; }), w = Object.entries(d).filter(function (e) { return 0 !== e[1]; }); function _(e) { var t; return null != (t = p[e]) ? t : "unknown(".concat(e, ")"); } function S(e) { if (0 === e)
            return "none"; for (var t = [], n = 0; n < y.length; n++) {
            var r = y[n], i = r[0];
            if (e & r[1]) {
                t.push(i);
            }
        } switch (u(e)) {
            case o.Checked:
                t.push("Checked");
                break;
            case o.Mixed: t.push("Mixed");
        } return t.join(", ") || "none"; } function C(e) { if (0 === e)
            return "none"; for (var t = [], n = 0; n < w.length; n++) {
            var r = w[n], i = r[0];
            if (e & r[1]) {
                t.push(i);
            }
        } return t.join(", ") || "none"; } }, (e, t, n) => { n.r(t); n.d(t, { AccessibilityOverlay: () => i }); var r = n(8), i = function () { function e(e) { var t, n = this; this.elements = new Map; this.descElements = new Map; this.lastSemanticVersion = -1; this.lastGeometryVersion = -1; this.pendingTextGeometry = []; this.textGeometryKeys = new WeakMap; this.lastCanvasPositioning = { width: -1, height: -1, offsetTop: -1, offsetLeft: -1 }; this._geometryDirty = true; this.isUpdating = false; this.transformContainer = null; this._artboardBounds = { minX: 0, minY: 0, maxX: 0, maxY: 0 }; this.repositionTimer = null; this.canvasResizeObserver = null; this.parentResizeObserver = null; this.positionObserver = null; this._onWindowResize = function () { return n.scheduleReposition(); }; this.instanceId = e.instanceId; this.fireAction = e.fireAction; this.requestFocus = e.requestFocus; this.clearFocus = e.clearFocus; this.canvas = e.canvas; this.semanticsOptions = e.semanticsOptions; this.allowFocusInterrupt = null != (t = e.allowFocusInterrupt) && t; this.container = this.createContainer(e.canvas); this.attachPositionObservers(); } e.prototype.getSemanticOverlayContainer = function () { return this.container; }; e.prototype.attachPositionObservers = function () { var e = this; this.canvasResizeObserver = new ResizeObserver(function () { return e.scheduleReposition(); }); this.canvasResizeObserver.observe(this.canvas); var t = this.canvas.parentElement; if (t) {
            (this.parentResizeObserver = new ResizeObserver(function () { return e.scheduleReposition(); }), this.parentResizeObserver.observe(t));
        } window.addEventListener("resize", this._onWindowResize); this.observePosition(); }; e.prototype.observePosition = function () { var e, t = this; if (!("u" < typeof IntersectionObserver)) {
            null == (e = this.positionObserver) || e.disconnect();
            this.positionObserver = null;
            var n = this.canvas.getBoundingClientRect();
            if (n.width && n.height) {
                var r = [n.top, window.innerWidth - n.right, window.innerHeight - n.bottom, n.left].map(function (e) { return "".concat(-Math.round(e), "px"); }).join(" "), i = false;
                this.positionObserver = new IntersectionObserver(function () { if (!i) {
                    i = true;
                    return;
                } t.scheduleReposition(); }, { threshold: 1, rootMargin: r });
                this.positionObserver.observe(this.canvas);
            }
        } }; e.prototype.scheduleReposition = function () { var e = this; this._geometryDirty = true; if (null === this.repositionTimer) {
            (this.repositionTimer = setTimeout(function () { e.repositionTimer = null; e.syncContainerGeometry(); e.observePosition(); }, 500));
        } }; e.prototype.syncContainerGeometry = function () { var e = this.canvas.getBoundingClientRect(), t = this.canvas.offsetTop, n = this.canvas.offsetLeft; if ((e.width !== this.lastCanvasPositioning.width || e.height !== this.lastCanvasPositioning.height || t !== this.lastCanvasPositioning.offsetTop || n !== this.lastCanvasPositioning.offsetLeft)) {
            (this.container.style.top = t + "px", this.container.style.left = n + "px", this.container.style.width = e.width + "px", this.container.style.height = e.height + "px", this.container.tabIndex = -1, this.lastCanvasPositioning.width = e.width, this.lastCanvasPositioning.height = e.height, this.lastCanvasPositioning.offsetTop = t, this.lastCanvasPositioning.offsetLeft = n);
        } }; e.prototype.createContainer = function (e) { var t, n, r = document.createElement("div"); r.id = "rive-a11y-".concat(this.instanceId); r.setAttribute("role", "region"); r.setAttribute("aria-label", null != (n = null == (t = this.semanticsOptions) ? undefined : t.riveCanvasLabel) ? n : "Rive animation"); var i = e.getBoundingClientRect(); r.style.cssText = ["position:absolute", "top:".concat(e.offsetTop, "px"), "left:".concat(e.offsetLeft, "px"), "width:".concat(i.width, "px"), "height:".concat(i.height, "px"), "overflow:hidden;pointer-events:none;opacity:0"].join(";"); e.insertAdjacentElement("afterend", r); return r; }; e.prototype.needsUpdate = function (e) { var t = e.semanticVersion !== this.lastSemanticVersion, n = e.geometryVersion !== this.lastGeometryVersion, r = this._geometryDirty || !this.transformContainer; return t || n || r ? { semanticChanged: t, nodeGeometryChanged: n, layoutChanged: r } : null; }; e.prototype.update = function (e, t, n, r, i) { var a = null != i ? i : this.needsUpdate(e); if (!a && t) {
            (a = { semanticChanged: false, nodeGeometryChanged: false, layoutChanged: true });
        } if (a) {
            this.performUpdate(e, t, n, r, a);
        } }; e.prototype.performUpdate = function (e, t, n, r, i) { var a, o = i.semanticChanged, s = i.nodeGeometryChanged, l = e.semanticVersion - this.lastSemanticVersion > 1; if (this.lastSemanticVersion = e.semanticVersion, this.lastGeometryVersion = e.geometryVersion, this.isUpdating = true, this._artboardBounds = r, t && (this.syncContainerGeometry(), this.syncTransformContainer(t, n, r), this._geometryDirty = false), o) {
            var u = null != (a = this.transformContainer) ? a : this.container, c = new Set;
            this.rebuildChildren(u, e.roots, e, 0, 0, c, l);
            var d = [];
            this.elements.forEach(function (e, t) { c.has(t) || d.push(t); });
            for (var h = 0; h < d.length; h++) {
                var f = d[h], p = this.elements.get(f);
                if (p && p.parentNode) {
                    p.parentNode.removeChild(p);
                }
                this.elements.delete(f);
                var m = this.descElements.get(f);
                if (m && m.parentNode) {
                    m.parentNode.removeChild(m);
                }
                this.descElements.delete(f);
            }
        }
        else
            s && this.updateGeometryForChangedNodes(e); this.flushTextGeometry(); this.isUpdating = false; }; e.prototype.destroy = function () { var e, t, n; if (null !== this.repositionTimer) {
            (clearTimeout(this.repositionTimer), this.repositionTimer = null);
        } window.removeEventListener("resize", this._onWindowResize); null == (e = this.canvasResizeObserver) || e.disconnect(); null == (t = this.parentResizeObserver) || t.disconnect(); null == (n = this.positionObserver) || n.disconnect(); if (this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        } this.elements.clear(); this.descElements.clear(); this.pendingTextGeometry.length = 0; }; e.prototype.rebuildChildren = function (e, t, n, i, a, o, s) { for (var l = 0; l < t.length; l++) {
            var u = t[l], c = n.nodeById(u);
            if (c) {
                o.add(u);
                var d = this.elements.get(u), h = !d;
                d || (d = this.createElement(c), this.elements.set(u, d));
                if ((h || s || n.semanticChangedIds.has(u))) {
                    this.applyAttributes(d, c);
                }
                this.applyPosition(d, c, i, a);
                var f = e.children[l];
                if (f !== d && (f ? e.insertBefore(d, f) : e.appendChild(d)), (0, r.hasTrait)(c.traitFlags, r.SemanticTrait.Focusable) && (0, r.hasState)(c.stateFlags, r.SemanticState.Focused)) {
                    var p = document.activeElement, m = null == p ? undefined : p.closest('[aria-modal="true"]'), v = !!m && this.container.contains(m) && !m.contains(d);
                    if (p !== d && !v && this.canMoveFocus()) {
                        d.focus();
                    }
                }
                if (c.children.length > 0) {
                    this.rebuildChildren(d, c.children, n, c.minX, c.minY, o, s);
                }
                if (h) {
                    this.autoFocusDialogOnAppear(d, c, n);
                }
            }
        } }; e.prototype.updateGeometryForChangedNodes = function (e) { for (var t, n, r = 0, i = Array.from(e.geometryChangedIds); r < i.length; r++) {
            var a = i[r], o = e.nodeById(a);
            if (o) {
                var s = 0, l = 0, u = null != (t = this.transformContainer) ? t : this.container;
                if (o.parentId >= 0) {
                    var c = e.nodeById(o.parentId);
                    if (c) {
                        (s = c.minX, l = c.minY, u = null != (n = this.elements.get(o.parentId)) ? n : u);
                    }
                }
                this.updateNodeGeometrySubtree(e, a, s, l, u);
            }
        } }; e.prototype.updateNodeGeometrySubtree = function (e, t, n, r, i) { var a = e.nodeById(t); if (a) {
            var o = this.elements.get(t);
            if (o) {
                this.applyPosition(o, a, n, r);
                for (var s = 0, l = a.children; s < l.length; s++) {
                    var u = l[s];
                    this.updateNodeGeometrySubtree(e, u, a.minX, a.minY, o);
                }
            }
        } }; e.prototype.canMoveFocus = function () { var e = document.activeElement; return e === this.canvas || this.container.contains(e) || this.allowFocusInterrupt; }; e.prototype.autoFocusDialogOnAppear = function (e, t, n) { if (g(t.role, t.stateFlags) && this.canMoveFocus()) {
            var r, i = document.activeElement;
            if (!(i && i !== e && e.contains(i))) {
                var a = null != (r = this.routeDefaultFocusTarget(t, n)) ? r : e;
                a.hasAttribute("tabindex") || a.setAttribute("tabindex", "-1");
                if (document.activeElement !== a) {
                    a.focus({ preventScroll: true });
                }
            }
        } }; e.prototype.routeDefaultFocusTarget = function (e, t) { for (var n, i = 0, a = e.children; i < a.length; i++) {
            var o = a[i], s = t.nodeById(o);
            if (s) {
                var l, u = this.elements.get(o);
                if (u && (b((l = s).role) || (0, r.hasTrait)(l.traitFlags, r.SemanticTrait.Focusable)))
                    return u;
                if (s.children.length > 0 || !s.label) {
                    var c = this.routeDefaultFocusTarget(s, t);
                    if (c)
                        return c;
                    continue;
                }
                if (u)
                    return null != (n = u.querySelector(":scope > span")) ? n : u;
            }
        } return null; }; Object.defineProperty(e.prototype, "nodeIdPrefix", { get: function () { return "rive-".concat(this.instanceId, "-sem-"); }, enumerable: false, configurable: true }); e.prototype.nodeIdFromElement = function (e) { if (!e.id.startsWith(this.nodeIdPrefix))
            return null; var t = e.id.slice(this.nodeIdPrefix.length); if (!t)
            return null; var n = Number(t); return Number.isNaN(n) ? null : n; }; e.prototype.createElement = function (e) { var t = function (e) { switch (e) {
            case r.SemanticRole.link: return "a";
            case r.SemanticRole.text:
            default: return "div";
        } }(e.role), n = document.createElement(t); if (n.id = "".concat(this.nodeIdPrefix).concat(e.id), n.style.cssText = h, e.role === r.SemanticRole.text) {
            var i = document.createElement("span");
            i.style.cssText = f;
            n.appendChild(i);
        } this.attachActionHandlers(n, e); return n; }; e.prototype.attachRovingNav = function (e, t) { var n = this; e.addEventListener("keydown", function (i) { var a = null; if ("ArrowRight" === i.key || "ArrowDown" === i.key ? a = "next" : "ArrowLeft" === i.key || "ArrowUp" === i.key ? a = "prev" : t.includeHomeEnd && "Home" === i.key ? a = "first" : t.includeHomeEnd && "End" === i.key && (a = "last"), a) {
            i.preventDefault();
            var o = t.members(), s = o.indexOf(e);
            if (!(s < 0)) {
                var l = o.length, u = "next" === a ? o[(s + 1) % l] : "prev" === a ? o[(s - 1 + l) % l] : "first" === a ? o[0] : o[l - 1];
                if (u && u !== e) {
                    u.focus();
                    var c = n.nodeIdFromElement(u);
                    if (null !== c) {
                        n.fireAction(c, r.SemanticActionType.tap);
                    }
                }
            }
        } }); }; e.prototype.attachActionHandlers = function (e, t) { var n = this, i = t.role, a = t.id; if (function (e) { switch (e) {
            case r.SemanticRole.button:
            case r.SemanticRole.link:
            case r.SemanticRole.checkbox:
            case r.SemanticRole.switchControl:
            case r.SemanticRole.tab:
            case r.SemanticRole.radioButton: return true;
            default: return false;
        } }(i)) {
            e.addEventListener("click", function () { n.fireAction(a, r.SemanticActionType.tap); });
            var o = i === r.SemanticRole.link ? ["Enter"] : ["Enter", " "];
            e.addEventListener("keydown", function (e) { if (o.includes(e.key)) {
                (e.preventDefault(), n.fireAction(a, r.SemanticActionType.tap));
            } });
        } if (i === r.SemanticRole.slider) {
            e.addEventListener("keydown", function (e) { "ArrowRight" === e.key || "ArrowUp" === e.key ? (e.preventDefault(), n.fireAction(a, r.SemanticActionType.increase)) : ("ArrowLeft" === e.key || "ArrowDown" === e.key) && (e.preventDefault(), n.fireAction(a, r.SemanticActionType.decrease)); });
        } if (i === r.SemanticRole.tab) {
            this.attachRovingNav(e, { includeHomeEnd: true, members: function () { var t = e.parentElement; return t ? Array.from(t.children).filter(function (e) { return e instanceof HTMLElement && "tab" === e.getAttribute("role"); }) : []; } });
        } if (i === r.SemanticRole.radioButton) {
            this.attachRovingNav(e, { includeHomeEnd: false, members: function () { var t, n = null != (t = e.closest('[role="radiogroup"]')) ? t : e.parentElement; return n ? Array.from(n.querySelectorAll('[role="radio"]')) : []; } });
        } if ((0, r.hasTrait)(t.traitFlags, r.SemanticTrait.Focusable)) {
            e.addEventListener("focus", function () { n.requestFocus(a); });
        } }; e.prototype.applyAttributes = function (e, t) { var n, i, h, f = t.role, y = t.stateFlags, w = t.traitFlags, _ = function (e) { switch (e) {
            case r.SemanticRole.none: return "group";
            case r.SemanticRole.button: return "button";
            case r.SemanticRole.link: return null;
            case r.SemanticRole.checkbox: return "checkbox";
            case r.SemanticRole.switchControl: return "switch";
            case r.SemanticRole.slider: return "slider";
            case r.SemanticRole.textField: return "textbox";
            case r.SemanticRole.image: return "img";
            case r.SemanticRole.group: return "group";
            case r.SemanticRole.list: return "list";
            case r.SemanticRole.listItem: return "listitem";
            case r.SemanticRole.tab: return "tab";
            case r.SemanticRole.tabList: return "tablist";
            case r.SemanticRole.dialog: return "dialog";
            case r.SemanticRole.alertDialog: return "alertdialog";
            case r.SemanticRole.radioGroup: return "radiogroup";
            case r.SemanticRole.radioButton: return "radio";
            case r.SemanticRole.text:
            default: return null;
        } }(f); if (_ ? p(e, "role", _) : m(e, "role"), f === r.SemanticRole.link && p(e, "role", "link"), b(f) || (0, r.hasTrait)(w, r.SemanticTrait.Focusable) || f === r.SemanticRole.listItem ? p(e, "tabindex", "-1") : m(e, "tabindex"), t.label ? p(e, "aria-label", t.label) : m(e, "aria-label"), f === r.SemanticRole.slider) {
            if (t.value) {
                var S = parseFloat(t.value);
                Number.isFinite(S) ? p(e, "aria-valuenow", String(S)) : m(e, "aria-valuenow");
                p(e, "aria-valuetext", t.value);
            }
            else
                m(e, "aria-valuenow"), m(e, "aria-valuetext");
            p(e, "aria-orientation", "horizontal");
            v(e, "aria-readonly", (0, r.hasState)(y, r.SemanticState.ReadOnly));
        }
        else
            m(e, "aria-valuenow"), m(e, "aria-valuetext"), m(e, "aria-orientation"), m(e, "aria-readonly"); if (t.hint) {
            var C = "rive-".concat(this.instanceId, "-desc-").concat(t.id), A = this.descElements.get(t.id);
            A || ((A = document.createElement("span")).id = C, A.style.cssText = d, this.container.appendChild(A), this.descElements.set(t.id, A));
            if (A.textContent !== t.hint) {
                (A.textContent = t.hint);
            }
            p(e, "aria-describedby", C);
        }
        else {
            m(e, "aria-describedby");
            var E = this.descElements.get(t.id);
            if (E) {
                (E.parentNode && E.parentNode.removeChild(E), this.descElements.delete(t.id));
            }
        } if (f === r.SemanticRole.text) {
            var I = null != (n = e.querySelector(":scope > span")) ? n : e, M = null != (i = t.label) ? i : "";
            if (I.textContent !== M) {
                (I.textContent = M);
            }
            m(e, "aria-label");
            t.headingLevel > 0 ? (p(e, "role", "heading"), p(e, "aria-level", String(t.headingLevel))) : m(e, "aria-level");
        } if ((0, r.hasTrait)(w, r.SemanticTrait.Expandable) && a.has(f) ? v(e, "aria-expanded", (0, r.hasState)(y, r.SemanticState.Expanded)) : m(e, "aria-expanded"), f === r.SemanticRole.tab || (0, r.hasTrait)(w, r.SemanticTrait.Selectable) && o.has(f) ? v(e, "aria-selected", (0, r.hasState)(y, r.SemanticState.Selected)) : m(e, "aria-selected"), (0, r.hasTrait)(w, r.SemanticTrait.Checkable) && s.has(f)) {
            var R = (0, r.checkStateOf)(y);
            R === r.SemanticCheckState.Mixed && l.has(f) ? p(e, "aria-checked", "mixed") : v(e, "aria-checked", R === r.SemanticCheckState.Checked);
        }
        else
            m(e, "aria-checked"); (0, r.hasTrait)(w, r.SemanticTrait.Toggleable) ? (u.has(f) ? v(e, "aria-pressed", (0, r.hasState)(y, r.SemanticState.Toggled)) : m(e, "aria-pressed"), f === r.SemanticRole.switchControl && v(e, "aria-checked", (0, r.hasState)(y, r.SemanticState.Toggled))) : m(e, "aria-pressed"); (0, r.hasTrait)(w, r.SemanticTrait.Requirable) && c.has(f) ? v(e, "aria-required", (0, r.hasState)(y, r.SemanticState.Required)) : m(e, "aria-required"); (0, r.hasTrait)(w, r.SemanticTrait.Enablable) ? v(e, "aria-disabled", (0, r.hasState)(y, r.SemanticState.Disabled)) : m(e, "aria-disabled"); var x = f === r.SemanticRole.image && !t.label; if ((0, r.hasState)(y, r.SemanticState.Hidden) || (0, r.hasState)(y, r.SemanticState.Obscured) || x ? p(e, "aria-hidden", "true") : m(e, "aria-hidden"), (0, r.hasState)(y, r.SemanticState.LiveRegion) ? p(e, "aria-live", "polite") : m(e, "aria-live"), f === r.SemanticRole.textField) {
            if (v(e, "aria-readonly", (0, r.hasState)(y, r.SemanticState.ReadOnly)), v(e, "aria-multiline", (0, r.hasState)(y, r.SemanticState.Multiline)), 0 === t.children.length) {
                var F = null != (h = t.value) ? h : "";
                if (e.textContent !== F) {
                    (e.textContent = F);
                }
            }
        }
        else
            m(e, "aria-multiline"); g(f, y) ? p(e, "aria-modal", "true") : m(e, "aria-modal"); }; e.prototype.applyPosition = function (e, t, n, i) { var a = this._artboardBounds, o = Math.max(t.minX, a.minX), s = Math.max(t.minY, a.minY), l = Math.min(t.maxX, a.maxX), u = Math.min(t.maxY, a.maxY), c = Math.round(Math.max(0, l - o)) + "px", d = Math.round(Math.max(0, u - s)) + "px", h = Math.round(o - n) + "px", f = Math.round(s - i) + "px"; if (e.style.left !== h) {
            (e.style.left = h);
        } if (e.style.top !== f) {
            (e.style.top = f);
        } if (e.style.width !== c) {
            (e.style.width = c);
        } if (e.style.height !== d) {
            (e.style.height = d);
        } if (e.style.transform) {
            (e.style.transform = "");
        } if (t.role === r.SemanticRole.text) {
            this.pendingTextGeometry.push(e);
        } }; e.prototype.flushTextGeometry = function () { if (0 !== this.pendingTextGeometry.length) {
            for (var e, t = [], n = 0, r = this.pendingTextGeometry; n < r.length; n++) {
                var i = r[n], a = null != (e = i.querySelector(":scope > span")) ? e : i, o = "".concat(i.style.width, "|").concat(i.style.height, "|").concat(a.textContent);
                if (this.textGeometryKeys.get(i) !== o) {
                    (a.style.width = "auto", a.style.height = "auto", a.style.transformOrigin = "0 0", a.style.transform = "", t.push({ host: i, span: a, key: o }));
                }
            }
            this.pendingTextGeometry.length = 0;
            for (var s = t.map(function (e) { var t = e.host, n = e.span, r = t.getBoundingClientRect(), i = n.getBoundingClientRect(); if (i.width > 0 && i.height > 0) {
                var a = r.width / i.width, o = r.height / i.height;
                return "scale(".concat(a, ", ").concat(o, ")");
            } return "none"; }), l = 0; l < t.length; l++) {
                var u = t[l], i = u.host, a = u.span, o = u.key;
                a.style.transform = s[l];
                this.textGeometryKeys.set(i, o);
            }
        } }; e.prototype.syncTransformContainer = function (e, t, n) { if (!this.transformContainer) {
            var r = document.createElement("div");
            r.style.cssText = "position:absolute;top:0;left:0;overflow:visible;pointer-events:none;transform-origin:0 0";
            this.container.appendChild(r);
            this.transformContainer = r;
        } var i = n.maxX - n.minX, a = n.maxY - n.minY; this.transformContainer.style.width = Math.round(i) + "px"; this.transformContainer.style.height = Math.round(a) + "px"; var o = 1 / (t || 1), s = e.xx * o, l = e.xy * o, u = e.yx * o, c = e.yy * o, d = e.tx * o, h = e.ty * o; this.transformContainer.style.transform = "matrix(".concat(s, ",").concat(l, ",").concat(u, ",").concat(c, ",").concat(d, ",").concat(h, ")"); }; return e; }(), a = new Set([r.SemanticRole.button, r.SemanticRole.link, r.SemanticRole.checkbox, r.SemanticRole.switchControl, r.SemanticRole.tab]), o = new Set([r.SemanticRole.tab]), s = new Set([r.SemanticRole.checkbox, r.SemanticRole.radioButton, r.SemanticRole.switchControl]), l = new Set([r.SemanticRole.checkbox]), u = new Set([r.SemanticRole.button]), c = new Set([r.SemanticRole.checkbox, r.SemanticRole.textField, r.SemanticRole.radioGroup]), d = "position:absolute;width:1px;height:1px;overflow:hidden;pointer-events:none;left:-9999px", h = "position:absolute;pointer-events:none;box-sizing:border-box;overflow:visible;margin:0;padding:0;transform-origin: 0px 0px 0px;border:none;background:transparent;color:transparent", f = "display:inline-block;white-space:nowrap;pointer-events:none"; function p(e, t, n) { if (e.getAttribute(t) !== n) {
            e.setAttribute(t, n);
        } } function m(e, t) { if (e.hasAttribute(t)) {
            e.removeAttribute(t);
        } } function v(e, t, n) { p(e, t, n ? "true" : "false"); } function b(e) { switch (e) {
            case r.SemanticRole.button:
            case r.SemanticRole.link:
            case r.SemanticRole.checkbox:
            case r.SemanticRole.switchControl:
            case r.SemanticRole.slider:
            case r.SemanticRole.tab:
            case r.SemanticRole.radioButton:
            case r.SemanticRole.textField: return true;
            default: return false;
        } } function g(e, t) { return e === r.SemanticRole.alertDialog || e === r.SemanticRole.dialog && (0, r.hasState)(t, r.SemanticState.Modal); } }, (e, t, n) => { n.r(t); n.d(t, { AudioAssetWrapper: () => o.AudioAssetWrapper, AudioWrapper: () => o.AudioWrapper, BLANK_URL: () => a.BLANK_URL, CustomFileAssetLoaderWrapper: () => o.CustomFileAssetLoaderWrapper, FileAssetWrapper: () => o.FileAssetWrapper, FileFinalizer: () => o.FileFinalizer, FocusSessionState: () => i.FocusSessionState, FontAssetWrapper: () => o.FontAssetWrapper, FontWrapper: () => o.FontWrapper, ImageAssetWrapper: () => o.ImageAssetWrapper, ImageWrapper: () => o.ImageWrapper, KeyboardInteractions: () => i.KeyboardInteractions, RiveFont: () => s.RiveFont, createFinalization: () => o.createFinalization, finalizationRegistry: () => o.finalizationRegistry, registerTouchInteractions: () => r.registerTouchInteractions, sanitizeUrl: () => a.sanitizeUrl }); var r = n(11), i = n(12), a = n(13), o = n(14), s = n(15); }, (e, t, n) => { n.r(t); n.d(t, { registerTouchInteractions: () => o }); var r = undefined, i = function (e, t, n) { var r, i = []; if (t)
            for (var a = 0; a < e.length; a++) {
                var o = e[a];
                i.push({ clientX: o.clientX, clientY: o.clientY, identifier: o.identifier });
            }
        else {
            var s = null !== n ? null != (r = Array.from(e).find(function (e) { return e.identifier === n; })) ? r : null : e[0];
            if (s) {
                i.push({ clientX: s.clientX, clientY: s.clientY, identifier: s.identifier });
            }
        } return i; }, a = function (e, t, n, r) { var a; return (null == (a = e.changedTouches) ? undefined : a.length) ? (!t && ["touchstart", "touchmove"].includes(e.type) && e.preventDefault(), i(e.changedTouches, n, r)) : [{ clientX: e.clientX, clientY: e.clientY, identifier: 0 }]; }, o = function (e) { var t = e.canvas, n = e.artboard, i = e.stateMachines, o = undefined === i ? [] : i, s = e.renderer, l = e.rive, u = e.fit, c = e.alignment, d = e.isTouchScrollEnabled, h = undefined !== d && d, f = e.dispatchPointerExit, p = undefined === f || f, m = e.enableMultiTouch, v = undefined !== m && m, b = e.layoutScaleFactor, g = undefined === b ? 1 : b, y = e.advanceAndDrain; if (!t || !o.length || !s || !l || !n || "u" < typeof window)
            return null; var w = null, _ = false, S = null, C = function () { S = null; }, A = (function (e) { if (_ && e instanceof MouseEvent) {
            if ("mouseup" == e.type) {
                (_ = false);
            }
            return;
        } _ = h && "touchend" === e.type && "touchstart" === w; w = e.type; var t, r = e.currentTarget.getBoundingClientRect(); if (!v && "touchstart" === e.type && null === S) {
            var i = null == (t = e.changedTouches) ? undefined : t[0];
            if (i) {
                (S = i.identifier);
            }
        } var s = a(e, h, v, v ? null : S), d = l.computeAlignment(u, c, { minX: 0, minY: 0, maxX: r.width, maxY: r.height }, n.bounds, g), f = new l.Mat2D; switch ((d.invert(f), s.forEach(function (e) { var t = e.clientX, n = e.clientY; if (t || n) {
            var i = t - r.left, a = n - r.top, o = new l.Vec2D(i, a), s = l.mapXY(f, o), u = s.x(), c = s.y();
            e.transformedX = u;
            e.transformedY = c;
            s.delete();
            o.delete();
        } }), f.delete(), d.delete(), e.type)) {
            case "mouseout":
                for (var m = function (e) { p ? s.forEach(function (t) { e.pointerExit(t.transformedX, t.transformedY, t.identifier); }) : s.forEach(function (t) { e.pointerMove(t.transformedX, t.transformedY, t.identifier); }); }, b = 0; b < o.length; b++) {
                    var C = o[b];
                    m(C);
                }
                break;
            case "touchmove":
            case "mouseover":
            case "mousemove":
                for (var A = function (e) { s.forEach(function (t) { e.pointerMove(t.transformedX, t.transformedY, t.identifier); }); }, E = 0; E < o.length; E++) {
                    var C = o[E];
                    A(C);
                }
                break;
            case "touchstart":
            case "mousedown":
                for (var I = function (e) { s.forEach(function (t) { e.pointerDown(t.transformedX, t.transformedY, t.identifier); }); }, M = 0; M < o.length; M++) {
                    var C = o[M];
                    I(C);
                }
                y(0);
                break;
            case "touchend":
                for (var R = function (e) { s.forEach(function (t) { e.pointerUp(t.transformedX, t.transformedY, t.identifier); e.pointerExit(t.transformedX, t.transformedY, t.identifier); }); }, x = 0; x < o.length; x++) {
                    var C = o[x];
                    R(C);
                }
                y(0), !v && s.some(function (e) { return e.identifier === S; }) && (S = null);
                break;
            case "mouseup":
                for (var F = function (e) { s.forEach(function (t) { e.pointerUp(t.transformedX, t.transformedY, t.identifier); }); }, P = 0; P < o.length; P++) {
                    var C = o[P];
                    F(C);
                }
                y(0);
        } }).bind(r); t.addEventListener("mouseover", A); t.addEventListener("mouseout", A); t.addEventListener("mousemove", A); t.addEventListener("mousedown", A); t.addEventListener("mouseup", A); t.addEventListener("touchmove", A, { passive: h }); t.addEventListener("touchstart", A, { passive: h }); t.addEventListener("touchend", A); t.addEventListener("touchcancel", C); return function () { t.removeEventListener("mouseover", A); t.removeEventListener("mouseout", A); t.removeEventListener("mousemove", A); t.removeEventListener("mousedown", A); t.removeEventListener("mouseup", A); t.removeEventListener("touchmove", A); t.removeEventListener("touchstart", A); t.removeEventListener("touchend", A); t.removeEventListener("touchcancel", C); }; }; }, (e, t, n) => { n.r(t); n.d(t, { FocusSessionState: () => i, KeyboardInteractions: () => a }); (r = i || (i = {})).NotFocused = "notFocused"; r.EntryPending = "entryPending"; r.RiveFocused = "riveFocused"; var r, i, a = function () { function e(e) { var t, n = e.canvas, r = e.stateMachine, a = e.hasFocusNodes, o = e.getOverlayElement, s = this; this.focusSessionState = i.NotFocused; this.canvasHasFocus = false; this.focusDomainReleased = false; this.currentOverlayElement = null; this.onCanvasFocus = function (e) { s.syncOverlayListener(); s.canvasHasFocus = true; s.focusDomainReleased = false; !s.hasFocusNodes || s.mainSm.focusState().hasFocus || (s.focusSessionState = i.EntryPending, s.isKeyboardDrivenFocus() && (s.cameFromBeforeCanvas(e.relatedTarget) ? s.mainSm.focusNext() : s.mainSm.focusPrevious()) && (s.focusSessionState = i.RiveFocused)); }; this.onCanvasBlur = function (e) { s.focusSessionState = i.NotFocused; s.canvasHasFocus = false; var t = s.isInFocusDomain(e.relatedTarget), n = null === e.relatedTarget && !document.hasFocus(); t || n || s.mainSm.clearFocus(); }; this.onOverlayFocusIn = function (e) { !s.isInOverlay(e.target) || (s.focusDomainReleased = false, s.hasFocusNodes && s.focusSessionState === i.NotFocused && (s.focusSessionState = s.mainSm.focusState().hasFocus ? i.RiveFocused : i.EntryPending)); }; this.onFocusDomainHostFocusIn = function (e) { s.syncOverlayListener(); s.onOverlayFocusIn(e); }; this.onKeyDown = function (e) { if ((s.syncOverlayListener(), !s.focusDomainReleased) && s.shouldRiveHandleKeyEvent(e) && "Tab" === e.code && s.hasFocusNodes) {
            var t = e.shiftKey ? s.mainSm.focusPrevious() : s.mainSm.focusNext(), n = s.mainSm.focusState();
            t || n.hasFocus ? (s.focusSessionState = i.RiveFocused, e.preventDefault()) : (s.focusSessionState = i.NotFocused, s.focusDomainReleased = true, s.canvasHasFocus = false);
            s.syncOverlayListener();
        } }; this.canvas = n; this.mainSm = r; this.hasFocusNodes = a; this.getOverlayElement = o; this.focusDomainHost = null != (t = n.parentElement) ? t : document; n.addEventListener("focus", this.onCanvasFocus); n.addEventListener("blur", this.onCanvasBlur); n.addEventListener("keydown", this.onKeyDown); this.focusDomainHost.addEventListener("focusin", this.onFocusDomainHostFocusIn); this.syncOverlayListener(); } e.prototype.setFocusSessionState = function (e) { this.focusSessionState = e; }; e.prototype.notifyRiveFocused = function () { this.focusSessionState = i.RiveFocused; }; e.prototype.shouldRiveHandleKeyEvent = function (e) { if (this.focusSessionState === i.NotFocused)
            return false; var t = this.isInFocusDomain(document.activeElement) || this.isInOverlay(e.target), n = e.target === this.canvas; return t || this.canvasHasFocus || n; }; e.prototype.isInFocusDomain = function (e) { return e === this.canvas || this.isInOverlay(e); }; e.prototype.isInOverlay = function (e) { var t, n, r; return e instanceof Node && null != (r = null == (n = null == (t = this.getOverlayElement) ? undefined : t.call(this)) ? undefined : n.contains(e)) && r; }; e.prototype.syncOverlayListener = function () { var e, t, n, r, i, a, o = null != (t = null == (e = this.getOverlayElement) ? undefined : e.call(this)) ? t : null; if (o !== this.currentOverlayElement) {
            (null == (n = this.currentOverlayElement) || n.removeEventListener("focusin", this.onOverlayFocusIn), null == (r = this.currentOverlayElement) || r.removeEventListener("keydown", this.onKeyDown, true), this.currentOverlayElement = o, null == (i = this.currentOverlayElement) || i.addEventListener("focusin", this.onOverlayFocusIn), null == (a = this.currentOverlayElement) || a.addEventListener("keydown", this.onKeyDown, true));
        } }; e.prototype.isKeyboardDrivenFocus = function () { try {
            return this.canvas.matches(":focus-visible");
        }
        catch (e) {
            return false;
        } }; e.prototype.cameFromBeforeCanvas = function (e) { if (!e)
            return true; var t = this.canvas.compareDocumentPosition(e); return !!(t & Node.DOCUMENT_POSITION_PRECEDING) || !(t & Node.DOCUMENT_POSITION_FOLLOWING); }; e.prototype.cleanup = function () { var e, t; this.canvas.removeEventListener("focus", this.onCanvasFocus); this.canvas.removeEventListener("blur", this.onCanvasBlur); this.canvas.removeEventListener("keydown", this.onKeyDown); this.focusDomainHost.removeEventListener("focusin", this.onFocusDomainHostFocusIn); null == (e = this.currentOverlayElement) || e.removeEventListener("focusin", this.onOverlayFocusIn); null == (t = this.currentOverlayElement) || t.removeEventListener("keydown", this.onKeyDown, true); }; return e; }(); }, (e, t, n) => { n.r(t); n.d(t, { BLANK_URL: () => u, sanitizeUrl: () => c }); var r = /^([^\w]*)(javascript|data|vbscript)/im, i = /&#(\w+)(^\w|;)?/g, a = /&(newline|tab);/gi, o = /[\u0000-\u001F\u007F-\u009F\u2000-\u200D\uFEFF]/gim, s = /^.+(:|&colon;)/gim, l = [".", "/"], u = "about:blank"; function c(e) { if (!e)
            return u; var t = e.replace(o, "").replace(i, function (e, t) { return String.fromCharCode(t); }).replace(a, "").replace(o, "").trim(); if (!t)
            return u; if (l.indexOf(t[0]) > -1)
            return t; var n = t.match(s); if (!n)
            return t; var c = n[0]; return r.test(c) ? u : t; } }, (e, t, n) => { n.r(t); n.d(t, { AudioAssetWrapper: () => p, AudioWrapper: () => u, CustomFileAssetLoaderWrapper: () => d, FileAssetWrapper: () => h, FileFinalizer: () => a, FontAssetWrapper: () => m, FontWrapper: () => c, ImageAssetWrapper: () => f, ImageWrapper: () => l, createFinalization: () => g, finalizationRegistry: () => b }); var r, i = (r = function (e, t) { return (r = Object.setPrototypeOf || ({ __proto__: [] }) instanceof Array && function (e, t) { e.__proto__ = t; } || function (e, t) { for (var n in t)
            Object.prototype.hasOwnProperty.call(t, n) && (e[n] = t[n]); })(e, t); }, function (e, t) { if ("function" != typeof t && null !== t)
            throw TypeError("Class extends value " + String(t) + " is not a constructor or null"); function n() { this.constructor = e; } r(e, t); e.prototype = null === t ? Object.create(t) : (n.prototype = t.prototype, new n); }), a = function () { function e(e, t) { if (undefined === t) {
            (t = null);
        } this.selfUnref = false; this._file = e; this._session = t; } e.prototype.unref = function () { if (this._file) {
            this._file.unref();
        } if (this._session) {
            (this._session.delete(), this._session = null);
        } }; e.prototype.release = function () { this._file = null; this._session = null; }; return e; }(), o = function () { function e(e) { this._finalizableObject = e; } e.prototype.unref = function () { this._finalizableObject.unref(); }; return e; }(), s = function () { function e() { this.selfUnref = false; } e.prototype.unref = function () { }; return e; }(), l = function (e) { function t(t) { var n = e.call(this) || this; n._nativeImage = t; return n; } i(t, e); Object.defineProperty(t.prototype, "nativeImage", { get: function () { return this._nativeImage; }, enumerable: false, configurable: true }); t.prototype.unref = function () { if (this.selfUnref) {
            this._nativeImage.unref();
        } }; return t; }(s), u = function (e) { function t(t) { var n = e.call(this) || this; n._nativeAudio = t; return n; } i(t, e); Object.defineProperty(t.prototype, "nativeAudio", { get: function () { return this._nativeAudio; }, enumerable: false, configurable: true }); t.prototype.unref = function () { if (this.selfUnref) {
            this._nativeAudio.unref();
        } }; return t; }(s), c = function (e) { function t(t) { var n = e.call(this) || this; n._nativeFont = t; return n; } i(t, e); Object.defineProperty(t.prototype, "nativeFont", { get: function () { return this._nativeFont; }, enumerable: false, configurable: true }); t.prototype.unref = function () { if (this.selfUnref) {
            this._nativeFont.unref();
        } }; return t; }(s), d = function () { function e(e, t, n) { if (undefined === n) {
            (n = null);
        } this._assetLoaderCallback = t; this._session = n; this.assetLoader = new e.CustomFileAssetLoader({ loadContents: this.loadContents.bind(this) }); } e.prototype.loadContents = function (e, t) { var n; if (e.isImage)
            n = new f(e, this._session);
        else if (e.isAudio)
            n = new p(e, this._session);
        else {
            if (!e.isFont)
                return false;
            n = new m(e, this._session);
        } return this._assetLoaderCallback(n, t); }; return e; }(), h = function () { function e(e, t) { if (undefined === t) {
            (t = null);
        } this._nativeFileAsset = e; this._session = t; } e.prototype.decode = function (e) { this._nativeFileAsset.decode(e, this._session); }; Object.defineProperty(e.prototype, "name", { get: function () { return this._nativeFileAsset.name; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "fileExtension", { get: function () { return this._nativeFileAsset.fileExtension; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "uniqueFilename", { get: function () { return this._nativeFileAsset.uniqueFilename; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "isAudio", { get: function () { return this._nativeFileAsset.isAudio; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "isImage", { get: function () { return this._nativeFileAsset.isImage; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "isFont", { get: function () { return this._nativeFileAsset.isFont; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "cdnUuid", { get: function () { return this._nativeFileAsset.cdnUuid; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "nativeFileAsset", { get: function () { return this._nativeFileAsset; }, enumerable: false, configurable: true }); return e; }(), f = function (e) { function t() { return null !== e && e.apply(this, arguments) || this; } i(t, e); t.prototype.setRenderImage = function (e) { this._nativeFileAsset.setRenderImage(e.nativeImage); }; return t; }(h), p = function (e) { function t() { return null !== e && e.apply(this, arguments) || this; } i(t, e); t.prototype.setAudioSource = function (e) { this._nativeFileAsset.setAudioSource(e.nativeAudio); }; return t; }(h), m = function (e) { function t() { return null !== e && e.apply(this, arguments) || this; } i(t, e); t.prototype.setFont = function (e) { this._nativeFileAsset.setFont(e.nativeFont); }; return t; }(h), v = function () { function e(e) { } e.prototype.register = function (e) { e.selfUnref = true; }; e.prototype.unregister = function (e) { }; return e; }(), b = new ("u" > typeof FinalizationRegistry ? FinalizationRegistry : v)(function (e) { null == e || e.unref(); }), g = function (e, t) { var n = new o(t); b.register(e, n); }; }, (e, t, n) => { n.r(t); n.d(t, { RiveFont: () => i }); var r = n(3), i = function () { function e() { } e.setFallbackFontCallback = function (t) { e._fallbackFontCallback = null != t ? t : null; e._wireFallbackProc(); }; e._fontToPtr = function (e) { if (null == e)
            return null; var t, n = e.nativeFont, r = null == (t = null == n ? undefined : n.ptr) ? undefined : t.call(n); return null != r ? r : null; }; e._getFallbackPtr = function (t, n) { return n < 0 || n >= t.length ? null : e._fontToPtr(t[n]); }; e._wireFallbackProc = function () { r.RuntimeLoader.getInstance(function (t) { var n = e._fallbackFontCallback; n ? t.setFallbackFontCallback(function (t, r, i) { var a = n(t, i); return a ? Array.isArray(a) ? e._getFallbackPtr(a, r) : 0 === r ? e._fontToPtr(a) : null : null; }) : t.setFallbackFontCallback(null); }); }; e._fallbackFontCallback = null; return e; }(); }], eI = {};
    function eM(e) { var t = eI[e]; if (undefined !== t)
        return t.exports; var n = eI[e] = { exports: {} }; eE[e](n, n.exports, eM); return n.exports; }
    eM.d = (e, t) => { for (var n in t)
        eM.o(t, n) && !eM.o(e, n) && Object.defineProperty(e, n, { enumerable: true, get: t[n] }); };
    eM.o = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
    eM.r = e => { if ("u" > typeof Symbol && Symbol.toStringTag) {
        Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
    } Object.defineProperty(e, "__esModule", { value: true }); };
    var eR = {};
    eM.r(eR);
    eM.d(eR, { Alignment: () => t, DataEnum: () => ea, DataType: () => l, DeprecationKeys: () => j, DrawOptimizationOptions: () => n, EventType: () => a, Fit: () => e, Layout: () => A, LoopType: () => o, Rive: () => en, RiveEventType: () => i, RiveFile: () => et, RiveFont: () => f.RiveFont, RuntimeLoader: () => d.RuntimeLoader, SemanticMode: () => h.SemanticMode, StateMachineInput: () => I, StateMachineInputType: () => r, Testing: () => e_, ViewModel: () => ei, ViewModelInstance: () => es, ViewModelInstanceArtboard: () => eg, ViewModelInstanceAssetFont: () => eb, ViewModelInstanceAssetImage: () => ev, ViewModelInstanceBoolean: () => ed, ViewModelInstanceColor: () => em, ViewModelInstanceEnum: () => ef, ViewModelInstanceList: () => ep, ViewModelInstanceNumber: () => ec, ViewModelInstanceString: () => eu, ViewModelInstanceTrigger: () => eh, ViewModelInstanceValue: () => el, decodeAudio: () => eS, decodeFont: () => eA, decodeImage: () => eC });
    c = eM(1);
    d = eM(3);
    h = eM(6);
    f = eM(10);
    p = function (e, t) { return (p = Object.setPrototypeOf || ({ __proto__: [] }) instanceof Array && function (e, t) { e.__proto__ = t; } || function (e, t) { for (var n in t)
        Object.prototype.hasOwnProperty.call(t, n) && (e[n] = t[n]); })(e, t); };
    m = function (e, t) { if ("function" != typeof t && null !== t)
        throw TypeError("Class extends value " + String(t) + " is not a constructor or null"); function n() { this.constructor = e; } p(e, t); e.prototype = null === t ? Object.create(t) : (n.prototype = t.prototype, new n); };
    v = function () { return (v = Object.assign || function (e) { for (var t, n = 1, r = arguments.length; n < r; n++)
        for (var i in t = arguments[n])
            Object.prototype.hasOwnProperty.call(t, i) && (e[i] = t[i]); return e; }).apply(this, arguments); };
    b = function (e, t, n, r) { return new (n || (n = Promise))(function (i, a) { function o(e) { try {
        l(r.next(e));
    }
    catch (e) {
        a(e);
    } } function s(e) { try {
        l(r.throw(e));
    }
    catch (e) {
        a(e);
    } } function l(e) { var t; e.done ? i(e.value) : ((t = e.value) instanceof n ? t : new n(function (e) { e(t); })).then(o, s); } l((r = r.apply(e, t || [])).next()); }); };
    g = function (e, t) { var n, r, i, a = { label: 0, sent: function () { if (1 & i[0])
            throw i[1]; return i[1]; }, trys: [], ops: [] }, o = Object.create(("function" == typeof Iterator ? Iterator : Object).prototype); o.next = s(0); o.throw = s(1); o.return = s(2); "function" == typeof Symbol && (o[Symbol.iterator] = function () { return this; }); return o; function s(s) { return function (l) { var u = [s, l]; if (n)
        throw TypeError("Generator is already executing."); for (; o && (o = 0, u[0] && (a = 0)), a;)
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
        } if (5 & u[0])
        throw u[1]; return { value: u[0] ? u[1] : undefined, done: true }; }; } };
    y = function (e, t, n) { if (n || 2 == arguments.length)
        for (var r, i = 0, a = t.length; i < a; i++)
            !r && i in t || (r || (r = Array.prototype.slice.call(t, 0, i)), r[i] = t[i]); return e.concat(r || Array.prototype.slice.call(t)); };
    w = function (e) { function t() { var t = null !== e && e.apply(this, arguments) || this; t.isHandledError = true; return t; } m(t, e); return t; }(Error);
    (_ = e || (e = {})).Cover = "cover";
    _.Contain = "contain";
    _.Fill = "fill";
    _.FitWidth = "fitWidth";
    _.FitHeight = "fitHeight";
    _.None = "none";
    _.ScaleDown = "scaleDown";
    _.Layout = "layout";
    (S = t || (t = {})).Center = "center";
    S.TopLeft = "topLeft";
    S.TopCenter = "topCenter";
    S.TopRight = "topRight";
    S.CenterLeft = "centerLeft";
    S.CenterRight = "centerRight";
    S.BottomLeft = "bottomLeft";
    S.BottomCenter = "bottomCenter";
    S.BottomRight = "bottomRight";
    (C = n || (n = {})).AlwaysDraw = "alwaysDraw";
    C.DrawOnChanged = "drawOnChanged";
    A = function () { function n(n) { var r, i, a, o, s, l, u; this.fit = null != (r = null == n ? undefined : n.fit) ? r : e.Contain; this.alignment = null != (i = null == n ? undefined : n.alignment) ? i : t.Center; this.layoutScaleFactor = null != (a = null == n ? undefined : n.layoutScaleFactor) ? a : 1; this.minX = null != (o = null == n ? undefined : n.minX) ? o : 0; this.minY = null != (s = null == n ? undefined : n.minY) ? s : 0; this.maxX = null != (l = null == n ? undefined : n.maxX) ? l : 0; this.maxY = null != (u = null == n ? undefined : n.maxY) ? u : 0; } n.new = function (e) { var t = e.fit, r = e.alignment, i = e.minX, a = e.minY, o = e.maxX, s = e.maxY; W(j.legacyConstructors, "This function is deprecated: please use `new Layout({})` instead"); return new n({ fit: t, alignment: r, minX: i, minY: a, maxX: o, maxY: s }); }; n.prototype.copyWith = function (e) { var t = e.fit, r = e.alignment, i = e.layoutScaleFactor, a = e.minX, o = e.minY, s = e.maxX, l = e.maxY; return new n({ fit: null != t ? t : this.fit, alignment: null != r ? r : this.alignment, layoutScaleFactor: null != i ? i : this.layoutScaleFactor, minX: null != a ? a : this.minX, minY: null != o ? o : this.minY, maxX: null != s ? s : this.maxX, maxY: null != l ? l : this.maxY }); }; n.prototype.runtimeFit = function (t) { var n; return this.cachedRuntimeFit ? this.cachedRuntimeFit : (n = this.fit === e.Cover ? t.Fit.cover : this.fit === e.Contain ? t.Fit.contain : this.fit === e.Fill ? t.Fit.fill : this.fit === e.FitWidth ? t.Fit.fitWidth : this.fit === e.FitHeight ? t.Fit.fitHeight : this.fit === e.ScaleDown ? t.Fit.scaleDown : this.fit === e.Layout ? t.Fit.layout : t.Fit.none, this.cachedRuntimeFit = n, n); }; n.prototype.runtimeAlignment = function (e) { var n; return this.cachedRuntimeAlignment ? this.cachedRuntimeAlignment : (n = this.alignment === t.TopLeft ? e.Alignment.topLeft : this.alignment === t.TopCenter ? e.Alignment.topCenter : this.alignment === t.TopRight ? e.Alignment.topRight : this.alignment === t.CenterLeft ? e.Alignment.centerLeft : this.alignment === t.CenterRight ? e.Alignment.centerRight : this.alignment === t.BottomLeft ? e.Alignment.bottomLeft : this.alignment === t.BottomCenter ? e.Alignment.bottomCenter : this.alignment === t.BottomRight ? e.Alignment.bottomRight : e.Alignment.center, this.cachedRuntimeAlignment = n, n); }; return n; }();
    (E = r || (r = {}))[E.Number = 56] = "Number";
    E[E.Trigger = 58] = "Trigger";
    E[E.Boolean = 59] = "Boolean";
    I = function () { function e(e, t) { this.type = e; this.runtimeInput = t; } Object.defineProperty(e.prototype, "name", { get: function () { return this.runtimeInput.name; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "value", { get: function () { return this.runtimeInput.value; }, set: function (e) { this.runtimeInput.value = e; }, enumerable: false, configurable: true }); e.prototype.fire = function () { if (this.type === r.Trigger) {
        this.runtimeInput.fire();
    } }; e.prototype.delete = function () { this.runtimeInput = null; }; return e; }();
    (M = i || (i = {}))[M.General = 128] = "General";
    M[M.OpenUrl = 131] = "OpenUrl";
    x = function (e) { function t(t, n) { var r = e.call(this, false) || this; r.nativeArtboard = t; r.file = n; return r; } m(t, e); return t; }(R = function (e) { this.isBindableArtboard = false; this.isBindableArtboard = e; });
    F = function (e) { function t(t) { var n = e.call(this, true) || this; n.selfUnref = false; n.nativeArtboard = t; return n; } m(t, e); Object.defineProperty(t.prototype, "viewModel", { set: function (e) { this.nativeViewModel = e.nativeInstance; }, enumerable: false, configurable: true }); t.prototype.destroy = function () { var e; if (this.selfUnref) {
        (this.nativeArtboard.unref(), null == (e = this.nativeViewModel) || e.unref());
    } }; return t; }(R);
    P = function () { function e(e, t, n, r) { this.stateMachine = e; this.playing = n; this.artboard = r; this.inputs = []; this.instance = new t.StateMachineInstance(e, r); this.initInputs(t); } Object.defineProperty(e.prototype, "hasFocusNodes", { get: function () { return this.instance.hasFocusNodes(); }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "name", { get: function () { return this.stateMachine.name; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "statesChanged", { get: function () { for (var e = [], t = 0; t < this.instance.stateChangedCount(); t++)
            e.push(this.instance.stateChangedNameByIndex(t)); return e; }, enumerable: false, configurable: true }); e.prototype.advance = function (e) { this.instance.advance(e); }; e.prototype.advanceAndApply = function (e) { this.instance.advanceAndApply(e); }; e.prototype.enableSemantics = function () { this.instance.enableSemantics(); }; e.prototype.drainSemanticsDiff = function () { return this.instance.drainSemanticsDiff(); }; e.prototype.fireSemanticAction = function (e, t) { this.instance.fireSemanticAction(e, t); }; e.prototype.focusSemanticNode = function (e) { return this.instance.focusSemanticNode(e); }; e.prototype.reportedEventCount = function () { return this.instance.reportedEventCount(); }; e.prototype.reportedEventAt = function (e) { return this.instance.reportedEventAt(e); }; e.prototype.initInputs = function (e) { for (var t = 0; t < this.instance.inputCount(); t++) {
        var n = this.instance.input(t);
        this.inputs.push(this.mapRuntimeInput(n, e));
    } }; e.prototype.mapRuntimeInput = function (e, t) { return e.type === t.SMIInput.bool ? new I(r.Boolean, e.asBool()) : e.type === t.SMIInput.number ? new I(r.Number, e.asNumber()) : e.type === t.SMIInput.trigger ? new I(r.Trigger, e.asTrigger()) : undefined; }; e.prototype.cleanup = function () { this.inputs.forEach(function (e) { e.delete(); }); this.inputs.length = 0; this.instance.delete(); }; e.prototype.bindViewModelInstance = function (e) { if (null != e.runtimeInstance) {
        this.instance.bindViewModelInstance(e.runtimeInstance);
    } }; e.prototype.focusState = function () { return this.instance.focusState(); }; e.prototype.clearFocus = function () { this.instance.clearFocus(); }; return e; }();
    k = function () { function e(e, t, n, r, i) { if (undefined === r) {
        (r = []);
    } if (undefined === i) {
        (i = []);
    } this.runtime = e; this.artboard = t; this.eventManager = n; this.animations = r; this.stateMachines = i; } e.prototype.add = function (e, t, n, r) { if (undefined === n && (n = true), undefined === r && (r = false), 0 === (e = ew(e)).length)
        this.animations.forEach(function (e) { return e.playing = t; }), this.stateMachines.forEach(function (e) { return e.playing = t; });
    else
        for (var i = this.animations.map(function (e) { return e.name; }), o = this.stateMachines.map(function (e) { return e.name; }), s = 0; s < e.length; s++) {
            var l = i.indexOf(e[s]), u = o.indexOf(e[s]);
            if (l >= 0 || u >= 0)
                l >= 0 ? this.animations[l].playing = t : this.stateMachines[u].playing = t;
            else {
                var d = this.artboard.animationByName(e[s]);
                if (d) {
                    var h = new c.Animation(d, this.artboard, this.runtime, t);
                    h.advance(0);
                    h.apply(1);
                    this.animations.push(h);
                }
                else {
                    var f = this.artboard.stateMachineByName(e[s]);
                    if (f) {
                        var p = new P(f, this.runtime, t, this.artboard);
                        if (r) {
                            p.enableSemantics();
                        }
                        this.stateMachines.push(p);
                    }
                }
            }
        } n && (t ? this.eventManager.fire({ type: a.Play, data: this.playing }) : this.eventManager.fire({ type: a.Pause, data: this.paused })); return t ? this.playing : this.paused; }; e.prototype.initLinearAnimations = function (e, t, n) { if (undefined === n) {
        (n = false);
    } for (var r = this.animations.map(function (e) { return e.name; }), i = 0; i < e.length; i++) {
        var a = r.indexOf(e[i]);
        if (a >= 0)
            this.animations[a].playing = t;
        else {
            var o = this.artboard.animationByName(e[i]);
            if (o) {
                var s = new c.Animation(o, this.artboard, this.runtime, t);
                s.advance(0);
                s.apply(1);
                this.animations.push(s);
            }
            else if (n)
                throw new w("State Machine with name ".concat(e[i], " not found"));
            else
                console.error("Animation with name ".concat(e[i], " not found."));
        }
    } }; e.prototype.initStateMachines = function (e, t, n) { for (var r = this.stateMachines.map(function (e) { return e.name; }), i = 0; i < e.length; i++) {
        var a = r.indexOf(e[i]);
        if (a >= 0)
            this.stateMachines[a].playing = t;
        else {
            var o = this.artboard.stateMachineByName(e[i]);
            if (o) {
                var s = new P(o, this.runtime, t, this.artboard);
                if (n) {
                    s.enableSemantics();
                }
                this.stateMachines.push(s);
            }
            else
                console.warn("State Machine with name ".concat(e[i], " not found. Falling back to find an animation with the same name.")), this.initLinearAnimations([e[i]], t, true);
        }
    } }; e.prototype.play = function (e) { return this.add(e, true); }; e.prototype.advanceIfPaused = function () { this.stateMachines.forEach(function (e) { e.playing || e.advanceAndApply(0); }); }; e.prototype.pause = function (e) { return this.add(e, false); }; e.prototype.scrub = function (e, t) { var n = this.animations.filter(function (t) { return e.includes(t.name); }); n.forEach(function (e) { return e.scrubTo = t; }); return n.map(function (e) { return e.name; }); }; Object.defineProperty(e.prototype, "playing", { get: function () { return this.animations.filter(function (e) { return e.playing; }).map(function (e) { return e.name; }).concat(this.stateMachines.filter(function (e) { return e.playing; }).map(function (e) { return e.name; })); }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "paused", { get: function () { return this.animations.filter(function (e) { return !e.playing; }).map(function (e) { return e.name; }).concat(this.stateMachines.filter(function (e) { return !e.playing; }).map(function (e) { return e.name; })); }, enumerable: false, configurable: true }); e.prototype.stop = function (e) { var t = this; e = ew(e); var n = []; if (0 === e.length)
        n = this.animations.map(function (e) { return e.name; }).concat(this.stateMachines.map(function (e) { return e.name; })), this.animations.forEach(function (e) { return e.cleanup(); }), this.stateMachines.forEach(function (e) { return e.cleanup(); }), this.animations.splice(0, this.animations.length), this.stateMachines.splice(0, this.stateMachines.length);
    else {
        var r = this.animations.filter(function (t) { return e.includes(t.name); });
        r.forEach(function (e) { e.cleanup(); t.animations.splice(t.animations.indexOf(e), 1); });
        var i = this.stateMachines.filter(function (t) { return e.includes(t.name); });
        i.forEach(function (e) { e.cleanup(); t.stateMachines.splice(t.stateMachines.indexOf(e), 1); });
        n = r.map(function (e) { return e.name; }).concat(i.map(function (e) { return e.name; }));
    } this.eventManager.fire({ type: a.Stop, data: n }); return n; }; Object.defineProperty(e.prototype, "isPlaying", { get: function () { return this.animations.reduce(function (e, t) { return e || t.playing; }, false) || this.stateMachines.reduce(function (e, t) { return e || t.playing; }, false); }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "isPaused", { get: function () { return !this.isPlaying && (this.animations.length > 0 || this.stateMachines.length > 0); }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "isStopped", { get: function () { return 0 === this.animations.length && 0 === this.stateMachines.length; }, enumerable: false, configurable: true }); e.prototype.atLeastOne = function (e, t, n) { var r; undefined === t && (t = true); undefined === n && (n = false); 0 === this.animations.length && 0 === this.stateMachines.length && (this.artboard.animationCount() > 0 ? (this.artboard.stateMachineCount() > 0 && W(j.defaultStateMachine, "No `stateMachine` was specified, so the artboard's first linear animation is playing by default. In the next major version, the artboard's state machine will be played by default instead when one exists. Pass the `stateMachine` parameter to adopt that behavior now."), this.add([r = this.artboard.animationByIndex(0).name], e, t)) : this.artboard.stateMachineCount() > 0 && this.add([r = this.artboard.stateMachineByIndex(0).name], e, t, n)); return r; }; e.prototype.handleLooping = function () { for (var e = 0, t = this.animations.filter(function (e) { return e.playing; }); e < t.length; e++) {
        var n = t[e];
        0 === n.loopValue && n.loopCount ? (n.loopCount = 0, this.stop(n.name)) : 1 === n.loopValue && n.loopCount ? (this.eventManager.fire({ type: a.Loop, data: { animation: n.name, type: o.Loop } }), n.loopCount = 0) : 2 === n.loopValue && n.loopCount > 1 && (this.eventManager.fire({ type: a.Loop, data: { animation: n.name, type: o.PingPong } }), n.loopCount = 0);
    } }; e.prototype.handleStateChanges = function () { for (var e = [], t = 0, n = this.stateMachines.filter(function (e) { return e.playing; }); t < n.length; t++) {
        var r = n[t];
        e.push.apply(e, r.statesChanged);
    } if (e.length > 0) {
        this.eventManager.fire({ type: a.StateChange, data: e });
    } }; e.prototype.handleAdvancing = function (e) { this.eventManager.fire({ type: a.Advance, data: e }); }; return e; }();
    (T = a || (a = {})).Load = "load";
    T.LoadError = "loaderror";
    T.Play = "play";
    T.Pause = "pause";
    T.Stop = "stop";
    T.Loop = "loop";
    T.Draw = "draw";
    T.Advance = "advance";
    T.StateChange = "statechange";
    T.RiveEvent = "riveevent";
    T.AudioStatusChange = "audiostatuschange";
    L = "Subscribing to Rive Events at runtime is deprecated and will be removed in a future major version: please use data binding instead. See https://rive.app/docs/runtimes/web/rive-events for how to migrate.";
    O = "State machine inputs are deprecated and will be removed in a future major version: please use data binding properties instead. See https://rive.app/docs/editor/data-binding/migration-guide#state-machine-inputs for how to migrate.";
    B = "Text run APIs are deprecated and will be removed in a future major version: please use data binding instead. See https://rive.app/docs/editor/data-binding/migration-guide#updating-text-runs-at-runtime for how to migrate.";
    D = new Set(Object.keys(j = { animationNames: "animation-names", animationsParam: "animations-param", defaultStateMachine: "default-state-machine", legacyConstructors: "legacy-constructors", legacyUnsubscribe: "legacy-unsubscribe", loopEvents: "loop-events", namesArray: "names-array", riveEvents: "rive-events", scrub: "scrub", stateChangeEvents: "state-change-events", stateMachineInputs: "state-machine-inputs", stateMachinesParam: "state-machines-param", textRuns: "text-runs" }).map(function (e) { return j[e]; }));
    V = new Set;
    N = function (e) { if (V.clear(), !Array.isArray(e))
        return void console.warn("[Rive] `suppressDeprecationWarnings` expects an array of deprecation ids, " + "received ".concat(typeof e, ". Nothing was suppressed.")); for (var t = 0; t < e.length; t++) {
        var n = e[t];
        if (D.has(n)) {
            V.add(n);
        }
    } };
    U = new Set;
    W = function (e, t) { if (!V.has(e)) {
        var n = "".concat(e, ":").concat(t);
        U.has(n) || (U.add(n), console.warn("[Rive: ".concat(e, "] ").concat(t, "\n") + 'To suppress this warning, set Rive.suppressDeprecationWarnings = ["'.concat(e, '"]')));
    } };
    G = function (e, t) { if (Array.isArray(e)) {
        W(j.namesArray, "Passing an array of names to `".concat(t, "()` is deprecated: in the next major version this parameter will be a single string, and playing multiple animations or state machines at once will not be supported."));
    } };
    z = function (e) { W(j.animationNames, "Passing linear animation names to `".concat(e, "()` is deprecated and will be removed in a future major version: ") + "Pass a single state machine name to control playback instead."); };
    (H = o || (o = {})).OneShot = "oneshot";
    H.Loop = "loop";
    H.PingPong = "pingpong";
    $ = function () { function e(e) { if (undefined === e) {
        (e = []);
    } this.listeners = e; } e.prototype.getListeners = function (e) { return this.listeners.filter(function (t) { return t.type === e; }); }; e.prototype.add = function (e) { this.listeners.includes(e) || this.listeners.push(e); }; e.prototype.remove = function (e) { for (var t = 0; t < this.listeners.length; t++) {
        var n = this.listeners[t];
        if (n.type === e.type && n.callback === e.callback) {
            this.listeners.splice(t, 1);
            break;
        }
    } }; e.prototype.removeAll = function (e) { var t = this; e ? this.listeners.filter(function (t) { return t.type === e; }).forEach(function (e) { return t.remove(e); }) : this.listeners.splice(0, this.listeners.length); }; e.prototype.fire = function (e) { this.getListeners(e.type).forEach(function (t) { return t.callback(e); }); }; return e; }();
    X = function () { function e(e) { this.eventManager = e; this.queue = []; } e.prototype.add = function (e) { this.queue.push(e); }; e.prototype.process = function () { for (; this.queue.length > 0;) {
        var e = this.queue.shift();
        if ((null == e ? undefined : e.action)) {
            e.action();
        }
        if ((null == e ? undefined : e.event)) {
            this.eventManager.fire(e.event);
        }
    } }; return e; }();
    (Y = s || (s = {}))[Y.AVAILABLE = 0] = "AVAILABLE";
    Y[Y.UNAVAILABLE = 1] = "UNAVAILABLE";
    q = new (function (e) { function t() { var t = null !== e && e.apply(this, arguments) || this; t._started = false; t._enabled = false; t._status = s.UNAVAILABLE; return t; } m(t, e); t.prototype.delay = function (e) { return b(this, undefined, undefined, function () { return g(this, function (t) { return [2, new Promise(function (t) { return setTimeout(t, e); })]; }); }); }; t.prototype.timeout = function () { return b(this, undefined, undefined, function () { return g(this, function (e) { return [2, new Promise(function (e, t) { return setTimeout(t, 50); })]; }); }); }; t.prototype.reportToListeners = function () { this.fire({ type: a.AudioStatusChange }); this.removeAll(); }; t.prototype.enableAudio = function () { return b(this, undefined, undefined, function () { return g(this, function (e) { this._enabled || (this._enabled = true, this._status = s.AVAILABLE, this.reportToListeners()); return [2]; }); }); }; t.prototype.testAudio = function () { return b(this, undefined, undefined, function () { return g(this, function (e) { switch (e.label) {
        case 0:
            if (this._status !== s.UNAVAILABLE || null === this._audioContext)
                return [3, 4];
            e.label = 1;
        case 1: return e.trys.push([1, 3, , 4]), [4, Promise.race([this._audioContext.resume(), this.timeout()])];
        case 2: return e.sent(), this.enableAudio(), [3, 4];
        case 3: return e.sent(), [3, 4];
        case 4: return [2];
    } }); }); }; t.prototype._establishAudio = function () { return b(this, undefined, undefined, function () { return g(this, function (e) { switch (e.label) {
        case 0:
            if (this._started)
                return [3, 5];
            if (this._started = true, "u" > typeof window)
                return [3, 1];
            return this.enableAudio(), [3, 5];
        case 1: this._audioContext = new AudioContext, this.listenForUserAction(), e.label = 2;
        case 2:
            if (this._status !== s.UNAVAILABLE)
                return [3, 5];
            return [4, this.testAudio()];
        case 3: return e.sent(), [4, this.delay(1e3)];
        case 4: return e.sent(), [3, 2];
        case 5: return [2];
    } }); }); }; t.prototype.listenForUserAction = function () { var e = this; document.addEventListener("pointerdown", function () { return b(e, undefined, undefined, function () { return g(this, function (e) { this.enableAudio(); return [2]; }); }); }, { once: true }); }; t.prototype.establishAudio = function () { return b(this, undefined, undefined, function () { return g(this, function (e) { this._establishAudio(); return [2]; }); }); }; Object.defineProperty(t.prototype, "systemVolume", { get: function () { return this._status === s.UNAVAILABLE ? (this.testAudio(), 0) : 1; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "status", { get: function () { return this._status; }, enumerable: false, configurable: true }); return t; }($));
    K = function () { function e() { } e.prototype.observe = function () { }; e.prototype.unobserve = function () { }; e.prototype.disconnect = function () { }; return e; }();
    Q = globalThis.ResizeObserver || K;
    J = new (function () { function e() { var e = this; this._elementsMap = new Map; this._onObservedEntry = function (t) { var n = e._elementsMap.get(t.target); null !== n ? n.onResize(0 == t.target.clientWidth || 0 == t.target.clientHeight) : e._resizeObserver.unobserve(t.target); }; this._onObserved = function (t) { t.forEach(e._onObservedEntry); }; this._resizeObserver = new Q(this._onObserved); } e.prototype.add = function (e, t) { var n = { onResize: t, element: e }; this._elementsMap.set(e, n); this._resizeObserver.observe(e); return n; }; e.prototype.remove = function (e) { this._resizeObserver.unobserve(e.element); this._elementsMap.delete(e.element); }; return e; }());
    Z = 0;
    ee = function (e) { var t = e.stateMachine, n = e.animations, r = e.stateMachines; return (undefined !== n && W(j.animationsParam, "The `animations` parameter is deprecated and will be removed in a future major version: please use the `stateMachine` parameter to play a state machine instead."), undefined !== r && W(j.stateMachinesParam, "The `stateMachines` parameter is deprecated: please use `stateMachine` with a single state machine name instead."), t) ? { startingAnimationNames: [], startingStateMachineNames: [t] } : { startingAnimationNames: ew(n), startingStateMachineNames: ew(r) }; };
    et = function () { function e(e) { this.enableRiveAssetCDN = true; this.enablePerfMarks = false; this.referenceCount = 0; this.destroyed = false; this.selfUnref = false; this.bindableArtboards = []; this.deferred = false; this.session = null; this._sessionClaimed = false; this.fileFinalizer = null; this.boundElsewhereWarned = false; this.src = e.src; this.buffer = e.buffer; this.deferred = !!e.enableGPUCanvas; if (e.assetLoader) {
        (this.assetLoader = e.assetLoader);
    } this.enableRiveAssetCDN = "boolean" != typeof e.enableRiveAssetCDN || e.enableRiveAssetCDN; this.enablePerfMarks = !!e.enablePerfMarks; if (this.enablePerfMarks) {
        (d.RuntimeLoader.enablePerfMarks = true);
    } this.eventManager = new $; if (e.onLoad) {
        this.on(a.Load, e.onLoad);
    } if (e.onLoadError) {
        this.on(a.LoadError, e.onLoadError);
    } } e.prototype.releaseFile = function () { var e, t; null == (e = this.fileFinalizer) || e.release(); null == (t = this.file) || t.unref(); this.fileFinalizer = null; this.file = null; }; e.prototype.releaseSession = function () { var e; null == (e = this.session) || e.delete(); this.session = null; }; e.prototype.releaseBindableArtboards = function () { this.bindableArtboards.forEach(function (e) { return e.destroy(); }); }; e.prototype.initData = function () { return b(this, undefined, undefined, function () { var t, n, r, i, o, s; return g(this, function (l) { switch (l.label) {
        case 0:
            if (!(this.src && !this.buffer))
                return [3, 4];
            l.label = 1;
        case 1: return l.trys.push([1, 3, , 4]), t = this, [4, ey(this.src)];
        case 2: return t.buffer = l.sent(), [3, 4];
        case 3:
            if ((n = l.sent()) instanceof Error)
                throw n;
            throw new w(e.fileLoadErrorMessage);
        case 4:
            if (this.destroyed)
                return [2];
            this.deferred && null === this.session && (this.session = e.makeDeferredSession(this.runtime)), this.assetLoader && (r = new f.CustomFileAssetLoaderWrapper(this.runtime, this.assetLoader, this.session).assetLoader), this.enablePerfMarks && performance.mark("rive:file-load:start"), l.label = 5;
        case 5: return l.trys.push([5, 7, , 8]), i = this, [4, this.runtime.load(new Uint8Array(this.buffer), r, this.enableRiveAssetCDN, this.session)];
        case 6: return i.file = l.sent(), [3, 8];
        case 7: throw o = l.sent(), this.releaseSession(), o;
        case 8:
            if (this.enablePerfMarks && (performance.mark("rive:file-load:end"), performance.measure("rive:file-load", "rive:file-load:start", "rive:file-load:end")), this.destroyed)
                return this.releaseFile(), this.releaseSession(), [2];
            if (null === this.file)
                return this.releaseSession(), this.fireLoadError(e.fileLoadErrorMessage), [2];
            return s = new f.FileFinalizer(this.file, this.session), this.fileFinalizer = s, f.finalizationRegistry.register(this, s), this.eventManager.fire({ type: a.Load, data: this }), [2];
    } }); }); }; e.prototype.loadRiveFileBytes = function () { return b(this, undefined, undefined, function () { var e; return g(this, function (t) { this.enablePerfMarks && performance.mark("rive:fetch-riv:start"); e = this.src ? ey(this.src) : Promise.resolve(this.buffer); this.enablePerfMarks && this.src && e.then(function () { performance.mark("rive:fetch-riv:end"); performance.measure("rive:fetch-riv", "rive:fetch-riv:start", "rive:fetch-riv:end"); }); return [2, e]; }); }); }; e.prototype.loadRuntime = function () { return b(this, undefined, undefined, function () { var e; return g(this, function (t) { this.enablePerfMarks && performance.mark("rive:await-wasm:start"); e = d.RuntimeLoader.awaitInstance(); this.enablePerfMarks && e.then(function () { performance.mark("rive:await-wasm:end"); performance.measure("rive:await-wasm", "rive:await-wasm:start", "rive:await-wasm:end"); }); return [2, e]; }); }); }; e.prototype.init = function () { return b(this, undefined, undefined, function () { var t, n, r, i; return g(this, function (a) { switch (a.label) {
        case 0:
            if (!this.src && !this.buffer)
                return this.fireLoadError(e.missingErrorMessage), [2];
            a.label = 1;
        case 1: return a.trys.push([1, 4, , 5]), [4, Promise.all([this.loadRiveFileBytes(), this.loadRuntime()])];
        case 2:
            if (n = (t = a.sent())[0], r = t[1], this.destroyed)
                return [2];
            return this.buffer = n, this.runtime = r, this.enablePerfMarks && performance.mark("rive:init-data:start"), [4, this.initData()];
        case 3: return a.sent(), this.enablePerfMarks && (performance.mark("rive:init-data:end"), performance.measure("rive:init-data", "rive:init-data:start", "rive:init-data:end")), [3, 5];
        case 4: return i = a.sent(), this.fireLoadError(i instanceof Error ? i.message : e.fileLoadErrorMessage), [3, 5];
        case 5: return [2];
    } }); }); }; e.prototype.fireLoadError = function (e) { throw this.eventManager.fire({ type: a.LoadError, data: e }), new w(e); }; e.prototype.on = function (e, t) { this.eventManager.add({ type: e, callback: t }); }; e.prototype.off = function (e, t) { this.eventManager.remove({ type: e, callback: t }); }; e.prototype.cleanup = function () { this.referenceCount -= 1; if (this.referenceCount <= 0) {
        (this.removeAllRiveEventListeners(), this.releaseFile(), this.releaseBindableArtboards(), this.releaseSession(), this.destroyed = true);
    } }; e.makeDeferredSession = function (t) { var n, r, i = null != (r = null == (n = t.makeDeferredSession) ? undefined : n.call(t)) ? r : null; null !== i || e.deferredUnsupportedWarned || (e.deferredUnsupportedWarned = true, console.warn("Rive: `enableGPUCanvas: true` was ignored because this runtime build has no GPU Canvas support; importing in immediate mode. Use a @rive-app/webgl2 or @rive-app/canvas build with deferred rendering compiled in.")); return i; }; Object.defineProperty(e.prototype, "deferredSession", { get: function () { return this.session; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "deferredRequested", { get: function () { return this.deferred; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "sessionClaimed", { get: function () { return this._sessionClaimed; }, enumerable: false, configurable: true }); e.prototype.claimSession = function () { this._sessionClaimed = true; }; e.prototype.warnBoundElsewhereOnce = function () { this.boundElsewhereWarned || (this.boundElsewhereWarned = true, console.warn("Rive: this deferred RiveFile is already bound to another Rive instance's canvas, and a deferred session cannot span canvases. Re-importing the file for this instance (an extra parse of the retained buffer, no extra network request).")); }; e.prototype.reimport = function (t) { return b(this, undefined, undefined, function () { var n; return g(this, function (r) { switch (r.label) {
        case 0: return [4, (n = new e({ buffer: this.buffer, assetLoader: this.assetLoader, enableRiveAssetCDN: this.enableRiveAssetCDN, enablePerfMarks: this.enablePerfMarks, enableGPUCanvas: t })).init()];
        case 1: return r.sent(), [2, n];
    } }); }); }; e.prototype.removeAllRiveEventListeners = function (e) { this.eventManager.removeAll(e); }; e.prototype.getInstance = function () { if (null !== this.file)
        return this.referenceCount += 1, this.file; }; e.prototype.destroyIfUnused = function () { if (this.referenceCount <= 0) {
        this.cleanup();
    } }; e.prototype.createBindableArtboard = function (e) { if (null != e) {
        var t = new F(e);
        (0, f.createFinalization)(t, t.nativeArtboard);
        this.bindableArtboards.push(t);
        return t;
    } return null; }; e.prototype.getArtboard = function (e) { var t = this.file.artboardByName(e); if (null != t)
        return new x(t, this); }; e.prototype.getBindableArtboard = function (e) { var t = this.file.bindableArtboardByName(e); return this.createBindableArtboard(t); }; e.prototype.getDefaultBindableArtboard = function () { var e = this.file.bindableArtboardDefault(); return this.createBindableArtboard(e); }; e.prototype.internalBindableArtboardFromArtboard = function (e) { var t = this.file.internalBindableArtboardFromArtboard(e); return this.createBindableArtboard(t); }; e.prototype.viewModelByName = function (e) { var t = this.file.viewModelByName(e); return null !== t ? new ei(t) : null; }; e.prototype.globalViewModelNames = function () { return this.file.globalViewModelNames(); }; e.missingErrorMessage = "Rive source file or data buffer required"; e.fileLoadErrorMessage = "The file failed to load"; e.deferredUnsupportedWarned = false; return e; }();
    en = function () { function t(e) { var t, r, i, o, s = this; this.loaded = false; this.destroyed = false; this._observed = null; this.readyForPlaying = false; this.deferredRenderer = false; this.ownsRiveFile = false; this.artboard = null; this.eventCleanup = null; this._keyboardInteractions = null; this.shouldDisableRiveListeners = false; this.automaticallyHandleEvents = false; this.dispatchPointerExit = true; this.enableMultiTouch = false; this.enableRiveAssetCDN = true; this.semanticsMode = h.SemanticMode.Disabled; this.semanticsOptions = { riveCanvasLabel: "Rive animation" }; this._semanticsActive = false; this._volume = 1; this._artboardWidth = undefined; this._artboardHeight = undefined; this._devicePixelRatioUsed = 1; this._hasZeroSize = false; this._needsRedraw = false; this._currentCanvasWidth = 0; this._currentCanvasHeight = 0; this._audioEventListener = null; this._boundDraw = null; this._pageVisibilityHandler = null; this._explicitlyStoppedRendering = false; this._viewModelInstance = null; this._globalViewModelInstances = new Map; this._dataEnums = null; this._tabIndex = null; this._prevHasFocus = false; this._focusOptions = { allowFocusInterrupt: false }; this._semanticTree = null; this._accessibilityOverlay = null; this._overlayTransformDirty = true; this._instanceId = "".concat(Z++); this.drawOptimization = n.DrawOnChanged; this.enablePerfMarks = false; this.durations = []; this.frameTimes = []; this.frameCount = 0; this.isTouchScrollEnabled = false; this.onCanvasResize = function (e) { var t = s._hasZeroSize !== e; s._hasZeroSize = e; e ? s._layout.maxX && s._layout.maxY || s.resizeToCanvas() : t && s.resizeDrawingSurfaceToCanvas(); }; this.frameRequestId = null; this.renderSecondTimer = 0; this._boundDraw = this.draw.bind(this); if ("u" > typeof document) {
        (this._pageVisibilityHandler = this._onPageVisibilityChange.bind(this), document.addEventListener("visibilitychange", this._pageVisibilityHandler));
    } this.canvas = e.canvas; if (e.canvas.constructor === HTMLCanvasElement) {
        (this._observed = J.add(this.canvas, this.onCanvasResize));
    } this._currentCanvasWidth = this.canvas.width; this._currentCanvasHeight = this.canvas.height; this.src = e.src; this.buffer = e.buffer; this.riveFile = e.riveFile; this.layout = null != (t = e.layout) ? t : new A; this.shouldDisableRiveListeners = !!e.shouldDisableRiveListeners; this.isTouchScrollEnabled = !!e.isTouchScrollEnabled; if (e.automaticallyHandleEvents) {
        W(j.riveEvents, "The `automaticallyHandleEvents` parameter is deprecated. " + L);
    } this.automaticallyHandleEvents = !!e.automaticallyHandleEvents; this.dispatchPointerExit = false === e.dispatchPointerExit ? e.dispatchPointerExit : this.dispatchPointerExit; this.enableMultiTouch = !!e.enableMultiTouch; this.drawOptimization = null != (r = e.drawingOptions) ? r : this.drawOptimization; this.enableRiveAssetCDN = undefined === e.enableRiveAssetCDN || e.enableRiveAssetCDN; this.enablePerfMarks = !!e.enablePerfMarks; if (this.enablePerfMarks) {
        (d.RuntimeLoader.enablePerfMarks = true);
    } this._focusOptions = null != (i = e.focusOptions) ? i : this._focusOptions; this._tabIndex = null != (o = e.tabIndex) ? o : null; this.deferredRenderer = !!e.enableGPUCanvas; this.eventManager = new $; if (e.onLoad) {
        this.on(a.Load, e.onLoad);
    } if (e.onLoadError) {
        this.on(a.LoadError, e.onLoadError);
    } if (e.onPlay) {
        this.on(a.Play, e.onPlay);
    } if (e.onPause) {
        this.on(a.Pause, e.onPause);
    } if (e.onStop) {
        this.on(a.Stop, e.onStop);
    } if (e.onLoop) {
        this.on(a.Loop, e.onLoop);
    } if (e.onStateChange) {
        this.on(a.StateChange, e.onStateChange);
    } if (e.onAdvance) {
        this.on(a.Advance, e.onAdvance);
    } if (e.onload && !e.onLoad) {
        this.on(a.Load, e.onload);
    } if (e.onloaderror && !e.onLoadError) {
        this.on(a.LoadError, e.onloaderror);
    } if (e.onplay && !e.onPlay) {
        this.on(a.Play, e.onplay);
    } if (e.onpause && !e.onPause) {
        this.on(a.Pause, e.onpause);
    } if (e.onstop && !e.onStop) {
        this.on(a.Stop, e.onstop);
    } if (e.onloop && !e.onLoop) {
        this.on(a.Loop, e.onloop);
    } if (e.onstatechange && !e.onStateChange) {
        this.on(a.StateChange, e.onstatechange);
    } if (e.assetLoader) {
        (this.assetLoader = e.assetLoader);
    } this.taskQueue = new X(this.eventManager); this.init({ src: this.src, buffer: this.buffer, riveFile: this.riveFile, autoplay: e.autoplay, autoBind: e.autoBind, stateMachine: e.stateMachine, animations: e.animations, stateMachines: e.stateMachines, artboard: e.artboard, useOffscreenRenderer: e.useOffscreenRenderer, tabIndex: e.tabIndex, semanticsMode: e.semanticsMode, semanticsOptions: e.semanticsOptions, enableGPUCanvas: this.deferredRenderer }); } Object.defineProperty(t, "suppressDeprecationWarnings", { get: function () { return Object.freeze(Array.from(V)); }, set: function (e) { N(e); }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "viewModelCount", { get: function () { return this.file.viewModelCount(); }, enumerable: false, configurable: true }); t.new = function (e) { W(j.legacyConstructors, "This function is deprecated: please use `new Rive({})` instead"); return new t(e); }; t.prototype.enableSemantics = function () { this.semanticsMode = h.SemanticMode.Enabled; this.activateSemantics(); }; t.prototype.activateSemantics = function () { this._semanticsActive || this.semanticsMode === h.SemanticMode.Disabled || (this._semanticsActive = true, this.syncSemanticsOnStateMachines()); }; t.prototype.syncSemanticsOnStateMachines = function () { if (this._semanticsActive && this.animator)
        for (var e = 0, t = this.animator.stateMachines; e < t.length; e++)
            t[e].enableSemantics(); }; t.prototype.cleanupSemantics = function () { this._semanticTree = null; if (this._accessibilityOverlay) {
        (this._accessibilityOverlay.destroy(), this._accessibilityOverlay = null);
    } }; t.prototype.onSystemAudioChanged = function () { this.volume = this._volume; }; t.prototype.init = function (e) { var n, r, i, o, s, l = this, u = e.src, c = e.buffer, f = e.riveFile, p = e.stateMachine, m = e.animations, v = e.stateMachines, b = e.artboard, g = e.autoplay, y = undefined !== g && g, _ = e.useOffscreenRenderer, S = undefined !== _ && _, C = e.autoBind, A = undefined !== C && C, E = e.tabIndex, I = e.semanticsMode, M = e.semanticsOptions, R = e.enableGPUCanvas; if (!this.destroyed) {
        if (!u && !c && !f)
            throw new w(t.missingErrorMessage);
        if (this.artboard) {
            (null == (r = null == (n = this.renderer) ? undefined : n.bindContext) || r.call(n), null == (i = this.animator) || i.stop(), this.artboard.delete(), this.artboard = null);
        }
        if (this.renderer) {
            (null == (s = (o = this.renderer).detachSession) || s.call(o));
        }
        this.releaseCurrentRiveFile(false);
        this.src = u;
        this.buffer = c;
        this.riveFile = f;
        this.ownsRiveFile = false;
        this.deferredRenderer = null != R ? R : this.deferredRenderer;
        this._tabIndex = null != E ? E : null;
        this.semanticsMode = null != I ? I : h.SemanticMode.Disabled;
        this.semanticsOptions = null != M ? M : this.semanticsOptions;
        var x = ee({ stateMachine: p, animations: m, stateMachines: v }), F = x.startingAnimationNames, P = x.startingStateMachineNames;
        this.loaded = false;
        this.readyForPlaying = false;
        d.RuntimeLoader.awaitInstance().then(function (e) { if (!l.destroyed) {
            l.runtime = e;
            l.removeRiveListeners();
            l.cleanupSemantics();
            l.deleteRiveRenderer();
            if (l.enablePerfMarks) {
                performance.mark("rive:make-renderer:start");
            }
            try {
                if (l.renderer = l.runtime.makeRenderer(l.canvas, S), !l.renderer)
                    throw Error("Renderer is null, cannot render Rive on the canvas.");
            }
            catch (e) {
                throw console.error(e), new w("Unable to create the renderer, your environment may not support WebGL. Try the @rive-app/canvas runtime as an alternative.");
            }
            if (l.enablePerfMarks) {
                (performance.mark("rive:make-renderer:end"), performance.measure("rive:make-renderer", "rive:make-renderer:start", "rive:make-renderer:end"));
            }
            l.canvas.width || l.canvas.height || l.resizeDrawingSurfaceToCanvas();
            l.initData(b, F, P, y, A).then(function (e) { if (e)
                return l.setupRiveListeners(); }).catch(function (e) { console.error(e); });
        } }).catch(function (e) { l.eventManager.fire({ type: a.LoadError, data: e.message }); });
    } }; t.prototype.setupRiveListeners = function (e) { var t = this; if (this.eventCleanup && this.eventCleanup(), this.cleanupKeyboardInteractions(), !this.shouldDisableRiveListeners) {
        var n = this.animator.stateMachines.filter(function (e) { return e.playing; }).filter(function (e) { return t.runtime.hasListeners(e.instance); }).map(function (e) { return e.instance; }), r = this.isTouchScrollEnabled, i = this.dispatchPointerExit, a = this.enableMultiTouch;
        if (e && "isTouchScrollEnabled" in e) {
            (r = e.isTouchScrollEnabled);
        }
        this.eventCleanup = (0, f.registerTouchInteractions)({ canvas: this.canvas, artboard: this.artboard, stateMachines: n, renderer: this.renderer, rive: this.runtime, fit: this._layout.runtimeFit(this.runtime), alignment: this._layout.runtimeAlignment(this.runtime), isTouchScrollEnabled: r, dispatchPointerExit: i, enableMultiTouch: a, layoutScaleFactor: this._layout.layoutScaleFactor, advanceAndDrain: this.advanceAndReportChanges.bind(this) });
        this.ensureKeyboardInteractions();
    } }; t.prototype.ensureKeyboardInteractions = function () { var e = this; if (!(this._keyboardInteractions || this.shouldDisableRiveListeners || "u" < typeof window) && this.canvas instanceof HTMLCanvasElement) {
        var t = this.animator.stateMachines.find(function (e) { return e.playing && e.hasFocusNodes; });
        if (t) {
            var n = this.canvas.tabIndex;
            if ((-1 === n || isNaN(n))) {
                (this.canvas.tabIndex = null !== this._tabIndex ? this._tabIndex : 0);
            }
            this._keyboardInteractions = new f.KeyboardInteractions({ canvas: this.canvas, stateMachine: t.instance, hasFocusNodes: true, getOverlayElement: function () { var t, n; return null != (n = null == (t = e._accessibilityOverlay) ? undefined : t.getSemanticOverlayContainer()) ? n : null; } });
        }
    } }; t.prototype.cleanupKeyboardInteractions = function () { if (this._keyboardInteractions) {
        (this._keyboardInteractions.cleanup(), this._keyboardInteractions = null);
    } }; t.prototype.removeRiveListeners = function () { if (this.eventCleanup) {
        (this.eventCleanup(), this.eventCleanup = null);
    } this.cleanupKeyboardInteractions(); }; t.prototype.initializeAudio = function () { var e, t = this; if (q.status == s.UNAVAILABLE && (this.file.hasAudio || (null == (e = this.artboard) ? undefined : e.hasAudio) && null === this._audioEventListener)) {
        (this._audioEventListener = { type: a.AudioStatusChange, callback: function () { return t.onSystemAudioChanged(); } }, q.add(this._audioEventListener), q.establishAudio());
    } }; t.prototype.initArtboardSize = function () { if (this.artboard) {
        (this._artboardWidth = this.artboard.width = this._artboardWidth || this.artboard.width, this._artboardHeight = this.artboard.height = this._artboardHeight || this.artboard.height);
    } }; t.prototype.initData = function (e, t, n, r, i) { return b(this, undefined, undefined, function () { var o, s, l, u; return g(this, function (c) { switch (c.label) {
        case 0:
            if (c.trys.push([0, 5, , 6]), this.ownsRiveFile = null == this.riveFile, !this.ownsRiveFile)
                return [3, 2];
            return o = new et({ src: this.src, buffer: this.buffer, enableRiveAssetCDN: this.enableRiveAssetCDN, assetLoader: this.assetLoader, enablePerfMarks: this.enablePerfMarks, enableGPUCanvas: this.deferredRenderer }), this.riveFile = o, [4, o.init()];
        case 1:
            if (c.sent(), this.destroyed)
                return o.destroyIfUnused(), [2, false];
            c.label = 2;
        case 2:
            if (!(null !== this.riveFile.deferredSession || this.deferredRenderer))
                return [3, 4];
            return [4, this.resolveDeferredRendering()];
        case 3:
            if (c.sent(), this.destroyed)
                return this.ownsRiveFile && (null == (l = this.riveFile) || l.destroyIfUnused()), [2, false];
            c.label = 4;
        case 4:
            this.file = this.riveFile.getInstance(), this.initArtboard(e, t, n, r, i), this.initArtboardSize(), this.initializeAudio(), this.semanticsMode === h.SemanticMode.Enabled ? this.activateSemantics() : this._semanticsActive && this.syncSemanticsOnStateMachines();
            try {
                this.loaded = true;
                this.eventManager.fire({ type: a.Load, data: null != (u = this.src) ? u : "buffer" });
            }
            catch (e) {
                console.error(e);
            }
            return this.animator.advanceIfPaused(), this.readyForPlaying = true, this.taskQueue.process(), this.drawFrame(), [2, true];
        case 5:
            var d;
            return s = (d = c.sent()) && d.isHandledError ? d.message : "Problem loading file; may be corrupt!", this.eventManager.fire({ type: a.LoadError, data: s }), [2, Promise.reject(s)];
        case 6: return [2];
    } }); }); }; t.prototype.resolveDeferredRendering = function () { return b(this, undefined, undefined, function () { var e, t, n, r, i, a, o, s, l, u; return g(this, function (c) { switch (c.label) {
        case 0:
            if (e = this.riveFile, t = this.ownsRiveFile, n = this.renderer, null === (r = e.deferredSession))
                return this.deferredRenderer && !e.deferredRequested && console.warn("Rive: `enableGPUCanvas: true` was ignored because this RiveFile was imported without it. The mode is fixed at import: construct the RiveFile with `enableGPUCanvas: true` to opt in."), [2];
            if (this.deferredRenderer || console.warn("Rive: this RiveFile was imported with `enableGPUCanvas: true`, so this instance renders deferred even though `enableGPUCanvas` is false on the instance. An immediate renderer would drop the file's deferred resources and draw nothing."), "function" == typeof (i = null == n ? undefined : n.attachSession))
                return [3, 2];
            return console.warn("Rive: this renderer cannot replay a deferred session (`useOffscreenRenderer` is not supported with deferred rendering). Re-importing the file in immediate mode for this instance."), [4, e.reimport(false)];
        case 1:
            if (a = c.sent(), this.destroyed)
                return a.destroyIfUnused(), [2];
            return this.riveFile = a, this.ownsRiveFile = true, t && e.destroyIfUnused(), [2];
        case 2:
            if (!e.sessionClaimed && i.call(n, r))
                return e.claimSession(), [2];
            return e.warnBoundElsewhereOnce(), [4, e.reimport(true)];
        case 3:
            if (o = c.sent(), this.destroyed)
                return o.destroyIfUnused(), [2];
            if (this.riveFile = o, this.ownsRiveFile = true, null !== (s = o.deferredSession) && i.call(n, s))
                return o.claimSession(), [2];
            return console.warn("Rive: could not attach the re-imported file's deferred session to this canvas; falling back to immediate rendering for this instance."), null == (u = n.detachSession) || u.call(n), [4, e.reimport(false)];
        case 4:
            if (l = c.sent(), o.destroyIfUnused(), this.destroyed)
                return l.destroyIfUnused(), [2];
            return this.riveFile = l, this.ownsRiveFile = true, t && e.destroyIfUnused(), [2];
    } }); }); }; t.prototype.initArtboard = function (e, t, n, r, i) { if (this.file) {
        var o, s = e ? this.file.artboardByName(e) : this.file.defaultArtboard();
        if (!s)
            throw new w("Invalid artboard name or no default artboard");
        if (this.artboard = s, s.volume = this._volume * q.systemVolume, this.animator = new k(this.runtime, this.artboard, this.eventManager), t.length > 0 || n.length > 0 ? (o = t.concat(n), this.animator.initLinearAnimations(t, r), this.animator.initStateMachines(n, r, this._semanticsActive)) : o = [this.animator.atLeastOne(r, false, this._semanticsActive)], this.taskQueue.add({ event: { type: r ? a.Play : a.Pause, data: o } }), i) {
            var l = this.file.defaultArtboardViewModel(s);
            if (null !== l) {
                var u = l.defaultInstance();
                if (null !== u) {
                    var c = new es(u, null);
                    (0, f.createFinalization)(c, c.runtimeInstance);
                    this.setViewModelInstance(c);
                }
            }
            for (var d = 0, h = this.file.globalViewModelNames(); d < h.length; d++) {
                var p = h[d], m = this.file.viewModelByName(p);
                if (null !== m) {
                    var v = new ei(m).defaultInstance();
                    if (null !== v) {
                        this.setGlobalViewModelInstance(p, v);
                    }
                }
            }
            this.bind();
        }
    } }; t.prototype.drawFrame = function () { var e, t; (null == (e = null == document ? undefined : document.timeline) ? undefined : e.currentTime) ? this.loaded && this.artboard && !this.frameRequestId && (this._boundDraw(document.timeline.currentTime), null == (t = this.runtime) || t.resolveAnimationFrame()) : this.scheduleRendering(); }; t.prototype._canvasSizeChanged = function () { var e = false; this.canvas && (this.canvas.width !== this._currentCanvasWidth && (this._currentCanvasWidth = this.canvas.width, e = true), this.canvas.height !== this._currentCanvasHeight && (this._currentCanvasHeight = this.canvas.height, e = true)); return e; }; t.prototype._deferredWorkPending = function () { var e, t, n; return null != (n = null == (t = null == (e = this.riveFile) ? undefined : e.deferredSession) ? undefined : t.recordedThisFrame()) && n; }; t.prototype.pollFocusState = function () { if (this.ensureKeyboardInteractions(), !this._keyboardInteractions) {
        this._prevHasFocus = false;
        return;
    } var e, t, n = this.animator.stateMachines.find(function (e) { return e.playing && e.hasFocusNodes; }); if (!n) {
        this._prevHasFocus = false;
        return;
    } if (this.canvas instanceof HTMLCanvasElement) {
        if (n.focusState().hasFocus) {
            if (this._keyboardInteractions.notifyRiveFocused(), !this._prevHasFocus) {
                var r = null == (e = this._accessibilityOverlay) ? undefined : e.getSemanticOverlayContainer();
                if (!(document.activeElement === this.canvas || null != (t = null == r ? undefined : r.contains(document.activeElement)) && t) && this._focusOptions.allowFocusInterrupt) {
                    this.canvas.focus();
                }
                this._prevHasFocus = true;
            }
            return;
        }
        this._prevHasFocus = false;
        if (this._keyboardInteractions.focusSessionState === f.FocusSessionState.RiveFocused) {
            this._keyboardInteractions.setFocusSessionState(f.FocusSessionState.NotFocused);
        }
    } }; t.prototype.advanceAndReportChanges = function (e) { for (var t, n, r = this.animator.animations.filter(function (e) { return e.playing || e.needsScrub; }).sort(function (e) { return e.needsScrub ? -1 : 1; }), o = 0; o < r.length; o++) {
        var s = r[o];
        s.advance(e);
        if (s.instance.didLoop) {
            (s.loopCount += 1);
        }
        s.apply(1);
    } for (var l = this.animator.stateMachines.filter(function (e) { return e.playing; }), u = this.enablePerfMarks && this.frameCount < 3 ? this.frameCount : -1, c = 0; c < l.length; c++) {
        var d = l[c], p = d.reportedEventCount();
        if (p)
            for (var m = 0; m < p; m++) {
                var v = d.reportedEventAt(m);
                if (v)
                    if (v.type === i.OpenUrl) {
                        if (this.eventManager.fire({ type: a.RiveEvent, data: v }), this.automaticallyHandleEvents) {
                            var b = document.createElement("a"), g = v.url, y = v.target, w = (0, f.sanitizeUrl)(g);
                            if (g) {
                                b.setAttribute("href", w);
                            }
                            if (y) {
                                b.setAttribute("target", y);
                            }
                            if (w && w !== f.BLANK_URL) {
                                b.click();
                            }
                        }
                    }
                    else
                        this.eventManager.fire({ type: a.RiveEvent, data: v });
            }
        if (u >= 0 && performance.mark("rive:sm-advance:start:f".concat(u)), d.advanceAndApply(e), u >= 0 && (performance.mark("rive:sm-advance:end:f".concat(u)), performance.measure("rive:sm-advance:f".concat(u), "rive:sm-advance:start:f".concat(u), "rive:sm-advance:end:f".concat(u))), this._semanticsActive) {
            var _ = d.drainSemanticsDiff();
            if (_) {
                (this._semanticTree || (this._semanticTree = new h.SemanticTreeModel), this._semanticTree.applyDiff(_));
            }
        }
    } if (this._semanticsActive && this._semanticTree && l.length > 0 && this.canvas instanceof HTMLCanvasElement) {
        if (!this._accessibilityOverlay) {
            var S = l[0];
            this._accessibilityOverlay = new h.AccessibilityOverlay({ canvas: this.canvas, instanceId: this._instanceId, semanticsOptions: this.semanticsOptions, allowFocusInterrupt: this._focusOptions.allowFocusInterrupt, fireAction: function (e, t) { S.fireSemanticAction(e, t); }, requestFocus: function (e) { return S.focusSemanticNode(e); }, clearFocus: function () { return S.instance.clearFocus(); } });
        }
        var C = null == (t = this._accessibilityOverlay) ? undefined : t.needsUpdate(this._semanticTree);
        if (C || this._overlayTransformDirty) {
            var A = null;
            if ((null == C ? undefined : C.layoutChanged) || this._overlayTransformDirty) {
                var E = this._layout.runtimeFit(this.runtime), I = this._layout.runtimeAlignment(this.runtime);
                A = this.runtime.computeAlignment(E, I, { minX: this._layout.minX, minY: this._layout.minY, maxX: this._layout.maxX, maxY: this._layout.maxY }, this.artboard.bounds, this._devicePixelRatioUsed * this._layout.layoutScaleFactor);
                this._overlayTransformDirty = false;
            }
            this._accessibilityOverlay.update(this._semanticTree, A, this._devicePixelRatioUsed, this.artboard.bounds, C);
            null == A || A.delete();
        }
    } if (0 == this.animator.stateMachines.length) {
        this.artboard.advance(e);
    } this.animator.handleLooping(); this.animator.handleStateChanges(); this.animator.handleAdvancing(e); this.pollFocusState(); null == (n = this._viewModelInstance) || n.handleCallbacks(); this._globalViewModelInstances.forEach(function (e) { if (e) {
        e.handleCallbacks();
    } }); }; t.prototype.draw = function (e, t) { if (this.frameRequestId = null, this.artboard) {
        var r = performance.now(), i = this.enablePerfMarks && this.frameCount < 3 ? this.frameCount : -1;
        this.lastRenderTime || (this.lastRenderTime = e);
        this.renderSecondTimer += e - this.lastRenderTime;
        if (this.renderSecondTimer > 5e3) {
            (this.renderSecondTimer = 0, null == t || t());
        }
        var a = (e - this.lastRenderTime) / 1e3;
        this.lastRenderTime = e;
        this.advanceAndReportChanges(a);
        var o = this.renderer;
        if (!this._hasZeroSize && (this.drawOptimization == n.AlwaysDraw || this.artboard.didChange() || this._deferredWorkPending() || this._needsRedraw || this._canvasSizeChanged())) {
            (o.clear(), o.save(), i >= 0 && performance.mark("rive:align-renderer:start:f".concat(i)), this.alignRenderer(), i >= 0 && (performance.mark("rive:align-renderer:end:f".concat(i)), performance.measure("rive:align-renderer:f".concat(i), "rive:align-renderer:start:f".concat(i), "rive:align-renderer:end:f".concat(i))), i >= 0 && performance.mark("rive:artboard-draw:start:f".concat(i)), this.artboard.draw(o), i >= 0 && (performance.mark("rive:artboard-draw:end:f".concat(i)), performance.measure("rive:artboard-draw:f".concat(i), "rive:artboard-draw:start:f".concat(i), "rive:artboard-draw:end:f".concat(i))), o.restore(), i >= 0 && performance.mark("rive:renderer-flush:start:f".concat(i)), o.flush(), i >= 0 && (performance.mark("rive:renderer-flush:end:f".concat(i)), performance.measure("rive:renderer-flush:f".concat(i), "rive:renderer-flush:start:f".concat(i), "rive:renderer-flush:end:f".concat(i))), this._needsRedraw = false);
        }
        this.frameCount++;
        var s = performance.now();
        for (this.frameTimes.push(s), this.durations.push(s - r); this.frameTimes[0] <= s - 1e3;)
            this.frameTimes.shift(), this.durations.shift();
        this.animator.isPlaying ? this.scheduleRendering() : this.animator.isPaused ? this.lastRenderTime = 0 : this.animator.isStopped && (this.lastRenderTime = 0);
    } }; t.prototype.alignRenderer = function () { var e = this.renderer, t = this.runtime, n = this._layout, r = this.artboard; e.align(n.runtimeFit(t), n.runtimeAlignment(t), { minX: n.minX, minY: n.minY, maxX: n.maxX, maxY: n.maxY }, r.bounds, this._devicePixelRatioUsed * n.layoutScaleFactor); }; Object.defineProperty(t.prototype, "fps", { get: function () { return this.durations.length; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "frameTime", { get: function () { return 0 === this.durations.length ? 0 : (this.durations.reduce(function (e, t) { return e + t; }, 0) / this.durations.length).toFixed(4); }, enumerable: false, configurable: true }); t.prototype.cleanup = function () { var e, t, n, r, i; this.destroyed = true; this.stopRendering(); null == (t = null == (e = this.renderer) ? undefined : e.bindContext) || t.call(e); this.cleanupInstances(); if (null !== this._observed) {
        J.remove(this._observed);
    } this.removeRiveListeners(); if (this.renderer) {
        (null == (r = (n = this.renderer).detachSession) || r.call(n));
    } this.releaseCurrentRiveFile(true); this.riveFile = null; this.deleteRiveRenderer(); if (null !== this._audioEventListener) {
        (q.remove(this._audioEventListener), this._audioEventListener = null);
    } if (this._pageVisibilityHandler) {
        (document.removeEventListener("visibilitychange", this._pageVisibilityHandler), this._pageVisibilityHandler = null);
    } null == (i = this._viewModelInstance) || i.cleanup(); this._viewModelInstance = null; this._globalViewModelInstances.forEach(function (e) { return e.cleanup(); }); this._globalViewModelInstances.clear(); this._dataEnums = null; }; t.prototype.releaseCurrentRiveFile = function (e) { var t, n; this.file ? ((e || this.ownsRiveFile) && (null == (t = this.riveFile) || t.cleanup()), this.file = null) : this.ownsRiveFile && (null == (n = this.riveFile) || n.destroyIfUnused()); }; t.prototype.deleteRiveRenderer = function () { var e, t; if (this.renderer) {
        (null == (t = (e = this.renderer).detachSession) || t.call(e), this.renderer.delete());
    } this.renderer = null; }; Object.defineProperty(t.prototype, "deferredRendererActive", { get: function () { var e, t, n; return null != (n = null == (t = null == (e = this.renderer) ? undefined : e.deferredActive) ? undefined : t.call(e)) && n; }, enumerable: false, configurable: true }); t.prototype.cleanupInstances = function () { var e; if (null !== this.eventCleanup) {
        this.eventCleanup();
    } this.cleanupKeyboardInteractions(); this.cleanupSemantics(); null == (e = this.animator) || e.stop(); if (this.artboard) {
        (this.artboard.delete(), this.artboard = null);
    } }; t.prototype.retrieveTextRun = function (e) { if (!e)
        return void console.warn("No text run name provided"); if (!this.artboard)
        return void console.warn("Tried to access text run, but the Artboard is null"); var t, n = this.artboard.textRun(e); return n || void console.warn("Could not access a text run with name '".concat(e, "' in the '").concat(null == (t = this.artboard) ? undefined : t.name, "' Artboard. Note that you must rename a text run node in the Rive editor to make it queryable at runtime.")); }; t.prototype.getTextRunValue = function (e) { W(j.textRuns, B); var t = this.retrieveTextRun(e); return t ? t.text : undefined; }; t.prototype.setTextRunValue = function (e, t) { W(j.textRuns, B); var n = this.retrieveTextRun(e); if (n) {
        (n.text = t);
    } }; t.prototype.warnIfLinearAnimationNames = function (e, t) { if (this.animator && this.animator.animations.some(function (t) { return e.includes(t.name); })) {
        z(t);
    } }; t.prototype.play = function (e, t) { var n = this; G(e, "play"); var r = ew(e); this.readyForPlaying ? (this.animator.play(r), this.warnIfLinearAnimationNames(r, "play"), this.syncSemanticsOnStateMachines(), this.eventCleanup && this.eventCleanup(), this.cleanupKeyboardInteractions(), this.setupRiveListeners(), this.startRendering()) : this.taskQueue.add({ action: function () { return n.play(e, t); } }); }; t.prototype.pause = function (e) { var t = this; G(e, "pause"); var n = ew(e); this.readyForPlaying ? (this.eventCleanup && this.eventCleanup(), this.cleanupKeyboardInteractions(), this.animator.pause(n), this.warnIfLinearAnimationNames(n, "pause")) : this.taskQueue.add({ action: function () { return t.pause(e); } }); }; t.prototype.scrub = function (e, t) { var n = this; W(j.scrub, "`scrub()` is deprecated and will be removed in a future major version: use a state machine to control playback instead."); var r = ew(e); this.readyForPlaying ? (this.animator.scrub(r, t || 0), this.drawFrame()) : this.taskQueue.add({ action: function () { return n.scrub(e, t); } }); }; t.prototype.stop = function (e) { var t = this; G(e, "stop"); var n = ew(e); this.readyForPlaying ? (this.warnIfLinearAnimationNames(n, "stop"), this.animator && this.animator.stop(n), this.eventCleanup && this.eventCleanup(), this.cleanupKeyboardInteractions(), this.cleanupSemantics()) : this.taskQueue.add({ action: function () { return t.stop(e); } }); }; t.prototype.reset = function (e) { var t, n, r = null == e ? undefined : e.artboard, i = ee({ stateMachine: null == e ? undefined : e.stateMachine, animations: null == e ? undefined : e.animations, stateMachines: null == e ? undefined : e.stateMachines }), a = i.startingAnimationNames, o = i.startingStateMachineNames, s = null != (t = null == e ? undefined : e.autoplay) && t, l = null != (n = null == e ? undefined : e.autoBind) && n; this.cleanupInstances(); this.initArtboard(r, a, o, s, l); if (this.readyForPlaying) {
        this.taskQueue.process();
    } }; t.prototype.load = function (e) { if (!e.src && !e.buffer && !e.riveFile)
        throw new w(t.missingErrorMessage); this.stop(); this.init(e); }; Object.defineProperty(t.prototype, "layout", { get: function () { return this._layout; }, set: function (e) { this._layout = e; this._overlayTransformDirty = true; e.maxX && e.maxY || this.resizeToCanvas(); if (this.loaded && !this.animator.isPlaying) {
            this.drawFrame();
        } }, enumerable: false, configurable: true }); t.prototype.resizeToCanvas = function () { this._layout = this.layout.copyWith({ minX: 0, minY: 0, maxX: this.canvas.width, maxY: this.canvas.height }); this._overlayTransformDirty = true; }; t.prototype.resizeDrawingSurfaceToCanvas = function (t) { if (this.canvas instanceof HTMLCanvasElement && window) {
        var n = this.canvas.getBoundingClientRect(), r = n.width, i = n.height, a = t || window.devicePixelRatio || 1;
        if (this.devicePixelRatioUsed = a, this.canvas.width = a * r, this.canvas.height = a * i, this._needsRedraw = true, this.resizeToCanvas(), this.layout.fit === e.Layout) {
            var o = this._layout.layoutScaleFactor;
            this.artboard.width = r / o;
            this.artboard.height = i / o;
        }
        this.drawFrame();
    } }; Object.defineProperty(t.prototype, "source", { get: function () { return this.src; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "activeArtboard", { get: function () { return this.artboard ? this.artboard.name : ""; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "semanticTree", { get: function () { return this._semanticTree; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "accessibilityOverlay", { get: function () { return this._accessibilityOverlay; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "animationNames", { get: function () { if (!this.loaded || !this.artboard)
            return []; for (var e = [], t = 0; t < this.artboard.animationCount(); t++)
            e.push(this.artboard.animationByIndex(t).name); return e; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "stateMachineNames", { get: function () { if (!this.loaded || !this.artboard)
            return []; for (var e = [], t = 0; t < this.artboard.stateMachineCount(); t++)
            e.push(this.artboard.stateMachineByIndex(t).name); return e; }, enumerable: false, configurable: true }); t.prototype.stateMachineInputs = function (e) { if (W(j.stateMachineInputs, O), this.loaded) {
        var t = this.animator.stateMachines.find(function (t) { return t.name === e; });
        return null == t ? undefined : t.inputs;
    } }; t.prototype.retrieveInputAtPath = function (e, t) { if (!e)
        return void console.warn("No input name provided for path '".concat(t, "'")); if (!this.artboard)
        return void console.warn("Tried to access input: '".concat(e, "', at path: '").concat(t, "', but the Artboard is null")); var n = this.artboard.inputByPath(e, t); return n || void console.warn("Could not access an input with name: '".concat(e, "', at path:'").concat(t, "'")); }; t.prototype.setBooleanStateAtPath = function (e, t, n) { W(j.stateMachineInputs, O); var i = this.retrieveInputAtPath(e, n); if (i) {
        (i.type === r.Boolean ? i.asBool().value = t : console.warn("Input with name: '".concat(e, "', at path:'").concat(n, "' is not a boolean")));
    } }; t.prototype.setNumberStateAtPath = function (e, t, n) { W(j.stateMachineInputs, O); var i = this.retrieveInputAtPath(e, n); if (i) {
        (i.type === r.Number ? i.asNumber().value = t : console.warn("Input with name: '".concat(e, "', at path:'").concat(n, "' is not a number")));
    } }; t.prototype.fireStateAtPath = function (e, t) { W(j.stateMachineInputs, O); var n = this.retrieveInputAtPath(e, t); if (n) {
        (n.type === r.Trigger ? n.asTrigger().fire() : console.warn("Input with name: '".concat(e, "', at path:'").concat(t, "' is not a trigger")));
    } }; t.prototype.retrieveTextAtPath = function (e, t) { if (!e)
        return void console.warn("No text name provided for path '".concat(t, "'")); if (!t)
        return void console.warn("No path provided for text '".concat(e, "'")); if (!this.artboard)
        return void console.warn("Tried to access text: '".concat(e, "', at path: '").concat(t, "', but the Artboard is null")); var n = this.artboard.textByPath(e, t); return n || void console.warn("Could not access text with name: '".concat(e, "', at path:'").concat(t, "'")); }; t.prototype.getTextRunValueAtPath = function (e, t) { W(j.textRuns, B); var n = this.retrieveTextAtPath(e, t); return n ? n.text : void console.warn("Could not get text with name: '".concat(e, "', at path:'").concat(t, "'")); }; t.prototype.setTextRunValueAtPath = function (e, t, n) { W(j.textRuns, B); var r = this.retrieveTextAtPath(e, n); r ? r.text = t : console.warn("Could not set text with name: '".concat(e, "', at path:'").concat(n, "'")); }; Object.defineProperty(t.prototype, "playingStateMachineNames", { get: function () { return this.loaded ? this.animator.stateMachines.filter(function (e) { return e.playing; }).map(function (e) { return e.name; }) : []; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "playingAnimationNames", { get: function () { return this.loaded ? this.animator.animations.filter(function (e) { return e.playing; }).map(function (e) { return e.name; }) : []; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "pausedAnimationNames", { get: function () { return this.loaded ? this.animator.animations.filter(function (e) { return !e.playing; }).map(function (e) { return e.name; }) : []; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "pausedStateMachineNames", { get: function () { return this.loaded ? this.animator.stateMachines.filter(function (e) { return !e.playing; }).map(function (e) { return e.name; }) : []; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "isPlaying", { get: function () { return this.animator.isPlaying; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "isPaused", { get: function () { return this.animator.isPaused; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "isStopped", { get: function () { var e, t; return null == (t = null == (e = this.animator) ? undefined : e.isStopped) || t; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "bounds", { get: function () { return this.artboard ? this.artboard.bounds : undefined; }, enumerable: false, configurable: true }); t.prototype.on = function (e, t) { e === a.RiveEvent ? W(j.riveEvents, L) : e === a.StateChange ? W(j.stateChangeEvents, "Subscribing to state change events at runtime is deprecated and will be removed in a future major version: use data binding (view model property observers) or state machine actions to react to changes from your graphic instead. See https://rive.app/docs/editor/state-machine/states#actions for how to migrate.") : e === a.Loop && W(j.loopEvents, "Loop events are deprecated and will be removed in a future major version: they are only reported for linear animation playback, which is deprecated. Use a state machine to control playback and data binding to react to changes instead. See https://rive.app/docs/editor/data-binding/migration-guide for how to migrate."); this.eventManager.add({ type: e, callback: t }); }; t.prototype.off = function (e, t) { this.eventManager.remove({ type: e, callback: t }); }; t.prototype.unsubscribe = function (e, t) { W(j.legacyUnsubscribe, "This function is deprecated: please use `off()` instead."); this.off(e, t); }; t.prototype.removeAllRiveEventListeners = function (e) { this.eventManager.removeAll(e); }; t.prototype.unsubscribeAll = function (e) { W(j.legacyUnsubscribe, "This function is deprecated: please use `removeAllRiveEventListeners()` instead."); this.removeAllRiveEventListeners(e); }; t.prototype.stopRendering = function () { this._explicitlyStoppedRendering = true; if (this.loaded && this.frameRequestId) {
        (this.runtime.cancelAnimationFrame ? this.runtime.cancelAnimationFrame(this.frameRequestId) : cancelAnimationFrame(this.frameRequestId), this.frameRequestId = null);
    } }; t.prototype.startRendering = function () { this._explicitlyStoppedRendering = false; this.drawFrame(); }; t.prototype.scheduleRendering = function () { if (this.loaded && this.artboard && !this.frameRequestId) {
        (this.runtime.requestAnimationFrame ? this.frameRequestId = this.runtime.requestAnimationFrame(this._boundDraw) : this.frameRequestId = requestAnimationFrame(this._boundDraw));
    } }; t.prototype._onPageVisibilityChange = function () { var e, t; document.hidden ? (null !== this.frameRequestId && ((null == (e = this.runtime) ? undefined : e.cancelAnimationFrame) ? this.runtime.cancelAnimationFrame(this.frameRequestId) : cancelAnimationFrame(this.frameRequestId), this.frameRequestId = null), this.lastRenderTime = 0) : (null == (t = this.animator) ? undefined : t.isPlaying) && !this._explicitlyStoppedRendering && this.scheduleRendering(); }; t.prototype.enableFPSCounter = function (e) { this.runtime.enableFPSCounter(e); }; t.prototype.disableFPSCounter = function () { this.runtime.disableFPSCounter(); }; Object.defineProperty(t.prototype, "contents", { get: function () { if (this.loaded) {
            for (var e = { artboards: [] }, t = 0; t < this.file.artboardCount(); t++) {
                for (var n = this.file.artboardByIndex(t), r = { name: n.name, animations: [], stateMachines: [] }, i = 0; i < n.animationCount(); i++) {
                    var a = n.animationByIndex(i);
                    r.animations.push(a.name);
                }
                for (var o = 0; o < n.stateMachineCount(); o++) {
                    for (var s = n.stateMachineByIndex(o), l = s.name, u = new this.runtime.StateMachineInstance(s, n), c = [], d = 0; d < u.inputCount(); d++) {
                        var h = u.input(d);
                        c.push({ name: h.name, type: h.type });
                    }
                    r.stateMachines.push({ name: l, inputs: c });
                }
                e.artboards.push(r);
            }
            return e;
        } }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "volume", { get: function () { this.artboard && this.artboard.volume !== this._volume && (this._volume = this.artboard.volume); return this._volume; }, set: function (e) { this._volume = e; if (this.artboard) {
            (this.artboard.volume = e * q.systemVolume);
        } }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "artboardWidth", { get: function () { var e; return this.artboard ? this.artboard.width : null != (e = this._artboardWidth) ? e : 0; }, set: function (e) { this._artboardWidth = e; if (this.artboard) {
            (this.artboard.width = e);
        } }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "artboardHeight", { get: function () { var e; return this.artboard ? this.artboard.height : null != (e = this._artboardHeight) ? e : 0; }, set: function (e) { this._artboardHeight = e; if (this.artboard) {
            (this.artboard.height = e);
        } }, enumerable: false, configurable: true }); t.prototype.resetArtboardSize = function () { this.artboard ? (this.artboard.resetArtboardSize(), this._artboardWidth = this.artboard.width, this._artboardHeight = this.artboard.height) : (this._artboardWidth = undefined, this._artboardHeight = undefined); }; Object.defineProperty(t.prototype, "devicePixelRatioUsed", { get: function () { return this._devicePixelRatioUsed; }, set: function (e) { if (e !== this._devicePixelRatioUsed) {
            (this._overlayTransformDirty = true);
        } this._devicePixelRatioUsed = e; }, enumerable: false, configurable: true }); t.prototype.bindViewModelInstance = function (e) { if (e) {
        (this.setViewModelInstance(e), this.bind());
    } }; t.prototype.setViewModelInstance = function (e) { var t, n = null == e ? undefined : e.runtimeInstance; if (this.artboard && !this.destroyed && e && n) {
        (e.internalIncrementReferenceCount(), null == (t = this._viewModelInstance) || t.cleanup(), this._viewModelInstance = e, this.animator.stateMachines.length > 0 ? this.animator.stateMachines.forEach(function (e) { return e.instance.setViewModelInstance(n); }) : this.artboard.setViewModelInstance(n));
    } }; t.prototype.bind = function () { if (this.artboard && !this.destroyed) {
        (this.animator.stateMachines.length > 0 ? this.animator.stateMachines.forEach(function (e) { return e.instance.bind(); }) : this.artboard.bind());
    } }; Object.defineProperty(t.prototype, "viewModelInstance", { get: function () { return this._viewModelInstance; }, enumerable: false, configurable: true }); t.prototype.setGlobalViewModelInstance = function (e, t) { var n, r = null == t ? undefined : t.runtimeInstance; if (!this.artboard || this.destroyed || !r)
        return false; var i = false; this.animator.stateMachines.length > 0 ? this.animator.stateMachines.forEach(function (t) { if (t.instance.setGlobalViewModelInstance(e, r)) {
        (i = true);
    } }) : i = this.artboard.setGlobalViewModelInstance(e, r); i && (t.internalIncrementReferenceCount(), null == (n = this._globalViewModelInstances.get(e)) || n.cleanup(), this._globalViewModelInstances.set(e, t)); return i; }; t.prototype.globalViewModelInstance = function (e) { var t = this._globalViewModelInstances.get(e); if (t)
        return t; if (!this.artboard || this.destroyed)
        return null; var n = this.animator.stateMachines.length > 0 ? this.animator.stateMachines[0].instance.globalViewModelInstance(e) : this.artboard.globalViewModelInstance(e); if (null === n)
        return null; var r = new es(n, null); (0, f.createFinalization)(r, n); r.internalIncrementReferenceCount(); this._globalViewModelInstances.set(e, r); return r; }; t.prototype.globalViewModelNames = function () { var e, t; return null != (t = null == (e = this.file) ? undefined : e.globalViewModelNames()) ? t : []; }; t.prototype.viewModelByIndex = function (e) { var t = this.file.viewModelByIndex(e); return null !== t ? new ei(t) : null; }; t.prototype.viewModelByName = function (e) { var t; return null == (t = this.riveFile) ? undefined : t.viewModelByName(e); }; t.prototype.enums = function () { if (null === this._dataEnums) {
        var e = this.file.enums();
        this._dataEnums = e.map(function (e) { return new ea(e); });
    } return this._dataEnums; }; t.prototype.defaultViewModel = function () { if (this.artboard) {
        var e = this.file.defaultArtboardViewModel(this.artboard);
        if (e)
            return new ei(e);
    } return null; }; t.prototype.getArtboard = function (e) { var t, n; return null != (n = null == (t = this.riveFile) ? undefined : t.getArtboard(e)) ? n : null; }; t.prototype.getBindableArtboard = function (e) { var t, n; return null != (n = null == (t = this.riveFile) ? undefined : t.getBindableArtboard(e)) ? n : null; }; t.prototype.getDefaultBindableArtboard = function () { var e, t; return null != (t = null == (e = this.riveFile) ? undefined : e.getDefaultBindableArtboard()) ? t : null; }; t.prototype.clearFocus = function () { this.animator.stateMachines.filter(function (e) { return e.playing && e.hasFocusNodes; }).forEach(function (e) { return e.clearFocus(); }); }; t.missingErrorMessage = "Rive source file or data buffer required"; t.cleanupErrorMessage = "Attempt to use file after calling cleanup."; return t; }();
    (er = l || (l = {})).none = "none";
    er.string = "string";
    er.number = "number";
    er.boolean = "boolean";
    er.color = "color";
    er.list = "list";
    er.enumType = "enumType";
    er.trigger = "trigger";
    er.viewModel = "viewModel";
    er.integer = "integer";
    er.listIndex = "listIndex";
    er.image = "image";
    er.artboard = "artboard";
    ei = function () { function e(e) { this._viewModel = e; } Object.defineProperty(e.prototype, "instanceCount", { get: function () { return this._viewModel.instanceCount; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "name", { get: function () { return this._viewModel.name; }, enumerable: false, configurable: true }); e.prototype.instanceByIndex = function (e) { var t = this._viewModel.instanceByIndex(e); if (null !== t) {
        var n = new es(t, null);
        (0, f.createFinalization)(n, t);
        return n;
    } return null; }; e.prototype.instanceByName = function (e) { var t = this._viewModel.instanceByName(e); if (null !== t) {
        var n = new es(t, null);
        (0, f.createFinalization)(n, t);
        return n;
    } return null; }; e.prototype.defaultInstance = function () { var e = this._viewModel.defaultInstance(); if (null !== e) {
        var t = new es(e, null);
        (0, f.createFinalization)(t, e);
        return t;
    } return null; }; e.prototype.instance = function () { var e = this._viewModel.instance(); if (null !== e) {
        var t = new es(e, null);
        (0, f.createFinalization)(t, e);
        return t;
    } return null; }; Object.defineProperty(e.prototype, "properties", { get: function () { return this._viewModel.getProperties(); }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "instanceNames", { get: function () { return this._viewModel.getInstanceNames(); }, enumerable: false, configurable: true }); return e; }();
    ea = function () { function e(e) { this._dataEnum = e; } Object.defineProperty(e.prototype, "name", { get: function () { return this._dataEnum.name; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "values", { get: function () { return this._dataEnum.values; }, enumerable: false, configurable: true }); return e; }();
    (eo = u || (u = {})).Number = "number";
    eo.String = "string";
    eo.Boolean = "boolean";
    eo.Color = "color";
    eo.Trigger = "trigger";
    eo.Enum = "enum";
    eo.List = "list";
    eo.Image = "image";
    eo.Font = "font";
    eo.Artboard = "artboard";
    es = function () { function e(e, t) { this._parents = []; this._children = []; this._viewModelInstances = new Map; this._propertiesWithCallbacks = []; this._referenceCount = 0; this.selfUnref = false; this._runtimeInstance = e; if (null !== t) {
        this._parents.push(t);
    } } Object.defineProperty(e.prototype, "runtimeInstance", { get: function () { return this._runtimeInstance; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "nativeInstance", { get: function () { return this._runtimeInstance; }, enumerable: false, configurable: true }); e.prototype.handleCallbacks = function () { if (0 !== this._propertiesWithCallbacks.length) {
        (this._propertiesWithCallbacks.forEach(function (e) { e.handleCallbacks(); }), this._propertiesWithCallbacks.forEach(function (e) { e.clearChanges(); }));
    } this._children.forEach(function (e) { return e.handleCallbacks(); }); }; e.prototype.addParent = function (e) { if (!this._parents.includes(e)) {
        (this._parents.push(e), (this._propertiesWithCallbacks.length > 0 || this._children.length > 0) && e.addToViewModelCallbacks(this));
    } }; e.prototype.removeParent = function (e) { var t = this._parents.indexOf(e); if (-1 !== t) {
        (this._parents[t].removeFromViewModelCallbacks(this), this._parents.splice(t, 1));
    } }; e.prototype.addToPropertyCallbacks = function (e) { var t = this; if (!this._propertiesWithCallbacks.includes(e)) {
        (this._propertiesWithCallbacks.push(e), this._propertiesWithCallbacks.length > 0 && this._parents.forEach(function (e) { e.addToViewModelCallbacks(t); }));
    } }; e.prototype.removeFromPropertyCallbacks = function (e) { var t = this; if (this._propertiesWithCallbacks.includes(e)) {
        (this._propertiesWithCallbacks = this._propertiesWithCallbacks.filter(function (t) { return t !== e; }), 0 === this._children.length && 0 === this._propertiesWithCallbacks.length && this._parents.forEach(function (e) { e.removeFromViewModelCallbacks(t); }));
    } }; e.prototype.addToViewModelCallbacks = function (e) { var t = this; this._children.includes(e) || (this._children.push(e), this._parents.forEach(function (e) { e.addToViewModelCallbacks(t); })); }; e.prototype.removeFromViewModelCallbacks = function (e) { var t = this; if (this._children.includes(e)) {
        (this._children = this._children.filter(function (t) { return t !== e; }), 0 === this._children.length && 0 === this._propertiesWithCallbacks.length && this._parents.forEach(function (e) { e.removeFromViewModelCallbacks(t); }));
    } }; e.prototype.clearCallbacks = function () { this._propertiesWithCallbacks.forEach(function (e) { e.clearCallbacks(); }); }; e.prototype.propertyFromPath = function (e, t) { var n = e.split("/"); return this.propertyFromPathSegments(n, 0, t); }; e.prototype.viewModelFromPathSegments = function (e, t) { var n = this.internalViewModelInstance(e[t]); if (null !== n)
        if (t == e.length - 1)
            return n;
        else
            return n.viewModelFromPathSegments(e, t++); return null; }; e.prototype.propertyFromPathSegments = function (e, t, n) { if (t < e.length - 1) {
        var r, i, a, o, s, l, c, d, h, f, p, m, v, b, g, y, w, _, S, C, A = this.internalViewModelInstance(e[t]);
        return null !== A ? A.propertyFromPathSegments(e, t + 1, n) : null;
    } var E = null; switch (n) {
        case u.Number:
            if (null !== (E = null != (i = null == (r = this._runtimeInstance) ? undefined : r.number(e[t])) ? i : null))
                return new ec(E, this);
            break;
        case u.String:
            if (null !== (E = null != (o = null == (a = this._runtimeInstance) ? undefined : a.string(e[t])) ? o : null))
                return new eu(E, this);
            break;
        case u.Boolean:
            if (null !== (E = null != (l = null == (s = this._runtimeInstance) ? undefined : s.boolean(e[t])) ? l : null))
                return new ed(E, this);
            break;
        case u.Color:
            if (null !== (E = null != (d = null == (c = this._runtimeInstance) ? undefined : c.color(e[t])) ? d : null))
                return new em(E, this);
            break;
        case u.Trigger:
            if (null !== (E = null != (f = null == (h = this._runtimeInstance) ? undefined : h.trigger(e[t])) ? f : null))
                return new eh(E, this);
            break;
        case u.Enum:
            if (null !== (E = null != (m = null == (p = this._runtimeInstance) ? undefined : p.enum(e[t])) ? m : null))
                return new ef(E, this);
            break;
        case u.List:
            if (null !== (E = null != (b = null == (v = this._runtimeInstance) ? undefined : v.list(e[t])) ? b : null))
                return new ep(E, this);
            break;
        case u.Image:
            if (null !== (E = null != (y = null == (g = this._runtimeInstance) ? undefined : g.image(e[t])) ? y : null))
                return new ev(E, this);
            break;
        case u.Font:
            if (null !== (E = null != (_ = null == (w = this._runtimeInstance) ? undefined : w.font(e[t])) ? _ : null))
                return new eb(E, this);
            break;
        case u.Artboard: if (null !== (E = null != (C = null == (S = this._runtimeInstance) ? undefined : S.artboard(e[t])) ? C : null))
            return new eg(E, this);
    } return null; }; e.prototype.internalViewModelInstance = function (t) { if (this._viewModelInstances.has(t))
        return this._viewModelInstances.get(t); var n, r = null == (n = this._runtimeInstance) ? undefined : n.viewModel(t); if (null !== r) {
        var i = new e(r, this);
        (0, f.createFinalization)(i, r);
        i.internalIncrementReferenceCount();
        this._viewModelInstances.set(t, i);
        return i;
    } return null; }; e.prototype.number = function (e) { return this.propertyFromPath(e, u.Number); }; e.prototype.string = function (e) { return this.propertyFromPath(e, u.String); }; e.prototype.boolean = function (e) { return this.propertyFromPath(e, u.Boolean); }; e.prototype.color = function (e) { return this.propertyFromPath(e, u.Color); }; e.prototype.trigger = function (e) { return this.propertyFromPath(e, u.Trigger); }; e.prototype.enum = function (e) { return this.propertyFromPath(e, u.Enum); }; e.prototype.list = function (e) { return this.propertyFromPath(e, u.List); }; e.prototype.image = function (e) { return this.propertyFromPath(e, u.Image); }; e.prototype.font = function (e) { return this.propertyFromPath(e, u.Font); }; e.prototype.artboard = function (e) { return this.propertyFromPath(e, u.Artboard); }; e.prototype.viewModel = function (e) { var t = e.split("/"), n = t.length > 1 ? this.viewModelFromPathSegments(t.slice(0, t.length - 1), 0) : this; return null != n ? n.internalViewModelInstance(t[t.length - 1]) : null; }; e.prototype.internalReplaceViewModel = function (e, t) { var n; if (null !== t.runtimeInstance) {
        var r = (null == (n = this._runtimeInstance) ? undefined : n.replaceViewModel(e, t.runtimeInstance)) || false;
        if (r) {
            t.internalIncrementReferenceCount();
            var i = this.internalViewModelInstance(e);
            if (null !== i) {
                (i.removeParent(this), this._children.includes(i) && (this._children = this._children.filter(function (e) { return e !== i; })), i.cleanup());
            }
            this._viewModelInstances.set(e, t);
            t.addParent(this);
        }
        return r;
    } return false; }; e.prototype.replaceViewModel = function (e, t) { var n, r = e.split("/"), i = r.length > 1 ? this.viewModelFromPathSegments(r.slice(0, r.length - 1), 0) : this; return null != (n = null == i ? undefined : i.internalReplaceViewModel(r[r.length - 1], t)) && n; }; e.prototype.incrementReferenceCount = function () { var e; this._referenceCount++; null == (e = this._runtimeInstance) || e.incrementReferenceCount(); }; e.prototype.decrementReferenceCount = function () { var e; this._referenceCount--; null == (e = this._runtimeInstance) || e.decrementReferenceCount(); }; Object.defineProperty(e.prototype, "properties", { get: function () { var e; return (null == (e = this._runtimeInstance) ? undefined : e.getProperties().map(function (e) { return v({}, e); })) || []; }, enumerable: false, configurable: true }); Object.defineProperty(e.prototype, "viewModelName", { get: function () { var e, t; return null != (t = null == (e = this._runtimeInstance) ? undefined : e.getViewModelName()) ? t : ""; }, enumerable: false, configurable: true }); e.prototype.internalIncrementReferenceCount = function () { this._referenceCount++; }; e.prototype.cleanup = function () { var e, t = this; if (this._referenceCount--, this._referenceCount <= 0) {
        if (this.selfUnref) {
            (null == (e = this._runtimeInstance) || e.unref());
        }
        this._runtimeInstance = null;
        this.clearCallbacks();
        this._propertiesWithCallbacks = [];
        this._viewModelInstances.forEach(function (e) { e.cleanup(); });
        this._viewModelInstances.clear();
        var n = y([], this._children, true);
        this._children.length = 0;
        var r = y([], this._parents, true);
        this._parents.length = 0;
        n.forEach(function (e) { e.removeParent(t); });
        r.forEach(function (e) { e.removeFromViewModelCallbacks(t); });
    } }; return e; }();
    eu = function (e) { function t(t, n) { return e.call(this, t, n) || this; } m(t, e); Object.defineProperty(t.prototype, "value", { get: function () { return this._viewModelInstanceValue.value; }, set: function (e) { this._viewModelInstanceValue.value = e; }, enumerable: false, configurable: true }); t.prototype.internalHandleCallback = function (e) { e(this.value); }; return t; }(el = function () { function e(e, t) { this.callbacks = []; this._viewModelInstanceValue = e; this._parentViewModel = t; } e.prototype.on = function (e) { if (0 === this.callbacks.length) {
        this._viewModelInstanceValue.clearChanges();
    } this.callbacks.includes(e) || (this.callbacks.push(e), this._parentViewModel.addToPropertyCallbacks(this)); }; e.prototype.off = function (e) { e ? this.callbacks = this.callbacks.filter(function (t) { return t !== e; }) : this.callbacks.length = 0; if (0 === this.callbacks.length) {
        this._parentViewModel.removeFromPropertyCallbacks(this);
    } }; e.prototype.internalHandleCallback = function (e) { }; e.prototype.handleCallbacks = function () { var e = this; if (this._viewModelInstanceValue.hasChanged) {
        this.callbacks.forEach(function (t) { e.internalHandleCallback(t); });
    } }; e.prototype.clearChanges = function () { this._viewModelInstanceValue.clearChanges(); }; e.prototype.clearCallbacks = function () { this.callbacks.length = 0; }; Object.defineProperty(e.prototype, "name", { get: function () { return this._viewModelInstanceValue.name; }, enumerable: false, configurable: true }); return e; }());
    ec = function (e) { function t(t, n) { return e.call(this, t, n) || this; } m(t, e); Object.defineProperty(t.prototype, "value", { get: function () { return this._viewModelInstanceValue.value; }, set: function (e) { this._viewModelInstanceValue.value = e; }, enumerable: false, configurable: true }); t.prototype.internalHandleCallback = function (e) { e(this.value); }; return t; }(el);
    ed = function (e) { function t(t, n) { return e.call(this, t, n) || this; } m(t, e); Object.defineProperty(t.prototype, "value", { get: function () { return this._viewModelInstanceValue.value; }, set: function (e) { this._viewModelInstanceValue.value = e; }, enumerable: false, configurable: true }); t.prototype.internalHandleCallback = function (e) { e(this.value); }; return t; }(el);
    eh = function (e) { function t(t, n) { return e.call(this, t, n) || this; } m(t, e); t.prototype.trigger = function () { return this._viewModelInstanceValue.trigger(); }; t.prototype.internalHandleCallback = function (e) { e(); }; return t; }(el);
    ef = function (e) { function t(t, n) { return e.call(this, t, n) || this; } m(t, e); Object.defineProperty(t.prototype, "value", { get: function () { return this._viewModelInstanceValue.value; }, set: function (e) { this._viewModelInstanceValue.value = e; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "valueIndex", { get: function () { return this._viewModelInstanceValue.valueIndex; }, set: function (e) { this._viewModelInstanceValue.valueIndex = e; }, enumerable: false, configurable: true }); Object.defineProperty(t.prototype, "values", { get: function () { return this._viewModelInstanceValue.values; }, enumerable: false, configurable: true }); t.prototype.internalHandleCallback = function (e) { e(this.value); }; return t; }(el);
    ep = function (e) { function t(t, n) { return e.call(this, t, n) || this; } m(t, e); Object.defineProperty(t.prototype, "length", { get: function () { return this._viewModelInstanceValue.size; }, enumerable: false, configurable: true }); t.prototype.addInstance = function (e) { if (null != e.runtimeInstance) {
        (this._viewModelInstanceValue.addInstance(e.runtimeInstance), e.addParent(this._parentViewModel));
    } }; t.prototype.addInstanceAt = function (e, t) { return !!(null != e.runtimeInstance && this._viewModelInstanceValue.addInstanceAt(e.runtimeInstance, t)) && (e.addParent(this._parentViewModel), true); }; t.prototype.removeInstance = function (e) { if (null != e.runtimeInstance) {
        (this._viewModelInstanceValue.removeInstance(e.runtimeInstance), e.removeParent(this._parentViewModel));
    } }; t.prototype.removeInstanceAt = function (e) { this._viewModelInstanceValue.removeInstanceAt(e); }; t.prototype.instanceAt = function (e) { var t = this._viewModelInstanceValue.instanceAt(e); if (null != t) {
        var n = new es(t, this._parentViewModel);
        (0, f.createFinalization)(n, t);
        return n;
    } return null; }; t.prototype.swap = function (e, t) { this._viewModelInstanceValue.swap(e, t); }; t.prototype.internalHandleCallback = function (e) { e(); }; return t; }(el);
    em = function (e) { function t(t, n) { return e.call(this, t, n) || this; } m(t, e); Object.defineProperty(t.prototype, "value", { get: function () { return this._viewModelInstanceValue.value; }, set: function (e) { this._viewModelInstanceValue.value = e; }, enumerable: false, configurable: true }); t.prototype.rgb = function (e, t, n) { this._viewModelInstanceValue.rgb(e, t, n); }; t.prototype.rgba = function (e, t, n, r) { this._viewModelInstanceValue.argb(r, e, t, n); }; t.prototype.argb = function (e, t, n, r) { this._viewModelInstanceValue.argb(e, t, n, r); }; t.prototype.alpha = function (e) { this._viewModelInstanceValue.alpha(e); }; t.prototype.opacity = function (e) { this._viewModelInstanceValue.alpha(Math.round(255 * Math.max(0, Math.min(1, e)))); }; t.prototype.internalHandleCallback = function (e) { e(this.value); }; return t; }(el);
    ev = function (e) { function t(t, n) { return e.call(this, t, n) || this; } m(t, e); Object.defineProperty(t.prototype, "value", { set: function (e) { var t; this._viewModelInstanceValue.value(null != (t = null == e ? undefined : e.nativeImage) ? t : null); }, enumerable: false, configurable: true }); t.prototype.internalHandleCallback = function (e) { e(); }; return t; }(el);
    eb = function (e) { function t(t, n) { return e.call(this, t, n) || this; } m(t, e); Object.defineProperty(t.prototype, "value", { set: function (e) { var t; this._viewModelInstanceValue.value(null != (t = null == e ? undefined : e.nativeFont) ? t : null); }, enumerable: false, configurable: true }); t.prototype.internalHandleCallback = function (e) { e(); }; return t; }(el);
    eg = function (e) { function t(t, n) { return e.call(this, t, n) || this; } m(t, e); Object.defineProperty(t.prototype, "value", { set: function (e) { var t, n, r; r = e.isBindableArtboard ? e : e.file.internalBindableArtboardFromArtboard(e.nativeArtboard); this._viewModelInstanceValue.value(null != (t = null == r ? undefined : r.nativeArtboard) ? t : null); if ((null == r ? undefined : r.nativeViewModel)) {
            this._viewModelInstanceValue.viewModelInstance(null != (n = null == r ? undefined : r.nativeViewModel) ? n : null);
        } }, enumerable: false, configurable: true }); t.prototype.internalHandleCallback = function (e) { e(); }; return t; }(el);
    ey = function (e) { return b(undefined, undefined, undefined, function () { var t; return g(this, function (n) { switch (n.label) {
        case 0: return [4, fetch(new Request(e))];
        case 1:
            if (!(t = n.sent()).ok)
                throw Error("Failed to fetch the Rive file: HTTP ".concat(t.status));
            return [4, t.arrayBuffer()];
        case 2: return [2, n.sent()];
    } }); }); };
    ew = function (e) { return "string" == typeof e ? [e] : e instanceof Array ? e : []; };
    e_ = { EventManager: $, TaskQueueManager: X };
    eS = function (e) { return b(undefined, undefined, undefined, function () { var t, n; return g(this, function (r) { switch (r.label) {
        case 0: return [4, new Promise(function (t) { return d.RuntimeLoader.getInstance(function (n) { n.decodeAudio(e, t, null); }); })];
        case 1: return t = r.sent(), n = new f.AudioWrapper(t), f.finalizationRegistry.register(n, t), [2, n];
    } }); }); };
    eC = function (e) { return b(undefined, undefined, undefined, function () { var t, n; return g(this, function (r) { switch (r.label) {
        case 0: return [4, new Promise(function (t) { return d.RuntimeLoader.getInstance(function (n) { n.decodeImage(e, t, null); }); })];
        case 1: return t = r.sent(), n = new f.ImageWrapper(t), f.finalizationRegistry.register(n, t), [2, n];
    } }); }); };
    eA = function (e) { return b(undefined, undefined, undefined, function () { var t, n; return g(this, function (r) { switch (r.label) {
        case 0: return [4, new Promise(function (t) { return d.RuntimeLoader.getInstance(function (n) { n.decodeFont(e, t, null); }); })];
        case 1: return t = r.sent(), n = new f.FontWrapper(t), f.finalizationRegistry.register(n, t), [2, n];
    } }); }); };
    return eR;
})(); };
