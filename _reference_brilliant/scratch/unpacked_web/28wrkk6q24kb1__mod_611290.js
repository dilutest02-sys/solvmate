// Chunk: 28wrkk6q24kb1.js
// Module IDs: 611290
const moduleFactory = e => {
    "use strict";
    var t = e.i(62424);
    e.s(["postData", 0, (e, r = {}) => { let { headers: n = {}, ...a } = r; return fetch(e, { headers: { ...{ "X-CSRFToken": (0, t.getCsrfToken)(), "X-Requested-With": "XMLHttpRequest" }, ...n }, method: "POST", ...a }); }]);
};
