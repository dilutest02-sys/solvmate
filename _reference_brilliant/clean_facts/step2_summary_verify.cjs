const fs = require('fs');
const path = require('path');

const tempDir = 'C:\\Users\\itsad\\AppData\\Local\\Temp\\kilo';
const step2Dir = path.join(tempDir, 'step2_work');
const exactDir = path.join(tempDir, 'exact_extract');

// 1. Extract all Vue template strings / field accesses from course-search.bundle.js
const bundlePath = 'D:\\all-antigravity\\projects\\REA\\artifacts\\apk_decompiled\\resources\\assets\\js\\course-search.bundle.js';
let bundleSrc = '';
if (fs.existsSync(bundlePath)) {
  bundleSrc = fs.readFileSync(bundlePath, 'utf8');
}
// Find all property accesses on e.course, e.quiz, e.group, _highlightResult, initialData, etc.
const propMatches = new Set();
const re = /\b(?:course|quiz|group|initialData|_highlightResult)\.[a-zA-Z0-9_$.]+/g;
let m;
while ((m = re.exec(bundleSrc)) !== null) {
  propMatches.add(m[0]);
}
// Also extract render modules from unpacked search modules if present, or regex data-v-* blocks from bundleSrc
const dataVBlocks = [];
const dvRe = /data-v-[0-9a-f]{8}/g;
const seenPos = new Set();
while ((m = dvRe.exec(bundleSrc)) !== null) {
  const start = Math.max(0, m.index - 150);
  const bucket = Math.floor(start / 500);
  if (!seenPos.has(bucket)) {
    seenPos.add(bucket);
    dataVBlocks.push(bundleSrc.slice(start, Math.min(bundleSrc.length, m.index + 2400)));
  }
}

// 2. Summarize all 49 GraphQL docs
const gqlAll = JSON.parse(fs.readFileSync(path.join(exactDir, 'all_web_graphql.json'), 'utf8'));
// Check structure of all_web_graphql.json
const gqlSummary = {
  type: Array.isArray(gqlAll) ? 'array' : typeof gqlAll,
  keys: Array.isArray(gqlAll) ? gqlAll.length : Object.keys(gqlAll),
};

// 3. Summarize all_parsed_dtos_exact.json
const dtosAll = JSON.parse(fs.readFileSync(path.join(step2Dir, 'all_parsed_dtos_exact.json'), 'utf8'));

// 4. Summarize Koji / smarts / web_all_api_callers
const smartsAll = fs.existsSync(path.join(step2Dir, 'smarts_all_web.json'))
  ? JSON.parse(fs.readFileSync(path.join(step2Dir, 'smarts_all_web.json'), 'utf8'))
  : null;
const kojiCallers = fs.existsSync(path.join(step2Dir, 'koji_url_callers.json'))
  ? JSON.parse(fs.readFileSync(path.join(step2Dir, 'koji_url_callers.json'), 'utf8'))
  : null;
const webApiCallers = fs.existsSync(path.join(step2Dir, 'web_all_api_callers.json'))
  ? JSON.parse(fs.readFileSync(path.join(step2Dir, 'web_all_api_callers.json'), 'utf8'))
  : null;
const ssrTypes = fs.existsSync(path.join(step2Dir, 'ssr_graphql_typenames.json'))
  ? JSON.parse(fs.readFileSync(path.join(step2Dir, 'ssr_graphql_typenames.json'), 'utf8'))
  : null;

const out = {
  searchProps: [...propMatches].sort(),
  dataVBlocksCount: dataVBlocks.length,
  gqlSummary,
  dtosType: Array.isArray(dtosAll) ? `array(${dtosAll.length})` : Object.keys(dtosAll),
  smartsKeys: smartsAll ? (Array.isArray(smartsAll) ? `array(${smartsAll.length})` : Object.keys(smartsAll)) : null,
  kojiCallersKeys: kojiCallers ? (Array.isArray(kojiCallers) ? `array(${kojiCallers.length})` : Object.keys(kojiCallers)) : null,
  webApiCallersKeys: webApiCallers ? (Array.isArray(webApiCallers) ? `array(${webApiCallers.length})` : Object.keys(webApiCallers)) : null,
  ssrTypesKeys: ssrTypes ? Object.keys(ssrTypes) : null,
};

fs.writeFileSync(path.join(step2Dir, 'digest_meta.json'), JSON.stringify({ out, dataVBlocks }, null, 2));

// Write formatted GraphQL documents file
let gqlTxt = '';
const gqlItems = Array.isArray(gqlAll) ? gqlAll : (gqlAll.documents || gqlAll.operations || Object.values(gqlAll));
gqlTxt += `Total items: ${gqlItems.length}\n\n`;
gqlItems.forEach((item, idx) => {
  gqlTxt += `=== GQL #${idx + 1} ===\n${JSON.stringify(item, null, 2)}\n\n`;
});
fs.writeFileSync(path.join(step2Dir, 'digest_gql_full.txt'), gqlTxt);

// Write formatted DTOs file
fs.writeFileSync(path.join(step2Dir, 'digest_dtos_full.txt'), JSON.stringify(dtosAll, null, 2));

// Write formatted Koji & Web REST callers file
fs.writeFileSync(
  path.join(step2Dir, 'digest_koji_and_web_rest.txt'),
  JSON.stringify({ smartsAll, kojiCallers, webApiCallers, ssrTypes }, null, 2)
);

console.log('Done:', JSON.stringify(out));
