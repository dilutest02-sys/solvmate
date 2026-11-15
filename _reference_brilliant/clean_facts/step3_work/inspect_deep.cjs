const fs = require('fs');
const path = require('path');
const ts = require('D:/all-antigravity/projects/brilliant-clone/node_modules/typescript');

const outDir = 'C:/Users/itsad/AppData/Local/Temp/kilo/step3_work';

function pretty(src, name = 'f.js') {
  try {
    const sf = ts.createSourceFile(name, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    return ts.createPrinter({ newLine: ts.NewLineKind.LineFeed }).printFile(sf);
  } catch {
    return src;
  }
}

// 1. Dump riv_strings.json, rive_snippets.json, java_koji_hits.json, apk_assets_and_raw.json, summary_lesson.next_data.json
const jsonInspect = [
  'C:/Users/itsad/AppData/Local/Temp/kilo/task1_dump/riv_strings.json',
  'C:/Users/itsad/AppData/Local/Temp/kilo/task1_dump/java_koji_hits.json',
  'C:/Users/itsad/AppData/Local/Temp/kilo/task1_dump/apk_assets_and_raw.json',
  'C:/Users/itsad/AppData/Local/Temp/kilo/task1_dump/summary_lesson.next_data.json',
  'C:/Users/itsad/AppData/Local/Temp/kilo/deep_dump/rive_snippets.json',
  'C:/Users/itsad/AppData/Local/Temp/kilo/step1_work/web_lesson_ast_files.json',
  'C:/Users/itsad/AppData/Local/Temp/kilo/step1_work/lesson_next_shape.json',
];

let report = [];
for (const p of jsonInspect) {
  if (fs.existsSync(p)) {
    const raw = fs.readFileSync(p, 'utf8');
    const parsed = JSON.parse(raw);
    const formatted = JSON.stringify(parsed, null, 2);
    const outPath = path.join(outDir, 'json__' + path.basename(p));
    fs.writeFileSync(outPath, formatted);
    console.log('Saved', path.basename(outPath), formatted.length + 'B', formatted.split('\n').length + 'L');
  } else {
    console.log('Missing', p);
  }
}

// 2. Check GQL operations in gql_inventory_49.json related to Lesson / Tutor / Koji
const gql49Path = 'C:/Users/itsad/AppData/Local/Temp/kilo/step2_work/gql_inventory_49.json';
if (fs.existsSync(gql49Path)) {
  const gql49 = JSON.parse(fs.readFileSync(gql49Path, 'utf8'));
  const lessonGql = gql49.filter(x => /Lesson|Problem|Interactive|Tutor|Koji|Practice|Explanation/i.test(JSON.stringify(x)));
  const outGql = path.join(outDir, 'lesson_gql_ops.json');
  fs.writeFileSync(outGql, JSON.stringify(lessonGql, null, 2));
  console.log('Lesson GQL ops:', lessonGql.length, 'of', gql49.length);
}

// 3. Pretty-print exact_extract/koji__*.js and 3_wo3dhxxb6aa__mod_186775.js and 0_wxg5v1a5x6z__mod_733373.js and 3-scrarlkhkk5__mod_564268.js
const jsInspect = [
  'D:/all-antigravity/projects/REA/scratch/unpacked_web/0fr06-mqas8-j__mod_320585.js',
  'D:/all-antigravity/projects/REA/scratch/unpacked_web/0_wxg5v1a5x6z__mod_733373.js',
  'D:/all-antigravity/projects/REA/scratch/unpacked_web/3-scrarlkhkk5__mod_564268.js',
  'C:/Users/itsad/AppData/Local/Temp/kilo/task1_dump/3_wo3dhxxb6aa__mod_186775.js',
];
const exactDir = 'C:/Users/itsad/AppData/Local/Temp/kilo/exact_extract';
for (const f of fs.readdirSync(exactDir)) {
  if (f.startsWith('koji__')) jsInspect.push(path.join(exactDir, f));
}

for (const p of jsInspect) {
  if (!fs.existsSync(p)) continue;
  const raw = fs.readFileSync(p, 'utf8');
  // Replace huge data:image strings if >300 chars just for readable inspection copy, while keeping exact notes
  const cleaned = raw.replace(/data:image\/[^"']{200,}/g, m => m.slice(0, 60) + '...[DATA_URI_LEN=' + m.length + ']');
  const fmt = pretty(cleaned, path.basename(p));
  const outPath = path.join(outDir, 'pretty__' + path.basename(p));
  fs.writeFileSync(outPath, fmt);
  console.log('Formatted', path.basename(outPath), fmt.split('\n').length + 'L');
}

// 4. Inspect what modules are inside 1i3itd-2ldg21__mod_177783.js
const bigRaw = fs.readFileSync('D:/all-antigravity/projects/REA/scratch/unpacked_web/1i3itd-2ldg21__mod_177783.js', 'utf8');
const firstLines = bigRaw.split('\n').slice(0, 5).join(' | ');
console.log('177783 header:', firstLines.slice(0, 200));
// Extract relevant lines from hit__1i3itd-2ldg21__mod_177783.js
const bigFmt = fs.readFileSync(path.join(outDir, 'hit__1i3itd-2ldg21__mod_177783.js'), 'utf8').split('\n');
const interesting = [];
bigFmt.forEach((l, idx) => {
  if (/Lesson|steppable|explorable|getPageType|isResolvedState|useRive|ViewModel|Koji|e\.s\(\[/i.test(l)) {
    interesting.push((idx + 1) + ': ' + l.trim().slice(0, 140));
  }
});
fs.writeFileSync(path.join(outDir, 'summary_177783.txt'), interesting.join('\n'));
console.log('177783 interesting lines:', interesting.length);
