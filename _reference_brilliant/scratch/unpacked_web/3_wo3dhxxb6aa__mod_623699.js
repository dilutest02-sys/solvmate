// Chunk: 3_wo3dhxxb6aa.js
// Module IDs: 623699
const moduleFactory = e => {
    "use strict";
    let t = null;
    async function r(e) { if (!("u" < typeof crypto) && crypto.subtle)
        return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e.trim().toLowerCase()))), e => e.toString(16).padStart(2, "0")).join(""); }
    function n(e) { if (undefined === window.dataLayer) {
        (window.dataLayer = []);
    } window.dataLayer.push({ ...e }); }
    e.s(["hashEmailForMatching", 0, r, "initGoogleTagManager", 0, function () { if (null === t)
            throw Error("Cannot create GTM dataLayer without user context"); n({ event: "gtm.js", "gtm.start": new Date().getTime(), identity: t.userIdentity, third_party_cookies_disabled: true === t.thirdPartyCookiesDisabled ? "true" : "false" }); t.hashedEmailPromise?.then(e => { if (e) {
            n({ hashedEmail: e });
        } }); }, "setGoogleTagManagerContext", 0, function (e, n) { if (null == e || null == n)
            throw Error("Could not set context for GTM"); t = { hashedEmailPromise: e.activeUser?.email ? r(e.activeUser.email) : undefined, thirdPartyCookiesDisabled: e.privacy?.thirdPartyCookiesDisabled ?? false, userIdentity: n.analyticsIdentity }; }, "trackGoogleTagManager", 0, n]);
};
