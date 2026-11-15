// Chunk: 08_ckwmt4dkvw.js
// Module IDs: 485210
const moduleFactory = e => {
    "use strict";
    var t = e.i(425594);
    var a = e.i(452102);
    var r = e.i(782209);
    var n = e.i(833851);
    let i = { currentWaitableAction: null, handshakeHandledPayload: null, handshakeWaiters: [] };
    let s = { "audio.play": true, handshake: true, "lesson.ready": true, "nux.ready": true, "rux.ready": true, showNativePaywall: true, showNotificationPrompt: true, showRatingPrompt: true, showSocialAuth: true, showStreakShare: true };
    function o() { let e = !!window.brilliantBridge && "send" in window.brilliantBridge && "function" == typeof window.brilliantBridge.send; let t = !!(window.webkit?.messageHandlers && "brilliantBridge" in window.webkit.messageHandlers && "postMessage" in window.webkit.messageHandlers.brilliantBridge && "function" == typeof window.webkit.messageHandlers.brilliantBridge.postMessage); return e || t; }
    function l() { return (0, a.isNativeApp)() && o(); }
    function c() { return { "audio.amplitude": new Set, "audio.clipEnded": new Set, "audio.clipFailed": new Set, "safeAreaInsets.changed": new Set, "sfx.clipEnded": new Set, "sfx.clipFailed": new Set }; }
    let u = c();
    function d(e, t) { u[e].add(t); return () => { u[e].delete(t); }; }
    function m(e) {
        try {
            let t = JSON.stringify(e);
            window.brilliantBridge ? window.brilliantBridge.send(t) : window.webkit && window.webkit.messageHandlers.brilliantBridge.postMessage(t);
        }
        catch (t) {
            console.warn("Failed to send message over Fancy Bridge:", { error: t, message: e });
        }
    }
    async function g() {
        if (!l())
            throw new r.FancyBridgeHandshakeFailed("Fancy bridge is not present");
        if (!i.handshakeHandledPayload)
            return new Promise((e, t) => { i.handshakeWaiters.push({ reject: t, resolve: e }); });
    }
    async function f() {
        let e = 0;
        let t = false;
        for (; !t;)
            try {
                await g();
                t = true;
            }
            catch (t) {
                if (!(t instanceof r.FancyBridgeHandshakeFailed && "STATE_RESET" === t.reason))
                    throw t;
                if ((e += 1) >= 5)
                    throw new r.FancyBridgeHandshakeFailed("Handshake reset 5 times without settling");
            }
    }
    function p(e, t = 1) {
        if (!i.handshakeHandledPayload)
            return false;
        let { supportedMessages: a } = i.handshakeHandledPayload;
        return e in a && (a[e] ?? 1) >= t;
    }
    function h() { let e = !!window.Android && "send" in window.Android && "function" == typeof window.Android.send; let t = !!(window.webkit?.messageHandlers && "main" in window.webkit.messageHandlers && "postMessage" in window.webkit.messageHandlers.main && "function" == typeof window.webkit.messageHandlers.main.postMessage); return e || t; }
    function y() { return !l() && (0, a.isNativeApp)() && h(); }
    e.s(["canSendFancyBridgeMessage", 0, p, "dispatchNativeEvent", 0, function (e, t) { u[e].forEach(e => e(t)); }, "fancyBridgeIsPresent", 0, l, "fancyBridgeIsReady", 0, function () { return !!i.handshakeHandledPayload; }, "fancyBridgeObjectIsInjected", 0, o, "getFancyBridgeState", 0, function () { return i; }, "handleFancyBridgeHandled", 0, function (e) {
            let { originalMessage: a, payload: r } = e;
            let { eventHandled: n } = a;
            if (i.currentWaitableAction) {
                (i.currentWaitableAction.eventName === n ? (i.currentWaitableAction.callback(r), i.currentWaitableAction = null) : t.captureMessage(`Received handled message for event ${n} but current waitable action is for ${i.currentWaitableAction.eventName}`));
            }
        }, "handleFancyBridgeHandshakeHandled", 0, function (e) { i.handshakeHandledPayload = e.payload; (0, n.setRootSafeAreaCssVars)(i.handshakeHandledPayload.safeAreaInsets); d("safeAreaInsets.changed", n.setRootSafeAreaCssVars); let t = i.handshakeWaiters; i.handshakeWaiters = []; t.forEach(e => { e.resolve(); }); }, "initializeFancyBridge", 0, function () { i.handshakeHandledPayload || !(0, a.isNativeApp)() || m({ eventName: "handshake", payload: { maxBridgeProtocolVersion: 1 }, version: 1 }); }, "legacyNativeBridgeIsPresent", 0, y, "legacyNativeBridgeObjectIsInjected", 0, h, "nativeBridgeIsPresent", 0, function () { return y() || l(); }, "resetFancyBridgeState", 0, function () { let e = i.handshakeWaiters; i = { currentWaitableAction: null, handshakeHandledPayload: null, handshakeWaiters: [] }; e.forEach(e => { e.reject(new r.FancyBridgeHandshakeFailed("Fancy bridge was reset before the handshake completed", "STATE_RESET")); }); u = c(); (0, n.clearRootSafeAreaCssVars)(); }, "sendMessageAcrossFancyBridge", 0, function (e, t) { return !!l() && (i.handshakeHandledPayload ? !!p(e.eventName, e.version) && (t && e.eventName in s && (i.currentWaitableAction = { callback: t, eventName: e.eventName }), m(e), true) : (console.warn(`Fancy Bridge not ready yet. Cannot send ${e.eventName} message.`), false)); }, "sendMessageAcrossLegacyNativeBridge", 0, function (e, t) {
            if (y()) {
                (window.Android ? window.Android.send(e, JSON.stringify(t)) : window.webkit && window.webkit.messageHandlers.main.postMessage({ data: JSON.stringify(t), event: e }));
            }
        }, "subscribeToNativeEvent", 0, d, "waitForHandshake", 0, g, "waitForHandshakeToSettle", 0, f]);
};
