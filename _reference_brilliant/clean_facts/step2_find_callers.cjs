const fs = require('fs');
const path = require('path');

const tempDir = 'C:/Users/itsad/AppData/Local/Temp/kilo';
const outDir = path.join(tempDir, 'step2_work');
const unpackedWebDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_web';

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

// 1. Find every module in unpacked_web referencing smarts/API URL exports from 511452
const targetTokens = [
  'NARRATE_URL',
  'CHAT_URL',
  'CONTENT_ROUTER_URL',
  'NUX_ROUTER_KOJI_PARSE_URL',
  'NUX_ROUTER_KOJI_PLAN_URL',
  'NUX_SAVED_PLAN_REVEAL_URL',
  'viewedLeaguesPreviousWeekResults',
  'viewedStreakAnimationApiUrl',
  'viewedStreakChargeApiUrl',
  'viewedWelcomeToLeaguesApiUrl',
];

const callers = [];
for (const f of fs.readdirSync(unpackedWebDir)) {
  if (!f.endsWith('.js') || f.endsWith('__mod_511452.js')) continue;
  const raw = fs.readFileSync(path.join(unpackedWebDir, f), 'utf8');
  const matched = targetTokens.filter((t) => raw.includes(t));
  if (matched.length > 0) {
    callers.push({ file: f, bytes: raw.length, matched });
    fs.writeFileSync(path.join(outDir, `caller_${f}`), readableJs(raw));
  }
}
fs.writeFileSync(path.join(outDir, 'koji_url_callers.json'), JSON.stringify(callers, null, 2));

// 2. Write all 49 GraphQL queries with clean multi-line formatting so we can read the 2 long ones completely
const allGql = JSON.parse(fs.readFileSync(path.join(tempDir, 'exact_extract/all_web_graphql.json'), 'utf8'));
const longDocs = allGql
  .map((entry, idx) => ({ idx, files: entry.files, len: entry.query.length, query: entry.query }))
  .filter((e) => e.len > 1200);
let longText = '';
for (const d of longDocs) {
  longText += `=== DOC #${d.idx} (${d.files.join(', ')}) [${d.len} chars] ===\n${d.query}\n\n`;
}
fs.writeFileSync(path.join(outDir, 'long_gql_docs.txt'), longText);

// Also extract all 49 doc names, kinds, and variable signatures
const gqlInventory = allGql.map((entry, idx) => {
  const firstLine = entry.query.split('\n')[0].trim();
  return { idx: idx + 1, firstLine, files: [...new Set(entry.files)], chars: entry.query.length };
});
fs.writeFileSync(path.join(outDir, 'gql_inventory_49.json'), JSON.stringify(gqlInventory, null, 2));

// 3. Extract pk/*.java and course_search_html.html from task4_facts.txt and task3_facts.txt
const task4Lines = fs.readFileSync(path.join(tempDir, 'clean_facts/task4_facts.txt'), 'utf8').split(/\r?\n/);
const pkJava = task4Lines.slice(6126, 7245).join('\n');
fs.writeFileSync(path.join(outDir, 'pk_search_bridge_java.txt'), pkJava);

const task3Lines = fs.readFileSync(path.join(tempDir, 'clean_facts/task3_facts.txt'), 'utf8').split(/\r?\n/);
fs.writeFileSync(path.join(outDir, 'course_search_html_raw.txt'), task3Lines.slice(0, 15).join('\n'));

console.log('Callers found:', callers.length, callers.map((c) => ({ f: c.file, matched: c.matched, bytes: c.bytes })));
console.log('Long GQL docs:', longDocs.map((d) => ({ idx: d.idx, len: d.len })));
