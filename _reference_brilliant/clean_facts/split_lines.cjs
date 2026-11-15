const fs = require('fs');
const path = require('path');
const ts = require('D:/all-antigravity/projects/brilliant-clone/node_modules/typescript');

const OUT = 'C:/Users/itsad/AppData/Local/Temp/kilo/clean_facts';
const UNPACKED_WEB = 'D:/all-antigravity/projects/REA/scratch/unpacked_web';

function splitVarDeclsAndPrint(code, filename = 'mod.js') {
  const sf = ts.createSourceFile(filename, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const transformer = (context) => {
    const visit = (node) => {
      if (ts.isVariableStatement(node) && node.declarationList.declarations.length > 1) {
        const flags = node.declarationList.flags;
        return node.declarationList.declarations.map((decl) =>
          ts.factory.createVariableStatement(
            node.modifiers,
            ts.factory.createVariableDeclarationList([ts.visitEachChild(decl, visit, context)], flags)
          )
        );
      }
      return ts.visitEachChild(node, visit, context);
    };
    return (root) => ts.visitNode(root, visit);
  };
  const result = ts.transform(sf, [transformer]);
  const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });
  const printed = printer.printFile(result.transformed[0]);
  result.dispose();
  // Also insert newline after commas inside large object/array literals if any line > 300 chars
  return printed
    .split('\n')
    .map((line) => (line.length > 300 ? line.replace(/,\s*/g, ',\n  ') : line))
    .join('\n');
}

// 1. Full 524779 and 180462 and all modules importing 792493 / 925909 / 733373 / 524779 / 480246
let out1 = [];
for (const f of fs.readdirSync(UNPACKED_WEB)) {
  if (!f.endsWith('.js')) continue;
  const full = path.join(UNPACKED_WEB, f);
  const txt = fs.readFileSync(full, 'utf8');
  if (
    f.includes('mod_524779') ||
    f.includes('mod_180462') ||
    txt.includes('792493') ||
    txt.includes('925909') ||
    txt.includes('useViewModel(') ||
    txt.includes('524779') ||
    txt.includes('480246') ||
    txt.includes('526719') ||
    txt.includes('VM"')
  ) {
    if (txt.length > 120000) continue;
    out1.push(`\n=== ${f} ===\n` + splitVarDeclsAndPrint(txt, f));
  }
}
fs.writeFileSync(path.join(OUT, 'task1_vms_and_ast.txt'), out1.join('\n'));

// 2. Check all .riv files anywhere under REA or brilliant-clone
function findExt(dir, ext, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) findExt(full, ext, results);
    else if (full.toLowerCase().endsWith(ext)) results.push(full);
  }
  return results;
}
const rivs = [
  ...findExt('D:/all-antigravity/projects/REA', '.riv'),
  ...findExt('D:/all-antigravity/projects/brilliant-clone', '.riv')
];
const mds = findExt('D:/all-antigravity/projects/brilliant-clone', '.md');
console.log('RIV files:', rivs);
console.log('Clone MD files:', mds);
console.log('task1_vms_and_ast.txt bytes:', fs.statSync(path.join(OUT, 'task1_vms_and_ast.txt')).size);
