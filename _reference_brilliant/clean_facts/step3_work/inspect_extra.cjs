const fs = require('fs');
const path = require('path');
const ts = require('D:/all-antigravity/projects/brilliant-clone/node_modules/typescript');

const webDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_web';
const outDir = 'C:/Users/itsad/AppData/Local/Temp/kilo/step3_work';

function pretty(src, name = 'f.js') {
  try {
    const sf = ts.createSourceFile(name, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    return ts.createPrinter({ newLine: ts.NewLineKind.LineFeed }).printFile(sf);
  } catch { return src; }
}

const wantIds = ['969296', '608523', '84410', '430815', '305826', '755226', '266579', '759995'];
for (const f of fs.readdirSync(webDir)) {
  if (!f.endsWith('.js')) continue;
  for (const id of wantIds) {
    if (f.includes('mod_' + id + '.js')) {
      const raw = fs.readFileSync(path.join(webDir, f), 'utf8');
      const fmt = pretty(raw, f);
      fs.writeFileSync(path.join(outDir, 'dep__' + f), fmt);
      console.log('Saved dep__' + f, raw.length + 'B', fmt.split('\n').length + 'L');
    }
  }
}

// Check clean_facts/task3_facts.txt and task4_facts.txt headers
for (const cf of ['task2_apk_graphql.txt', 'task2_db_rest.txt', 'task3_facts.txt', 'task4_facts.txt']) {
  const p = 'C:/Users/itsad/AppData/Local/Temp/kilo/clean_facts/' + cf;
  if (!fs.existsSync(p)) continue;
  const txt = fs.readFileSync(p, 'utf8');
  const lines = txt.split(/\r?\n/);
  const hdrs = [];
  lines.forEach((l, i) => {
    if (/^(===|---|##|# |FILE:)/.test(l) || /AskKoji|ask_koji|LessonProblem|LessonInteractive|Rive/i.test(l)) {
      hdrs.push((i + 1) + ': ' + l.slice(0, 110));
    }
  });
  console.log(cf, lines.length + 'L ->', hdrs.slice(0, 20).join(' | '));
}

// Check brilliant-clone manipulatives & data files
const cloneSrc = 'D:/all-antigravity/projects/brilliant-clone/src';
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const full = path.join(d, e.name);
    if (e.isDirectory()) walk(full);
    else console.log('[CLONE]', path.relative(cloneSrc, full), fs.statSync(full).size + 'B');
  }
}
walk(cloneSrc);
