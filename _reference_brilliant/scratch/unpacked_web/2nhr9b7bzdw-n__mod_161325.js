// Chunk: 2nhr9b7bzdw-n.js
// Module IDs: 161325
const moduleFactory = e => {
    "use strict";
    var t = e.i(338095), r = e.i(566806), n = e.i(165807);
    e.i(961604);
    var i = e.i(568512), a = e.i(995683), s = e.i(775219), o = function (e) { var t = e.client, r = e.children, o = (0, s.getApolloContext)(), l = a.useContext(o), u = a.useMemo(function () { return (0, n.__assign)((0, n.__assign)({}, l), { client: t || l.client }); }, [l, t]); (0, i.invariant)(u.client, 55); return a.createElement(o.Provider, { value: u }, r); }, l = e.i(891668), u = e.i(185322), c = e.i(740728), d = e.i(907287), p = e.i(130197);
    e.i(135548);
    var g = e.i(882237), f = e.i(216950);
    e.i(305826);
    var m = e.i(437256), h = e.i(394188);
    let y = {}, v = m.gql `
    mutation AutoLogin($key: String!) {
  autoLogin(key: $key) {
    isCreator
    message
    success
  }
}
    `;
    e.i(622015);
    var w = e.i(252333), _ = e.i(581068);
    let C = ({ children: e }) => { var t; let n, i = (0, u.useRouter)(), { pathname: a, query: s } = i, { auto_login_key: o } = s, l = (0, p.useRef)(undefined), c = (e => { if (e)
        return "string" == typeof e ? e : e[0]; })(o), [d, { data: m, error: C }] = (t = { variables: { key: c ?? "" } }, n = { ...y, ...t }, h.useMutation(v, n)); return ((0, p.useEffect)(() => { if (c && l.current !== c) {
        (l.current = c, d().catch(() => { }));
    } }, [d, c]), (0, p.useEffect)(() => { if (c && (m?.autoLogin || C)) {
        let e = (0, _.deleteSearchParam)(s, "auto_login_key");
        i.replace({ pathname: a, query: e }, undefined, { shallow: !m?.autoLogin?.success });
    } }, [m?.autoLogin, C, i, a, s, c]), c) ? (0, r.jsx)(g.Flex, { styles: w.css.raw({ alignItems: "center", height: "100vh", justifyContent: "center", width: "100vw" }), children: (0, r.jsx)(f.Spinner, { "data-testid": "loading-spinner" }) }) : e ?? null; };
    var S = e.i(508940), b = e.i(127818), T = e.i(97693), x = e.i(40809);
    let E = { name: "one_trust_init_timed_out", queue: "consent_event", flag: "is_consent_event", destinations: ["kinesis"], props: { oneTrustActiveGroups: { name: "one_trust_active_groups", type: "string", required: true }, oneTrustBannerSdkInitialized: { name: "one_trust_banner_sdk_initialized", type: "boolean", required: true }, trigger: { name: "trigger", type: "string", required: true } } };
    var k = e.i(74357), P = e.i(623699), j = e.i(155890), O = e.i(360766), M = e.i(407471);
    let A = "onetrust", R = () => {
        let { data: e } = (0, T.useGetCommonDataQuery)({}), t = (0, O.useGTMTriggerCallback)(), n = e?.session ?? null, i = (0, p.useRef)(null);
        (0, p.useEffect)(() => { if (!n)
            return; let e = n.privacy?.onetrustUserId, t = n.privacy?.onetrustJwt, r = (0, M.safeStorage)("localStorage"); if (r)
            if (e && t) {
                try {
                    let n = r.getItem(A);
                    if ((n ? JSON.parse(n) : {}).userId !== e) {
                        (i.current = null, window.OneTrust?.syncConsentProfile(e, t, false));
                    }
                }
                catch { }
                r.setItem(A, JSON.stringify({ jwt: t, userId: e }));
            }
            else
                r.removeItem(A); }, [n]);
        (0, p.useEffect)(() => { let e = () => { let e = (0, j.getActiveGroups)(); if (!(0, j.isOneTrustLoaded)() || !e || !n)
            return; let r = (0, j.isOneTrustBannerClosed)(), a = n.privacy?.isMinorAge ?? false, s = n.privacy?.thirdPartyCookiesDisabled ?? false, o = n.privacy?.viewedPrivacyBanner ?? false; if (!r && a)
            return void window.OneTrust?.UpdateConsent?.("Category", `${j.CookieCategory.Targeting}:0`); if (!r && o)
            if (s)
                return void window.OneTrust?.UpdateConsent?.("Category", `${j.CookieCategory.Targeting}:0`);
            else
                return void window.OneTrust?.UpdateConsent?.("Category", `${j.CookieCategory.Targeting}:1`); let l = (0, j.getOneTrustEventProperties)(), u = (0, j.getChangedCategoryProperties)(i.current, e), c = null === i.current ? "consent_initialized" : "consent_updated"; window.gtag?.("consent", "update", (0, j.getConsentConfig)(e, a)); (0, P.trackGoogleTagManager)({ event: "consent_update", eventCallback: t({ changedCategoryProperties: u, eventName: "consent_update", oneTrustEventProperties: l }) }); (0, k.track)(x.consentEvent, { ...l, oneTrustCountry: l.oneTrustCountry, oneTrustRegion: l.oneTrustRegion, oneTrustTemplate: l.oneTrustTemplate, ...u, eventName: undefined, gtmTagsTriggered: [], isMinorAge: a, trigger: c }); i.current = e; }; window.setTimeout(() => { i.current || e(); }, 500); window.addEventListener("OneTrustGroupsUpdated", e); return () => { window.removeEventListener("OneTrustGroupsUpdated", e); }; }, [n, t]);
        (0, p.useEffect)(() => { let e = window.setTimeout(() => { (0, j.isOneTrustLoaded)() || (0, k.track)(E, { oneTrustActiveGroups: window.OnetrustActiveGroups ?? "", oneTrustBannerSdkInitialized: (0, j.isSDKInitialized)(), trigger: "one_trust_init_timed_out" }); }, 2e3); return () => { window.clearTimeout(e); }; }, []);
        return (0, r.jsxs)(r.Fragment, { children: [(0, r.jsx)(c.default, { id: "onetrust-data-subject-init", strategy: "beforeInteractive", dangerouslySetInnerHTML: { __html: `
            (function() {
              try {
                if (!localStorage) return;
                var stored = localStorage.getItem('${A}');
                if (stored) {
                  var data = JSON.parse(stored);
                  if (data.userId && data.jwt) {
                    window.OneTrust = {
                      dataSubjectParams: {
                        id: data.userId,
                        isAnonymous: false,
                        token: data.jwt
                      }
                    };
                  }
                }
              } catch (e) {
                // localStorage may not be available or JSON parsing failed
              }
            })();
          ` } }), (0, r.jsx)(c.default, { src: "https://cdn.cookielaw.org/consent/01910172-66ff-7b5e-89a9-48cd459ffa6c/otSDKStub.js", "data-domain-script": "01910172-66ff-7b5e-89a9-48cd459ffa6c", strategy: "beforeInteractive" })] });
    };
    var D = e.i(301796);
    (0, l.default)(() => e.A(427238).then(e => e.DevTools), { loadableGenerated: { modules: [613535] }, ssr: false });
    let I = () => { let { data: e } = (0, T.useGetCommonDataQuery)(), t = e?.session?.activeUser; (0, D.isAutomatedTestUser)(t?.email); return null; }, L = () => (0, r.jsxs)(r.Fragment, { children: [(0, r.jsx)(c.default, { id: "gtag-consent-init", strategy: "beforeInteractive", dangerouslySetInnerHTML: { __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
          ` } }), (0, r.jsx)(c.default, { src: "https://www.googletagmanager.com/gtm.js?id=GTM-5RMLTZ4", strategy: "beforeInteractive" })] });
    var U = e.i(984237), N = e.i(668742), N = N;
    let B = new Map;
    async function G(e) { let t = await fetch(e); if (!t.ok)
        throw Error(`UI-string catalog fetch failed: ${t.status}`); return t.json(); }
    async function $(t, r) { let n = (await e.A(98835)).default; if (undefined === t || undefined === r)
        return n; try {
        let e = await function (e) { let t = B.get(e.catalogHash); if (undefined !== t)
            return B.delete(e.catalogHash), B.set(e.catalogHash, t), t; let r = G(e.url).catch(t => { throw B.delete(e.catalogHash), t; }); B.set(e.catalogHash, r); !function () { for (; B.size > 32;) {
            let e = B.keys().next().value;
            if (undefined === e)
                return;
            B.delete(e);
        } }(); return r; }({ catalogHash: t, url: r });
        return { ...n, ...e };
    }
    catch {
        return n;
    } }
    let q = ({ children: e }) => { let { data: t } = (0, T.useGetCommonDataQuery)({}), n = t?.contentLocale?.toLowerCase() ?? "en", i = t?.uiStringCatalogRef?.catalogHash, a = t?.uiStringCatalogRef?.url, [s, o] = (0, p.useState)({ locale: "en", messages: undefined }); (0, p.useEffect)(() => { if ("en" === n)
        return void o({ locale: "en", messages: undefined }); let e = true; $(i, a).then(t => { if (e) {
        o({ locale: n, messages: t });
    } }); return () => { e = false; }; }, [n, i, a]); return (0, r.jsx)(N.default, { locale: s.locale, messages: s.messages, children: e }); };
    var F = e.i(588897);
    let H = (0, l.default)(() => e.A(239794).then(e => e.LoginOrSignupModal), { loadableGenerated: { modules: [932531] }, ssr: false }), Q = () => { let { data: e, loading: t } = (0, T.useGetCommonDataQuery)({}), n = (e?.session?.activeUser ?? null) !== null; return t || n ? null : (0, r.jsx)(H, {}); };
    var z = e.i(990409), K = e.i(988020), V = e.i(643497), W = e.i(129992);
    let J = (0, l.default)(() => e.A(347460).then(e => e.SoundTestbedPanel), { loadableGenerated: { modules: [363718] }, ssr: false }), Y = () => { let { data: e } = (0, T.useGetCommonDataQuery)(), t = e?.session?.activeUser?.isStaff ?? false, [n, i] = (0, p.useState)(false), [a, s] = (0, p.useState)(false); (0, p.useEffect)(() => { if (t && !a) {
        (0, W.initSoundOverrides)().then(e => s(e));
    } }, [t, a]); let o = (0, p.useCallback)(() => i(e => !e), []); return ((0, V.useKeyboardShortcut)({ callback: o, disable: !t, key: K.J_KEY, modifiers: z.primaryModifier }), t && a) ? (0, r.jsx)(J, { isOpen: n, onClose: () => i(false) }) : null; };
    var X = e.i(918712), Z = e.i(397884), ee = e.i(738619), et = e.i(345857), er = e.i(905125), en = e.i(452102), ei = e.i(211521);
    let ea = [...ei.default.explicitPaths, ...ei.default.directoryPatterns.map(e => e.replace(":path*", "").replace(/\/$/, ""))], es = ["/welcome/recommendations"], eo = [...new Set(["/", "/about", "/ai", "/careers", "/faq", "/help", "/resources", "/practice", "/signup", "/student-invite", "/tech", "/tutor-preview", "/v", "/welcome", ...ea])], el = (e, t) => e === t || e.startsWith(`${t}/`), eu = "(prefers-color-scheme: dark)";
    function ec() { return window.matchMedia(eu).matches ? "dark" : "light"; }
    function ed() { return "light"; }
    function ep(e) { let t = window.matchMedia(eu), r = () => e(); t.addEventListener("change", r); return () => t.removeEventListener("change", r); }
    function eg() { let e = (0, u.useRouter)(), [t, r] = (0, p.useState)(e.pathname), [n, i] = (0, p.useState)(""); (0, p.useEffect)(() => { i(window.location.search); }, []); (0, p.useEffect)(() => { let t = e => { let { pathname: t, search: n } = (0, er.splitRouteUrl)(e, window.location.origin); r(t); i(n); }; e.events.on("routeChangeComplete", t); return () => { e.events.off("routeChangeComplete", t); }; }, [e.events]); let { colorMode: a } = (0, et.useColorModePreference)(), s = (0, p.useSyncExternalStore)(ep, ec, ed); (0, ee.useIsomorphicLayoutEffect)(() => { var e, r; (e = t, r = n, !((0, en.isNativeApp)() || !eo.some(t => "/" === t ? "/" === e : el(e, t)) || r && "1" === new URLSearchParams(r).get("use_theme_color") && es.some(t => el(e, t))) && 1) ? (0, er.restoreColorMode)("light") : (0, er.restoreColorMode)("system" === a ? s : a); }, [t, n, a, s]); return null; }
    e.i(931896);
    var ef = e.i(442776), em = e.i(750852), eh = e.i(703271), ey = e.i(61580), ev = e.i(674790);
    let ew = () => { let e = (0, u.useRouter)(), [t] = e.asPath.split(/[?#]/), n = t.endsWith("/") ? t : `${t}/`, i = "/404" === e.pathname, a = (0, ey.useBaseUrl)(), s = (0, ev.useSiteDefaultDescription)(), o = "width=device-width,initial-scale=1.0,viewport-fit=cover,interactive-widget=resizes-content", l = (0, en.isNativeApp)() ? `${o},user-scalable=no,maximum-scale=1.0` : o; return (0, r.jsxs)(em.default, { children: [(0, r.jsx)("title", { children: "Brilliant | Learn by doing" }), (0, r.jsx)("meta", { property: "al:ios:url", content: `com.brilliant.Brilliant:/${t}` }, "al:ios:url"), (0, r.jsx)("meta", { property: "al:ios:app_store_id", content: "913335252" }), (0, r.jsx)("meta", { property: "al:ios:app_name", content: "Brilliant.org" }), (0, r.jsx)("meta", { property: "al:android:url", content: `https://brilliant.org${t}` }, "al:android:url"), (0, r.jsx)("meta", { property: "al:android:package", content: "org.brilliant.android" }), (0, r.jsx)("meta", { property: "al:android:app_name", content: "Brilliant" }), (0, r.jsx)("meta", { name: "viewport", content: l }), (0, r.jsx)("meta", { property: "og:image", content: `${a}/images/opengraph/learn-interactively.png` }, "og:image"), (0, r.jsx)("meta", { property: "og:type", content: "website" }, "og:type"), (0, r.jsx)("meta", { property: "og:description", content: s }, "og:description"), i ? null : (0, r.jsx)("meta", { property: "og:url", content: `https://brilliant.org${n}` }, "og:url"), (0, r.jsx)("meta", { name: "twitter:site", content: "@brilliantorg" }, "twitter:site"), (0, r.jsx)("meta", { name: "twitter:card", content: "summary_large_image" }, "twitter:card"), i ? null : (0, r.jsx)("link", { rel: "canonical", href: `https://brilliant.org${n}` }, "canonical"), (0, r.jsx)("link", { rel: "alternate", href: `android-app://org.brilliant.android/http/brilliant.org${t}` }, "alternate"), (0, r.jsx)("link", { rel: "icon", href: (0, eh.isDevelopment)() ? "/dev-favicon.ico" : "/favicon.ico" }), (0, r.jsx)("link", { rel: "apple-touch-icon", href: "/apple-touch-icon-precomposed.png" }), (0, r.jsx)("link", { rel: "apple-touch-icon", href: "/apple-touch-icon-72x72-precomposed.png" }), (0, r.jsx)("link", { rel: "apple-touch-icon", href: "/apple-touch-icon-76x76-precomposed.png" }), (0, r.jsx)("link", { rel: "apple-touch-icon", href: "/apple-touch-icon-114x114-precomposed.png" }), (0, r.jsx)("link", { rel: "apple-touch-icon", href: "/apple-touch-icon-120x120-precomposed.png" }), (0, r.jsx)("link", { rel: "apple-touch-icon", href: "/apple-touch-icon-144x144-precomposed.png" }), (0, r.jsx)("link", { rel: "apple-touch-icon", href: "/apple-touch-icon-152x152-precomposed.png" }), (0, r.jsx)("link", { rel: "apple-touch-icon", href: "/apple-touch-icon-180x180-precomposed.png" })] }); };
    var e_ = e.i(425594), eC = e.i(549304), eS = e.i(853461), eb = e.i(496607), eT = e.i(574123);
    async function ex() { let e = (0, ef.summonApollo)(), { data: t } = await e.query({ query: T.GetCommonDataDocument }), r = t?.session?.activeUser, n = t?.analytics; if (!r || !n)
        return; let i = n.analyticsIdentity, a = (0, eT.stringToClient)(n.client ?? ""), s = (0, D.isAutomatedTestUser)(r.email), o = s ? "automated-test-user" : i, l = s ? { email: "", end_user_id: o, first_name: "", is_premium: "false", is_staff: "false", last_name: "" } : { email: "", end_user_id: i, first_name: "", is_premium: `${r.payment.hasBrilliantPremium}`, is_staff: `${r.isStaff}`, last_name: "" }; (0, eC.withShake)(e => { e.registerUser(o); e.updateUserMetadata(l); e.setMetadata("user_id", i); e.setMetadata("client", a); }); }
    async function eE() { if (!window.Shake)
        return void e_.captureMessage("Shake for Web SDK failed to load"); try {
        window.Shake.report.isSessionReplayEnabled = false;
        await window.Shake.start("WtHI9Zg56zMrKuaRIM6NQDQ9ZteQHZCpVEhfZQqdJXmq6xp5ekHemkk");
        window.Shake.config.floatingButtonEnabled = false;
        (function () { let { shakeForm: e } = window.Shake.config; e.items = e.items.filter(e => "Email" !== e.key); window.Shake.config.shakeForm = e; })();
        (0, eC.withShake)(e => { e.setMetadata("user_agent", navigator.userAgent); Object.entries((0, eb.snakefyKeys)((0, eS.getDeviceTrackingBasicProperties)())).forEach(([t, r]) => { e.setMetadata(t, `${r}`); }); });
        ex();
    }
    catch (e) {
        e_.captureException(e);
    } }
    var ek = e.i(485210);
    let eP = `
  import Shake from 'https://ds055uzetaobb.cloudfront.net/scripts/@shakebugs/2.9.0/esm.js';
  window.Shake = Shake;

  if (window.initShake) {
    window.initShake();
  }
`;
    function ej() { let { data: e, loading: t } = (0, T.useGetCommonDataQuery)(), n = (e?.session?.activeUser ?? null) !== null; return (0, ek.nativeBridgeIsPresent)() || t || !n ? null : (0, r.jsx)(c.default, { id: "shake-import", type: "module", className: (0, j.getCookieCategoryClassName)(j.CookieCategory.Functional), onReady: () => { window.initShake = eE; }, children: eP }); }
    var eO = e.i(311284);
    let eM = (0, l.default)(() => e.A(585246).then(e => e.Toaster), { loadableGenerated: { modules: [622318] }, ssr: false }), eA = "true" === t.default.env.NEXT_PUBLIC_AGENTATION_ENABLED ? (0, l.default)(() => e.A(282107).then(e => e.Agentation), { loadableGenerated: { modules: [378821] }, ssr: false }) : () => null;
    e.s(["default", 0, function ({ Component: e, pageProps: n }) { let { apolloState: i, ssrVariantsAndDeviceId: a } = n, s = (0, u.useRouter)(), l = s.pathname.startsWith("/screenshots/"), p = "/phone-upload" === s.pathname || "/email/confirm" === s.pathname || l || "true" === t.default.env.NEXT_PUBLIC_HIDE_DIALOGS_AND_MODALS; return (0, r.jsxs)(r.Fragment, { children: [(0, r.jsx)(o, { client: (0, ef.summonApollo)({ initialState: i }), children: (0, r.jsx)(q, { children: (0, r.jsx)(d.AmplitudeExperimentationProvider, { ssrVariantsAndDeviceId: a, children: (0, r.jsx)(C, { children: (0, r.jsx)(b.LoginSignupProvider, { children: (0, r.jsxs)(U.InitialHooks, { children: [(0, r.jsx)(eg, {}), (0, r.jsx)(eO.ViewportProvider, { children: (0, r.jsx)(S.BannerProvider, { children: (0, r.jsxs)(F.PaywallModalProvider, { children: [(0, r.jsx)(ew, {}), !p && (0, r.jsx)(I, {}), !p && (0, r.jsx)(Y, {}), !l && (0, r.jsx)(eA, {}), (0, r.jsx)(e, { ...n }), (0, r.jsx)(Q, {}), (0, r.jsx)(eM, {})] }) }) }), X.ANALYTICS_ENABLED && !p && (0, r.jsx)(L, {}), !p && (0, r.jsx)(R, {}), !p && (0, r.jsx)(ej, {}), !p && (0, r.jsx)(c.default, { src: "https://js.stripe.com/v3/", strategy: "afterInteractive" })] }) }) }) }) }) }), (0, r.jsx)(Z.WebVitals, {})] }); }], 161325);
};
