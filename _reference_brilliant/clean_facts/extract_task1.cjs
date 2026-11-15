const fs = require('fs');
const path = require('path');
const ts = require('D:/all-antigravity/projects/brilliant-clone/node_modules/typescript');

const SCRATCH = 'D:/all-antigravity/projects/REA/scratch';
const ARTIFACTS = 'D:/all-antigravity/projects/REA/artifacts';
const OUT_DIR = 'C:/Users/itsad/AppData/Local/Temp/kilo/task1_dump';
fs.mkdirSync(OUT_DIR, { recursive: true });

// 1. Format a JS file splitting multi-declarator variable statements
function prettyFormatJs(filePath) {
  const code = fs.readFileSync(filePath, 'utf8');
  const sf = ts.createSourceFile('mod.js', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const transformer = context => {
    const visit = node => {
      node = ts.visitEachChild(node, visit, context);
      if (ts.isVariableStatement(node) && node.declarationList.declarations.length > 1) {
        const flags = node.declarationList.flags;
        return node.declarationList.declarations.map(decl =>
          ts.factory.createVariableStatement(
            node.modifiers,
            ts.factory.createVariableDeclarationList([decl], flags)
          )
        );
      }
      return node;
    };
    return root => ts.visitNode(root, visit);
  };
  const result = ts.transform(sf, [transformer]);
  const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });
  const out = printer.printFile(result.transformed[0]);
  result.dispose();
  return out;
}

// Format key modules
const unpackedWeb = path.join(SCRATCH, 'unpacked_web');
const webFiles = fs.readdirSync(unpackedWeb).filter(f => f.endsWith('.js'));

const targetPatterns = [
  'LessonProblem',
  'LessonChoice',
  'explorableInteractive',
  'steppableNonInteractiveExplanation',
  'AskKoji',
  'ask_koji',
  'askKoji',
  'correctAfterIncorrect',
  'successBig',
  'yesAnd',
  'lookUp',
  'mathBlank',
  'MathBlank',
  '__typename'
];

const hitSummary = {};
for (const pat of targetPatterns) hitSummary[pat] = [];

for (const file of webFiles) {
  const full = path.join(unpackedWeb, file);
  const content = fs.readFileSync(full, 'utf8');
  for (const pat of targetPatterns) {
    if (content.includes(pat)) {
      hitSummary[pat].push(file);
    }
  }
}

fs.writeFileSync(path.join(OUT_DIR, 'web_hits.json'), JSON.stringify(hitSummary, null, 2));

// Pretty dump specific modules of interest
const modulesToDump = new Set([
  '0vv1eopc-_jyg__mod_524779.js',
  '0vv1eopc-_jyg__mod_526719.js',
  '0a_ljp4ajq8em__mod_180462.js',
  '3_wo3dhxxb6aa__mod_186775.js',
  ...hitSummary['LessonProblem'],
  ...hitSummary['explorableInteractive'],
  ...hitSummary['AskKoji'],
  ...hitSummary['askKoji'],
  ...hitSummary['correctAfterIncorrect'],
  ...hitSummary['yesAnd'],
  ...hitSummary['MathBlank'],
  ...hitSummary['mathBlank'],
]);

for (const modFile of modulesToDump) {
  const full = path.join(unpackedWeb, modFile);
  if (fs.existsSync(full)) {
    try {
      fs.writeFileSync(path.join(OUT_DIR, modFile), prettyFormatJs(full));
    } catch (e) {
      fs.writeFileSync(path.join(OUT_DIR, modFile), fs.readFileSync(full, 'utf8'));
    }
  }
}

// 2. Inspect APK assets, res/raw, and .riv files, plus Java/Kotlin mentions of Koji / Rive / Lesson
function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const apkAssets = walk(path.join(ARTIFACTS, 'apk_decompiled', 'resources', 'assets'));
const apkRaw = walk(path.join(ARTIFACTS, 'apk_decompiled', 'resources', 'res', 'raw'));
fs.writeFileSync(path.join(OUT_DIR, 'apk_assets_and_raw.json'), JSON.stringify({ apkAssets, apkRaw }, null, 2));

// Extract printable ASCII strings >= 4 chars from any .riv files
const rivFiles = [...apkAssets, ...apkRaw].filter(f => f.endsWith('.riv') || f.includes('koji'));
const rivStrings = {};
for (const rf of rivFiles) {
  const buf = fs.readFileSync(rf);
  const matches = buf.toString('latin1').match(/[A-Za-z0-9_ -]{3,64}/g) || [];
  rivStrings[path.basename(rf)] = [...new Set(matches)];
}
fs.writeFileSync(path.join(OUT_DIR, 'riv_strings.json'), JSON.stringify(rivStrings, null, 2));

// Search APK Java sources for AskKoji, Koji, Rive, ViewModel, successBig, lookUp
const javaFiles = walk(path.join(ARTIFACTS, 'apk_decompiled', 'sources')).filter(f => f.endsWith('.java'));
const javaKojiHits = [];
for (const jf of javaFiles) {
  const txt = fs.readFileSync(jf, 'utf8');
  if (/AskKoji|ask_koji|successBig|correctAfterIncorrect|yesAnd|LessonBridgeEvents/i.test(txt)) {
    javaKojiHits.push(jf);
  }
}
fs.writeFileSync(path.join(OUT_DIR, 'java_koji_hits.json'), JSON.stringify(javaKojiHits, null, 2));

// 3. Summarize SSR payloads
for (const name of ['lesson.next_data.json', 'pre_algebra.next_data.json', 'landing.next_data.json']) {
  const p = path.join(SCRATCH, 'ssr_payloads', name);
  if (fs.existsSync(p)) {
    const data = JSON.parse(fs.readFileSync(p, 'utf8'));
    const apollo = data?.props?.pageProps?.__APOLLO_STATE__ || data?.props?.pageProps?.apolloState || {};
    const summary = {
      page: data.page,
      query: data.query,
      pagePropsKeys: Object.keys(data?.props?.pageProps || {}),
      apolloKeyCount: Object.keys(apollo).length,
      apolloTypenames: [...new Set(Object.values(apollo).map(v => v && v.__typename).filter(Boolean))],
      apolloKeysSample: Object.keys(apollo).slice(0, 60)
    };
    fs.writeFileSync(path.join(OUT_DIR, `summary_${name}`), JSON.stringify(summary, null, 2));
  }
}

console.log('Done! Dumped modules:', modulesToDump.size, 'Java Koji/Bridge hits:', javaKojiHits.length, 'Rive files:', rivFiles.length);
