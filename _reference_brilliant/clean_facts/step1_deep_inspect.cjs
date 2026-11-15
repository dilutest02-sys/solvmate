const fs = require('fs');
const path = require('path');

const OUT_DIR = 'C:/Users/itsad/AppData/Local/Temp/kilo/step1_work';
const apkRoot = 'D:/all-antigravity/projects/REA/artifacts/apk_decompiled';

// 1. Extract course_search_html.html + unpacked_search relevant modules + pk/*.java + ol/*.java
const unpackedSearchDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_search';
const searchFiles = fs.existsSync(unpackedSearchDir) ? fs.readdirSync(unpackedSearchDir).sort() : [];
let csOut = `=== unpacked_search files (${searchFiles.length}) ===\n${searchFiles.join(', ')}\n\n`;

// Read raw course_search_html if present in apk_decompiled/resources/res/raw
const rawDir = path.join(apkRoot, 'resources/res/raw');
if (fs.existsSync(rawDir)) {
  const raws = fs.readdirSync(rawDir);
  csOut += `=== res/raw files ===\n${raws.join(', ')}\n\n`;
  for (const r of raws) {
    if (r.includes('course') || r.includes('search') || r.endsWith('.html') || r.endsWith('.json')) {
      const p = path.join(rawDir, r);
      const st = fs.statSync(p);
      if (st.size < 200000) {
        csOut += `--- res/raw/${r} (${st.size} bytes) ---\n` + fs.readFileSync(p, 'utf8') + '\n\n';
      }
    }
  }
}

// Read non-vendor unpacked_search modules (skip Vue/Algolia/core-js huge vendor mods, keep all < 15KB or app mods)
for (const sf of searchFiles) {
  const p = path.join(unpackedSearchDir, sf);
  const txt = fs.readFileSync(p, 'utf8');
  if (
    txt.includes('initialData') ||
    txt.includes('suggestedQueries') ||
    txt.includes('CourseSearch') ||
    txt.includes('QuizSearch') ||
    txt.includes('brilliant-course') ||
    sf === 'mod_014.js' ||
    sf === 'mod_024.js' ||
    sf === 'mod_026.js' ||
    sf === 'mod_048.js' ||
    sf === 'mod_065.js' ||
    sf === 'mod_066.js' ||
    sf === 'mod_067.js' ||
    sf === 'mod_068.js' ||
    sf === 'mod_069.js' ||
    sf === 'mod_070.js' ||
    sf === 'mod_071.js' ||
    sf === 'mod_082.js' ||
    sf === 'mod_083.js'
  ) {
    csOut += `\n--- unpacked_search/${sf} (${txt.length} chars) ---\n${txt}\n`;
  }
}

// Read all pk/*.java and ol/*.java
for (const pkg of ['pk', 'ol']) {
  const d = path.join(apkRoot, 'sources', pkg);
  if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).sort()) {
    if (f.endsWith('.java')) {
      csOut += `\n--- sources/${pkg}/${f} ---\n` + fs.readFileSync(path.join(d, f), 'utf8') + '\n';
    }
  }
}
fs.writeFileSync(path.join(OUT_DIR, 'course_search_exact.txt'), csOut);

// 2. Inspect lesson.next_data.json & pre_algebra.next_data.json deeply (all keys & structure)
function summarizeShape(val, depth = 0) {
  if (val === null || val === undefined) return val;
  if (typeof val !== 'object') {
    if (typeof val === 'string' && val.length > 120) return val.slice(0, 120) + `...(${val.length})`;
    return val;
  }
  if (Array.isArray(val)) {
    return {
      _arrayLen: val.length,
      _sample0: val.length > 0 && depth < 5 ? summarizeShape(val[0], depth + 1) : undefined,
      _sample1: val.length > 1 && depth < 4 ? summarizeShape(val[1], depth + 1) : undefined,
    };
  }
  if (depth >= 6) return { _keys: Object.keys(val) };
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    out[k] = summarizeShape(v, depth + 1);
  }
  return out;
}

const lessonNext = JSON.parse(fs.readFileSync('D:/all-antigravity/projects/REA/scratch/ssr_payloads/lesson.next_data.json', 'utf8'));
const preAlgNext = JSON.parse(fs.readFileSync('D:/all-antigravity/projects/REA/scratch/ssr_payloads/pre_algebra.next_data.json', 'utf8'));
const landingNext = JSON.parse(fs.readFileSync('D:/all-antigravity/projects/REA/scratch/ssr_payloads/landing.next_data.json', 'utf8'));

fs.writeFileSync(path.join(OUT_DIR, 'lesson_next_shape.json'), JSON.stringify(summarizeShape(lessonNext, 0), null, 2));
fs.writeFileSync(path.join(OUT_DIR, 'prealg_next_shape.json'), JSON.stringify(summarizeShape(preAlgNext, 0), null, 2));
fs.writeFileSync(path.join(OUT_DIR, 'landing_next_shape.json'), JSON.stringify(summarizeShape(landingNext, 0), null, 2));

// Check courses-sitemap.xml
const sitemapXml = fs.readFileSync('D:/all-antigravity/projects/REA/artifacts/web_html/courses-sitemap.xml', 'utf8');
const locs = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
fs.writeFileSync(path.join(OUT_DIR, 'sitemap_courses.json'), JSON.stringify({ count: locs.length, sample: locs.slice(0, 30), all: locs }, null, 2));

// Also check unpacked_web for any embedded catalog/courses/lesson fixture or initialData
const unpackedWebDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_web';
const webCatalogHits = [];
if (fs.existsSync(unpackedWebDir)) {
  for (const wf of fs.readdirSync(unpackedWebDir)) {
    const p = path.join(unpackedWebDir, wf);
    const txt = fs.readFileSync(p, 'utf8');
    if (txt.includes('steppableInteractiveExplanation') || txt.includes('explorableInteractive') || txt.includes('understanding-variables')) {
      webCatalogHits.push({ file: wf, size: txt.length });
    }
  }
}
fs.writeFileSync(path.join(OUT_DIR, 'web_lesson_ast_files.json'), JSON.stringify(webCatalogHits, null, 2));

// 3. Classify every file in sources/xj/*.java + BrDatabase + BrDatabase_Impl
const xjDir = path.join(apkRoot, 'sources/xj');
const xjClasses = [];
for (const f of fs.readdirSync(xjDir).sort()) {
  if (!f.endsWith('.java')) continue;
  const txt = fs.readFileSync(path.join(xjDir, f), 'utf8');
  const compiledFrom = (txt.match(/compiled from:\s*([^\s*]+)/) || [])[1] || null;
  const toStringMatch = (txt.match(/return\s+"([A-Za-z0-9_]+\([^"]+)/) || [])[1] || null;
  const sqlStrings = [...txt.matchAll(/"((?:CREATE|SELECT|INSERT|UPDATE|DELETE|DROP|ALTER|REPLACE)\s[^"]+)"/gi)].map(m => m[1]);
  xjClasses.push({
    file: f,
    compiledFrom,
    lines: txt.split(/\r?\n/).length,
    toStringPreview: toStringMatch ? toStringMatch.slice(0, 120) : null,
    sqlCount: sqlStrings.length,
    sqlSamples: sqlStrings,
  });
}
fs.writeFileSync(path.join(OUT_DIR, 'xj_catalog.json'), JSON.stringify(xjClasses, null, 2));

console.log('Deep inspect complete. xj classes:', xjClasses.length, 'sitemap locs:', locs.length, 'web AST hits:', webCatalogHits.length);
