// Chunk: 3_wo3dhxxb6aa.js
// Module IDs: 452102
const moduleFactory = e => {
    "use strict";
    var t = e.i(710934), r = e.i(681677);
    let n = r.z.union([r.z.string(), r.z.number(), r.z.boolean(), r.z.null()]), i = r.z.lazy(() => r.z.union([n, r.z.array(i), r.z.record(r.z.string(), i)]));
    function a() { return !!(0, t.safeNavigator)()?.userAgent.includes("brilliant-ios-"); }
    function o() { return !!(0, t.safeNavigator)()?.userAgent.includes("brilliant-android-"); }
    r.z.string().regex(/^\d+(\.\d+(\.\d+)?)?$/, { message: "Version must be in format x, x.y, or x.y.z" });
    e.s(["fullViewportHeight", 0, function () { return a() ? "100vh" : "100dvh"; }, "isAndroidNativeApp", 0, o, "isIosNativeApp", 0, a, "isNativeApp", 0, function () { return a() || o(); }, "isNativeAppVersionAtLeast", 0, function (e, r) { let n, i = (0, t.safeNavigator)()?.userAgent; return !!i && !!(n = function (e, t) { let r = e.match(RegExp(`.*${"ios" === t ? "brilliant-ios-" : "brilliant-android-"}(\\d+(?:\\.\\d+)?(?:\\.\\d+)?)`)); if (!r)
            return null; let n = r.at(1); return n ? function (e) { let [t = 0, r = 0, n = 0] = e; return [t, r, n]; }(n.split(".").map(Number)) : null; }(i, e)) && function (e, t) { for (let r = 0; r < 3; r += 1) {
            if (e[r] > t[r])
                return 1;
            if (e[r] < t[r])
                return -1;
        } return 0; }(n, r) >= 0; }, "nativeReportsPlaybackQuality", 0, function () { return false; }], 452102);
};
