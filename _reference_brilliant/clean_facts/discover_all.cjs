const fs = require('fs');
const path = require('path');

const OUT = 'C:/Users/itsad/AppData/Local/Temp/kilo/discovery';
fs.mkdirSync(OUT, { recursive: true });

// 1. Check top-level siblings in D:/all-antigravity/projects and D:/all-antigravity/projects/REA
const projectsRoot = 'D:/all-antigravity/projects';
const reaRoot = 'D:/all-antigravity/projects/REA';
const siblings = fs.readdirSync(projectsRoot);
const reaEntries = fs.readdirSync(reaRoot);

// Check if there are any .riv files anywhere in D:/all-antigravity/projects
function findByExt(dir, exts, results = [], depth = 0) {
  if (depth > 6) return results;
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return results; }
  for (const e of entries) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) findByExt(p, exts, results, depth + 1);
    else if (exts.some(ext => e.name.toLowerCase().endsWith(ext))) results.push(p);
  }
  return results;
}
const allRivAndBundles = findByExt(projectsRoot, ['.riv', '.bundle.js', '.graphql', '.gql', '.sql']);
fs.writeFileSync(path.join(OUT, 'workspace_overview.json'), JSON.stringify({
  siblings,
  reaEntries,
  allRivAndBundles
}, null, 2));

// 2. Search unpacked_web for Rive, ViewModel, Koji, GraphQL Documents, Lesson schemas, Blank/Math
const unpackedWebDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_web';
const webFiles = fs.readdirSync(unpackedWebDir).filter(f => f.endsWith('.js'));

const webCategories = {
  riveAndViewModel: [],
  kojiAll: [],
  graphqlDocs: [],
  zodSchemas: [],
  katexOrMath: [],
  bridgeWeb: []
};

for (const f of webFiles) {
  const txt = fs.readFileSync(path.join(unpackedWebDir, f), 'utf8');
  if (/rive|ViewModel|viewModel|stateMachine|useStateMachineInput/i.test(txt)) {
    webCategories.riveAndViewModel.push({ file: f, size: txt.length });
  }
  if (/koji/i.test(txt)) {
    webCategories.kojiAll.push({ file: f, size: txt.length });
  }
  if (/kind:\s*"Document"|kind:"Document"|gql`|OperationDefinition|FragmentDefinition/.test(txt)) {
    webCategories.graphqlDocs.push({ file: f, size: txt.length });
  }
  if (/\.discriminatedUnion\(|\.object\(\{/.test(txt) && /Lesson|problem|choice|step|tutor|koji/i.test(txt)) {
    webCategories.zodSchemas.push({ file: f, size: txt.length });
  }
  if (/katex|mathlive|blank|latex/i.test(txt)) {
    webCategories.katexOrMath.push({ file: f, size: txt.length });
  }
  if (/JavascriptInterface|AndroidBridge|LessonBridge|webkit\.messageHandlers|ReactNativeWebView|BrAndroid|brilliantAndroid/i.test(txt)) {
    webCategories.bridgeWeb.push({ file: f, size: txt.length });
  }
}
fs.writeFileSync(path.join(OUT, 'web_categories.json'), JSON.stringify(webCategories, null, 2));

// 3. Inspect APK decompiled sources for Task 1 (Rive/Koji), Task 2 (Room, Apollo, Retrofit), Task 4 (JavascriptInterface / WebView)
const apkSrcDir = 'D:/all-antigravity/projects/REA/artifacts/apk_decompiled/sources';
function walkJava(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkJava(p, out);
    else if (e.name.endsWith('.java')) out.push(p);
  }
  return out;
}
const javaFiles = walkJava(apkSrcDir);
const apkCategories = {
  roomDatabase: [],
  roomEntitiesAndDaos: [],
  retrofitEndpoints: [],
  apolloOperations: [],
  apolloFragmentsAndTypes: [],
  jsInterfacesAndBridge: [],
  riveAndKoji: []
};

for (const jf of javaFiles) {
  const rel = path.relative(apkSrcDir, jf).replace(/\\/g, '/');
  if (rel.startsWith('io/sentry/') || rel.startsWith('androidx/') || rel.startsWith('com/google/') || rel.startsWith('kotlin/')) continue;
  const txt = fs.readFileSync(jf, 'utf8');

  if (txt.includes('RoomDatabase') || txt.includes('BrDatabase')) {
    apkCategories.roomDatabase.push(rel);
  }
  if (txt.includes('EntityInsertionAdapter') || txt.includes('CREATE TABLE') || /@Entity\b/.test(txt)) {
    apkCategories.roomEntitiesAndDaos.push(rel);
  }
  if (/@(GET|POST|PUT|DELETE|PATCH|HTTP)\(/.test(txt) || txt.includes('/api/v3') || /BodyLogin|BodyAccessToken|ApiProducts/.test(txt)) {
    apkCategories.retrofitEndpoints.push(rel);
  }
  if (txt.includes('OPERATION_DOCUMENT') || txt.includes('com.apollographql.apollo')) {
    if (txt.includes('OPERATION_DOCUMENT')) apkCategories.apolloOperations.push(rel);
    else apkCategories.apolloFragmentsAndTypes.push(rel);
  }
  if (txt.includes('@JavascriptInterface') || txt.includes('addJavascriptInterface') || txt.includes('evaluateJavascript') || txt.includes('LessonBridge')) {
    apkCategories.jsInterfacesAndBridge.push(rel);
  }
  if (/app\.rive|AskKoji|ask_koji|ViewModelInstance/i.test(txt)) {
    apkCategories.riveAndKoji.push(rel);
  }
}
fs.writeFileSync(path.join(OUT, 'apk_categories.json'), JSON.stringify({
  totalJavaFiles: javaFiles.length,
  counts: Object.fromEntries(Object.entries(apkCategories).map(([k, v]) => [k, v.length])),
  apkCategories
}, null, 2));

// 4. Inspect unpacked_search manifest and non-React/core-js application modules
const unpackedSearchDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_search';
const searchFiles = fs.readdirSync(unpackedSearchDir).filter(f => f.endsWith('.js')).sort();
const searchSummary = searchFiles.map(f => {
  const txt = fs.readFileSync(path.join(unpackedSearchDir, f), 'utf8');
  const firstLines = txt.split('\n').slice(0, 6).join(' ').slice(0, 200);
  return { file: f, size: txt.length, preview: firstLines };
});
fs.writeFileSync(path.join(OUT, 'search_modules.json'), JSON.stringify(searchSummary, null, 2));

console.log('Discovery complete!');
