const fs = require('fs');
const path = require('path');
const ts = require('D:/all-antigravity/projects/brilliant-clone/node_modules/typescript');

const OUT_DIR = 'C:/Users/itsad/AppData/Local/Temp/kilo/clean_facts';
fs.mkdirSync(OUT_DIR, { recursive: true });

function prettyPrintJs(code, name = 'mod.js') {
  try {
    const sf = ts.createSourceFile(name, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });
    return printer.printFile(sf);
  } catch (err) {
    return code;
  }
}

function walkFiles(dir, extFilter) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else if (!extFilter || full.endsWith(extFilter)) out.push(full);
    }
  }
  return out;
}

const UNPACKED_WEB = 'D:/all-antigravity/projects/REA/scratch/unpacked_web';
const UNPACKED_SEARCH = 'D:/all-antigravity/projects/REA/scratch/unpacked_search';
const APK_SRC = 'D:/all-antigravity/projects/REA/artifacts/apk_decompiled/sources';
const APK_RES = 'D:/all-antigravity/projects/REA/artifacts/apk_decompiled/resources';
const CLONE_DIR = 'D:/all-antigravity/projects/brilliant-clone';

// ---------------- TASK 1 ----------------
const webFiles = walkFiles(UNPACKED_WEB, '.js');
let t1 = [];
const mod524779 = path.join(UNPACKED_WEB, '0vv1eopc-_jyg__mod_524779.js');
t1.push('=== MOD 524779 ===\n' + prettyPrintJs(fs.readFileSync(mod524779, 'utf8'), '524779.js'));

const interestingPatterns = [
  /180462/,
  /askKojiRiveHref/,
  /AskKoji/,
  /successBigOne|correctAfterIncorrect|yesAnd/,
  /LessonComponent|ComponentRenderer|LessonProblem|LessonInteractive|LessonConceptBox|steppableInteractiveExplanation/,
  /mathBlank|MathBlank|katex/i
];

for (const wf of webFiles) {
  const base = path.basename(wf);
  if (base === '0vv1eopc-_jyg__mod_524779.js') continue;
  const content = fs.readFileSync(wf, 'utf8');
  if (content.length > 150000) continue; // skip huge vendor libs like sentry/three/katex core
  const matched = interestingPatterns.filter((re) => re.test(content));
  if (matched.length > 0) {
    t1.push(`\n=== WEB HIT: ${base} (${matched.map(String).join(', ')}) ===\n` + prettyPrintJs(content, base));
  }
}

t1.push('\n=== CLONE src/types/index.ts ===\n' + fs.readFileSync(path.join(CLONE_DIR, 'src/types/index.ts'), 'utf8'));
t1.push('\n=== CLONE src/components/koji/KojiCompanion.tsx ===\n' + fs.readFileSync(path.join(CLONE_DIR, 'src/components/koji/KojiCompanion.tsx'), 'utf8'));
fs.writeFileSync(path.join(OUT_DIR, 'task1_facts.txt'), t1.join('\n'));

// ---------------- TASK 2 ----------------
let t2 = [];
const brDbPath = path.join(APK_SRC, 'org/brilliant/android/data/BrDatabase.java');
const brDbImplPath = path.join(APK_SRC, 'org/brilliant/android/data/BrDatabase_Impl.java');
if (fs.existsSync(brDbPath)) t2.push('=== BrDatabase.java ===\n' + fs.readFileSync(brDbPath, 'utf8'));
if (fs.existsSync(brDbImplPath)) t2.push('=== BrDatabase_Impl.java ===\n' + fs.readFileSync(brDbImplPath, 'utf8'));

// Find @Entity files and org/brilliant/android/api files
const javaFiles = walkFiles(APK_SRC, '.java');
for (const jf of javaFiles) {
  const rel = path.relative(APK_SRC, jf).replace(/\\/g, '/');
  if (rel.startsWith('org/brilliant/android/api/')) {
    t2.push(`\n=== API JAVA: ${rel} ===\n` + fs.readFileSync(jf, 'utf8'));
  }
}

