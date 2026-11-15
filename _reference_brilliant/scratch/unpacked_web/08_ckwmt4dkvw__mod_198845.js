// Chunk: 08_ckwmt4dkvw.js
// Module IDs: 198845, 788747, 777527
const moduleFactory = e => {
    "use strict";
    e.s(["safeUnref", 0, function (e) { "object" == typeof e && "function" == typeof e.unref && e.unref(); return e; }], 198845);
    let t = ["forwarded", "-ip", "remote-", "via", "-user"];
    e.s(["FILTERED_VALUE", 0, "[Filtered]", "PII_HEADER_SNIPPETS", 0, t, "SENSITIVE_COOKIE_NAME_SNIPPETS", 0, [".sid", "sessid", "remember", "oidc", "pkce", "nonce", "__secure-", "__host-", "awsalb", "awselb", "akamai", "__stripe", "cognito", "firebase", "supabase", "sb-", "mfa", "2fa"], "SENSITIVE_KEY_SNIPPETS", 0, ["auth", "token", "secret", "session", "password", "passwd", "pwd", "key", "jwt", "bearer", "sso", "saml", "csrf", "xsrf", "credentials", "sid", "identity", "set-cookie", "cookie"]], 788747);
    e.s(["defaultPiiToCollectionOptions", 0, function (e) { return true === e ? { userInfo: true, cookies: true, httpHeaders: { request: true, response: true }, httpBodies: ["incomingRequest", "outgoingRequest", "incomingResponse", "outgoingResponse"], urlQueryParams: true, graphQL: { document: true, variables: true }, genAI: { inputs: true, outputs: true }, databaseQueryData: true, stackFrameVariables: true, frameContextLines: 7 } : { userInfo: false, cookies: { deny: t }, httpHeaders: { request: { deny: t }, response: { deny: t } }, httpBodies: [], urlQueryParams: { deny: t }, graphQL: { document: true, variables: true }, genAI: { inputs: false, outputs: false }, databaseQueryData: false, stackFrameVariables: true, frameContextLines: 7 }; }], 777527);
};
