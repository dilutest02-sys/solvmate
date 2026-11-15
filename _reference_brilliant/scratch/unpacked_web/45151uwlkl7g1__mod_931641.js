// Chunk: 45151uwlkl7g1.js
// Module IDs: 931641
const moduleFactory = e => {
    "use strict";
    e.s(["default", 0, function ({ quality: e, src: t, width: r }) { let i = []; if (t || i.push("src"), r || i.push("width"), i.length > 0)
            throw Error(`Cloudflare image loader requires ${i.join(", ")} to be provided. Make sure you pass them as props to the \`next/image\` component. Received: ${JSON.stringify({ quality: e, src: t, width: r })}`); if (t.startsWith("//"))
            throw Error(`Failed to parse src "${t}" on \`cloudflare-image-loader.ts\`, protocol-relative URL (//) must be changed to an absolute URL (http:// or https://)`); if (!t.startsWith("/"))
            try {
                new URL(t);
            }
            catch {
                throw Error(`Failed to parse src "${t}" on \`cloudflare-image-loader.ts\`, if using relative image it must start with a leading slash "/" or be an absolute URL (http:// or https://)`);
            } let o = [`width=${r}`, `quality=${e || 75}`, "format=auto"]; return `/cdn-cgi/image/${o.join(",")}${t}`; }]);
};