// Find Room entities / DAOs referenced in BrDatabase.java and xj/*.java
for (const jf of javaFiles) {
  const rel = path.relative(APK_SRC, jf).replace(/\\/g, '/');
  if (rel.startsWith('xj/') || rel.startsWith('org/brilliant/android/data/')) {
    if (rel.endsWith('BrDatabase.java') || rel.endsWith('BrDatabase_Impl.java')) continue;
    t2.push(`\n=== DATA/XJ JAVA: ${rel} ===\n` + fs.readFileSync(jf, 'utf8'));
  }
}

// Find Apollo GraphQL documents & fragments in APK Java
let apkGql = [];
for (const jf of javaFiles) {
  const rel = path.relative(APK_SRC, jf).replace(/\\/g, '/');
  if (rel.startsWith('com/apollographql/')) continue; // skip apollo runtime SDK
  const txt = fs.readFileSync(jf, 'utf8');
  if (txt.includes('OPERATION_DOCUMENT') || /"(query|mutation|subscription|fragment)\s+[A-Za-z0-9_]+/.test(txt) || txt.includes('CompiledField')) {
    apkGql.push(`\n=== APK GRAPHQL: ${rel} ===\n` + txt);
  }
}
fs.writeFileSync(path.join(OUT_DIR, 'task2_db_rest.txt'), t2.join('\n'));
fs.writeFileSync(path.join(OUT_DIR, 'task2_apk_graphql.txt'), apkGql.join('\n'));

// ---------------- TASK 3 ----------------
let t3 = [];
const htmlSearch = path.join(APK_RES, 'res/raw/course_search_html.html');
if (fs.existsSync(htmlSearch)) t3.push('=== course_search_html.html ===\n' + fs.readFileSync(htmlSearch, 'utf8'));

const searchFiles = walkFiles(UNPACKED_SEARCH, '.js').sort();
for (const sf of searchFiles) {
  const base = path.basename(sf);
  const raw = fs.readFileSync(sf, 'utf8');
  // Identify vendor vs app modules
  const isReactOrVendor = raw.includes('SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED') ||
    raw.includes('scheduler.development') ||
    raw.includes('object-assign') ||
    (raw.length > 40000 && raw.includes('ReactDOM'));
  if (isReactOrVendor) {
    t3.push(`\n=== SEARCH VENDOR SKIPPED: ${base} (${raw.length} bytes) ===`);
    continue;
  }
  if (raw.length > 35000) {
    // Embedded course index or large data module - print header + structure summary + save full pretty version separately
    fs.writeFileSync(path.join(OUT_DIR, `search_large_${base}`), prettyPrintJs(raw, base));
    t3.push(`\n=== SEARCH LARGE MODULE: ${base} (${raw.length} bytes, saved to search_large_${base}) ===\n` + prettyPrintJs(raw, base).slice(0, 4000));
  } else {
    t3.push(`\n=== SEARCH MODULE: ${base} (${raw.length} bytes) ===\n` + prettyPrintJs(raw, base));
  }
}
fs.writeFileSync(path.join(OUT_DIR, 'task3_facts.txt'), t3.join('\n'));

// ---------------- TASK 4 ----------------
let t4 = [];
for (const jf of javaFiles) {
  const rel = path.relative(APK_SRC, jf).replace(/\\/g, '/');
  const txt = fs.readFileSync(jf, 'utf8');
  if (
    rel.startsWith('yk/') ||
    rel.startsWith('pk/') ||
    rel === 'lk/b.java' ||
    rel === 'org/brilliant/android/ui/leagues/state/l.java' ||
    rel.startsWith('org/brilliant/android/ui/web/') ||
    txt.includes('JavascriptInterface') ||
    txt.includes('addJavascriptInterface') ||
    txt.includes('brilliantBridge')
  ) {
    t4.push(`\n=== BRIDGE JAVA: ${rel} ===\n` + txt);
  }
}
const bridgeWeb = path.join(UNPACKED_WEB, '08_ckwmt4dkvw__mod_485210.js');
if (fs.existsSync(bridgeWeb)) {
  t4.push('\n=== WEB FANCYBRIDGE mod_485210 ===\n' + prettyPrintJs(fs.readFileSync(bridgeWeb, 'utf8'), '485210.js'));
}
fs.writeFileSync(path.join(OUT_DIR, 'task4_facts.txt'), t4.join('\n'));

// Summary of generated files
for (const f of fs.readdirSync(OUT_DIR)) {
  const st = fs.statSync(path.join(OUT_DIR, f));
  console.log(`${f}: ${st.size} bytes`);
}
