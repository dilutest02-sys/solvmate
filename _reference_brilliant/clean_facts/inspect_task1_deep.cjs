const fs = require('fs');
const path = require('path');

const ROOT = 'D:/all-antigravity/projects/REA';

// 1. Print full 0vv1eopc-_jyg__mod_524779.js with multi-var declarations split
const mod524 = fs.readFileSync(path.join(ROOT, 'scratch/unpacked_web/0vv1eopc-_jyg__mod_524779.js'), 'utf8');
console.log('=== FULL mod_524779.js ===');
console.log(mod524.replace(/\), ([a-zA-Z_$][\w$]* = )/g, '),\n    $1'));

// 2. Find all modules in unpacked_web referencing 524779, 480246, 526719, 180462, katex, solvable, blank
const webDir = path.join(ROOT, 'scratch/unpacked_web');
const webFiles = fs.readdirSync(webDir).filter(f => f.endsWith('.js'));
const interesting = [];
const keywords = ['524779', '480246', '526719', '180462', 'katex', 'KaTeX', 'mathBlank', 'math-blank', 'solvable', 'AskKoji', 'ask_koji', 'LessonPage', 'LessonComponent'];
for (const f of webFiles) {
  const s = fs.readFileSync(path.join(webDir, f), 'utf8');
  const hits = keywords.filter(k => s.includes(k));
  if (hits.length > 0) {
    interesting.push({ file: f, hits, size: s.length });
  }
}
console.log('\n=== INTERESTING WEB MODULES ===');
for (const it of interesting) {
  console.log(`  ${it.file} (${it.size}B): ${it.hits.join(', ')}`);
}

// 3. Find all .riv files in apk_decompiled/resources and extract printable strings from ask_koji / koji .riv files!
function walk(dir, extFilter) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walk(full, extFilter));
    } else if (!extFilter || extFilter(full)) {
      results.push(full);
    }
  }
  return results;
}

const rivFiles = walk(path.join(ROOT, 'artifacts/apk_decompiled/resources'), p => p.endsWith('.riv'));
console.log('\n=== APK .RIV FILES ===', rivFiles.length);
for (const rf of rivFiles) {
  const buf = fs.readFileSync(rf);
  const rel = path.relative(path.join(ROOT, 'artifacts/apk_decompiled/resources'), rf);
  // Extract printable ASCII strings >= 3 chars
  const strs = [...buf.toString('latin1').matchAll(/[A-Za-z0-9_ -]{3,60}/g)].map(m => m[0].trim()).filter(Boolean);
  if (rel.toLowerCase().includes('koji') || strs.some(s => s.includes('Koji') || s.includes('lookUp'))) {
    console.log(`\n  [RIV] ${rel} (${buf.length} bytes):`);
    console.log('   Strings:', [...new Set(strs)].join(' | '));
  } else {
    console.log(`  [RIV] ${rel} (${buf.length} bytes)`);
  }
}

// 4. Inspect differences / body content of lesson.html vs pre_algebra.html
for (const hf of ['lesson.html', 'pre_algebra.html']) {
  const html = fs.readFileSync(path.join(ROOT, 'artifacts/web_html', hf), 'utf8');
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1];
  const nd = JSON.parse(html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)[1]);
  console.log(`\n=== HTML ${hf} ===`);
  console.log('  <title>:', title);
  console.log('  page:', nd.page, 'query:', nd.query);
  console.log('  apolloState top keys:', Object.keys(nd.props?.pageProps?.apolloState || {}));
  console.log('  nested pageProps:', JSON.stringify(nd.props?.pageProps?.pageProps)?.slice(0, 500));
}
