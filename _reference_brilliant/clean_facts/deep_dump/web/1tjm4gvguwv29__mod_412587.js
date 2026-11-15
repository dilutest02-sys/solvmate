// Chunk: 1tjm4gvguwv29.js
// Module IDs: 412587, 610578, 357384
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806);
    var a = e.i(61739);
    var s = e.i(506583);
    var i = e.i(9627);
    var l = e.i(424802);
    e.i(862996);
    var r = e.i(828836);
    var n = e.i(463866);
    e.i(135548);
    var o = e.i(77511);
    var d = e.i(882237);
    e.i(622015);
    var c = e.i(252333);
    let u = "https://kidsafe.com/member/brilliant";
    let p = "https://www.kidsafe.com/";
    let m = c.css.raw({ flexShrink: 0, height: "47px", width: "88px" });
    let x = c.css.raw({ flexShrink: 0, height: "53px", width: "100px" });
    let y = c.css.raw({ color: "text.secondary", textStyle: "body.xs" });
    let g = c.css.raw({ color: "inherit", textDecoration: "underline" });
    let f = c.css.raw({ display: "block", height: "full", width: "full" });
    let h = (0, c.css)({ display: "block", height: "full", objectFit: "contain", width: "full" });
    let w = e => (0, t.jsx)(r.A, { href: p, rel: "noopener noreferrer", styles: g, target: "_blank", children: e }, "kidsafe-link");
    e.s(["KIDSAFE_MEMBER_URL", 0, u, "KIDSAFE_SITE_URL", 0, p, "KidSafeSeal", 0, ({ descriptionStyles: e, size: p = "default", styles: g }) => { let b = (0, s.useIntl)(); return (0, t.jsxs)(d.Flex, { styles: c.css.raw({ alignItems: "center", gap: "2", width: "full" }, g), children: [(0, t.jsx)(o.Box, { styles: "footer" === p ? x : m, children: (0, t.jsx)(r.A, { "aria-label": b.formatMessage({ defaultMessage: "kidSAFE COPPA Certified seal", id: "HEVTn8" }), href: u, rel: "noopener noreferrer", styles: f, target: "_blank", children: (0, t.jsx)(i.default, { alt: "", className: h, height: 752, src: l.default, width: 1822 }) }) }), (0, t.jsx)(n.P, { styles: c.css.raw(y, e), children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "Brilliant is a member in the kidSAFE Seal Program. To learn more, click on the seal or go to <kidsafeLink>www.kidsafe.com</kidsafeLink>.", id: "Hu5kta", values: { kidsafeLink: w } }) })] }); }], 412587);
    var b = e.i(391505);
    var j = e.i(537487);
    var C = e.i(388970);
    var M = e.i(791439);
    var v = e.i(511452);
    let P = c.css.raw({ alignItems: "stretch", color: "text.primary", textAlign: "left", textStyle: "body.sm" });
    let S = c.css.raw({ display: "flex", flexDirection: "column", listStyleType: "disc", paddingLeft: "5" });
    let L = c.css.raw({ color: "inherit", textDecoration: "underline" });
    let F = e => (0, t.jsx)(M.SupportEmailLink, { plain: true, styles: L, children: e }, "contact-link");
    let k = e => (0, t.jsx)(r.A, { href: v.privacyUrl, rel: "noopener noreferrer", styles: L, target: "_blank", children: e }, "privacy-link");
    let A = e => (0, t.jsx)(r.A, { href: v.termsOfUseUrl, rel: "noopener noreferrer", styles: L, target: "_blank", children: e }, "terms-link");
    e.s(["PrivacyNoticeContent", 0, ({ styles: e }) => (0, t.jsxs)(C.VStack, { styles: c.css.raw(P, e), children: [(0, t.jsx)(n.P, { children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "To create a supervising account and manage your child’s experience, we need your consent to collect and process the following information on their behalf:", id: "gGIyyr" }) }), (0, t.jsxs)(j.Ul, { styles: S, children: [(0, t.jsx)(b.Li, { children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "Child’s full name and email address", id: "IGJjfd" }) }), (0, t.jsx)(b.Li, { children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "Account activity and learning progress", id: "JzBBmz" }) }), (0, t.jsx)(b.Li, { children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "Push notification and reminder preferences", id: "kPx5mD" }) }), (0, t.jsx)(b.Li, { children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "Voice or text interaction with our purpose-built and child-safe AI tutor", id: "Ks9wOI" }) }), (0, t.jsx)(b.Li, { children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "Files relating to child’s homework for help from our AI tutor (including images, PDFs, text files, markdown files, and spreadsheets)", id: "Le16Xp" }) }), (0, t.jsx)(b.Li, { children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "Contest participation and results", id: "jNfzYU" }) })] }), (0, t.jsx)(n.P, { children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "Your child’s information will not be shared with third parties.", id: "WI4OUo" }) }), (0, t.jsx)(n.P, { children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "As the account supervisor, you retain full control over your child’s data. You may review, update, or delete their information, or withdraw consent at any time from your account settings.", id: "qjLYcf" }) }), (0, t.jsx)(n.P, { children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "Questions? Contact us at <contactLink>support@brilliant.org</contactLink> or review our <privacyLink>Privacy Policy</privacyLink> and <termsLink>Terms</termsLink>.", id: "G/JSJX", values: { contactLink: F, privacyLink: k, termsLink: A } }) })] })], 610578);
    var I = e.i(437256);
    var T = e.i(394188);
    let D = {};
    let B = I.gql `
    mutation RecordConsent($input: RecordConsentInput!) {
  recordConsent(input: $input) {
    __typename
    ... on RecordConsentPayload {
      consent {
        consentType
        consentedAt
      }
    }
    ... on APIErrorRateLimit {
      message
    }
  }
}
    `;
    e.s(["useRecordConsentMutation", 0, function (e) { let t = { ...D, ...e }; return T.useMutation(B, t); }], 357384);
};
