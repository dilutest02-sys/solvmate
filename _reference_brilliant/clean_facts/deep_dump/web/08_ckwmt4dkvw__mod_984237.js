// Chunk: 08_ckwmt4dkvw.js
// Module IDs: 984237, 720289
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806);
    var a = e.i(130197);
    e.i(305826);
    var r = e.i(97693);
    var n = e.i(456483);
    var i = e.i(665116);
    var s = e.i(425594);
    var o = e.i(907287);
    var l = e.i(74357);
    var c = e.i(623699);
    var u = e.i(574715);
    var d = e.i(765068);
    var m = e.i(196983);
    var g = e.i(430815);
    let f = new Set([g.AnalyticsAccountType.NoTrackStats, g.AnalyticsAccountType.ProgramRep, g.AnalyticsAccountType.Student, g.AnalyticsAccountType.Test]);
    let p = e => !e || !f.has(e);
    var h = e.i(452102);
    var y = e.i(574123);
    let v = { ANONYMOUS: "anonymous", NO_TRACK_STATS: "no_track_stats", PROGRAM_REP: "program_rep", PROVISIONAL: "provisional", STUDENT: "student", TEST: "test" };
    function w(e) { return { gaMatch: e.gaMatch ?? undefined, gaMatchLatest: e.gaMatchLatest ?? "", gaReferrer: e.gaReferrer ?? undefined, gaReferrerLatest: e.gaReferrerLatest ?? "", utmCampaign: e.utmCampaign ?? undefined, utmCampaignLatest: e.utmCampaignLatest ?? "", utmContent: e.utmContent ?? undefined, utmContentLatest: e.utmContentLatest ?? "", utmMedium: e.utmMedium ?? undefined, utmMediumLatest: e.utmMediumLatest ?? "", utmSource: e.utmSource ?? undefined, utmSourceLatest: e.utmSourceLatest ?? "", utmTerm: e.utmTerm ?? undefined, utmTermLatest: e.utmTermLatest ?? "" }; }
    var b = e.i(397884);
    var S = e.i(126110);
    let P = (0, b.createUseLogger)("analytics");
    let E = ["[Amplitude] Page Location", "[Amplitude] Page URL", "[Amplitude] Link URL", "[Amplitude] Form Destination", "[Amplitude] Element Href", "referrer", "initial_referrer"];
    function k(e) {
        if (!e)
            return;
        let t = { ...e };
        E.forEach(e => {
            if (("initial_referrer" !== e || "EMPTY" !== t[e]) && "string" == typeof t[e]) {
                (t[e] = (0, u.projectTelemetryUrl)(t[e]));
            }
        });
        return t;
    }
    let A = { name: "telemetry-url-projection", type: "enrichment", execute: async (e) => { let t = k(e.user_properties); t && ["$set", "$setOnce"].forEach(e => { let a = t[e]; null === a || "object" != typeof a || Array.isArray(a) || (t[e] = k(a)); }); return { ...e, event_properties: k(e.event_properties), user_properties: t }; } };
    let _ = async ({ analytics: e, experiment: t, logger: a, setCsrVariantsState: r, ssrDeviceId: o }) => {
        try {
            await n.add(A).promise;
            await n.init("2d768258f0a7507203c7998a3e2678f0", undefined, { autocapture: { pageViews: false }, defaultTracking: true, deviceId: o, serverUrl: "https://brilliant.org/process/v2/httpapi" }).promise;
        }
        catch (e) {
            s.captureException(`Error initializing Amplitude analytics: ${e}`);
            a.error("Amplitude analytics initialization failed", { error: e instanceof Error ? e.message : String(e), ssrDeviceId: o });
            r("failure");
            return;
        }
        let l = n.getDeviceId();
        let c = {};
        if (l && (c.device_id = l), p(e?.accountType)) {
            let t = e?.anonIdentLatest;
            if (t) {
                let e = new i.Identify;
                e.set("anon_ident_latest", t);
                n.identify(e);
            }
            if ((0, h.isNativeApp)()) {
                let t = e?.analyticsIdentity;
                if (t) {
                    (c.user_id = t);
                }
            }
        }
        else {
            let t = e?.analyticsIdentity;
            if (t) {
                (c.user_id = t);
            }
        }
        if (l) {
            (document.cookie = `${S.DEVICE_ID_COOKIE_NAME}=${l}; path=/`);
        }
        try {
            await t?.start(c);
            r("success");
        }
        catch (e) {
            s.captureException(`Error initializing Amplitude experimentation: ${e}`);
            a.error("Amplitude experiment initialization failed", { error: e instanceof Error ? e.message : String(e), experimentUser: c });
            r("failure");
        }
    };
    function T() { return window.location.pathname.startsWith("/screenshots/"); }
    function M(e, t) {
        let r = P();
        let { experimentContext: n, setCsrVariantsState: i, ssrVariantsAndDeviceId: s } = (0, a.useContext)(o.AmplitudeExperimentationContext);
        (0, a.useEffect)(() => {
            if (!T()) {
                (0, c.setGoogleTagManagerContext)(e, t);
                _({ analytics: t, experiment: n, logger: r, setCsrVariantsState: i, ssrDeviceId: s?.deviceId });
                (0, c.initGoogleTagManager)();
                if (t && e) {
                    let a = e.experiments.filter(e => "closed" !== e.experimentState);
                    let r = p(t.accountType);
                    let n = r && (0, h.isNativeApp)();
                    let i = r && !n ? d.UNDEFINED_AMPLITUDE_USER_ID : t.analyticsIdentity;
                    (0, l.identify)(i, { experiments: (0, m.flattenExperiments)(a) });
                }
                else
                    throw Error("Missing user data");
                (0, l.setSuperProperties)(function (e, t) {
                    if (!e || !t)
                        throw Error("Missing user data");
                    let a = (0, y.stringToClient)(t.client ?? "");
                    let { activeUser: r } = e;
                    return { accountType: v[t.accountType ?? g.AnalyticsAccountType.Anonymous] ?? "anonymous", anonIdentLatest: t.anonIdentLatest ?? "", client: a, hasPremium: r?.payment.hasBrilliantPremium ?? false, identity: t.analyticsIdentity, isAndroid: "android-native" === a, joinTs: r?.activity.joinedAt ?? "", lastLogin: r?.activity.lastLoginAt ?? "", sessionid: e.sessionId ?? "", triesMade: r?.activity.tries ?? 0, ...w(e.utmParams) };
                }(e, t));
                l.guacTracker.flush();
            }
        }, [t, n, r, s, e, i]);
    }
    e.s(["isScreenshotPage", 0, T, "useAnalytics", 0, M], 720289);
    var L = e.i(185322);
    var I = e.i(437256);
    var N = e.i(394188);
    let C = {};
    let U = I.gql `
    mutation UpdateUserMarketingTags($gclid: String, $irclickid: String, $gbraid: String, $wbraid: String, $fbp: String, $fbc: String) {
  updateUserMarketingTags(
    input: {gclid: $gclid, irclickid: $irclickid, gbraid: $gbraid, wbraid: $wbraid, fbp: $fbp, fbc: $fbc}
  )
}
    `;
    var R = e.i(62424);
    var B = e.i(581068);
    var j = e.i(853461);
    let F = { name: "sign_of_life", queue: "sign_of_life", flag: null, destinations: ["amplitude", "kinesis"], props: { ajax: { name: "ajax", type: "boolean", required: true }, attemptsAllTime: { name: "attempts_all_time", type: "integer", required: true }, browserLanguagePreference: { name: "browser_language_preference", type: "string", required: true }, colorSchemePreference: { name: "color_scheme_preference", type: "enum", required: true, values: ["dark", "light", "unknown"] }, devicePixelRatio: { name: "device_pixel_ratio", type: "float", required: true }, fontSizePreference: { name: "font_size_preference", type: "string", required: true }, gbraid: { name: "gbraid", type: "string", required: false }, gclid: { name: "gclid", type: "string", required: false }, reducedMotionPreference: { name: "reduced_motion_preference", type: "enum", required: true, values: ["no-preference", "reduce", "unknown"] }, screenHeight: { name: "screen_height", type: "integer", required: true }, screenWidth: { name: "screen_width", type: "integer", required: true }, wbraid: { name: "wbraid", type: "string", required: false }, windowHeight: { name: "window_height", type: "integer", required: true }, windowWidth: { name: "window_width", type: "integer", required: true } } };
    var $ = e.i(832531);
    let O = {};
    let x = I.gql `
    mutation UpdateSessionUtmParams($gaMatch: String, $gaReferrer: String, $utmCampaign: String, $utmContent: String, $utmMedium: String, $utmSource: String, $utmTerm: String) {
  updateSessionUtmParams(
    input: {gaMatch: $gaMatch, gaReferrer: $gaReferrer, utmCampaign: $utmCampaign, utmContent: $utmContent, utmMedium: $utmMedium, utmSource: $utmSource, utmTerm: $utmTerm}
  ) {
    utmParams {
      ...UTMParamParts
    }
  }
}
    ${$.UtmParamPartsFragmentDoc}`;
    let V = /\?.*?(ga_|utm_)/;
    var H = e.i(119651);
    var D = e.i(84410);
    var W = e.i(516485);
    var q = e.i(701281);
    var K = e.i(153939);
    var Q = e.i(295663);
    let z = ({ analytics: e, session: t, tutorPreferences: r }) => {
        var n;
        var i;
        let o;
        n = t.activeUser;
        i = e.analyticsIdentity;
        (0, a.useEffect)(() => {
            if (n) {
                (s.setUser({ identity: i, ip_address: "{{auto}}", isStaff: n.isStaff }), s.setTag("user.identity", i));
            }
        }, [n, i]);
        M(t, e);
        (function (e) {
            let t;
            let r = (0, L.useRouter)();
            let [n] = (t = { ...O, ...undefined }, N.useMutation(x, t));
            (0, a.useEffect)(() => {
                let t = new URL(window.location.href);
                if (V.test(t.search)) {
                    let a = { gaMatch: t.searchParams.get("ga_match"), gaReferrer: t.searchParams.get("ga_referrer"), utmCampaign: t.searchParams.get("utm_campaign"), utmContent: t.searchParams.get("utm_content"), utmMedium: t.searchParams.get("utm_medium"), utmSource: t.searchParams.get("utm_source"), utmTerm: t.searchParams.get("utm_term") };
                    let r = e?.utmParams;
                    let i = { gaMatchLatest: a.gaMatch ?? r?.gaMatchLatest ?? undefined, gaReferrerLatest: a.gaReferrer ?? r?.gaReferrerLatest ?? undefined, utmCampaign: a.utmCampaign ?? r?.utmTerm ?? undefined, utmCampaignLatest: a.utmCampaign ?? r?.utmTermLatest ?? undefined, utmContentLatest: a.utmContent ?? r?.utmContentLatest ?? undefined, utmMedium: a.utmMedium ?? r?.utmMedium ?? undefined, utmMediumLatest: a.utmMedium ?? r?.utmMediumLatest ?? undefined, utmSource: a.utmSource ?? r?.utmSource ?? undefined, utmSourceLatest: a.utmSource ?? r?.utmSourceLatest ?? undefined, utmTermLatest: a.utmTerm ?? r?.utmTermLatest ?? undefined };
                    (0, l.setSuperProperties)(i);
                    n({ variables: a }).then(e => {
                        let t = e.data?.updateSessionUtmParams.utmParams;
                        if (undefined !== t) {
                            (0, l.setSuperProperties)(w(t));
                        }
                    });
                }
            }, [r.asPath, e?.utmParams, n]);
        })(t);
        (function () {
            let e;
            let t = (0, L.useRouter)();
            let [r] = (e = { ...C, ...undefined }, N.useMutation(U, e));
            (0, a.useEffect)(() => {
                let e = (0, B.convertQueryToSearchParams)(t.query);
                let a = (0, R.cookieTableFromString)(document.cookie);
                let n = { fbp: a._fbp, gbraid: e.get("gbraid"), gclid: e.get("gclid"), irclickid: e.get("irclickid"), wbraid: e.get("wbraid"), fbc: e.get("fbclid") || a._fbc };
                if (Object.values(n).some(e => e && e?.trim()?.length > 0)) {
                    r({ variables: n });
                }
            }, [t.query, r]);
        })();
        o = (0, a.useCallback)(() => { (0, l.track)(F, (({ activity: e }) => { let t = new URLSearchParams(window.location.search); return { ajax: false, attemptsAllTime: e?.attemptsMade ?? 0, gbraid: t.get("gbraid") || undefined, gclid: t.get("gclid") || undefined, wbraid: t.get("wbraid") || undefined, ...(0, j.getDeviceTrackingProperties)() }; })({ activity: t?.activeUser?.activity })); }, [t?.activeUser?.activity]);
        (0, a.useEffect)(() => { o(); }, []);
        (0, a.useEffect)(() => (L.Router.events.on("routeChangeComplete", o), () => L.Router.events.off("routeChangeComplete", o)), [o]);
        (0, H.useFetchClassicCookies)();
        !function (e, t) {
            (0, a.useEffect)(() => { (0, q.initMotionPreferenceClient)(); }, []);
            let r = !!e.activeUser;
            let { enableSoundEffects: n, motionPreference: i } = e;
            let { enableSound: s, voiceName: o } = t;
            (0, a.useEffect)(() => {
                if (r) {
                    (0, q.seedMotionPreferenceFromBackend)(i);
                }
            }, [r, i]);
            (0, a.useEffect)(() => {
                if (r) {
                    (0, D.seedKojiNarrationFromBackend)(s);
                }
            }, [s, r]);
            (0, a.useEffect)(() => {
                if (r) {
                    (0, W.seedKojiVoiceFromBackend)(o);
                }
            }, [r, o]);
            (0, a.useEffect)(() => {
                if (r) {
                    (0, K.seedSoundEffectsFromBackend)(n);
                }
            }, [n, r]);
        }(t, r);
        return null;
    };
    function J() { let { data: e, loading: t } = (0, r.useGetCommonDataQuery)({}); let { analytics: a, session: n, tutorPreferences: i } = e ?? {}; return { initialHooksData: n && a && i ? { analytics: a, session: n, tutorPreferences: i } : null, isLoading: t, sessionReady: !!e }; }
    e.s(["InitialHooks", 0, ({ children: e }) => { let { initialHooksData: r, sessionReady: n } = J(); let i = (0, a.useMemo)(() => ({ sessionReady: n }), [n]); return (0, t.jsxs)(Q.SessionReadyProvider, { value: i, children: [r && (0, t.jsx)(z, { analytics: r.analytics, session: r.session, tutorPreferences: r.tutorPreferences }), e] }); }, "useCommonDataStatus", 0, J], 984237);
};
