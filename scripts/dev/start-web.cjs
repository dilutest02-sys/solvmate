/**
 * `npm run dev:web` — Expo web with the public-DNS fallback preloaded.
 *
 * `npm run web` keeps the stock behaviour; this wrapper exists for networks
 * whose router refuses to resolve `*.neon.tech` (see public-dns.cjs).
 *
 * Expo's dev server can exit when its server-render bundle goes stale after
 * files are added or removed. A short supervised restart keeps the port
 * usable instead of leaving a dead server behind.
 */
const { spawn } = require('node:child_process');
const path = require('node:path');

const preload = path.join(__dirname, 'public-dns.cjs');
const nodeOptions = [process.env.NODE_OPTIONS, `--require=${preload}`].filter(Boolean).join(' ');
const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const delays = [2000, 5000, 15000, 30000];
let attempt = 0;
let startedAt = Date.now();

function launch() {
  startedAt = Date.now();
  const child = spawn(command, ['expo', 'start', '--web', ...process.argv.slice(2)], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: { ...process.env, NODE_OPTIONS: nodeOptions },
  });

  child.on('exit', (code) => {
    if (code === 0) process.exit(0);
    if (Date.now() - startedAt > 5 * 60_000) attempt = 0;
    if (attempt >= delays.length) {
      console.error('[dev:web] Expo exited repeatedly; stopping.');
      process.exit(code ?? 1);
    }
    const wait = delays[attempt++];
    console.error(`[dev:web] Expo exited (${code}); restarting in ${wait / 1000}s.`);
    setTimeout(launch, wait);
  });
}

launch();
