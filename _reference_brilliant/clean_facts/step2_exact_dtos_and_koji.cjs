const fs = require('fs');
const path = require('path');

const outDir = 'C:/Users/itsad/AppData/Local/Temp/kilo/step2_work';
const apkSources = 'D:/all-antigravity/projects/REA/artifacts/apk_decompiled/sources';
const webDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_web';

// 1. Parse every class in step2_work/android_api_java.txt + lk/*.java + leagues/state/*.java
function parseJavaClassDetails(content, relPath) {
  const compiledMatch = content.match(/compiled from:\s*([^\s*]+)/);
  const compiledFrom = compiledMatch ? compiledMatch[1] : null;

  // Match @uf.c("...") annotations followed by field declarations
  const annotatedFields = [];
  const fieldRe = /(?:@uf\.c\("([^"]+)"\)\s*)?(?:public|private|protected)?\s*(?:final\s+)?([\w.$<>?,\s\[\]]+?)\s+(f\d+\w*|[a-zA-Z_]\w*)\s*(?:=\s*([^;]+))?;/g;
  let m;
  while ((m = fieldRe.exec(content)) !== null) {
    const jsonKey = m[1] || null;
    const rawType = m[2].trim();
    const fieldName = m[3].trim();
    if (rawType.includes(' static ') || rawType.startsWith('static ') || rawType.includes(' class ') || rawType.includes('interface ')) continue;
    if (rawType === 'return' || rawType === 'throw' || rawType === 'case' || rawType.includes('(')) continue;
    annotatedFields.push({ jsonKey, type: rawType, field: fieldName });
  }

  // Match Kotlinx serialization descriptor addElement("...", boolean)
  const ktxElements = [];
  const ktxRe = /\.k\("([^"]+)",\s*(true|false)\)/g;
  while ((m = ktxRe.exec(content)) !== null) {
    ktxElements.push({ name: m[1], optional: m[2] === 'true' });
  }

  // Match toString() pattern if present: "ClassName(prop=" + this.f...
  const toStringProps = [];
  const tsMatch = content.match(/return\s+"([A-Za-z0-9_$]+)\(([^"]+)/);
  const tsAll = [...content.matchAll(/"([, ]*[a-zA-Z0-9_]+)=\"\s*\+\s*this\.(\w+)/g)];
  if (tsMatch) {
    const firstProp = tsMatch[2].match(/^([a-zA-Z0-9_]+)=/);
    const firstField = content.slice(tsMatch.index, tsMatch.index + 200).match(/="\s*\+\s*(?:this\.)?(\w+)/);
    if (firstProp) toStringProps.push({ prop: firstProp[1], field: firstField ? firstField[1] : null });
  }
  for (const tm of tsAll) {
    toStringProps.push({ prop: tm[1].replace(/^[, ]+/, ''), field: tm[2] });
  }

  // Match enum constants if enum
  const isEnum = /public enum\s+\w+/.test(content);
  const enumValues = [];
  if (isEnum) {
    const em = [...content.matchAll(/@uf\.c\("([^"]+)"\)\s*(\w+)|^\s*([A-Z][A-Z0-9_]+)\s*[,;(]/gm)];
    for (const x of em) {
      enumValues.push(x[1] ? `${x[2]}(json="${x[1]}")` : x[3]);
    }
  }

  return {
    file: relPath,
    compiledFrom,
    isEnum,
    enumValues: enumValues.length ? enumValues : undefined,
    ktxElements: ktxElements.length ? ktxElements : undefined,
    annotatedFields,
    toStringProps: toStringProps.length ? toStringProps : undefined,
  };
}

function walkJava(dir, list = []) {
  if (!fs.existsSync(dir)) return list;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkJava(full, list);
    else if (ent.name.endsWith('.java')) list.push(full);
  }
  return list;
}

const targetDirs = [
  path.join(apkSources, 'org/brilliant/android/api'),
  path.join(apkSources, 'lk'),
  path.join(apkSources, 'org/brilliant/android/ui/leagues/state'),
];

const allParsedDtos = [];
for (const d of targetDirs) {
  for (const f of walkJava(d).sort()) {
    const rel = path.relative(apkSources, f).replace(/\\/g, '/');
    const txt = fs.readFileSync(f, 'utf8');
    allParsedDtos.push(parseJavaClassDetails(txt, rel));
  }
}
fs.writeFileSync(path.join(outDir, 'all_parsed_dtos_exact.json'), JSON.stringify(allParsedDtos, null, 2));

// Also dump exact raw source of org/brilliant/android/api/{a,b,c,d,GraphQLException}.java + bodies/*.java + exceptions/*.java + responses/*.java (excluding $$serializer/$cache noise) into 2 compact text files
const coreApiFiles = walkJava(path.join(apkSources, 'org/brilliant/android/api'))
  .sort()
  .filter(f => !f.includes('$cache'));
let coreTxt = '';
for (const f of coreApiFiles) {
  const rel = path.relative(apkSources, f).replace(/\\/g, '/');
  coreTxt += `\n=== ${rel} ===\n` + fs.readFileSync(f, 'utf8') + '\n';
}
fs.writeFileSync(path.join(outDir, 'core_api_clean.txt'), coreTxt);

// Dump leagues/state/*.java (excluding $$a.java serializers) + lk/c.java
const extraModelFiles = [
  path.join(apkSources, 'lk/c.java'),
  ...walkJava(path.join(apkSources, 'org/brilliant/android/ui/leagues/state')).sort().filter(f => !f.includes('$$'))
];
let extraTxt = '';
for (const f of extraModelFiles) {
  if (!fs.existsSync(f)) continue;
  const rel = path.relative(apkSources, f).replace(/\\/g, '/');
  extraTxt += `\n=== ${rel} ===\n` + fs.readFileSync(f, 'utf8') + '\n';
}
fs.writeFileSync(path.join(outDir, 'extra_rest_models.txt'), extraTxt);

// 2. Find ALL web modules referencing NARRATE_URL, CHAT_URL, CONTENT_ROUTER_URL, NUX_ROUTER_KOJI_PARSE_URL, NUX_ROUTER_KOJI_PLAN_URL, NUX_SAVED_PLAN_REVEAL_URL, viewedStreakAnimationApiUrl, viewedStreakChargeApiUrl, or /api/v
const needles = [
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
  '/api/v',
  '/graphql'
];

const webApiHits = [];
for (const fname of fs.readdirSync(webDir)) {
  if (!fname.endsWith('.js')) continue;
  const full = path.join(webDir, fname);
  const txt = fs.readFileSync(full, 'utf8');
  const matched = needles.filter(n => txt.includes(n));
  if (matched.length > 0) {
    const snippets = [];
    for (const n of matched) {
      let idx = txt.indexOf(n);
      let count = 0;
      while (idx !== -1 && count < 3) {
        snippets.push({
          needle: n,
          ctx: txt.slice(Math.max(0, idx - 220), Math.min(txt.length, idx + 380))
        });
        idx = txt.indexOf(n, idx + n.length);
        count++;
      }
    }
    webApiHits.push({ file: fname, bytes: txt.length, matched, snippets });
  }
}
fs.writeFileSync(path.join(outDir, 'web_all_api_callers.json'), JSON.stringify(webApiHits, null, 2));

console.log(JSON.stringify({
  parsedDtoCount: allParsedDtos.length,
  coreTxtLines: coreTxt.split(/\r?\n/).length,
  extraTxtLines: extraTxt.split(/\r?\n/).length,
  webApiHitsCount: webApiHits.length,
  webApiFiles: webApiHits.map(h => ({ f: h.file, m: h.matched }))
}, null, 2));
