/**
 * `npm run dev:web` — Expo web with the public-DNS fallback preloaded.
 *
 * `npm run web` keeps the stock behaviour; this wrapper exists for networks
 * whose router refuses to resolve `*.neon.tech` (see public-dns.cjs).
 */
const { spawn } = require('node:child_process');
const path = require('node:path');

const preload = path.join(__dirname, 'public-dns.cjs');
const nodeOptions = [process.env.NODE_OPTIONS, `--require=${preload}`].filter(Boolean).join(' ');
const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const child = spawn(command, ['expo', 'start', '--web', ...process.argv.slice(2)], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, NODE_OPTIONS: nodeOptions },
});

child.on('exit', (code) => process.exit(code ?? 0));
