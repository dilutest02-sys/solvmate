import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { once } from 'node:events';
import handler from '../../api/index';
import { runDeploymentSmoke } from './checks';

// A local-only harness: emulate Vercel's static-file precedence, then invoke the
// actual Vercel entry/adapter for every remaining request. Never deploy this file.
const clientRoot = path.resolve('dist/client');
const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon',
};

async function run(): Promise<void> {
  await stat(path.resolve('dist/server/_expo/routes.json'));
  const server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
      const file = path.resolve(clientRoot, `.${pathname === '/' ? '/index.html' : pathname}`);
      if (file.startsWith(`${clientRoot}${path.sep}`) && ['GET', 'HEAD'].includes(request.method ?? '')) {
        try {
          if ((await stat(file)).isFile()) {
            response.setHeader('content-type', mime[path.extname(file)] ?? 'application/octet-stream');
            response.end(request.method === 'HEAD' ? undefined : await readFile(file));
            return;
          }
        } catch { /* Non-static requests go to Expo's Vercel adapter. */ }
      }
      await handler(request, response);
    } catch {
      response.statusCode = 500;
      response.end('Local exported-server verification failed.');
    }
  });
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const address = server.address();
    assert.ok(address && typeof address === 'object');
    await runDeploymentSmoke(`http://127.0.0.1:${address.port}`);
    console.log('Local Vercel adapter smoke passed. This does not verify a cloud deployment.');
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

run().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Local exported-server verification failed.');
  process.exitCode = 1;
});
