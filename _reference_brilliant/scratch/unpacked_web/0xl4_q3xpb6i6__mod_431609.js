// Chunk: 0xl4_q3xpb6i6.js
// Module IDs: 431609, 189522, 126393, 87118, 332939, 850033, 637880, 488532, 573968
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), s = e.i(792862), a = e.i(506583), r = e.i(665430);
    e.i(862996);
    var i = e.i(828836), n = e.i(513257);
    e.i(479496);
    var o = e.i(323123);
    e.i(305826);
    var l = e.i(97693);
    e.i(622015);
    var d = e.i(252333), c = e.i(511452);
    let u = (0, s.defineMessage)({ defaultMessage: "Educator Mode", id: "IUUORk" });
    e.s(["EducatorDashboardButton", 0, ({ styles: e }) => { let s = (0, a.useIntl)().formatMessage(u); return (0, t.jsxs)(i.A, { "aria-label": s, styles: d.css.raw(r.buttonRecipe.raw({ color: "default", size: "small", variant: "primary" }), e), "data-slot": "button", "data-testid": "app_header_educator_dashboard_button", href: c.educatorsUrl, children: [(0, t.jsx)(o.Switch, { "aria-hidden": true }), (0, t.jsx)(n.Span, { styles: d.css.raw({ textBox: "trim-both cap alphabetic" }), children: s })] }); }, "educatorDashboardLabel", 0, u, "useShowsEducatorEntry", 0, function () { let { data: e } = (0, l.useGetCommonDataQuery)({}), t = e?.session?.activeUser; return !!t && (t.canAccessEducatorApp || t.hasEducatorNextStep); }], 431609);
    var g = e.i(130197), p = e.i(738619), h = e.i(939282), x = e.i(213195), m = e.i(61739), f = e.i(395715), y = e.i(337964), b = e.i(765068);
    let v = { name: "clicked_help_hamburger_menu", queue: "ui", flag: "is_ui_event", destinations: ["amplitude", "kinesis"], props: { action: { name: "action", type: "enum", required: true, values: ["click", "modal"] }, eventCategory: { name: "event_category", type: "enum", required: true, values: ["ui"] } } };
    e.s(["clickedHelpHamburgerMenu", 0, v], 189522);
    var w = e.i(74357);
    let j = (0, d.css)({ marginRight: { base: "0", sm: "-2" }, marginTop: "4", "& form": { display: "contents" } }), k = d.css.raw({ marginRight: "2" }), C = () => { let e = (0, a.useIntl)(), { data: s } = (0, l.useGetCommonDataQuery)({}), r = s?.session?.activeUser ?? null; if (r?.assignmentsOnly)
        return (0, t.jsxs)(h.DropdownMenuContent, { align: "end", sideOffset: 16, className: j, "data-testid": "header_links_menu", children: [(0, t.jsx)(h.DropdownMenuArrow, {}), (0, t.jsx)(h.DropdownMenuGroup, { children: (0, t.jsx)(h.DropdownMenuLink, { href: c.accountSettingsUrl, children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Settings", id: "D3idYv" }) }) }), (0, t.jsx)(h.DropdownMenuSeparator, {}), (0, t.jsx)(h.DropdownMenuGroup, { children: (0, t.jsx)(y.LogoutButton, { children: () => (0, t.jsx)(h.DropdownMenuItem, { nativeButton: true, render: (0, t.jsx)("button", { type: "submit", "aria-label": e.formatMessage({ defaultMessage: "Log out", id: "PlBReU" }) }), children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Log out", id: "PlBReU" }) }) }) })] }); let i = ["USA", "Canada"].includes(r?.countryName ?? ""); return (0, t.jsxs)(h.DropdownMenuContent, { align: "end", sideOffset: 16, className: j, "data-testid": "header_links_menu", children: [(0, t.jsx)(h.DropdownMenuArrow, {}), r?.isStaff && (0, t.jsx)(h.DropdownMenuGroup, { children: (0, t.jsxs)(h.DropdownMenuLink, { href: "/authors/", children: [(0, t.jsx)(f.Campgrounds, { styles: k }), (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Authoring tools", id: "WDrqJJ" })] }) }), r?.isStaff && (0, t.jsx)(h.DropdownMenuSeparator, {}), (0, t.jsxs)(h.DropdownMenuGroup, { children: [(0, t.jsx)(h.DropdownMenuLink, { href: c.accountSettingsUrl, children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Settings", id: "D3idYv" }) }), (0, t.jsx)(h.DropdownMenuLink, { href: c.giftPremiumUrl, children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Gift Premium", id: "lu5sAc" }) }), r?.isStaff && (0, t.jsx)(h.DropdownMenuLink, { href: "/profile/", external: true, children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Profile", id: "itPgxd" }) })] }), (0, t.jsx)(h.DropdownMenuSeparator, {}), (0, t.jsxs)(h.DropdownMenuGroup, { children: [(0, t.jsx)(h.DropdownMenuLink, { href: c.aboutUrl, children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "About", id: "g5pX+a" }) }), i && (0, t.jsx)(h.DropdownMenuLink, { href: "/careers/", children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Work at Brilliant!", id: "Te3CYK" }) }), (0, t.jsx)(h.DropdownMenuLink, { href: "/help/", external: true, onClick: () => (0, w.track)(v, b.uiClickProps), children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Help", id: "SENRqu" }) })] }), (0, t.jsx)(h.DropdownMenuSeparator, {}), r?.isStaff && (0, t.jsxs)(t.Fragment, { children: [(0, t.jsxs)(h.DropdownMenuGroup, { children: [(0, t.jsx)(h.DropdownMenuLink, { href: (0, c.buildAllCanvasesUrl)(), children: "My canvases" }), (0, t.jsx)(h.DropdownMenuLink, { href: "/utils/create_test_user/", external: true, children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Create test user", id: "28bevW" }) }), (0, t.jsx)(h.DropdownMenuLink, { href: "/welcome/?tour=true&debug_paywall=true", children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Redo the NUX", id: "mAKUFN" }) })] }), (0, t.jsx)(h.DropdownMenuSeparator, {})] }), (0, t.jsx)(h.DropdownMenuGroup, { children: (0, t.jsx)(y.LogoutButton, { children: () => (0, t.jsx)(h.DropdownMenuItem, { nativeButton: true, render: (0, t.jsx)("button", { type: "submit" }), children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Log out", id: "PlBReU" }) }) }) })] }); };
    var L = e.i(903180), M = e.i(4537);
    let S = (0, d.css)({ alignItems: "center", borderRadius: "md", cursor: "pointer", display: "flex", marginInline: { base: "0", sm: "-2" }, padding: { base: "2", sm: "3" }, transition: "background-color 100ms linear", "&[data-popup-open]": { bg: "bg.hover" }, _hover: { bg: "bg.hover" } });
    e.s(["HamburgerMenu", 0, ({ className: e }) => { let s = (0, a.useIntl)(), [r, i] = (0, g.useState)(false), n = (0, p.useMediaQuery)(`(min-width: ${M.breakpointPixels.lg}px)`); (0, g.useEffect)(() => { n || i(false); }, [n]); return (0, t.jsxs)(h.DropdownMenu, { open: r, onOpenChange: i, children: [(0, t.jsx)(h.DropdownMenuTrigger, { className: (0, L.cx)(S, e), "data-testid": "header_links_dropdown_toggle", "aria-label": s.formatMessage({ defaultMessage: "Menu", id: "tKMlOc" }), children: (0, t.jsx)(x.Menu, {}) }), (0, t.jsx)(C, {})] }); }], 126393);
    var I = e.i(185322), P = e.i(383681), D = e.i(724656), _ = e.i(743043);
    e.i(135548);
    var R = e.i(77511), B = e.i(960176), H = e.i(528075), A = e.i(388970), U = e.i(885979), T = e.i(744735), F = e.i(320585);
    let W = F.token.var("colors.yellow.400"), V = F.token.var("colors.yellow.500"), N = F.token.var("colors.yellow.600"), E = F.token.var("colors.yellow.700"), O = F.token.var("colors.yellow.800"), z = F.token.var("colors.yellow.900"), Z = F.token.var("colors.gray.400"), G = F.token.var("colors.gray.500"), q = F.token.var("colors.gray.600"), K = F.token.var("colors.gray.700"), Q = F.token.var("colors.gray.800"), $ = F.token.var("colors.gray.900"), Y = ({ filled: e = false, ...s }) => { let a = (0, g.useId)(), r = (0, g.useId)(), i = (0, g.useId)(), n = (0, g.useId)(); return (0, t.jsxs)(T.Icon, { viewBox: "0 0 51 94", width: "51px", height: "94px", fill: "none", opacity: e ? 1 : .3, ...s, children: [(0, t.jsx)("g", { clipPath: `url(#${a})`, children: (0, t.jsxs)("g", { clipPath: `url(#${r})`, children: [(0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M34.5185 74.5894L25.7161 79.6715L16.9137 74.5894L16.9136 64.4252L23.6247 60.5506L23.6247 38.6682L27.3397 37.4599L27.3397 37.4612L35.8845 34.6834L35.8845 34.6807L35.8898 34.679L35.8845 34.6695L35.8845 22.4941L27.8416 25.0879L23.6247 26.4012L23.6247 23.8971L23.6247 22.5444L24.9121 22.1293L35.8845 18.5907L35.8845 12.2791C35.8845 9.43802 33.1758 7.3795 30.4384 8.14028L18.2668 11.5231C16.6591 11.9699 15.5466 13.4338 15.5466 15.1024L15.5466 50.4407L7.83408 54.8935C5.53527 56.2207 4.11914 58.6735 4.11914 61.328L4.11914 77.6867C4.11914 80.3411 5.53527 82.7939 7.83408 84.1211L22.0011 92.3005C24.2999 93.6277 27.1322 93.6277 29.431 92.3005L43.5981 84.1211C45.8969 82.7939 47.313 80.3411 47.313 77.6867L47.313 61.328C47.313 58.6735 45.8969 56.2207 43.5981 54.8935L35.8845 50.4401L35.8845 38.6631L27.3397 41.4409L27.3397 60.2805L34.5185 64.4252L34.5185 74.5894Z", fill: e ? E : K }), (0, t.jsx)("mask", { id: i, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "4", y: "7", width: "44", height: "87", children: (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M34.5019 74.5892L25.6995 79.6712L16.897 74.5892L16.897 64.425L23.6081 60.5504L23.6081 38.6682L27.3231 37.4599L27.3231 37.461L35.8679 34.6832L35.8679 34.6807L35.8738 34.6787L35.8679 34.6681L35.8679 22.4938L27.8053 25.094L23.6081 26.4011L23.6081 23.8968L23.6081 22.5442L24.8955 22.129L35.8679 18.5905L35.8679 12.2789C35.8679 9.43778 33.1592 7.37925 30.4218 8.14004L18.2502 11.5229C16.6425 11.9697 15.53 13.4336 15.53 15.1022L15.53 50.4404L7.81748 54.8933C5.51866 56.2205 4.10254 58.6733 4.10254 61.3277L4.10254 77.6864C4.10254 80.3409 5.51867 82.7937 7.81748 84.1209L21.9845 92.3002C24.2833 93.6275 27.1156 93.6275 29.4144 92.3002L43.5815 84.1209C45.8803 82.7937 47.2964 80.3409 47.2964 77.6864L47.2964 61.3277C47.2964 58.6733 45.8803 56.2205 43.5815 54.8933L35.8679 50.4398L35.8679 38.6629L27.3231 41.4407L27.3231 60.2803L34.5019 64.425L34.5019 74.5892Z", fill: e ? V : G }) }), (0, t.jsxs)("g", { mask: `url(#${i})`, children: [(0, t.jsx)("rect", { x: "-0.989258", y: "90.8528", width: "26.7055", height: "10.1932", transform: "rotate(-90 -0.989258 90.8528)", fill: e ? N : q }), (0, t.jsx)("rect", { x: "25.7275", y: "95.4495", width: "26.7055", height: "6.24292", transform: "rotate(-90 25.7275 95.4495)", fill: e ? O : Q }), (0, t.jsx)("rect", { width: "11.5213", height: "9.21356", transform: "matrix(-4.37114e-08 -1 -1 4.37114e-08 24.8652 65.1226)", fill: e ? z : $ }), (0, t.jsx)("rect", { width: "11.5213", height: "17.2607", transform: "matrix(-4.37114e-08 -1 -1 4.37114e-08 37.1943 23.3843)", fill: e ? z : $ }), (0, t.jsx)("rect", { width: "13.324", height: "17.2607", transform: "matrix(-4.37114e-08 -1 -1 4.37114e-08 37.1943 39.8523)", fill: e ? z : $ }), (0, t.jsx)("rect", { width: "26.7055", height: "16.3686", transform: "matrix(-4.37114e-08 -1 -1 4.37114e-08 48.3438 95.4495)", fill: e ? z : $ })] }), (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M34.5097 68.7056L25.7073 73.7877L16.9049 68.7056L16.9049 58.5414L23.6159 54.6668L23.6159 32.7842L27.3309 31.5759L27.3309 31.5772L35.8757 28.7994L35.8757 28.7967L35.8817 28.7947L35.8757 28.7841L35.8757 16.61L27.8324 19.2039L23.6159 20.5171L23.6159 18.013L23.6159 16.6604L24.9033 16.2452L35.8757 12.7067L35.8757 6.39534C35.8757 3.55423 33.167 1.49571 30.4297 2.25649L18.258 5.63933C16.6504 6.08614 15.5378 7.55002 15.5378 9.21861L15.5378 44.5569L7.82529 49.0097C5.52648 50.3369 4.11035 52.7897 4.11035 55.4442L4.11035 71.8029C4.11035 74.4573 5.52648 76.9101 7.82529 78.2373L21.9923 86.4167C24.2912 87.7439 27.1234 87.7439 29.4222 86.4167L43.5893 78.2373C45.8881 76.9101 47.3042 74.4573 47.3042 71.8029L47.3042 55.4442C47.3042 52.7897 45.8881 50.3369 43.5893 49.0097L35.8757 44.5563L35.8757 32.7791L27.3309 35.5569L27.3309 54.3967L34.5097 58.5414L34.5097 68.7056Z", fill: e ? V : G }), (0, t.jsx)("mask", { id: n, style: { maskType: "alpha" }, maskUnits: "userSpaceOnUse", x: "4", y: "2", width: "44", height: "86", children: (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M34.5058 68.7046L25.7034 73.7867L16.901 68.7046L16.901 58.5405L23.612 54.6658L23.612 32.783L27.327 31.5747L27.327 31.5762L35.8718 28.7984L35.8718 28.7955L35.8778 28.7936L35.8718 28.783L35.8718 16.609L27.8444 19.1978L23.612 20.516L23.612 18.0121L23.612 16.6594L24.8994 16.2442L35.8718 12.7057L35.8718 6.39436C35.8718 3.55325 33.1631 1.49473 30.4257 2.25552L18.2541 5.63836C16.6464 6.08517 15.5339 7.54904 15.5339 9.21764L15.5339 44.5559L7.82138 49.0087C5.52257 50.336 4.10644 52.7888 4.10644 55.4432L4.10645 71.8019C4.10645 74.4563 5.52257 76.9091 7.82139 78.2364L21.9884 86.4157C24.2873 87.7429 27.1195 87.7429 29.4183 86.4157L43.5854 78.2364C45.8842 76.9091 47.3003 74.4563 47.3003 71.8019L47.3003 55.4432C47.3003 52.7888 45.8842 50.336 43.5854 49.0087L35.8718 44.5553L35.8718 32.7781L27.327 35.5559L27.327 54.3958L34.5058 58.5405L34.5058 68.7046Z", fill: e ? V : G }) }), (0, t.jsx)("g", { mask: `url(#${n})`, children: (0, t.jsx)("rect", { x: "-17.335", y: "44.6023", width: "37.6816", height: "77.6601", transform: "rotate(-60 -17.335 44.6023)", fill: e ? W : Z }) })] }) }), (0, t.jsxs)("defs", { children: [(0, t.jsx)("clipPath", { id: a, children: (0, t.jsx)("rect", { width: "50", height: "93.75", fill: "white", transform: "translate(0.5)" }) }), (0, t.jsx)("clipPath", { id: r, children: (0, t.jsx)("rect", { width: "85.6477", height: "85.6477", fill: "white", transform: "translate(-34.3896 47.521) rotate(-45)" }) })] })] }); }, X = F.token.var("colors.icon.disabled"), J = F.token.var("colors.yellow.500"), ee = ({ filled: e = false, ...s }) => (0, t.jsx)(T.Icon, { viewBox: "0 0 24 25", width: "25px", height: "24px", fill: "none", ...s, children: (0, t.jsx)("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M14.4817 19.6977L11.999 21.1161L9.52933 19.6752L9.54232 16.816L11.4342 15.7351L11.4622 9.58023L14.9175 8.47371L14.9161 8.47119L14.9316 5.04609L12.6755 5.76237L11.4778 6.12943L11.481 5.42512L11.4828 5.04461L11.8454 4.92947L14.9366 3.94805L14.9447 2.17121C14.9483 1.37199 14.189 0.789447 13.418 0.999965L9.98967 1.93603C9.53685 2.05967 9.22203 2.47004 9.2199 2.93943L9.17475 12.8808L7.00035 14.123C6.35198 14.4934 5.95048 15.1816 5.94709 15.9283L5.92619 20.5302C5.9228 21.2769 6.31803 21.9687 6.96301 22.345L10.9379 24.664C11.5828 25.0403 12.3796 25.0439 13.0279 24.6735L17.0237 22.3907C17.672 22.0202 18.0735 21.3321 18.0769 20.5853L18.0978 15.9835C18.1012 15.2368 17.706 14.545 17.061 14.1687L14.8959 12.9056L14.911 9.59355L12.5037 10.3641L12.4796 15.6628L14.4947 16.8385L14.4817 19.6977Z", fill: e ? J : X }) });
    var et = e.i(189254), es = e.i(757230), ea = e.i(472078), er = e.i(677142), ei = e.i(406598);
    function en(e) { let t, s, a, r = new Date(e), i = new Date, n = (0, ei.differenceInSeconds)(r, i); (0, es.differenceInDays)(r, i) >= 1 ? (t = Math.floor((0, es.differenceInDays)(r, i)), s = "day", a = 36e5) : (0, ea.differenceInHours)(r, i) >= 1 ? (t = Math.floor((0, ea.differenceInHours)(r, i)), s = "hour", a = 6e4) : ((0, er.differenceInMinutes)(r, i) >= 1 ? (t = Math.floor((0, er.differenceInMinutes)(r, i)), s = "minute") : (t = Math.floor(n >= 0 ? n : 0), s = "second"), a = 1e3); let [o, { startCountdown: l, stopCountdown: d }] = (0, p.useCountdown)({ countStart: n, countStop: 0, intervalMs: a }); (0, g.useEffect)(() => (l(), () => d()), [l, d]); return { timeLeft: t, unit: s }; }
    function eo(e, t) { let s = new Date(e), a = new Date, r = (0, ei.differenceInSeconds)(s, a), i = { days: 0, hours: 0, minutes: 0, seconds: 0 }, n = Math.max(0, r), o = 1e3; if (r >= 0) {
        (t.includes("day") && (i.days = Math.floor((0, es.differenceInDays)(s, a)), n -= 24 * i.days * 3600, o = 36e5), t.includes("hour") && (i.hours = Math.floor(n / 3600), n -= 3600 * i.hours, o = 6e4), t.includes("minute") && (i.minutes = Math.floor(n / 60), n -= 60 * i.minutes, o = 1e3), t.includes("second") && (i.seconds = Math.floor(n), o = 1e3));
    } let [l, { startCountdown: d, stopCountdown: c }] = (0, p.useCountdown)({ countStart: r, countStop: 0, intervalMs: o }); (0, g.useEffect)(() => (d(), () => c()), [d, c]); return i; }
    e.s(["useGetDetailedTimeLeft", 0, eo, "useGetTimeLeft", 0, en], 87118);
    let el = { name: "clicked_keys_left_unlock_cta", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { keysRemaining: { name: "keys_remaining", type: "integer", required: true }, source: { name: "source", type: "string", required: true } } }, ed = { name: "viewed_keys_left", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { keysRemaining: { name: "keys_remaining", type: "integer", required: true }, source: { name: "source", type: "string", required: true } } };
    var ec = e.i(479651);
    let eu = d.css.raw({ lg: { borderColor: "border.primary", minW: "74px", px: "5", py: "[9px]", "&:active:not([data-disabled]):not([data-loading]), &[data-active]:not([data-disabled]):not([data-loading])": { bg: "bg.alpha", borderColor: "border.hover" }, "&:hover:not([data-disabled]):not([data-loading]), &[data-hover]:not([data-disabled]):not([data-loading])": { borderColor: "border.hover" } }, borderColor: "transparent", isolation: "isolate", paddingLeft: "0", paddingRight: "0", "&:active:not([data-disabled]):not([data-loading]), &[data-active]:not([data-disabled]):not([data-loading])": { bg: "transparent", borderColor: "transparent" }, "&:hover:not([data-disabled]):not([data-loading]), &[data-hover]:not([data-disabled]):not([data-loading])": { borderColor: "transparent" } }), eg = (0, g.forwardRef)(({ color: e, formAction: s, remainingKeys: a, styles: i, ...o }, l) => (0, t.jsx)(r.Button, { ref: l, variant: "secondaryOutline", styles: d.css.raw(eu, i), ...o, children: (0, t.jsxs)(H.HStack, { styles: d.css.raw({ gap: "0", px: { base: "2", lg: "0" } }), children: [(0, t.jsx)(n.Span, { styles: d.css.raw({ textStyle: "heading.md" }), children: a }), (0, t.jsx)(ee, { filled: a > 0 })] }) }));
    eg.displayName = "KeysMenuButton";
    let ep = ({ keysResetAt: e, remainingKeys: s, variant: r }) => { let i, o, l, c, u, p = (0, I.useRouter)(), h = (i = (0, a.useIntl)(), u = -1 !== (c = (l = [(o = eo(e, ["day", "hour", "minute", "second"])).days > 0 ? `${o.days}d` : "", o.hours > 0 ? `${o.hours}h` : "", o.minutes > 0 ? `${o.minutes}m` : ""]).findIndex(e => !!e)) ? l.slice(c, c + 2).join(" ") : o.seconds > 0 ? "1m" : "0m", i.formatMessage({ defaultMessage: "You’ll get two new keys in <emphasis>{time}</emphasis>", id: "0rbXlF" }, { emphasis: et.FormattedBold, time: u })), { openPaywall: x } = (0, ec.usePaywallModal)(), f = "popover" === r ? "keys_icon_popover" : "keys_icon_modal", y = !p.pathname.startsWith("/subscribe"); (0, g.useEffect)(() => { (0, w.track)(ed, { keysRemaining: s, source: f }); }, []); return (0, t.jsxs)(A.VStack, { styles: d.css.raw({ alignItems: "center", gap: "6", w: "full" }), children: [(0, t.jsxs)(A.VStack, { styles: d.css.raw({ alignItems: "center", gap: "4" }), children: [(0, t.jsxs)(H.HStack, { styles: d.css.raw({ gap: "1", justifyContent: "center" }), children: [(0, t.jsx)(n.Span, { styles: d.css.raw({ textStyle: "heading.4xl" }), children: s }), (0, t.jsx)(Y, { filled: s > 0 })] }), (0, t.jsx)(A.VStack, { styles: d.css.raw({ alignItems: "center", gap: "popover" === r ? "2" : "4" }), children: s > 0 ? (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)(_.Heading, { as: "h4", styles: d.css.raw({ textStyle: "heading.md" }), children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "You have {remainingKeys, plural, one {1 key} other {# keys}} left today", values: { remainingKeys: s }, id: "PnjJhR" }) }), (0, t.jsx)(n.Span, { children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Use keys to unlock lessons", id: "BrUxzl" }) })] }) : (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)(_.Heading, { as: "h4", styles: d.css.raw({ textStyle: "heading.md" }), children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "You’re out of keys for today", id: "P8Rym1" }) }), h && (0, t.jsx)(n.Span, { children: h })] }) })] }), y && (0, t.jsx)(P.Button3D, { colorPalette: "iridescent", onClick: () => { (0, w.track)(el, { keysRemaining: s, source: f }); x(); }, shimmer: "animated", styles: d.css.raw({ width: "full" }), children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Unlock all lessons now", id: "JBpHcH" }) })] }); }, eh = ({ keysResetAt: e, remainingKeys: s }) => { let a = (0, g.useRef)(null), [r, i] = (0, g.useState)(false); return (0, t.jsxs)(D.Drawer, { open: r, onOpenChange: i, children: [(0, t.jsx)(eg, { ref: a, remainingKeys: s, onClick: () => i(true) }), (0, t.jsxs)(D.DrawerContent, { children: [(0, t.jsx)(D.DrawerClose, {}), (0, t.jsx)(D.DrawerBody, { children: (0, t.jsx)(B.Center, { styles: d.css.raw({ pb: "6", pt: "14", px: "6" }), children: (0, t.jsx)(ep, { remainingKeys: s, keysResetAt: e, variant: "drawer" }) }) })] })] }); }, ex = d.css.raw({ p: "0", w: "353px" }), em = ({ keysResetAt: e, remainingKeys: s }) => (0, t.jsxs)(U.Popover, { children: [(0, t.jsx)(U.PopoverTrigger, { render: (0, t.jsx)(eg, { remainingKeys: s }) }), (0, t.jsxs)(U.PopoverContent, { side: "top", align: "end", sideOffset: 16, styles: ex, children: [(0, t.jsx)(U.PopoverArrow, {}), (0, t.jsx)(R.Box, { styles: d.css.raw({ px: "5", py: "6" }), children: (0, t.jsx)(ep, { remainingKeys: s, keysResetAt: e, variant: "popover" }) })] })] });
    e.s(["KeysMenu", 0, ({ contentMetering: e }) => (0, p.useMediaQuery)(`(max-width: ${M.breakpointPixels.belowMd}px)`) ? (0, t.jsx)(eh, { remainingKeys: e.quotaRemaining, keysResetAt: e.quotaResetsAt }) : (0, t.jsx)(em, { remainingKeys: e.quotaRemaining, keysResetAt: e.quotaResetsAt })], 332939);
    var ef = e.i(160708), ey = e.i(198833);
    let eb = d.css.raw({ borderColor: "transparent", borderRadius: "full", display: { base: "inline-flex", lg: "none" }, h: "12", minW: "9", pb: "0", pl: "2", pr: "0", pt: "0", w: "9", "&:active:not([data-disabled]):not([data-loading]), &[data-active]:not([data-disabled]):not([data-loading])": { bg: "transparent", borderColor: "transparent" }, "&:hover:not([data-disabled]):not([data-loading]), &[data-hover]:not([data-disabled]):not([data-loading])": { borderColor: "transparent" } }), ev = (0, g.forwardRef)(({ badgeSrc: e, color: s, formAction: a, styles: i, ...n }, o) => (0, t.jsx)(r.Button, { ref: o, type: "button", variant: "secondaryOutline", styles: d.css.raw(eb, i), ...n, children: (0, t.jsx)(ey.Img, { alt: "", draggable: false, src: e, styles: d.css.raw({ boxSize: "7" }) }) }));
    ev.displayName = "LeaguesMenuButton";
    var ew = e.i(31581), ej = e.i(807841), ek = e.i(629992), eC = e.i(463866), eL = e.i(430815), eM = e.i(265454), eS = e.i(890414), eI = e.i(655870);
    let eP = { big: { current: "28", default: "24" }, sheet: { current: "24", default: "20" }, small: { current: "20", default: "16" } }, eD = { 16: d.css.raw({ boxSize: "16", minWidth: "16" }), 20: d.css.raw({ boxSize: "20", minWidth: "20" }), 24: d.css.raw({ boxSize: "24", minWidth: "24" }), 28: d.css.raw({ boxSize: "28", minWidth: "28" }) }, e_ = { 16: F.token.var("spacing.16"), 20: F.token.var("spacing.20"), 24: F.token.var("spacing.24"), 28: F.token.var("spacing.28") }, eR = d.css.raw({ gap: "2", maxWidth: "100%", overflowX: "auto", scrollbarWidth: "none", scrollSnapType: "x mandatory", "&::-webkit-scrollbar": { display: "none", width: "0" } }), eB = d.css.raw({ scrollSnapAlign: "center" }), eH = d.css.raw({ h: "20" }), eA = d.css.raw({ gap: "1.5", h: "24", mt: "-2" }), eU = ({ currentLevel: e, leagues: s, variant: a = "small" }) => { let r = (0, eI.useHasMounted)(), i = (0, g.useRef)(null), { fadeProps: n, fadeStyles: o } = (0, eS.useScrollFadeIndicators)({ orientation: "horizontal", ref: i, surface: "sheet" === a ? "elevated" : "primary" }), l = t => eP[a][e === t.level ? "current" : "default"], c = s.findIndex(t => t.level === e), u = s[0] ? l(s[0]) : eP[a].default; (0, g.useEffect)(() => { let e; r && (e = setTimeout(() => { let e = i.current, t = e?.children[c]; if (e && t) {
        let s = e.children[0], a = t.getBoundingClientRect().x + t.getBoundingClientRect().width / 2 - s.getBoundingClientRect().x;
        e.scroll({ behavior: "smooth", left: a });
    } }, 300)); return () => clearTimeout(e); }, [r, c]); return (0, t.jsx)(R.Box, { styles: [o, d.css.raw({ width: "full" }), "sheet" === a && eH], ...n, children: (0, t.jsx)(H.HStack, { ref: i, styles: [eR, "sheet" === a && eA], style: { paddingInline: `calc(50% - ${e_[u]}/2)` }, children: s.map(e => (0, t.jsx)(ey.Img, { styles: [eD[l(e)], eB], src: e.iconUrl, alt: e.name }, e.level)) }) }); };
    e.s(["LeaguesBadges", 0, eU], 850033);
    var eT = e.i(566661);
    let eF = { name: "lihp_leagues_continue_clicked", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: {} };
    e.s(["lihpLeaguesContinueClicked", 0, eF], 637880);
    var eW = e.i(662055), eV = e.i(599196);
    let eN = `calc(100dvh - ${F.token.var("spacing.16")})`, eE = d.css.raw({ boxShadow: "elevation.base", maxH: eN }), eO = d.css.raw({ display: "flex", flexDirection: "column", minH: "0", pb: "8", pt: "8", px: "5" }), ez = d.css.raw(eO, { pb: "16" }), eZ = d.css.raw({ bg: "bg.active", borderRadius: "full", h: "5px", left: "0", mx: "auto", position: "absolute", right: "0", top: "2", w: "37px" }), eG = d.css.raw({ color: "text.primary", textAlign: "center", textStyle: "heading.md" }), eq = d.css.raw({ color: "text.secondary", textAlign: "center", textStyle: "body.sm" }), eK = d.css.raw(eq, { color: "text.tertiary" }), eQ = ({ currentLeague: e, leagues: s, subtitle: r }) => { let i = (0, a.useIntl)(); return (0, t.jsxs)(A.VStack, { styles: d.css.raw({ borderBottomColor: "border.primary", borderBottomWidth: "1px", gap: "4", pb: "6", width: "full" }), children: [(0, t.jsx)(eU, { currentLevel: e.level, leagues: s, variant: "sheet" }), (0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "1", h: "50px", width: "full" }), children: [(0, t.jsx)(_.Heading, { as: "h2", styles: eG, children: i.formatMessage({ defaultMessage: "{name} League", id: "n4LfcV" }, { name: e.name }) }), (0, t.jsx)(eC.P, { styles: eK, children: r })] })] }); }, e$ = ({ xpToUnlockLeagues: e }) => { let s = (0, a.useIntl)(); return (0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "9", width: "full" }), children: [(0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "4", width: "full" }), children: [(0, t.jsx)(ey.Img, { alt: s.formatMessage({ defaultMessage: "Locked Leagues Badge", id: "FERekH" }), src: ef.default, styles: d.css.raw({ boxSize: "28" }) }), (0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "2", width: "full" }), children: [(0, t.jsx)(_.Heading, { as: "h2", styles: d.css.raw(eG, { textStyle: "heading.lg" }), children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Unlock leagues and let the games begin!", id: "NHkaGx" }) }), (0, t.jsx)(eC.P, { styles: d.css.raw(eq, { textStyle: "body.base" }), children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Go head-to-head with problem solvers around the world in a weekly leaderboard", id: "VcBpkG" }) })] })] }), (0, t.jsx)(r.Button, { disabled: true, variant: "primary", styles: d.css.raw({ width: "full" }), children: e <= 0 || e > 175 ? (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Complete 1 lesson", id: "+PGYKI" }) : (0, t.jsx)(m.FormattedMessage, { defaultMessage: "{xpToUnlockLeagues} of 175 XP earned", id: "2nWek8", values: { xpToUnlockLeagues: 175 - e } }) })] }); }, eY = ({ onContinue: e }) => (0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "10", width: "full" }), children: [(0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "4", width: "full" }), children: [(0, t.jsx)(R.Box, { styles: d.css.raw({ h: "115px", overflow: "hidden", position: "relative", w: "120px" }), children: (0, t.jsx)(ey.Img, { alt: "", src: ew.default, styles: d.css.raw({ h: "134px", left: "-11", maxW: "none", position: "absolute", top: "-3", w: "200px" }) }) }), (0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "2", width: "full" }), children: [(0, t.jsx)(_.Heading, { as: "h2", styles: d.css.raw(eG, { textStyle: "heading.lg" }), children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Welcome to leagues", id: "bTXhEZ" }) }), (0, t.jsx)(eC.P, { styles: d.css.raw(eq, { textStyle: "body.base" }), children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Compete with others in a weekly leaderboard", id: "TFUHw+" }) })] })] }), (0, t.jsx)(P.Button3D, { styles: d.css.raw({ width: "full" }), onClick: e, children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Continue", id: "acrOoz" }) })] }), eX = ({ onContinue: e, results: s }) => (0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "6", width: "full" }), children: [(0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "4", width: "full" }), children: [(0, t.jsx)(ey.Img, { alt: "", src: s.league.iconUrl, styles: d.css.raw({ boxSize: "118px" }) }), (0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "2", width: "full" }), children: [(0, t.jsx)(_.Heading, { as: "h2", styles: d.css.raw(eG, { textStyle: "heading.lg" }), children: s.title }), (0, t.jsx)(eC.P, { styles: d.css.raw(eq, { textStyle: "body.base" }), children: s.subtitle })] })] }), (0, t.jsx)(P.Button3D, { colorPalette: "outline", variant: "secondary", styles: d.css.raw({ width: "full" }), onClick: e, children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Continue", id: "acrOoz" }) })] }), eJ = ({ leagues: e }) => { let { currentLeague: s } = e, a = new Date < new Date(e.currentWeek.joinBy), { timeLeft: r, unit: i } = en(a ? e.currentWeek.joinBy : e.currentWeek.endsAt); return s ? (0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "0", width: "full" }), children: [(0, t.jsx)(eQ, { currentLeague: s, leagues: e.leagues, subtitle: a ? (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Earn XP to join", id: "ATRzz7" }) : (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Closed", id: "Fv1ZSz" }) }), (0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "6", h: "64", justifyContent: "center" }), children: [(0, t.jsx)(ey.Img, { alt: "", src: a ? ej.default : ek.default, styles: a ? d.css.raw({ h: "120px", objectFit: "contain", w: "142px" }) : d.css.raw({ boxSize: "115px", objectFit: "contain" }) }), (0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "1" }), children: [(0, t.jsx)(eC.P, { styles: d.css.raw({ color: "text.secondary", textAlign: "center" }), children: a ? (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Time left to join a league", id: "d44F82" }) : (0, t.jsx)(m.FormattedMessage, { defaultMessage: "Next league starts in", id: "8rMBv7" }) }), (0, t.jsx)(eC.P, { styles: d.css.raw({ color: a ? "text.primary" : "text.link", fontWeight: "bold", textAlign: "center" }), children: (0, t.jsx)(m.FormattedMessage, { defaultMessage: "{timeLeft} {timeLeft, plural, =1 {{unit}} other {{unit}s}}", id: "fIt2L4", values: { timeLeft: r, unit: i } }) })] })] })] }) : null; }, e1 = ({ leagues: e, state: s }) => { let r = (0, a.useIntl)(), { timeLeft: i, unit: n } = en(e.currentWeek.endsAt), o = (0, g.useMemo)(() => (0, eT.buildCompetitorsWithMe)(e.leaderboard, e.player.uuid), [e.leaderboard, e.player.uuid]), { currentLeague: l } = e; if (!l)
        return null; let c = e.lowestRankToPromote > 0 ? r.formatMessage({ defaultMessage: "Top {lowestRankToPromote} advance · {timeLeft} {timeLeft, plural, =1 {{unit}} other {{unit}s}} left", id: "K4yQjq" }, { lowestRankToPromote: e.lowestRankToPromote, timeLeft: i, unit: n }) : r.formatMessage({ defaultMessage: "{timeLeft} {timeLeft, plural, =1 {{unit}} other {{unit}s}} left", id: "MyVemH" }, { timeLeft: i, unit: n }); return (0, t.jsxs)(A.VStack, { styles: d.css.raw({ gap: "0", minH: "0", width: "full" }), children: [(0, t.jsx)(eQ, { currentLeague: l, leagues: e.leagues, subtitle: c }), (0, t.jsx)(eM.Leaderboard, { competitors: o, firstRankToDropBack: e.maxPlayers + 1, hideScrollbar: true, lastRankToAdvance: 0, leaderboardHeight: "joined" === s ? "308px" : "278px", maxPlayers: e.maxPlayers, maxRowWidth: "100%" })] }); }, e0 = ({ isOpen: e, leagues: s, onClose: r }) => { let i, n = (0, a.useIntl)(), [o, l] = (0, g.useState)(false), [d, c] = (0, g.useState)(false), u = (e, t) => (function (e, t = new Date) { switch (e?.__typename) {
        case "LeaguesLocked": return "locked";
        case "LeaguesActive":
            if (!e.welcomeToLeaguesDismissed)
                return "welcome";
            if (e.previousCohortResults)
                return "new-week";
            if (!e.currentLeague)
                return "unavailable";
            return e.advancementState === eL.AdvancementStates.JoinedLeagues ? "joined" : "active";
        case "LeaguesInactive":
            if (!e.welcomeToLeaguesDismissed)
                return "welcome";
            if (e.previousCohortResults)
                return "new-week";
            if (!e.currentLeague)
                return "unavailable";
            return t < new Date(e.currentWeek.joinBy) ? "inactive-join" : "inactive-downtime";
        default: return "unavailable";
    } })("LeaguesActive" === s.__typename || "LeaguesInactive" === s.__typename ? { ...s, previousCohortResults: t ? null : s.previousCohortResults, welcomeToLeaguesDismissed: e || s.welcomeToLeaguesDismissed } : s), p = u(o, d), h = "LeaguesActive" === s.__typename || "LeaguesInactive" === s.__typename ? s : null, x = h?.previousCohortResults, m = "LeaguesActive" === s.__typename ? s : null; switch (p) {
        case "locked":
            i = (0, t.jsx)(e$, { xpToUnlockLeagues: "LeaguesLocked" === s.__typename ? s.xpToUnlockLeagues : 175 });
            break;
        case "welcome":
            i = (0, t.jsx)(eY, { onContinue: () => { (0, eV.postViewedWelcomeToLeagues)(); l(true); (0, w.track)(eF, {}); if ("unavailable" === u(true, d)) {
                    r();
                } } });
            break;
        case "new-week":
            if (!x) {
                i = null;
                break;
            }
            i = (0, t.jsx)(eX, { onContinue: () => { (0, eW.postViewedLeaguesPreviousWeekResults)(); c(true); (0, w.track)(eF, {}); if ("unavailable" === u(o, true)) {
                    r();
                } }, results: x });
            break;
        case "inactive-join":
        case "inactive-downtime":
            i = h ? (0, t.jsx)(eJ, { leagues: h }) : null;
            break;
        case "active":
        case "joined":
            i = m ? (0, t.jsx)(e1, { leagues: m, state: p }) : null;
            break;
        case "unavailable": i = null;
    } return (0, t.jsx)(D.Drawer, { open: e && null != i, onOpenChange: e => { e || r(); }, children: (0, t.jsxs)(D.DrawerContent, { "aria-label": n.formatMessage({ defaultMessage: "Leagues", id: "qw1UlR" }), styles: eE, children: [("active" === p || "joined" === p) && (0, t.jsx)(R.Box, { "aria-hidden": true, styles: eZ }), (0, t.jsx)(D.DrawerBody, { styles: "inactive-downtime" === p || "inactive-join" === p ? ez : eO, children: i })] }) }); };
    var e3 = e.i(437256), e2 = e.i(531384);
    e.i(471001);
    e.i(893033);
    e.i(955992);
    let e5 = {}, e6 = e3.gql `
    query GetLeaguesHeader {
  leagues {
    __typename
    ... on LeaguesActive {
      currentLeague {
        iconUrl
        level
        name
      }
    }
    ... on LeaguesInactive {
      currentLeague {
        iconUrl
        level
        name
      }
    }
    ... on LeaguesLocked {
      xpToUnlockLeagues
    }
  }
}
    `, e8 = e3.gql `
    fragment MobileLeaguesData on LeaguesLockedLeaguesInactiveLeaguesActive {
  __typename
  ... on LeaguesLocked {
    xpToUnlockLeagues
  }
  ... on LeaguesInactive {
    advancementMessage
    advancementTitle
    currentLeague {
      name
      iconUrl
      level
    }
    currentWeek {
      joinBy
      endsAt
      startedAt
    }
    leagues {
      iconUrl
      level
      name
    }
    previousCohortResults {
      league {
        iconUrl
        level
        name
      }
      subtitle
      title
      status
    }
    welcomeToLeaguesDismissed
  }
  ... on LeaguesActive {
    advancementState
    advancementMessage
    advancementTitle
    highestRankToDemote
    currentWeek {
      endsAt
      joinBy
      startedAt
    }
    currentLeague {
      level
      iconUrl
      name
    }
    leagues {
      iconUrl
      level
      name
    }
    lowestRankToPromote
    maxPlayers
    player {
      uuid
      rank
      avatarColor
    }
    leaderboard {
      name
      rank
      uuid
      activeCohortXp
      avatarColor
    }
    previousCohortResults {
      league {
        iconUrl
        level
        name
      }
      subtitle
      title
      status
    }
    welcomeToLeaguesDismissed
  }
}
    `;
    e.s(["MobileLeaguesDataFragmentDoc", 0, e8], 488532);
    let e7 = {}, e4 = e3.gql `
    query GetMobileLeagues {
  leagues {
    ...MobileLeaguesData
  }
}
    ${e8}`;
    var e9 = e.i(455854), te = e.i(45991), tt = e.i(581068);
    e.s(["LeaguesMenu", 0, () => { var e, s; let r, i, n = (0, a.useIntl)(), o = (0, I.useRouter)(), l = (0, p.useMediaQuery)(`(max-width: ${M.breakpointPixels.belowLg}px)`), [d, u] = (0, g.useState)(false), [h, x] = (0, g.useState)(false), { isLoading: m, variant: f } = (0, e9.useExperiment)(te.EXPERIMENTS.enable_individual_dashboard), y = l && !m && f?.value === "on", b = l && o.isReady && "true" === o.query[c.LEAGUES_QUERY_PARAM], v = y && d || b, { data: w } = (e = { skip: !y }, r = { ...e5, ...e }, e2.useQuery(e6, r)), { data: j } = (s = { skip: !h }, i = { ...e7, ...s }, e2.useQuery(e4, i)), k = function (e) { switch (e?.__typename) {
            case "LeaguesLocked": return ef.default;
            case "LeaguesActive":
            case "LeaguesInactive": return e.currentLeague?.iconUrl ?? null;
            default: return null;
        } }(w?.leagues), C = y && null != k, L = v && j?.leagues != null; (0, g.useEffect)(() => { if (v) {
            x(true);
        } }, [v]); return (0, t.jsxs)(t.Fragment, { children: [C && (0, t.jsx)(ev, { "aria-expanded": L, "aria-haspopup": "dialog", "aria-label": n.formatMessage({ defaultMessage: "Leagues", id: "qw1UlR" }), badgeSrc: k, onClick: () => u(true) }), j?.leagues && (0, t.jsx)(e0, { isOpen: L, leagues: j.leagues, onClose: () => { u(false); if (b) {
                        o.replace({ pathname: o.pathname, query: (0, tt.deleteSearchParam)(o.query, c.LEAGUES_QUERY_PARAM) }, undefined, { shallow: true });
                    } } })] }); }], 573968);
};
