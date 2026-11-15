// Chunk: 2k1mn_j301-i2.js
// Module IDs: 337964
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), a = e.i(61739), s = e.i(665430);
    e.i(862996);
    var r = e.i(519096), i = e.i(217608), o = e.i(642667);
    e.s(["LogoutButton", 0, ({ children: e, ...l }) => { let { csrfToken: n } = (0, i.useCsrf)(); return (0, t.jsxs)(r.Form, { action: "/account/logout/", method: "POST", onSubmit: o.clearStoredSignupState, children: [(0, t.jsx)("input", { type: "hidden", name: "csrfmiddlewaretoken", value: n || "" }), e ? e({ type: "submit" }) : (0, t.jsx)(s.Button, { type: "submit", ...l, children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "Log out", id: "PlBReU" }) })] }); }]);
};
