// Chunk: 3vj3oo1t-cw8j.js
// Module IDs: 127818
const moduleFactory = e => {
    "use strict";
    var t, r = e.i(566806), a = e.i(130197), n = ((t = {}).LoginOptions = "LoginOptions", t.EmailLogin = "EmailLogin", t.SignupOptions = "SignupOptions", t.EmailSignup = "EmailSignup", t);
    let i = { extraParams: {}, isOpen: false, modalState: "LoginOptions", nextUrl: undefined }, l = (0, a.createContext)(undefined);
    e.s(["LoginSignupProvider", 0, ({ children: e, initialValue: t = {} }) => { let [n, s] = (0, a.useState)({ ...i, ...t }), o = (e, t) => { s(r => ({ ...r, extraParams: t?.extraParams !== undefined ? t.extraParams : r.extraParams, isOpen: true, modalState: e, nextUrl: t?.nextUrl !== undefined ? t.nextUrl : r.nextUrl })); }, u = () => { s(e => ({ ...e, isOpen: false })); }, d = () => { s(e => ({ ...e, modalState: "EmailLogin" })); }, c = () => { s(e => ({ ...e, modalState: "EmailSignup" })); }, p = () => { s(e => ({ ...e, modalState: "LoginOptions" })); }, m = ({ extraParams: e = {}, nextUrl: t } = {}) => { s(r => ({ ...r, extraParams: e, modalState: "SignupOptions", nextUrl: t })); }, y = e => { s(t => ({ ...t, nextUrl: e })); }, f = (0, a.useMemo)(() => ({ ...n, beginEmailLogin: d, beginEmailSignup: c, closeLoginOrSignupModal: u, openLoginOrSignupModal: o, setNextUrl: y, showLoginOptions: p, showSignupOptions: m }), [n]); return (0, r.jsx)(l.Provider, { value: f, children: e }); }, "ModalState", () => n, "useLoginSignupContext", 0, () => { let e = (0, a.useContext)(l); if (undefined === e)
            throw Error("useLoginSignupContext must be used within a LoginSignupProvider"); return e; }]);
};
