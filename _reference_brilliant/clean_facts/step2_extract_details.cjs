const fs = require('fs');
const path = require('path');

const tempDir = 'C:/Users/itsad/AppData/Local/Temp/kilo';
const outDir = path.join(tempDir, 'step2_work');
fs.mkdirSync(outDir, { recursive: true });

// Helper to wrap long lines cleanly for inspection
function prettyWrapJs(code) {
  // Format minified JS lightly by breaking after semicolons and braces where reasonable
  return code;
}

// 1. Inspect section headers in task2_apk_graphql.txt, task2_db_rest.txt, task3_facts.txt
function extractSectionIndex(filePath) {
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  const headers = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^(===|---|###|\/\/ ===|FILE:|## )/.test(l) || l.includes('org/brilliant/android/')) {
      if (l.length < 180) {
        headers.push({ line: i + 1, text: l });
      }
    }
  }
  return { totalLines: lines.length, headerCount: headers.length, headers };
}

const idxApkGql = extractSectionIndex(path.join(tempDir, 'clean_facts/task2_apk_graphql.txt'));
const idxDbRest = extractSectionIndex(path.join(tempDir, 'clean_facts/task2_db_rest.txt'));
const idxTask3 = extractSectionIndex(path.join(tempDir, 'clean_facts/task3_facts.txt'));

fs.writeFileSync(
  path.join(outDir, 'section_indexes.json'),
  JSON.stringify(
    {
      apkGql: { totalLines: idxApkGql.totalLines, headers: idxApkGql.headers },
      dbRest: { totalLines: idxDbRest.totalLines, headerCount: idxDbRest.headerCount, headers: idxDbRest.headers },
      task3: { totalLines: idxTask3.totalLines, headerCount: idxTask3.headerCount, headers: idxTask3.headers },
    },
    null,
    2
  )
);

// 2. Pretty-format mod_511452.js and find all modules it imports in scratch/unpacked_web
const unpackedWebDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_web';
const mod511452Raw = fs.readFileSync(path.join(unpackedWebDir, '0vv1eopc-_jyg__mod_511452.js'), 'utf8');

// Simple JS beautifier using TypeScript compiler printer!
const ts = require('D:/all-antigravity/projects/brilliant-clone/node_modules/typescript');
function formatJsWithTs(sourceText, fileName = 'mod.js') {
  const sf = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });
  return printer.printFile(sf);
}

const mod511452Formatted = formatJsWithTs(mod511452Raw, 'mod_511452.js');
fs.writeFileSync(path.join(outDir, 'mod_511452_pretty.js'), mod511452Formatted);

// Find imported webpack module IDs in mod_511452
const importedIds = [...new Set([...mod511452Raw.matchAll(/\b\w+\((\d{4,6})\)/g)].map((m) => m[1]))];
const webFiles = fs.readdirSync(unpackedWebDir);
const relatedWebMods = {};
for (const id of importedIds) {
  const matches = webFiles.filter((f) => f.endsWith(`__mod_${id}.js`));
  relatedWebMods[id] = matches;
  if (matches.length > 0) {
    // Prefer 0vv1eopc-_jyg chunk if present
    const chosen = matches.find((f) => f.startsWith('0vv1eopc-_jyg')) || matches[0];
    const raw = fs.readFileSync(path.join(unpackedWebDir, chosen), 'utf8');
    if (raw.length < 60000) {
      fs.writeFileSync(path.join(outDir, `koji_dep_${id}.js`), formatJsWithTs(raw, chosen));
    }
  }
}

// Also search unpackedWebDir for any other "/smarts/" or REST fetch endpoints!
const smartsHits = [];
for (const f of webFiles) {
  if (!f.endsWith('.js')) continue;
  const raw = fs.readFileSync(path.join(unpackedWebDir, f), 'utf8');
  if (raw.includes('/smarts/') || raw.includes('/api/v')) {
    const matches = [...raw.matchAll(/["'`](\/(?:smarts|api)\/[^"'`\s]+)["'`]/g)].map((m) => m[1]);
    if (matches.length > 0) {
      smartsHits.push({ file: f, bytes: raw.length, endpoints: [...new Set(matches)] });
    }
  }
}
fs.writeFileSync(path.join(outDir, 'web_rest_endpoints.json'), JSON.stringify({ importedIds, relatedWebMods, smartsHits }, null, 2));

// 3. Pretty-print course_search_app_all.js and check unpacked_search app modules
const searchDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_search';
const searchAppSummary = [];
for (const f of fs.readdirSync(searchDir).filter((x) => x.endsWith('.js')).sort()) {
  const raw = fs.readFileSync(path.join(searchDir, f), 'utf8');
  const isApp =
    raw.includes('initialData') ||
    raw.includes('brilliant-') ||
    raw.includes('CourseSearch') ||
    raw.includes('QuizSearch') ||
    raw.includes('FancyBridge') ||
    raw.includes('algolia') ||
    raw.includes('suggestedQueries') ||
    ['mod_014.js', 'mod_026.js', 'mod_065.js', 'mod_083.js'].includes(f);
  if (isApp && raw.length < 50000) {
    const pretty = formatJsWithTs(raw, f);
    fs.writeFileSync(path.join(outDir, `search_${f}`), pretty);
    searchAppSummary.push({ file: f, rawBytes: raw.length, prettyLines: pretty.split('\n').length });
  }
}
fs.writeFileSync(path.join(outDir, 'search_app_mods.json'), JSON.stringify(searchAppSummary, null, 2));

console.log('Done extracting details:', {
  apkGqlLines: idxApkGql.totalLines,
  dbRestHeaders: idxDbRest.headerCount,
  task3Headers: idxTask3.headerCount,
  mod511452Lines: mod511452Formatted.split('\n').length,
  kojiImportedIds: importedIds,
  smartsHitFiles: smartsHits.length,
  searchAppMods: searchAppSummary.length,
});
