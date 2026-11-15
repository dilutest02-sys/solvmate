const fs = require('fs');
const path = require('path');
const ts = require('D:/all-antigravity/projects/brilliant-clone/node_modules/typescript');

const ROOT = 'D:/all-antigravity/projects/REA';
const SCRATCH = path.join(ROOT, 'scratch');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

// AST Unminifier Transform (Wakaru-equivalent structural unminification)
function createUnminifyTransformer() {
  return (context) => {
    const { factory } = context;

    function splitCommaExpressions(expr) {
      const parts = [];
      function collect(node) {
        if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.CommaToken) {
          collect(node.left);
          collect(node.right);
        } else {
          parts.push(node);
        }
      }
      collect(expr);
      return parts;
    }

    function visit(node) {
      // !0 -> true, !1 -> false
      if (
        ts.isPrefixUnaryExpression(node) &&
        node.operator === ts.SyntaxKind.ExclamationToken &&
        ts.isNumericLiteral(node.operand)
      ) {
        if (node.operand.text === '0') return factory.createTrue();
        if (node.operand.text === '1') return factory.createFalse();
      }

      // void 0 -> undefined
      if (ts.isVoidExpression(node) && ts.isNumericLiteral(node.expression) && node.expression.text === '0') {
        return factory.createIdentifier('undefined');
      }

      // Expand statement lists (Block, SourceFile) to split comma expressions & short-circuit statements
      if (ts.isBlock(node) || ts.isSourceFile(node)) {
        const newStmts = [];
        for (const stmt of node.statements) {
          const visitedStmt = ts.visitNode(stmt, visit);
          if (ts.isExpressionStatement(visitedStmt)) {
            const parts = splitCommaExpressions(visitedStmt.expression);
            for (const part of parts) {
              if (
                ts.isBinaryExpression(part) &&
                part.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
              ) {
                newStmts.push(
                  factory.createIfStatement(
                    part.left,
                    factory.createBlock([factory.createExpressionStatement(part.right)], true)
                  )
                );
              } else {
                newStmts.push(factory.createExpressionStatement(part));
              }
            }
          } else if (ts.isReturnStatement(visitedStmt) && visitedStmt.expression) {
            const parts = splitCommaExpressions(visitedStmt.expression);
            if (parts.length > 1) {
              for (let i = 0; i < parts.length - 1; i++) {
                newStmts.push(factory.createExpressionStatement(parts[i]));
              }
              newStmts.push(factory.createReturnStatement(parts[parts.length - 1]));
            } else {
              newStmts.push(visitedStmt);
            }
          } else {
            newStmts.push(visitedStmt);
          }
        }
        if (ts.isBlock(node)) {
          return factory.updateBlock(node, newStmts);
        }
        return factory.updateSourceFile(node, newStmts);
      }

      return ts.visitEachChild(node, visit, context);
    }

    return (rootNode) => ts.visitNode(rootNode, visit);
  };
}

const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });

function unminifyAndFormatCode(code, fileName = 'module.js') {
  const sf = ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const result = ts.transform(sf, [createUnminifyTransformer()]);
  const out = printer.printFile(result.transformed[0]);
  result.dispose();
  return out;
}

// 1. Extract SSR __NEXT_DATA__ payloads
const ssrDir = path.join(SCRATCH, 'ssr_payloads');
ensureDir(ssrDir);
for (const htmlFile of ['lesson.html', 'pre_algebra.html', 'landing.html']) {
  const fullPath = path.join(ROOT, 'artifacts/web_html', htmlFile);
  const html = fs.readFileSync(fullPath, 'utf8');
  const m = html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (m) {
    const parsed = JSON.parse(m[1]);
    const base = htmlFile.replace('.html', '');
    fs.writeFileSync(path.join(ssrDir, `${base}.next_data.json`), JSON.stringify(parsed, null, 2), 'utf8');
    console.log(`Extracted ${base}.next_data.json: top keys =`, Object.keys(parsed), 'pageProps keys =', Object.keys(parsed.props?.pageProps || {}));
  }
}

// 2. Unpack Turbopack chunks in artifacts/web_chunks
const webOutDir = path.join(SCRATCH, 'unpacked_web');
ensureDir(webOutDir);
const chunkDir = path.join(ROOT, 'artifacts/web_chunks');
const chunkFiles = fs.readdirSync(chunkDir).filter(f => f.endsWith('.js')).sort();
const webManifest = [];

