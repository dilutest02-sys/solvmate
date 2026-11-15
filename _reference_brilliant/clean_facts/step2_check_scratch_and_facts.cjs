const fs = require('fs');
const path = require('path');

const tempDir = 'C:/Users/itsad/AppData/Local/Temp/kilo';
const outDir = path.join(tempDir, 'step2_work');
const unpackedWebDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_web';
const ssrDir = 'D:/all-antigravity/projects/REA/scratch/ssr_payloads';

function readableJs(src) {
  let out = '';
  let indent = 0;
  let inStr = null;
  let escaped = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      out += ch;
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === inStr) inStr = null;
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

// 1. Find all modules in scratch/unpacked_web importing 511452 or mentioning narrate / AskKoji / tutor / chat / smarts
const importers511452 = [];
const kojiApiMods = [];
for (const f of fs.readdirSync(unpackedWebDir)) {
  if (!f.endsWith('.js')) continue;
  const raw = fs.readFileSync(path.join(unpackedWebDir, f), 'utf8');
  if (raw.includes('511452') && !f.endsWith('__mod_511452.js')) {
    // Extract lines/snippets around 511452 usage
    const varMatch = raw.match(/(\w+)\s*=\s*\w+\.i\(511452\)/);
    let usedProps = [];
    if (varMatch) {
      const v = varMatch[1];
      const re = new RegExp(`\\b${v}\\.([A-Za-z0-9_$]+)`, 'g');
      usedProps = [...new Set([...raw.matchAll(re)].map((m) => m[1]))];
    }
    importers511452.push({ file: f, bytes: raw.length, usedProps });
  }
  if (
    raw.includes('NARRATE') ||
    raw.includes('CHAT_URL') ||
    raw.includes('CONTENT_ROUTER') ||
    raw.includes('NUX_ROUTER') ||
    raw.includes('NUX_SAVED') ||
    raw.includes('EventSource') ||
    raw.includes('text/event-stream') ||
    (raw.includes('AskKoji') && raw.includes('fetch'))
  ) {
    kojiApiMods.push({ file: f, bytes: raw.length });
    if (raw.length < 80000) {
      fs.writeFileSync(path.join(outDir, `koji_api_${f}`), readableJs(raw));
    }
  }
}
fs.writeFileSync(
  path.join(outDir, 'importers_511452.json'),
  JSON.stringify({ importers511452, kojiApiMods }, null, 2)
);

// 2. Scan clean_facts/task2_db_rest.txt and clean_facts/task4_facts.txt for all REST service usages (f27214j / qj.) and URLs
function findRestCalls(factPath) {
  const lines = fs.readFileSync(factPath, 'utf8').split(/\r?\n/);
  const hits = [];
  let header = '';
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('===')) header = lines[i];
    if (
      lines[i].includes('f27214j') ||
      /\bqj\.[a-i]\b/.test(lines[i]) ||
      /https?:\/\/[^"]*brilliant\.org[^"]*/.test(lines[i]) ||
      /["']\/api\/[^"']+["']/.test(lines[i])
    ) {
      const ctx = lines.slice(Math.max(0, i - 3), Math.min(lines.length, i + 6)).join('\n');
      hits.push({ line: i + 1, header, match: lines[i].trim(), ctx });
    }
  }
  return hits;
}

const restHits2 = findRestCalls(path.join(tempDir, 'clean_facts/task2_db_rest.txt'));
const restHits4 = findRestCalls(path.join(tempDir, 'clean_facts/task4_facts.txt'));
fs.writeFileSync(path.join(outDir, 'rest_usage_hits.json'), JSON.stringify({ restHits2, restHits4 }, null, 2));

// 3. Parse every DTO class in android_api_java.txt (responses/*, bodies/*, exceptions/*) into a concise structural report
const apiJava = fs.readFileSync(path.join(outDir, 'android_api_java.txt'), 'utf8');
const classBlocks = apiJava.split(/^=== API JAVA: /m).slice(1);
const dtoCatalog = [];
for (const block of classBlocks) {
  const nl = block.indexOf('\n');
  const fileHeader = block.slice(0, nl).replace(/ ===$/, '').trim();
  const body = block.slice(nl + 1);
  const compiledFrom = (body.match(/compiled from:\s*([^\s*]+)/) || [])[1] || '';
  // Find @tf.b / @SerializedName or kotlinx descriptor m("...", ...) or fields + toString
  const serialNames = [...body.matchAll(/@[a-z.]+\("([^"]+)"\)\s*(?:public|private|final|\s)+([\w.<>?, \[\]]+)\s+(\w+);/g)].map(
    (m) => ({ jsonName: m[1], javaType: m[2].trim(), fieldVar: m[3] })
  );
  const ktxFields = [...body.matchAll(/\.m\("([^"]+)",\s*(true|false)\)/g)].map((m) => ({
    name: m[1],
    optional: m[2] === 'true',
  }));
  const publicFields = [...body.matchAll(/public final ([\w.<>?, \[\]]+)\s+(\w+);/g)].map((m) => ({
    javaType: m[1].trim(),
    name: m[2],
  }));
  const toStrings = [...body.matchAll(/return\s+"([A-Z]\w*\([^"]+)[^;]*;/g)].map((m) => m[0].slice(0, 160));
  dtoCatalog.push({
    file: fileHeader,
    compiledFrom,
    lines: body.split('\n').length,
    serialNames,
    ktxFields,
    publicFields,
    toStrings,
  });
}
fs.writeFileSync(path.join(outDir, 'dto_catalog.json'), JSON.stringify(dtoCatalog, null, 2));

// 4. Inspect GraphQL __typename shapes in scratch/ssr_payloads/*.json
const typenameShapes = {};
for (const f of fs.readdirSync(ssrDir).filter((x) => x.endsWith('.json'))) {
  const data = JSON.parse(fs.readFileSync(path.join(ssrDir, f), 'utf8'));
  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    if (typeof node.__typename === 'string') {
      const tn = node.__typename;
      if (!typenameShapes[tn]) typenameShapes[tn] = {};
      for (const [k, v] of Object.entries(node)) {
        if (k === '__typename') continue;
        const vt = v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'object' ? (v.__typename || v.__ref ? `ref:${v.__typename || v.__ref.split(':')[0]}` : 'object') : typeof v;
        if (!typenameShapes[tn][k]) typenameShapes[tn][k] = new Set();
        typenameShapes[tn][k].add(vt);
      }
    }
    for (const v of Object.values(node)) walk(v);
  }
  walk(data);
}
const typenameOut = {};
for (const [tn, fields] of Object.entries(typenameShapes)) {
  typenameOut[tn] = {};
  for (const [fk, set] of Object.entries(fields)) {
    typenameOut[tn][fk] = [...set];
  }
}
fs.writeFileSync(path.join(outDir, 'ssr_graphql_typenames.json'), JSON.stringify(typenameOut, null, 2));

console.log('Done:', {
  importers511452Count: importers511452.length,
  importersWithUsedProps: importers511452.filter((x) => x.usedProps.length > 0),
  kojiApiModsCount: kojiApiMods.length,
  restHits2Count: restHits2.length,
  restHits4Count: restHits4.length,
  dtoCount: dtoCatalog.length,
  ssrTypenames: Object.keys(typenameOut),
});
