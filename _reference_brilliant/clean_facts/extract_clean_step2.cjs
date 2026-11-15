const fs = require('fs');
const path = require('path');

const tmpDir = 'C:\\Users\\itsad\\AppData\\Local\\Temp\\kilo';
const step2Dir = path.join(tmpDir, 'step2_work');
const exactDir = path.join(tmpDir, 'exact_extract');
const apkSrc = 'D:\\all-antigravity\\projects\\REA\\artifacts\\apk_decompiled\\sources';

const out = [];

// 1. Untruncated GQL #37 and #47 + Mobile CourseDirectoryQuery
const allGql = JSON.parse(fs.readFileSync(path.join(exactDir, 'all_web_graphql.json'), 'utf8'));
out.push('=== UNTRUNCATED GQL #37 & #47 ===');
allGql.forEach((item, idx) => {
  if (item.query.includes('fragment LessonPath') || item.query.includes('query GetPaywall')) {
    out.push(`--- GQL #${idx + 1} (${item.files[0]}) ---`);
    out.push(item.query);
  }
});

// Mobile GraphQL classes
out.push('\n=== MOBILE GRAPHQL JAVA ===');
for (const rel of [
  'org\\brilliant\\android\\api\\a.java',
  'org\\brilliant\\android\\api\\b.java',
  'org\\brilliant\\android\\api\\c.java',
  'org\\brilliant\\android\\api\\GraphQLException.java',
  'g7\\c.java',
  'ql\\b.java'
]) {
  const p = path.join(apkSrc, rel);
  if (fs.existsSync(p)) {
    out.push(`--- ${rel} ---`);
    out.push(fs.readFileSync(p, 'utf8'));
  }
}

// 2. Clean DTO class fields & enums from core_api_clean.txt and extra_rest_models.txt
function parseJavaClasses(rawText, label) {
  const lines = rawText.split(/\r?\n/);
  const result = [`\n=== CLEAN DTOs: ${label} ===`];
  let currentFile = '';
  let pendingSerialized = null;
  let inMethod = 0;
  let braceDepth = 0;
  let classHeader = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('=== ') || line.startsWith('--- ')) {
      currentFile = line;
      braceDepth = 0;
      pendingSerialized = null;
      result.push('\n' + line);
      continue;
    }
    const trimmed = line.trim();
    if (trimmed.startsWith('/* JADX INFO: compiled from:')) {
      result.push('  ' + trimmed);
      continue;
    }
    if (/^(public|final|abstract)\s+.*(class|enum|interface)\s+/.test(trimmed)) {
      result.push('  CLASS: ' + trimmed.replace(/\{$/, '').trim());
    }
    // Track @uf.c("...")
    const ufMatch = trimmed.match(/^@uf\.c\("([^"]+)"\)/);
    if (ufMatch) {
      pendingSerialized = ufMatch[1];
    }
    // Enum constants at class level (depth 1 or 2)
    if (braceDepth >= 1 && braceDepth <= 2 && /^[A-Z0-9_]+\s*(\([^)]*\))?\s*[,;]$/.test(trimmed)) {
      const enumLine = pendingSerialized ? `@SerializedName("${pendingSerialized}") ${trimmed}` : trimmed;
      result.push('    ENUM: ' + enumLine);
      pendingSerialized = null;
    }
    // Class fields (not inside methods: methods don't end with `;` on declaration unless interface)
    if (/^(private|public|protected)\s+(static\s+)?(final\s+)?[\w.<>, ?\[\]]+\s+\w+(\s*=.*)?;$/
        .test(trimmed)) {
      // Skip synthetic Companion/CREATOR/$VALUES noise if obvious, keep everything else
      const fieldStr = pendingSerialized
        ? `@SerializedName("${pendingSerialized}") ${trimmed}`
        : trimmed;
      result.push('    FIELD: ' + fieldStr);
      pendingSerialized = null;
    }
    // Constructor signature gives exact Kotlin parameter names!
    if (/^public\s+[A-Za-z0-9_]+\([^)]*\)\s*\{?$/.test(trimmed) && !trimmed.includes('Parcel ')) {
      result.push('    CTOR: ' + trimmed.replace(/\{$/, '').trim());
    }
    // toString() often prints exact Kotlin property names!
    if (trimmed.startsWith('return "') && trimmed.includes('=') && trimmed.includes('this.')) {
      result.push('    TOSTRING: ' + trimmed.slice(0, 240));
    }
    for (const ch of line) {
      if (ch === '{') braceDepth++;
      else if (ch === '}') braceDepth = Math.max(0, braceDepth - 1);
    }
  }
  return result.join('\n');
}

