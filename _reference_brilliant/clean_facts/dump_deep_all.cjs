const fs = require('fs');
const path = require('path');
const ts = require('D:/all-antigravity/projects/brilliant-clone/node_modules/typescript');

const OUT = 'C:/Users/itsad/AppData/Local/Temp/kilo/deep_dump';
fs.mkdirSync(OUT, { recursive: true });

function prettyJs(code) {
  try {
    const sf = ts.createSourceFile('m.js', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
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
    const res = ts.transform(sf, [transformer]);
    const out = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed }).printFile(res.transformed[0]);
    res.dispose();
    return out;
  } catch {
    return code;
  }
}

const unpackedWeb = 'D:/all-antigravity/projects/REA/scratch/unpacked_web';

// 1. Dump key Web modules (Koji, Rive, Lesson, Bridge, GraphQL, Search)
const webTargets = [
  '08_ckwmt4dkvw__mod_928145.js',
  '08_ckwmt4dkvw__mod_984237.js',
  '08_ckwmt4dkvw__mod_516485.js',
  '08_ckwmt4dkvw__mod_84410.js',
  '08_ckwmt4dkvw__mod_485210.js',
  '0vv1eopc-_jyg__mod_511452.js',
  '0vv1eopc-_jyg__mod_571587.js',
  '0jewxz975233i__mod_430815.js',
  '1d0wmjzc3n8ix__mod_93206.js',
  '1d0wmjzc3n8ix__mod_951478.js',
  '3-scrarlkhkk5__mod_567316.js',
  '3-scrarlkhkk5__mod_266579.js',
  '3-scrarlkhkk5__mod_969296.js',
  '0a_ljp4ajq8em__mod_608523.js',
  '0a_ljp4ajq8em__mod_776636.js',
  '2v_5k01rcaskm__mod_222782.js',
  '2v_5k01rcaskm__mod_330875.js',
  '2v_5k01rcaskm__mod_792493.js',
  '17auhsmdahofr__mod_246424.js',
  '17auhsmdahofr__mod_877043.js',
  '36g99rnlmc3wt__mod_276912.js',
  '0fr06-mqas8-j__mod_750350.js',
  '1tjm4gvguwv29__mod_47798.js',
  '1tjm4gvguwv29__mod_380637.js',
  '1tjm4gvguwv29__mod_412587.js',
  '1tjm4gvguwv29__mod_702284.js',
  '3vj3oo1t-cw8j__mod_214514.js',
  '3vj3oo1t-cw8j__mod_498935.js',
  '3_wo3dhxxb6aa__mod_186775.js',
  '3_wo3dhxxb6aa__mod_765068.js'
];

fs.mkdirSync(path.join(OUT, 'web'), { recursive: true });
for (const f of webTargets) {
  const p = path.join(unpackedWeb, f);
  if (fs.existsSync(p)) {
    fs.writeFileSync(path.join(OUT, 'web', f), prettyJs(fs.readFileSync(p, 'utf8')));
  }
}

// Search ALL unpacked_web for any Rive trigger/property names or ViewModel usage or search/fuzzy
const allWebFiles = fs.readdirSync(unpackedWeb).filter(f => f.endsWith('.js'));
const riveSnippets = [];
const searchWebHits = [];
for (const f of allWebFiles) {
  const txt = fs.readFileSync(path.join(unpackedWeb, f), 'utf8');
  if (/viewModel|useRive|StateMachine|ask_koji|askKoji|RiveComponent/i.test(txt)) {
    riveSnippets.push({ file: f, size: txt.length, matches: (txt.match(/.{0,100}(?:viewModel|useRive|StateMachine|ask_koji|askKoji|trigger|Rive).{0,100}/gi) || []).slice(0, 20) });
  }
  if (/fuzzy|prefix|tokenize|CourseSearch|searchCourses|levenshtein|stemmer|lunr|minisearch|fuse/i.test(txt)) {
    searchWebHits.push({ file: f, size: txt.length, matches: (txt.match(/.{0,80}(?:fuzzy|prefix|tokenize|CourseSearch|searchCourses|levenshtein|lunr|minisearch|fuse).{0,80}/gi) || []).slice(0, 15) });
  }
}
fs.writeFileSync(path.join(OUT, 'rive_snippets.json'), JSON.stringify(riveSnippets, null, 2));
fs.writeFileSync(path.join(OUT, 'search_web_hits.json'), JSON.stringify(searchWebHits, null, 2));

