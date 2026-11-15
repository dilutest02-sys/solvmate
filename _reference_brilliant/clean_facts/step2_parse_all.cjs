const fs = require('fs');
const path = require('path');

const tempDir = 'C:/Users/itsad/AppData/Local/Temp/kilo';
const outDir = path.join(tempDir, 'step2_work');

// Multi-line JS formatter that inserts line breaks on `,`, `{`, `}`, `;` outside strings
function readableJs(src) {
  let out = '';
  let indent = 0;
  let inStr = null;
  let escaped = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === inStr) {
        inStr = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch;
      out += ch;
      continue;
    }
    if (ch === '{') {
      indent++;
      out += '{\n' + '  '.repeat(indent);
    } else if (ch === '}') {
      indent = Math.max(0, indent - 1);
      out += '\n' + '  '.repeat(indent) + '}';
    } else if (ch === ';') {
      out += ';\n' + '  '.repeat(indent);
    } else if (ch === ',' && indent > 0) {
      out += ',\n' + '  '.repeat(indent);
    } else {
      out += ch;
    }
  }
  return out;
}

// 1. Format mod_511452.js and its Koji/REST dependencies into readable multi-line files
const unpackedWebDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_web';
const mod511452 = fs.readFileSync(path.join(unpackedWebDir, '0vv1eopc-_jyg__mod_511452.js'), 'utf8');
fs.writeFileSync(path.join(outDir, 'mod_511452_multiline.js'), readableJs(mod511452));

for (const depId of ['425594', '305826', '430815', '571587', '919038', '581068']) {
  const files = fs.readdirSync(unpackedWebDir).filter((f) => f.endsWith(`__mod_${depId}.js`));
  if (files.length > 0) {
    const chosen = files.find((f) => f.startsWith('0vv1eopc-_jyg')) || files[0];
    const raw = fs.readFileSync(path.join(unpackedWebDir, chosen), 'utf8');
    fs.writeFileSync(path.join(outDir, `dep_${depId}_multiline.js`), readableJs(raw));
  }
}

// Also search ALL unpacked_web files for `smarts` (case-insensitive) to be 100% sure where `/smarts/*` lives!
const smartsAll = [];
for (const f of fs.readdirSync(unpackedWebDir)) {
  if (!f.endsWith('.js')) continue;
  const raw = fs.readFileSync(path.join(unpackedWebDir, f), 'utf8');
  if (raw.toLowerCase().includes('smarts')) {
    const snippets = [];
    let idx = 0;
    const lower = raw.toLowerCase();
    while ((idx = lower.indexOf('smarts', idx)) !== -1) {
      snippets.push(raw.slice(Math.max(0, idx - 80), Math.min(raw.length, idx + 140)));
      idx += 6;
    }
    smartsAll.push({ file: f, bytes: raw.length, count: snippets.length, snippets: snippets.slice(0, 10) });
  }
}
fs.writeFileSync(path.join(outDir, 'smarts_all_web.json'), JSON.stringify(smartsAll, null, 2));

// 2. Extract lines 457..7047 of clean_facts/task2_db_rest.txt (all org/brilliant/android/api/**)
const dbRestLines = fs.readFileSync(path.join(tempDir, 'clean_facts/task2_db_rest.txt'), 'utf8').split(/\r?\n/);
const apiJavaLines = dbRestLines.slice(456, 7047);
fs.writeFileSync(path.join(outDir, 'android_api_java.txt'), apiJavaLines.join('\n'));

// Also check clean_facts/task4_facts.txt and task1_facts.txt for any Retrofit (@GET/@POST), Apollo (f7.q / X-APOLLO), or smarts references!
function scanFactFile(name) {
  const text = fs.readFileSync(path.join(tempDir, 'clean_facts', name), 'utf8');
  const lines = text.split(/\r?\n/);
  const headers = [];
  const retrofitAnnotations = [];
  const gqlStrings = [];
  let currentHeader = '';
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith('===')) {
      currentHeader = l;
      headers.push({ line: i + 1, header: l });
    }
    if (/@(fi\.|retrofit2\.http\.)?(GET|POST|PUT|DELETE|PATCH|HTTP)\b|@(o|f|p|b)\("/.test(l)) {
      retrofitAnnotations.push({ line: i + 1, header: currentHeader, text: l.trim().slice(0, 120) });
    }
    if (/\b(query|mutation|subscription)\s+[A-Z]\w+/.test(l) || l.includes('X-APOLLO-OPERATION')) {
      gqlStrings.push({ line: i + 1, header: currentHeader, text: l.trim().slice(0, 140) });
    }
  }
  return { name, totalLines: lines.length, headerCount: headers.length, headers: headers.slice(0, 80), retrofitAnnotations, gqlStrings };
}

const scan4 = scanFactFile('task4_facts.txt');
const scan1 = scanFactFile('task1_facts.txt');
const scan2 = scanFactFile('task2_db_rest.txt');
fs.writeFileSync(path.join(outDir, 'fact_scans.json'), JSON.stringify({ scan1, scan2, scan4 }, null, 2));

// 3. Classify ALL 122 modules of scratch/unpacked_search so we don't miss a single app module!
const searchDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_search';
const allSearchModCatalog = [];
for (const f of fs.readdirSync(searchDir).filter((x) => x.endsWith('.js')).sort()) {
  const raw = fs.readFileSync(path.join(searchDir, f), 'utf8');
  // Check if core-js, vue runtime, algoliasearch vendor, or app module
  let kind = 'other';
  if (raw.includes('core-js') || raw.includes('Object.defineProperty') && raw.length < 2000 && /n\(\d+\)/.test(raw) && !raw.includes('__esModule')) {
    kind = 'polyfill_or_helper';
  }
  if (raw.includes('__esModule') || raw.includes('_vm._c') || raw.includes('staticRenderFns')) {
    kind = 'app_or_vue_sfc';
  }
  allSearchModCatalog.push({
    f,
    bytes: raw.length,
    kind,
    sample: raw.replace(/\s+/g, ' ').slice(0, 140),
  });
}
fs.writeFileSync(path.join(outDir, 'all_search_catalog.json'), JSON.stringify(allSearchModCatalog, null, 2));

// Dump all `app_or_vue_sfc` modules (< 30000 bytes) into a single readable multiline file
const appSearchConcat = [];
for (const item of allSearchModCatalog) {
  if (item.kind === 'app_or_vue_sfc' && item.bytes < 30000) {
    const raw = fs.readFileSync(path.join(searchDir, item.f), 'utf8');
    appSearchConcat.push(`// ==========================================\n// ${item.f} (${item.bytes} bytes)\n// ==========================================\n` + readableJs(raw));
  }
}
fs.writeFileSync(path.join(outDir, 'search_all_app_multiline.js'), appSearchConcat.join('\n\n'));

console.log('Parsed all:', {
  mod511452MultilineLines: fs.readFileSync(path.join(outDir, 'mod_511452_multiline.js'), 'utf8').split('\n').length,
  smartsWebFiles: smartsAll.map((s) => ({ file: s.file, count: s.count })),
  androidApiLines: apiJavaLines.length,
  appSearchMods: appSearchConcat.length,
  appSearchLines: fs.readFileSync(path.join(outDir, 'search_all_app_multiline.js'), 'utf8').split('\n').length,
});
