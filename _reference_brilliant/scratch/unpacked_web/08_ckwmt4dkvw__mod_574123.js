// Chunk: 08_ckwmt4dkvw.js
// Module IDs: 574123
const moduleFactory = e => {
    "use strict";
    e.s(["stringToClient", 0, function (e) { let t = e.toLowerCase().replace(/_/g, "-"); switch (t) {
            case "android-native":
            case "ios-native":
            case "mobile-browser":
            case "desktop-browser": return t;
            default: return "desktop-browser";
        } }]);
};
