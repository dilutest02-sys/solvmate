// Chunk: 0a_ljp4ajq8em.js
// Module IDs: 485210
const moduleFactory = e => {
    "use strict";
    var t = e.i(425594);
    var r = e.i(452102);
    var n = e.i(782209);
    var i = e.i(833851);
    let a = { currentWaitableAction: null, handshakeHandledPayload: null, handshakeWaiters: [] };
    let o = { "audio.play": true, handshake: true, "lesson.ready": true, "nux.ready": true, "rux.ready": true, showNativePaywall: true, showNotificationPrompt: true, showRatingPrompt: true, showSocialAuth: true, showStreakShare: true };
    function g() { let e = !!window.brilliantBridge && "send" in window.brilliantBridge && "function" == typeof window.brilliantBridge.send; let t = !!(window.webkit?.messageHandlers && "brilliantBridge" in window.webkit.messageHandlers && "postMessage" in window.webkit.messageHandlers.brilliantBridge && "function" == typeof window.webkit.messageHandlers.brilliantBridge.postMessage); return e || t; }
    function s() { return (0, r.isNativeApp)() && g(); }
    function A() { return { "audio.amplitude": new Set, "audio.clipEnded": new Set, "audio.clipFailed": new Set, "safeAreaInsets.changed": new Set, "sfx.clipEnded": new Set, "sfx.clipFailed": new Set }; }
    let C = A();
    function I(e, t) { C[e].add(t); return () => { C[e].delete(t); }; }
    function c(e) {
        try {
            let t = JSON.stringify(e);
            window.brilliantBridge ? window.brilliantBridge.send(t) : window.webkit && window.webkit.messageHandlers.brilliantBridge.postMessage(t);
        }
        catch (t) {
            console.warn("Failed to send message over Fancy Bridge:", { error: t, message: e });
        }
    }
    async function l() {
        if (!s())
            throw new n.FancyBridgeHandshakeFailed("Fancy bridge is not present");
        if (!a.handshakeHandledPayload)
            return new Promise((e, t) => { a.handshakeWaiters.push({ reject: t, resolve: e }); });
    }
    async function u() {
        let e = 0;
        let t = false;
        for (; !t;)
            try {
                await l();
                t = true;
            }
            catch (t) {
                if (!(t instanceof n.FancyBridgeHandshakeFailed && "STATE_RESET" === t.reason))
                    throw t;
                if ((e += 1) >= 5)
                    throw new n.FancyBridgeHandshakeFailed("Handshake reset 5 times without settling");
            }
    }
    function d(e, t = 1) {
        if (!a.handshakeHandledPayload)
            return false;
        let { supportedMessages: r } = a.handshakeHandledPayload;
        return e in r && (r[e] ?? 1) >= t;
    }
    function f() { let e = !!window.Android && "send" in window.Android && "function" == typeof window.Android.send; let t = !!(window.webkit?.messageHandlers && "main" in window.webkit.messageHandlers && "postMessage" in window.webkit.messageHandlers.main && "function" == typeof window.webkit.messageHandlers.main.postMessage); return e || t; }
    function p() { return !s() && (0, r.isNativeApp)() && f(); }
    e.s(["canSendFancyBridgeMessage", 0, d, "dispatchNativeEvent", 0, function (e, t) { C[e].forEach(e => e(t)); }, "fancyBridgeIsPresent", 0, s, "fancyBridgeIsReady", 0, function () { return !!a.handshakeHandledPayload; }, "fancyBridgeObjectIsInjected", 0, g, "getFancyBridgeState", 0, function () { return a; }, "handleFancyBridgeHandled", 0, function (e) {
            let { originalMessage: r, payload: n } = e;
            let { eventHandled: i } = r;
            if (a.currentWaitableAction) {
                (a.currentWaitableAction.eventName === i ? (a.currentWaitableAction.callback(n), a.currentWaitableAction = null) : t.captureMessage(`Received handled message for event ${i} but current waitable action is for ${a.currentWaitableAction.eventName}`));
            }
        }, "handleFancyBridgeHandshakeHandled", 0, function (e) { a.handshakeHandledPayload = e.payload; (0, i.setRootSafeAreaCssVars)(a.handshakeHandledPayload.safeAreaInsets); I("safeAreaInsets.changed", i.setRootSafeAreaCssVars); let t = a.handshakeWaiters; a.handshakeWaiters = []; t.forEach(e => { e.resolve(); }); }, "initializeFancyBridge", 0, function () { a.handshakeHandledPayload || !(0, r.isNativeApp)() || c({ eventName: "handshake", payload: { maxBridgeProtocolVersion: 1 }, version: 1 }); }, "legacyNativeBridgeIsPresent", 0, p, "legacyNativeBridgeObjectIsInjected", 0, f, "nativeBridgeIsPresent", 0, function () { return p() || s(); }, "resetFancyBridgeState", 0, function () { let e = a.handshakeWaiters; a = { currentWaitableAction: null, handshakeHandledPayload: null, handshakeWaiters: [] }; e.forEach(e => { e.reject(new n.FancyBridgeHandshakeFailed("Fancy bridge was reset before the handshake completed", "STATE_RESET")); }); C = A(); (0, i.clearRootSafeAreaCssVars)(); }, "sendMessageAcrossFancyBridge", 0, function (e, t) { return !!s() && (a.handshakeHandledPayload ? !!d(e.eventName, e.version) && (t && e.eventName in o && (a.currentWaitableAction = { callback: t, eventName: e.eventName }), c(e), true) : (console.warn(`Fancy Bridge not ready yet. Cannot send ${e.eventName} message.`), false)); }, "sendMessageAcrossLegacyNativeBridge", 0, function (e, t) {
            if (p()) {
                (window.Android ? window.Android.send(e, JSON.stringify(t)) : window.webkit && window.webkit.messageHandlers.main.postMessage({ data: JSON.stringify(t), event: e }));
            }
        }, "subscribeToNativeEvent", 0, I, "waitForHandshake", 0, l, "waitForHandshakeToSettle", 0, u]);
};
