// Chunk: 2nhr9b7bzdw-n.js
// Module IDs: 62424
const moduleFactory = e => {
    "use strict";
    e.i(265240);
    let t = e => "" === e ? {} : e.split(";").map(e => { let t = e.indexOf("="); return -1 === t ? [e, ""] : [e.slice(0, t), e.slice(t + 1)]; }).reduce((e, [t, r]) => ({ ...e, [decodeURIComponent(t.trim())]: decodeURIComponent(r.trim()) }), {});
    e.s(["cookieTableFromString", 0, t, "getCsrfToken", 0, () => ("u" > typeof document ? t(document.cookie) : {}).csrftoken]);
};
