const fs = require('fs');
const path = require('path');

const tempDir = 'C:/Users/itsad/AppData/Local/Temp/kilo';
const outDir = path.join(tempDir, 'step2_work');
fs.mkdirSync(outDir, { recursive: true });

function statSummary(filePath) {
  if (!fs.existsSync(filePath)) return { exists: false, filePath };
  const content = fs.readFileSync(filePath, 'utf8');
  return {
    filePath,
    bytes: Buffer.byteLength(content, 'utf8'),
    lines: content.split(/\r?\n/).length,
  };
}

const filesToCheck = [
  path.join(tempDir, 'clean_facts/task1_facts.txt'),
  path.join(tempDir, 'clean_facts/task2_apk_graphql.txt'),
  path.join(tempDir, 'clean_facts/task2_db_rest.txt'),
  path.join(tempDir, 'clean_facts/task3_facts.txt'),
  path.join(tempDir, 'clean_facts/task4_facts.txt'),
  path.join(tempDir, 'exact_extract/all_web_graphql.json'),
  path.join(tempDir, 'deep_dump/course_search_app_all.js'),
  path.join(tempDir, 'deep_dump/apk_deep_index.json'),
];

const stats = filesToCheck.map(statSummary);

// Find mod_511452 across scratch/unpacked_web and tempDir
function findMod511452(rootDir) {
  const hits = [];
  if (!fs.existsSync(rootDir)) return hits;
  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    const full = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      hits.push(...findMod511452(full));
    } else if (entry.name.includes('511452')) {
      hits.push(statSummary(full));
    }
  }
  return hits;
}

const mod511452Hits = [
  ...findMod511452('D:/all-antigravity/projects/REA/scratch/unpacked_web'),
  ...findMod511452(tempDir),
];

// Inspect all_web_graphql.json structure
const allWebGql = JSON.parse(
  fs.readFileSync(path.join(tempDir, 'exact_extract/all_web_graphql.json'), 'utf8')
);
const gqlSummary = {
  type: Array.isArray(allWebGql) ? 'array' : typeof allWebGql,
  keysOrLength: Array.isArray(allWebGql) ? allWebGql.length : Object.keys(allWebGql),
  sampleKeys: Array.isArray(allWebGql)
    ? Object.keys(allWebGql[0] || {})
    : Object.keys(allWebGql).slice(0, 10),
};

// Inspect unpacked_search manifest / module sizes
const searchDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_search';
const searchMods = fs.readdirSync(searchDir)
  .filter((f) => f.endsWith('.js'))
  .map((f) => {
    const c = fs.readFileSync(path.join(searchDir, f), 'utf8');
    const firstLine = c.split(/\r?\n/).slice(0, 3).join(' ').slice(0, 90);
    return { f, bytes: c.length, lines: c.split(/\r?\n/).length, preview: firstLine };
  });

const summary = {
  stats,
  mod511452Hits,
  gqlSummary,
  searchModCount: searchMods.length,
  nonVendorSearchMods: searchMods.filter((m) => m.bytes < 40000),
};

fs.writeFileSync(path.join(outDir, 'overview.json'), JSON.stringify(summary, null, 2));
console.log('Wrote step2_work/overview.json; gql:', JSON.stringify(gqlSummary), 'mod511452Hits:', mod511452Hits.length);
