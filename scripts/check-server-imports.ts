import assert from 'node:assert/strict';
import path from 'node:path';
import ts from 'typescript';

const root = process.cwd();
const configPath = ts.findConfigFile(root, ts.sys.fileExists, 'tsconfig.json');
assert(configPath, 'Missing tsconfig.json');
const config = ts.readConfigFile(configPath, ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
const normalize = (file: string) => path.resolve(file).replaceAll('\\', '/');
const serverRoot = `${normalize(path.join(root, 'lib/server'))}/`;
const forbidden =
  /^(?:@prisma(?:\/|$)|prisma(?:\/|$)|pg(?:\/|$)|dotenv(?:\/|$)|embedded-postgres(?:\/|$)|@clerk\/backend(?:\/|$)|expo-server(?:\/|$))/;
const visited = new Set<string>();
const failures: string[] = [];

function visit(file: string, chain: string[]): void {
  const absolute = normalize(file);
  if (visited.has(absolute)) return;
  visited.add(absolute);
  const sourceText = ts.sys.readFile(absolute);
  if (sourceText === undefined) return;
  const source = ts.createSourceFile(absolute, sourceText, ts.ScriptTarget.Latest, true);
  const imports: string[] = [];
  function inspect(node: ts.Node): void {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      imports.push(node.moduleSpecifier.text);
    }
    if (ts.isCallExpression(node) && node.arguments.length === 1 &&
        (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
          (ts.isIdentifier(node.expression) && node.expression.text === 'require')) &&
        ts.isStringLiteral(node.arguments[0])) {
      imports.push(node.arguments[0].text);
    }
    ts.forEachChild(node, inspect);
  }
  inspect(source);
  for (const specifier of imports) {
    const next = [...chain, path.relative(root, absolute), specifier];
    const resolved = ts.resolveModuleName(specifier, absolute, parsed.options, ts.sys).resolvedModule;
    if (forbidden.test(specifier) || (resolved && normalize(resolved.resolvedFileName).startsWith(serverRoot))) {
      failures.push(next.join(' -> '));
    } else if (resolved && !resolved.isExternalLibraryImport && !resolved.resolvedFileName.endsWith('.d.ts')) {
      visit(resolved.resolvedFileName, next);
    }
  }
}

for (const file of parsed.fileNames) {
  const relative = path.relative(root, file).replaceAll('\\', '/');
  if ((relative.startsWith('app/') || relative.startsWith('components/')) &&
      !relative.endsWith('+api.ts') && !relative.endsWith('+middleware.ts')) {
    visit(file, []);
  }
}
assert.equal(failures.length, 0, `Client imports server-only code:\n${failures.join('\n')}`);
console.log(`Client/server import check passed (${visited.size} source files).`);
