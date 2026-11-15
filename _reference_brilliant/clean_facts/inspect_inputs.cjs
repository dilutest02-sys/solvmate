const fs = require('fs');
const path = require('path');

const root = 'D:/all-antigravity/projects/REA';

for (const rel of ['artifacts/web_html/lesson.html', 'artifacts/web_html/pre_algebra.html', 'artifacts/web_html/landing.html']) {
  const s = fs.readFileSync(path.join(root, rel), 'utf8');
  const scripts = [...s.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
  console.log(rel, 'len=', s.length, 'scripts=', scripts.length);
  const nextData = s.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  console.log('  __NEXT_DATA__:', nextData ? nextData[1].length : 'none');
  const nextF = scripts.filter(m => m[2].includes('__next_f'));
  console.log('  __next_f scripts:', nextF.length, 'total chars:', nextF.reduce((a, m) => a + m[2].length, 0));
  if (nextF.length > 0) {
    console.log('  sample __next_f[0]:', nextF[0][2].slice(0, 250));
    console.log('  sample __next_f[last]:', nextF[nextF.length - 1][2].slice(0, 300));
  }
}

const chunkDir = path.join(root, 'artifacts/web_chunks');
const chunkFiles = fs.readdirSync(chunkDir).filter(f => f.endsWith('.js'));
for (const f of chunkFiles.slice(0, 6)) {
  const s = fs.readFileSync(path.join(chunkDir, f), 'utf8');
  console.log('chunk', f, 'len=', s.length, 'head=', s.slice(0, 180));
}

const searchPath = path.join(root, 'artifacts/apk_decompiled/resources/assets/js/course-search.bundle.js');
const searchStr = fs.readFileSync(searchPath, 'utf8');
console.log('course-search.bundle.js len=', searchStr.length);
console.log('  head=', searchStr.slice(0, 300));
console.log('  tail=', searchStr.slice(-300));