// 2. Extract GraphQL AST definitions from graphqlDocs in unpacked_web into readable SDL/queries!
const gqlFiles = [
  '0w4c6n2k4130-__mod_437256.js',
  '0w4c6n2k4130-__mod_489713.js',
  '0w4c6n2k4130-__mod_711087.js',
  '0w4c6n2k4130-__mod_833951.js',
  '0w4c6n2k4130-__mod_891138.js',
  '18k8b6n_872i0__mod_305872.js',
  '29qnnd350byv1__mod_566969.js',
  '29qnnd350byv1__mod_927717.js'
];
fs.mkdirSync(path.join(OUT, 'gql_web'), { recursive: true });
for (const f of gqlFiles) {
  const p = path.join(unpackedWeb, f);
  if (fs.existsSync(p)) {
    fs.writeFileSync(path.join(OUT, 'gql_web', f), prettyJs(fs.readFileSync(p, 'utf8')));
  }
}

// 3. Scan ALL APK Java files for GraphQL queries/mutations/fragments, Rive/Koji strings, and Search!
const apkSrc = 'D:/all-antigravity/projects/REA/artifacts/apk_decompiled/sources';
function walkJava(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkJava(p, out);
    else if (e.name.endsWith('.java')) out.push(p);
  }
  return out;
}
const javaFiles = walkJava(apkSrc);
const apkGqlQueries = [];
const apkKojiHits = [];
const apkRiveHits = [];
const apkAllApiPaths = [];

for (const jf of javaFiles) {
  const rel = path.relative(apkSrc, jf).replace(/\\/g, '/');
  if (rel.startsWith('io/sentry/') || rel.startsWith('androidx/') || rel.startsWith('com/google/') || rel.startsWith('kotlin/')) continue;
  const txt = fs.readFileSync(jf, 'utf8');

  // Apollo 3 generated operation classes contain "query " or "mutation " or "__typename"
  if (/"(query|mutation|subscription)\s+[A-Za-z0-9_]+/.test(txt) || /fragment\s+[A-Za-z0-9_]+\s+on\s+/.test(txt)) {
    const m = txt.match(/"((?:query|mutation|subscription)\s+[A-Za-z0-9_]+[^"]*)"/);
    apkGqlQueries.push({ file: rel, preview: m ? m[1].slice(0, 200) : 'fragment' });
  }
  if (/koji/i.test(txt)) {
    apkKojiHits.push(rel);
  }
  if (/rive|ViewModel|StateMachine/i.test(txt) && !rel.startsWith('com/braze/')) {
    if (/rive/i.test(txt) || /AskKoji/i.test(txt)) apkRiveHits.push(rel);
  }
  if (/\/api\/v[0-9]|@(GET|POST|PUT|DELETE|PATCH|FormUrlEncoded)/.test(txt)) {
    apkAllApiPaths.push(rel);
  }
}

fs.writeFileSync(path.join(OUT, 'apk_deep_index.json'), JSON.stringify({
  apkGqlCount: apkGqlQueries.length,
  apkGqlQueries,
  apkKojiHits,
  apkRiveHits,
  apkAllApiPaths
}, null, 2));

// 4. Dump all custom application modules from course-search.bundle.js
const searchDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_search';
const customSearchMods = [
  'mod_008.js', 'mod_009.js', 'mod_014.js', 'mod_016.js', 'mod_017.js', 'mod_018.js',
  'mod_019.js', 'mod_020.js', 'mod_021.js', 'mod_024.js', 'mod_026.js', 'mod_031.js',
  'mod_032.js', 'mod_033.js', 'mod_037.js', 'mod_039.js', 'mod_048.js', 'mod_051.js',
  'mod_065.js', 'mod_072.js', 'mod_074.js', 'mod_075.js', 'mod_076.js', 'mod_077.js',
  'mod_079.js', 'mod_081.js', 'mod_083.js', 'mod_120.js', 'mod_121.js'
];
let combinedSearchApp = '';
for (const m of customSearchMods) {
  const p = path.join(searchDir, m);
  if (fs.existsSync(p)) {
    combinedSearchApp += `\n// ==================== ${m} ====================\n` + prettyJs(fs.readFileSync(p, 'utf8')) + '\n';
  }
}
fs.writeFileSync(path.join(OUT, 'course_search_app_all.js'), combinedSearchApp);

console.log('Deep dump finished! APK GraphQL files:', apkGqlQueries.length, 'APK Koji:', apkKojiHits.length, 'APK Rive:', apkRiveHits.length, 'APK API:', apkAllApiPaths.length);
