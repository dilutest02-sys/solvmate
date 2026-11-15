// Chunk: 2k1mn_j301-i2.js
// Module IDs: 642667
const moduleFactory = e => {
    "use strict";
    var t = e.i(503671), a = e.i(988020), s = e.i(407471);
    let r = [a.PERIOD_KEY, a.COMMA_KEY, a.MINUS_KEY, a.PLUS_KEY, a.E_KEY, a.E_UPPER_KEY], i = e => Number.isInteger(e) && e >= 1 && e <= 100, o = e => e < 13, l = () => { let e = (0, s.safeStorage)("localStorage"), a = e?.getItem(t.KEYS.NUX_COPPA_SELECTED_AGE); if (null == a)
        return null; let r = Number(a); return i(r) ? r : null; }, n = () => { let e, a; e = (0, s.safeStorage)("localStorage"); e?.removeItem(t.KEYS.NUX_COPPA_SELECTED_AGE); a = (0, s.safeStorage)("localStorage"); a?.removeItem(t.KEYS.NUX_COPPA_PARENTAL_CONSENT_GRANTED); };
    e.s(["BLOCKED_NUMERIC_AGE_INPUT_KEYS", 0, r, "COPPA_PARENTAL_CONSENT_AGE_THRESHOLD", 0, 13, "MAX_AGE", 0, 100, "MIN_AGE", 0, 1, "clearStoredCoppa", 0, n, "clearStoredSignupState", 0, () => { let e = (0, s.safeStorage)("localStorage"); e?.removeItem(t.KEYS.NUX_ANSWERS); n(); }, "doesAgeRequireParentalConsent", 0, o, "getNuxAge", 0, e => { if (null == e.age)
            return l(); let t = Number(e.age); return i(t) ? t : null; }, "getStoredAge", 0, l, "getStoredConsentGranted", 0, () => { let e = (0, s.safeStorage)("localStorage"); return e?.getItem(t.KEYS.NUX_COPPA_PARENTAL_CONSENT_GRANTED) === "true"; }, "isStoredAgeUnder13", 0, () => { let e = l(); return null == e || o(e); }, "isValidAge", 0, i, "persistSeededNuxAnswers", 0, e => { if (0 === e.length)
            return; let a = (0, s.safeStorage)("localStorage"); if (!a)
            return; let r = Object.fromEntries(e.map(({ answerSlug: e, questionSlug: t }) => [t, e])), i = { ...(() => { try {
                return JSON.parse(a.getItem(t.KEYS.NUX_ANSWERS) || "{}");
            }
            catch {
                return {};
            } })(), ...r }; a.setItem(t.KEYS.NUX_ANSWERS, JSON.stringify(i)); }, "saveStoredAge", 0, e => { let a = (0, s.safeStorage)("localStorage"); a?.setItem(t.KEYS.NUX_COPPA_SELECTED_AGE, String(e)); }, "saveStoredConsentGranted", 0, () => { let e = (0, s.safeStorage)("localStorage"); e?.setItem(t.KEYS.NUX_COPPA_PARENTAL_CONSENT_GRANTED, "true"); }, "shouldScanUploadsOnDevice", 0, ({ answeredAge: e, isSignedIn: t }) => { if (t)
            return false; let a = [e, l()].filter(e => null !== e); return 0 === a.length || a.some(o); }]);
};
