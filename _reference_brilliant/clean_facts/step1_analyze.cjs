const fs = require('fs');
const path = require('path');

const OUT_DIR = 'C:/Users/itsad/AppData/Local/Temp/kilo/step1_work';
fs.mkdirSync(OUT_DIR, { recursive: true });

// 1. Inspect SSR payloads in REA/scratch/ssr_payloads and REA/artifacts/web_html
const ssrDir = 'D:/all-antigravity/projects/REA/scratch/ssr_payloads';
const ssrReport = {};
for (const fname of ['lesson.next_data.json', 'pre_algebra.next_data.json', 'landing.next_data.json']) {
  const full = path.join(ssrDir, fname);
  if (!fs.existsSync(full)) continue;
  const json = JSON.parse(fs.readFileSync(full, 'utf8'));
  const pp = json.props?.pageProps || {};
  const apollo = pp.apolloState || {};
  const byType = {};
  for (const [k, v] of Object.entries(apollo)) {
    const t = (v && v.__typename) || k.split(':')[0];
    if (!byType[t]) byType[t] = [];
    byType[t].push(k);
  }
  ssrReport[fname] = {
    page: json.page,
    query: json.query,
    pagePropsKeys: Object.keys(pp),
    apolloKeyCount: Object.keys(apollo).length,
    byTypeSummary: Object.fromEntries(
      Object.entries(byType).map(([t, arr]) => [t, { count: arr.length, sampleKeys: arr.slice(0, 5) }])
    ),
    rootQueryKeys: apollo.ROOT_QUERY ? Object.keys(apollo.ROOT_QUERY) : [],
    dataKeys: pp.data ? Object.keys(pp.data) : null,
  };
}
fs.writeFileSync(path.join(OUT_DIR, 'ssr_overview.json'), JSON.stringify(ssrReport, null, 2));

// Also inspect lesson.html for any other <script> JSON tags or embedded AST
const lessonHtml = fs.readFileSync('D:/all-antigravity/projects/REA/artifacts/web_html/lesson.html', 'utf8');
const scriptMatches = [...lessonHtml.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)].map((m, idx) => ({
  idx,
  attrs: m[1].trim(),
  len: m[2].length,
  preview: m[2].trim().slice(0, 140)
}));
fs.writeFileSync(path.join(OUT_DIR, 'lesson_html_scripts.json'), JSON.stringify(scriptMatches, null, 2));

// 2. Inspect course-search initialData in task3_facts.txt, unpacked_search, and apk_decompiled
const t3 = fs.readFileSync('C:/Users/itsad/AppData/Local/Temp/kilo/clean_facts/task3_facts.txt', 'utf8');
const initialDataHits = [];
const lines3 = t3.split(/\r?\n/);
lines3.forEach((ln, i) => {
  if (/initialData|CourseSearch|suggestedQueries|searchGroups|categories|courses/i.test(ln)) {
    initialDataHits.push(`${i + 1}: ${ln.slice(0, 180)}`);
  }
});
fs.writeFileSync(path.join(OUT_DIR, 'initial_data_hits.txt'), initialDataHits.join('\n'));

// Search apk_decompiled for initialData or course-search.html
const apkRoot = 'D:/all-antigravity/projects/REA/artifacts/apk_decompiled';
const apkHits = [];
function walkApk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === 'res' || ent.name === 'smali') continue;
      walkApk(p);
    } else if (/\.(java|kt|html|json|js)$/i.test(ent.name)) {
      const stat = fs.statSync(p);
      if (stat.size > 2_000_000) continue;
      const txt = fs.readFileSync(p, 'utf8');
      if (txt.includes('initialData') || txt.includes('course-search') || txt.includes('course_search')) {
        apkHits.push({ file: path.relative(apkRoot, p), size: stat.size });
      }
    }
  }
}
walkApk(apkRoot);
fs.writeFileSync(path.join(OUT_DIR, 'apk_initialdata_files.json'), JSON.stringify(apkHits, null, 2));

// 3. Extract ALL Room DB files: BrDatabase.java, BrDatabase_Impl.java, and all xj/*.java + converters
const dbFiles = [];
function collectDir(relDir) {
  const fullDir = path.join(apkRoot, relDir);
  if (!fs.existsSync(fullDir)) return;
  for (const ent of fs.readdirSync(fullDir, { withFileTypes: true })) {
    const p = path.join(fullDir, ent.name);
    if (ent.isFile() && ent.name.endsWith('.java')) {
      dbFiles.push({ rel: path.relative(apkRoot, p), content: fs.readFileSync(p, 'utf8') });
    } else if (ent.isDirectory()) {
      collectDir(path.join(relDir, ent.name));
    }
  }
}
collectDir('sources/org/brilliant/android/data');
collectDir('sources/xj');
// Also check if xj imports any converters or models from other packages
const extraImports = new Set();
for (const f of dbFiles) {
  for (const m of f.content.matchAll(/^import\s+([\w.]+);/gm)) {
    const imp = m[1];
    if (!imp.startsWith('android.') && !imp.startsWith('androidx.') && !imp.startsWith('java.') && !imp.startsWith('kotlin.') && !imp.startsWith('kotlinx.')) {
      extraImports.add(imp);
    }
  }
}
const extraImportFiles = [];
for (const imp of extraImports) {
  const relPath = path.join('sources', ...imp.split('.')) + '.java';
  const fullPath = path.join(apkRoot, relPath);
  if (fs.existsSync(fullPath)) {
    extraImportFiles.push({ imp, rel: relPath, content: fs.readFileSync(fullPath, 'utf8') });
  }
}

fs.writeFileSync(
  path.join(OUT_DIR, 'db_inventory.json'),
  JSON.stringify({
    dbFiles: dbFiles.map(f => ({ rel: f.rel, lines: f.content.split(/\r?\n/).length })),
    extraImports: [...extraImports].sort(),
    extraImportFiles: extraImportFiles.map(f => ({ imp: f.imp, rel: f.rel, lines: f.content.split(/\r?\n/).length }))
  }, null, 2)
);

let dbDump = '';
for (const f of dbFiles) {
  dbDump += `\n==================== FILE: ${f.rel} ====================\n${f.content}\n`;
}
for (const f of extraImportFiles) {
  dbDump += `\n==================== IMPORTED FILE: ${f.rel} (${f.imp}) ====================\n${f.content}\n`;
}
fs.writeFileSync(path.join(OUT_DIR, 'all_db_sources.txt'), dbDump);

console.log('Done. SSR files:', Object.keys(ssrReport).length, 'APK initialData hits:', apkHits.length, 'DB files:', dbFiles.length, 'Extra imported files:', extraImportFiles.length);
