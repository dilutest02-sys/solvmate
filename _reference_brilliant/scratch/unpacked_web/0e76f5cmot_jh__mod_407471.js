// Chunk: 0e76f5cmot_jh.js
// Module IDs: 407471, 503671
const moduleFactory = e => {
    "use strict";
    let t = "__storage_test__";
    e.s(["KEYS", 0, { CA_KG_SAVES: "ca-kg-saves", NUX_ANSWERS: "nuxAnswers", NUX_COPPA_PARENTAL_CONSENT_GRANTED: "nuxCoppaParentalConsentGranted", NUX_COPPA_SELECTED_AGE: "nuxCoppaSelectedAge", NUX_FREEFORM_ANSWERS: "nuxFreeformAnswers", NUX_SELECTED_GRADE_LEVEL: "nuxSelectedGradeLevel" }, "storageTest", 0, t], 503671);
    e.s(["safeStorage", 0, function (e) { if (function (e) { let r; try {
            if (!(r = window[e]))
                return false;
            r.setItem(t, t);
            r.removeItem(t);
            return true;
        }
        catch (e) {
            return !!(e instanceof DOMException && (22 === e.code || 1014 === e.code || "QuotaExceededError" === e.name || "NS_ERROR_DOM_QUOTA_REACHED" === e.name) && r && r.length > 0);
        } }(e))
            return window[e]; }], 407471);
};
