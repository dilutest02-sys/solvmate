import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFile, unlink } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type { SmokeTransport } from './checks';

const execute = promisify(execFile);

/** Vercel's CLI handles its hosting bypass token; no Clerk session is supplied. */
export function vercelTransport(origin: string): SmokeTransport {
  const deployment = new URL(origin);
  assert.equal(deployment.protocol, 'https:', 'Vercel verification requires HTTPS.');
  const npmCli = process.env.npm_execpath;
  assert.ok(npmCli, 'Run protected verification through npm run test:deployment.');

  return async (url, method) => {
    assert.equal(url.origin, deployment.origin, 'Protected smoke requests must stay on the deployment.');
    const prefix = path.join(os.tmpdir(), `solvmate-smoke-${randomUUID()}`);
    const headerFile = `${prefix}.headers`;
    const bodyFile = `${prefix}.body`;
    try {
      // Invoke Node directly, not a shell or .cmd interpolation. Never use verbose
      // curl output, print bypass headers or follow redirects to another origin.
      await execute(process.execPath, [
        npmCli, 'exec', '--offline', '--yes', '--package=vercel@65.16.0', '--',
        'vercel', 'curl', url.pathname + url.search, '--deployment', deployment.origin, '--yes', '--',
        '--silent', '--show-error', '--max-time', '10',
        '--header', 'Accept: application/json', '--request', method,
        '--dump-header', headerFile, '--output', bodyFile,
      ], { timeout: 30_000, maxBuffer: 512 * 1024, windowsHide: true });

      const headerText = await readFile(headerFile, 'utf8');
      const block = headerText.trim().split(/\r?\n\r?\n/)
        .filter(value => /^HTTP\//.test(value)).at(-1);
      assert.ok(block, 'Protected request returned no HTTP response headers.');
      const [statusLine, ...lines] = block.split(/\r?\n/);
      const status = Number(statusLine.match(/^HTTP\/\S+\s+(\d{3})/)?.[1]);
      assert.ok(status >= 100 && status <= 599, 'Invalid HTTP response status.');
      const headers = new Headers();
      for (const line of lines) {
        const colon = line.indexOf(':');
        if (colon > 0) headers.append(line.slice(0, colon), line.slice(colon + 1).trim());
      }
      const bytes = await readFile(bodyFile);
      return new Response([204, 205, 304].includes(status) ? null : new Uint8Array(bytes).buffer,
        { status, headers });
    } catch {
      throw new Error('Protected deployment request failed; check CLI login and deployment readiness.');
    } finally {
      // Only these two unique files are removed; no recursive temporary deletion.
      await Promise.allSettled([unlink(headerFile), unlink(bodyFile)]);
    }
  };
}