for (const chunkFile of chunkFiles) {
  const raw = fs.readFileSync(path.join(chunkDir, chunkFile), 'utf8');
  const sf = ts.createSourceFile(chunkFile, raw, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);

  let foundTurbopackPush = false;
  function findPush(node) {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === 'push' &&
      node.arguments.length === 1 &&
      ts.isArrayLiteralExpression(node.arguments[0]) &&
      node.expression.expression.getText(sf).includes('TURBOPACK')
    ) {
      foundTurbopackPush = true;
      const elems = node.arguments[0].elements;
      let pendingIds = [];
      let factoryIdx = 0;
      for (let i = 1; i < elems.length; i++) {
        const el = elems[i];
        if (ts.isNumericLiteral(el) || ts.isStringLiteral(el)) {
          pendingIds.push(el.text);
        } else if (ts.isArrowFunction(el) || ts.isFunctionExpression(el)) {
          const ids = pendingIds.length > 0 ? pendingIds.slice() : [`anon_${factoryIdx}`];
          pendingIds = [];
          factoryIdx++;

          const fnText = el.getText(sf);
          const wrappedCode = `// Chunk: ${chunkFile}\n// Module IDs: ${ids.join(', ')}\nconst moduleFactory = ${fnText};\n`;
          const formatted = unminifyAndFormatCode(wrappedCode, `${ids[0]}.js`);
          const outName = `${chunkFile.replace('.js', '')}__mod_${String(ids[0]).replace(/[^a-zA-Z0-9_-]/g, '_')}.js`;
          fs.writeFileSync(path.join(webOutDir, outName), formatted, 'utf8');

          // Collect imports e.i(12345) and exported names e.s(["Name", ...])
          const imports = [...fnText.matchAll(/\b\w+\.i\((\d+)\)/g)].map(m => Number(m[1]));
          const exports = [...fnText.matchAll(/\b\w+\.s\(\[([^\]]+)\]/g)].map(m => m[1]);
          webManifest.push({
            chunk: chunkFile,
            outFile: outName,
            moduleIds: ids,
            imports: [...new Set(imports)],
            exportsPreview: exports.slice(0, 10),
            size: formatted.length,
          });
        }
      }
    }
    ts.forEachChild(node, findPush);
  }
  findPush(sf);

  if (!foundTurbopackPush) {
    const formatted = unminifyAndFormatCode(raw, chunkFile);
    const outName = `${chunkFile.replace('.js', '')}__raw.js`;
    fs.writeFileSync(path.join(webOutDir, outName), formatted, 'utf8');
    webManifest.push({
      chunk: chunkFile,
      outFile: outName,
      moduleIds: ['raw'],
      imports: [],
      exportsPreview: [],
      size: formatted.length,
    });
  }
}
fs.writeFileSync(path.join(webOutDir, '_manifest.json'), JSON.stringify(webManifest, null, 2), 'utf8');
console.log(`Unpacked ${webManifest.length} modules/files from ${chunkFiles.length} web_chunks into scratch/unpacked_web`);

// 3. Unpack Webpack 4 bundle: course-search.bundle.js
const searchOutDir = path.join(SCRATCH, 'unpacked_search');
ensureDir(searchOutDir);
const searchRaw = fs.readFileSync(
  path.join(ROOT, 'artifacts/apk_decompiled/resources/assets/js/course-search.bundle.js'),
  'utf8'
);
const searchSf = ts.createSourceFile('course-search.bundle.js', searchRaw, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
const searchManifest = [];

// Top-level `!function(e){...}([mod0, mod1, ...])`
function findWebpackModules(node) {
  if (
    ts.isCallExpression(node) &&
    (ts.isFunctionExpression(node.expression) || ts.isParenthesizedExpression(node.expression)) &&
    node.arguments.length === 1 &&
    ts.isArrayLiteralExpression(node.arguments[0])
  ) {
    const mods = node.arguments[0].elements;
    mods.forEach((modEl, idx) => {
      const modText = modEl.getText(searchSf);
      const wrapped = `// Webpack Module Index: ${idx}\nconst webpackModule_${idx} = ${modText};\n`;
      const formatted = unminifyAndFormatCode(wrapped, `search_mod_${idx}.js`);
      const outName = `mod_${String(idx).padStart(3, '0')}.js`;
      fs.writeFileSync(path.join(searchOutDir, outName), formatted, 'utf8');
      searchManifest.push({
        index: idx,
        outFile: outName,
        size: formatted.length,
        preview: formatted.slice(0, 200).replace(/\s+/g, ' '),
      });
    });
    return;
  }
  ts.forEachChild(node, findWebpackModules);
}
findWebpackModules(searchSf);
fs.writeFileSync(path.join(searchOutDir, '_manifest.json'), JSON.stringify(searchManifest, null, 2), 'utf8');
console.log(`Unpacked ${searchManifest.length} Webpack modules from course-search.bundle.js into scratch/unpacked_search`);
