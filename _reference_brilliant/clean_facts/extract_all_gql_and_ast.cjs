const fs = require('fs');
const path = require('path');
const ts = require('D:/all-antigravity/projects/brilliant-clone/node_modules/typescript');

const UNPACKED_WEB = 'D:/all-antigravity/projects/REA/scratch/unpacked_web';
const SSR_DIR = 'D:/all-antigravity/projects/REA/scratch/ssr_payloads';
const OUT_DIR = 'C:/Users/itsad/AppData/Local/Temp/kilo/exact_extract';

fs.mkdirSync(OUT_DIR, { recursive: true });

const webFiles = fs.readdirSync(UNPACKED_WEB).filter(f => f.endsWith('.js'));

const gqlDocuments = [];
const kojiHits = [];
const lessonAstModules = [];
const bridgeWebModules = [];

function prettyPrintJs(code) {
  const sf = ts.createSourceFile('mod.js', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const transformer = context => {
    const visit = node => {
      if (ts.isVariableStatement(node) && node.declarationList.declarations.length > 1) {
        const flags = node.declarationList.flags;
        return node.declarationList.declarations.map(decl =>
          ts.factory.createVariableStatement(
            node.modifiers,
            ts.factory.createVariableDeclarationList([ts.visitEachChild(decl, visit, context)], flags)
          )
        );
      }
      return ts.visitEachChild(node, visit, context);
    };
    return root => ts.visitNode(root, visit);
  };
  const res = ts.transform(sf, [transformer]);
  const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });
  const out = printer.printFile(res.transformed[0]);
  res.dispose();
  return out;
}

for (const file of webFiles) {
  const full = path.join(UNPACKED_WEB, file);
  const content = fs.readFileSync(full, 'utf8');

  // 1. Extract all GraphQL template literals (.gql`...` or gql`...` or template strings containing query/mutation/fragment)
  const sf = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  function walk(node) {
    if (ts.isTaggedTemplateExpression(node)) {
      const tagText = node.tag.getText(sf);
      if (tagText.endsWith('gql')) {
        const rawText = node.template.getText(sf);
        gqlDocuments.push({ file, tag: tagText, query: rawText.slice(1, -1).trim() });
      }
    } else if (ts.isNoSubstitutionTemplateLiteral(node) || ts.isStringLiteral(node)) {
      const txt = node.text;
      if (/^\s*(query|mutation|fragment|subscription)\s+[A-Za-z0-9_]+/.test(txt) && txt.includes('{')) {
        gqlDocuments.push({ file, tag: 'literal', query: txt.trim() });
      }
    }
    ts.forEachChild(node, walk);
  }
  walk(sf);

  // 2. Koji / Rive state machine triggers
  if (/AskKoji|ask_koji|askKojiRiveHref|successBigOne|correctAfterIncorrect|yesAnd|lookUp|lookLeft|isTalking|kojiSpeechBubble/i.test(content)) {
    kojiHits.push({ file, size: content.length });
    fs.writeFileSync(path.join(OUT_DIR, 'koji__' + file), prettyPrintJs(content));
  }

  // 3. Lesson AST / Component rendering / Problem / Interactive modules
  if (/LessonProblem|LessonInteractive|LessonConceptBox|LessonExplanation|steppableNonInteractiveExplanation|explorableInteractive|difficultySchema/.test(content)) {
    lessonAstModules.push({ file, size: content.length });
    fs.writeFileSync(path.join(OUT_DIR, 'lesson__' + file), prettyPrintJs(content));
  }

  // 4. Web side of Android / Native Bridge
  if (/brilliantBridge|window\.Android|LessonBridge|sendMessageAcrossLegacyNativeBridge|sendMessageAcrossFancyBridge/.test(content)) {
    bridgeWebModules.push({ file, size: content.length });
    fs.writeFileSync(path.join(OUT_DIR, 'bridge__' + file), prettyPrintJs(content));
  }
}

// Deduplicate gqlDocuments by query text
const seenGql = new Map();
for (const doc of gqlDocuments) {
  if (!seenGql.has(doc.query)) {
    seenGql.set(doc.query, { files: [doc.file], query: doc.query });
  } else {
    seenGql.get(doc.query).files.push(doc.file);
  }
}

fs.writeFileSync(path.join(OUT_DIR, 'all_web_graphql.json'), JSON.stringify([...seenGql.values()], null, 2));

// Inspect SSR payloads keys & root structures
const ssrSummary = {};
for (const f of fs.readdirSync(SSR_DIR).filter(x => x.endsWith('.json'))) {
  const data = JSON.parse(fs.readFileSync(path.join(SSR_DIR, f), 'utf8'));
  const pageProps = data?.props?.pageProps || {};
  const apolloState = pageProps.apolloState || {};
  const apolloKeys = Object.keys(apolloState);
  ssrSummary[f] = {
    topKeys: Object.keys(data),
    query: data.query,
    page: data.page,
    pagePropsKeys: Object.keys(pageProps),
    nonApolloPageProps: Object.fromEntries(
      Object.entries(pageProps).filter(([k]) => k !== 'apolloState')
    ),
    apolloKeysCount: apolloKeys.length,
    apolloKeysSample: apolloKeys.slice(0, 50),
    rootQueryKeys: apolloState.ROOT_QUERY ? Object.keys(apolloState.ROOT_QUERY) : []
  };
}
fs.writeFileSync(path.join(OUT_DIR, 'ssr_detailed_summary.json'), JSON.stringify(ssrSummary, null, 2));

console.log(JSON.stringify({
  uniqueGqlCount: seenGql.size,
  kojiModuleCount: kojiHits.length,
  kojiModules: kojiHits,
  lessonAstModuleCount: lessonAstModules.length,
  lessonAstModules,
  bridgeWebModuleCount: bridgeWebModules.length,
  bridgeWebModules
}, null, 2));
