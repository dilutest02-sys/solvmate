import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

const require = createRequire(path.resolve('package.json'));
async function compile(development: boolean) {
  const result = await build({
    stdin: { contents: `
      import React from 'react';
      import { renderToStaticMarkup } from 'react-dom/server';
      import { DevelopmentTestingShell } from './components/development/DevelopmentTestingShell';
      import { setState } from '@/lib/auth-context';
      export function render(state) {
        setState(state);
        return renderToStaticMarkup(React.createElement(DevelopmentTestingShell, null,
          React.createElement('span', null, 'Existing application')));
      }
    `, resolveDir: process.cwd(), loader: 'tsx' },
    bundle: true, write: false, platform: 'node', format: 'cjs', packages: 'external',
    define: { __DEV__: String(development) },
    plugins: [{ name: 'isolated-shell-adapters', setup(plugin) {
      plugin.onResolve({ filter: /^@\/lib\/auth-context$/ }, () => ({ path: 'auth', namespace: 'adapter' }));
      plugin.onResolve({ filter: /^expo-router$/ }, () => ({ path: 'router', namespace: 'adapter' }));
      plugin.onResolve({ filter: /^react-native-safe-area-context$/ }, () => ({ path: 'safe-area', namespace: 'adapter' }));
      plugin.onResolve({ filter: /^@expo\/vector-icons$/ }, () => ({ path: 'icons', namespace: 'adapter' }));
      plugin.onResolve({ filter: /^react-native$/ }, () => ({ path: require.resolve('react-native-web'), external: true }));
      plugin.onLoad({ filter: /.*/, namespace: 'adapter' }, ({ path: name }) => ({ contents: {
        auth: 'let state; export const setState = value => {state = value}; export const useAuth = () => state;',
        router: 'export const useRouter = () => ({push(){throw new Error("SSR must not navigate")}});',
        'safe-area': 'export { View as SafeAreaView } from "react-native-web";',
        icons: 'export const Ionicons = () => null;',
      }[name] ?? '', resolveDir: process.cwd() }));
    } }],
  });
  const module = { exports: {} as { render: (state: object) => string } };
  new Function('require', 'module', 'exports', result.outputFiles[0].text)(require, module, module.exports);
  return module.exports.render;
}

async function main() {
  const render = await compile(true);
  const base = { canEnterDevelopmentPreview: true, isDemoMode: false, profile: null, identityPhase: 'signed_out' };
  const signedOut = render(base);
  assert(signedOut.includes('Open development testing'));
  assert(signedOut.includes('Signed out'));
  assert(signedOut.includes('Existing application'));
  for (const [role, label] of [['teacher', 'Owner'], ['student', 'Student'], ['parent', 'Parent']]) {
    const html = render({ ...base, isDemoMode: true, profile: { id: `demo-${role}`, role } });
    assert(html.includes('TEST DATA')); assert(html.includes(`${label} preview`));
    assert(html.includes('Open development testing'));
  }
  const real = render({ ...base, canEnterDevelopmentPreview: false, identityPhase: 'ready' });
  assert(!real.includes('Open development testing')); assert(real.includes('Existing application'));
  const production = await compile(false);
  // Even a forged adapter snapshot cannot expose the development control in production rendering.
  const html = production({ ...base, isDemoMode: true, profile: { id: 'demo-parent', role: 'parent' } });
  assert(!html.includes('TEST DATA')); assert(!html.includes('Open development testing'));
  assert(html.includes('Existing application'));
  console.log('Testing shell: 6 SSR rendering checks passed (not interactive/native verification).');

  const layout = await build({
    stdin: { contents: `
      import Layout from './app/(teacher)/_layout';
      import StudentLayout from './app/(student)/_layout';
      export const screens = Layout().props.children.map(screen => screen.props);
      export const studentScreens = StudentLayout().props.children.map(screen => screen.props);
    `, resolveDir: process.cwd(), loader: 'tsx' },
    bundle: true, write: false, platform: 'node', format: 'cjs', packages: 'external',
    plugins: [{ name: 'isolated-teacher-layout', setup(plugin) {
      plugin.onResolve({ filter: /^(expo-router|@expo\/vector-icons|@\/constants\/theme)$/ }, args => ({ path: args.path, namespace: 'layout-adapter' }));
      plugin.onLoad({ filter: /.*/, namespace: 'layout-adapter' }, ({ path: name }) => ({ contents: {
        'expo-router': 'export const Tabs = Object.assign(() => null, { Screen: () => null });',
        '@expo/vector-icons': 'export const Ionicons = () => null;',
        '@/constants/theme': 'export const Colors = {light: {}};',
      }[name] ?? '' }));
    } }],
  });
  type Screen = { name: string; options: { href?: unknown; hidden?: boolean; tabBarButton?: () => unknown } };
  const module = { exports: {} as { screens: Screen[]; studentScreens: Screen[] } };
  new Function('require', 'module', 'exports', layout.outputFiles[0].text)(require, module, module.exports);
  assert.deepEqual(module.exports.screens.map(screen => screen.name), ['curriculum/index', 'students', 'decks', 'settings']);
  for (const name of ['decks', 'settings']) {
    const options = module.exports.screens.find(screen => screen.name === name)!.options;
    // SDK 58 converts href:null to a hidden route that redirects instead of remaining reachable.
    assert.equal(options.href, undefined);
    assert.notEqual(options.hidden, true);
    assert.equal(options.tabBarButton?.(), null);
  }
  console.log('Teacher layout: registered child names and 2 navigable hidden-button routes passed (configuration checks only).');
  const curriculum = module.exports.studentScreens.find(screen => screen.name === 'curriculum')!.options;
  assert.equal(curriculum.href, undefined);
  assert.notEqual(curriculum.hidden, true);
  assert.equal(curriculum.tabBarButton?.(), null);
  console.log('Student layout: nested curriculum remains navigable without a tab button (configuration check only).');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
