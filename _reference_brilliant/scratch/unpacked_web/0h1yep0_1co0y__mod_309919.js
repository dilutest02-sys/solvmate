// Chunk: 0h1yep0_1co0y.js
// Module IDs: 309919, 468865
const moduleFactory = e => {
    "use strict";
    var t = e.i(224854), r = e.i(47860), n = e.i(328114);
    e.s(["addBreadcrumb", 0, function (e, i) { let o = (0, t.getClient)(), a = (0, t.getIsolationScope)(); if (!o)
            return; let { beforeBreadcrumb: s = null, maxBreadcrumbs: c = 100 } = o.getOptions(); if (c <= 0)
            return; let u = { timestamp: (0, n.dateTimestampInSeconds)(), ...e }, l = s ? (0, r.consoleSandbox)(() => s(u, i)) : u; if (null !== l) {
            (o.emit && o.emit("beforeAddBreadcrumb", l, i), a.addBreadcrumb(l, c));
        } }], 309919);
    let i = "[REDACTED]", o = new Set(["autologinkey", "dob", "geo", "lat", "lng", "lon", "long", "state", "zip"]), a = [["email", ["email_canvas_id", "email_count", "email_enabled", "email_template", "global_unsubscribe_email", "subscribed_to_extra_emails"]], ["first_name", []], ["last_name", []], ["full_name", []], ["middle_name", []], ["display_name", []], ["gifter_name", []], ["giftee_name", []], ["recipient_name", []], ["payer_name", []], ["customer_name", []], ["user_name", []], ["sender_name", []], ["admin_name", []], ["address", ["email_address", "ip_address"]], ["street", []], ["postal_code", []], ["zip_code", []], ["city", []], ["latitude", []], ["longitude", []], ["phone", []], ["date_of_birth", []], ["birthday", []], ["last4", []]];
    function s(e) { if (null === e || "object" != typeof e || Array.isArray(e))
        return false; let t = Object.getPrototypeOf(e); return t === Object.prototype || null === t; }
    e.s(["REDACTED", 0, i, "redactPiiFields", 0, function e(t) { Object.keys(t).forEach(r => { let n; if (n = r.replace(/[-.]/g, "_").replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2").replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase(), o.has(n.replace(/_/g, "")) || a.some(([e, t]) => !!n.includes(e) && !t.some(e => n.includes(e))))
            t[r] = i;
        else {
            let n = t[r];
            Array.isArray(n) ? n.forEach(function t(r) { Array.isArray(r) ? r.forEach(t) : s(r) && e(r); }) : s(n) && e(n);
        } }); }], 468865);
};