out.push(parseJavaClasses(fs.readFileSync(path.join(step2Dir, 'core_api_clean.txt'), 'utf8'), 'core_api_clean'));
out.push(parseJavaClasses(fs.readFileSync(path.join(step2Dir, 'extra_rest_models.txt'), 'utf8'), 'extra_rest_models'));

fs.writeFileSync(path.join(step2Dir, 'clean_api_reference.txt'), out.join('\n'), 'utf8');

// 3. Koji smarts + Web REST + SSR apolloState + Search HTML & Vue templates
const out2 = [];
out2.push('=== DIGEST META ===');
const meta = JSON.parse(fs.readFileSync(path.join(step2Dir, 'digest_meta.json'), 'utf8'));
out2.push(JSON.stringify(meta, null, 2));

// course_search_html raw resource
const rawDir = 'D:\\all-antigravity\\projects\\REA\\artifacts\\apk_decompiled\\res\\raw';
if (fs.existsSync(rawDir)) {
  for (const f of fs.readdirSync(rawDir)) {
    if (f.includes('search')) {
      out2.push(`\n=== RAW RES: ${f} ===`);
      out2.push(fs.readFileSync(path.join(rawDir, f), 'utf8'));
    }
  }
}

// WebContent.kt (org/brilliant/android/ui/web/b.java) & ol/c.java
for (const rel of ['org\\brilliant\\android\\ui\\web\\b.java', 'ol\\c.java']) {
  const p = path.join(apkSrc, rel);
  if (fs.existsSync(p)) {
    out2.push(`\n=== ${rel} ===`);
    out2.push(fs.readFileSync(p, 'utf8'));
  }
}

// All search_mod_*.js files in step2_work so we have every Vue component & helper
const searchMods = fs.readdirSync(step2Dir).filter(f => /^search_mod_\d+\.js$/.test(f)).sort();
for (const sm of searchMods) {
  out2.push(`\n=== ${sm} ===`);
  out2.push(fs.readFileSync(path.join(step2Dir, sm), 'utf8'));
}

// Koji files in exact_extract
const exactFiles = fs.readdirSync(exactDir).sort();
out2.push('\n=== EXACT EXTRACT FILE LIST ===');
out2.push(exactFiles.join('\n'));
for (const ef of exactFiles) {
  if (ef.startsWith('koji__') || ef.includes('apollo') || ef.includes('ssr')) {
    const content = fs.readFileSync(path.join(exactDir, ef), 'utf8');
    out2.push(`\n=== EXACT: ${ef} (len=${content.length}) ===`);
    // wrap long lines at 160 chars if single-line
    const lines = content.split(/\r?\n/);
    for (const l of lines.slice(0, 400)) {
      if (l.length > 180) {
        for (let k = 0; k < l.length; k += 180) {
          out2.push(l.slice(k, k + 180));
        }
      } else {
        out2.push(l);
      }
    }
  }
}

// Also digest_koji_and_web_rest.txt
const dk = fs.readFileSync(path.join(step2Dir, 'digest_koji_and_web_rest.txt'), 'utf8');
out2.push('\n=== DIGEST KOJI & WEB REST ===');
for (const l of dk.split(/\r?\n/)) {
  if (l.length > 180) {
    for (let k = 0; k < l.length; k += 180) out2.push(l.slice(k, k + 180));
  } else {
    out2.push(l);
  }
}

fs.writeFileSync(path.join(step2Dir, 'clean_search_and_koji.txt'), out2.join('\n'), 'utf8');
console.log('Done:', {
  clean_api_lines: out.join('\n').split('\n').length,
  clean_search_koji_lines: out2.join('\n').split('\n').length
});
