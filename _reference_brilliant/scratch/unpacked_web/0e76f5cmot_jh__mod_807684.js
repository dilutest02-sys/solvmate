// Chunk: 0e76f5cmot_jh.js
// Module IDs: 807684
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), r = e.i(710934);
    let a = /^((?!chrome|android).)*safari/i;
    function n() { return (0, r.navigatorIsDefined)() && /iPad|iPhone|iPod/.test(navigator.userAgent); }
    function o() { return (0, r.navigatorIsDefined)() && /Android/i.test(navigator.userAgent); }
    function i() { return (0, r.navigatorIsDefined)() && a.test(navigator.userAgent); }
    e.s(["appVersion", 0, function () { let e = window.navigator.userAgent.match(/brilliant-(android|ios)-(.*?)$/); return null !== e && e.length ? e[2] : null; }, "isAndroidWeb", 0, o, "isApplePlatform", 0, function () { let e = (0, r.safeNavigator)()?.userAgent; return undefined !== e && /Mac|iPhone|iPad|iPod/.test(e); }, "isFirefox", 0, function () { return (0, r.navigatorIsDefined)() && /Firefox\//.test(navigator.userAgent); }, "isIosWeb", 0, n, "isMobileSafari", 0, function () { return n() && i(); }, "isSafariDesktop", 0, function () { return (0, r.navigatorIsDefined)() && i() && !n(); }, "useIsMobileDevice", 0, function () { let [e, r] = (0, t.useState)(false); (0, t.useEffect)(() => { r(n() || o()); }, []); return e; }]);
};
