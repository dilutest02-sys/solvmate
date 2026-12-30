import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  AgentHttpError,
  buildVercelCurlInvocation,
  parseHttpStatusFromHeaders,
  redactSecrets,
  requestAgentJson,
  splitOriginAndPath,
} from '../http-transport';

let checks = 0;
async function check(label: string, fn: () => void | Promise<void>): Promise<void> {
  await fn();
  checks += 1;
  console.log(`PASS ${label}`);
}

async function main(): Promise<void> {
  await check('splitOriginAndPath enforces HTTPS and same-origin paths', () => {
    const split = splitOriginAndPath('https://preview.example.com/', 'api/agent/courses?x=1');
    assert.equal(split.origin, 'https://preview.example.com');
    assert.equal(split.path, '/api/agent/courses?x=1');
    assert.equal(split.fullUrl, 'https://preview.example.com/api/agent/courses?x=1');

    assert.throws(() => splitOriginAndPath('http://preview.example.com', '/api/health'));
    assert.throws(() => splitOriginAndPath('https://preview.example.com', 'https://evil.example/x'));
    assert.throws(() => splitOriginAndPath('https://preview.example.com', '//evil.example/x'));
  });

  await check('parseHttpStatusFromHeaders handles single, chained, and malformed headers', () => {
    assert.equal(
      parseHttpStatusFromHeaders('HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n'),
      200
    );
    assert.equal(
      parseHttpStatusFromHeaders(
        'HTTP/1.1 100 Continue\r\n\r\nHTTP/2 401\r\nContent-Type: application/json\r\n'
      ),
      401
    );
    assert.throws(() => parseHttpStatusFromHeaders('no headers here'));
    assert.throws(() => parseHttpStatusFromHeaders('HTTP/1.1 bad'));
    assert.throws(() => parseHttpStatusFromHeaders('HTTP/1.1 999 Invalid'));
  });

  await check('buildVercelCurlInvocation uses only supported vercel curl flags and keeps secrets out of argv', () => {
    const getInv = buildVercelCurlInvocation({
      origin: 'https://preview.example.com',
      path: '/api/agent/courses/how_to_learn_v1',
      method: 'GET',
      requestHeaderFile: '/tmp/test.reqhdr',
      responseHeaderFile: '/tmp/test.reshdr',
      responseBodyFile: '/tmp/test.resbody',
      npmExecPath: '/path/to/npm-cli.js',
      nodeExecPath: '/usr/bin/node',
    });
    assert.equal(getInv.command, '/usr/bin/node');
    assert.ok(!getInv.args.includes('--config'), '--config is unsupported by vercel curl');
    assert.ok(!getInv.args.includes('--write-out'), '--write-out is not reliable in vercel curl');
    assert.ok(getInv.args.includes('--header'));
    assert.ok(getInv.args.includes('@/tmp/test.reqhdr'));
    assert.ok(getInv.args.includes('--dump-header'));
    assert.ok(getInv.args.includes('/tmp/test.reshdr'));
    assert.ok(getInv.args.includes('--output'));
    assert.ok(getInv.args.includes('/tmp/test.resbody'));
    assert.ok(!getInv.args.includes('--data-binary'));
    assert.ok(getInv.args.includes('--deployment'));
    assert.ok(getInv.args.includes('https://preview.example.com'));

    const postInv = buildVercelCurlInvocation({
      origin: 'https://preview.example.com',
      path: '/api/agent/courses/how_to_learn_v1/lessons',
      method: 'POST',
      requestHeaderFile: '/tmp/test.reqhdr',
      responseHeaderFile: '/tmp/test.reshdr',
      responseBodyFile: '/tmp/test.resbody',
      bodyFile: '/tmp/body.json',
      npmExecPath: '',
    });
    assert.equal(postInv.command, 'npx');
    assert.ok(postInv.args.includes('--data-binary'));
    assert.ok(postInv.args.includes('@/tmp/body.json'));
    assert.ok(postInv.args.includes('POST'));
  });

  await check('redactSecrets scrubs API keys and bypass secrets from error output', () => {
    const apiKey = 'sk_solv_super_secret_token_123';
    const bypass = 'bypass_secret_xyz_456';
    const redacted = redactSecrets(`fail ${apiKey} and ${bypass} again ${apiKey}`, [apiKey, bypass]);
    assert.ok(!redacted.includes(apiKey));
    assert.ok(!redacted.includes(bypass));
    assert.equal(redacted, 'fail [REDACTED] and [REDACTED] again [REDACTED]');
  });

  await check('requestAgentJson fetch mode handles 200 JSON, bypass header, and redacts non-2xx errors', async () => {
    const originalFetch = globalThis.fetch;
    const apiKey = 'sk_solv_test_secret_abc';
    const bypassSecret = 'bypass_test_secret_def';
    let capturedHeaders: Record<string, string> = {};

    try {
      globalThis.fetch = (async (_input: string | URL | Request, init?: RequestInit) => {
        capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
        return new Response(JSON.stringify({ ok: true, id: 'c1' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }) as typeof fetch;

      const result = await requestAgentJson<{ ok: boolean; id: string }>(
        {
          origin: 'https://preview.example.com',
          apiKey,
          bypassSecret,
          viaVercel: false,
        },
        { method: 'POST', path: '/api/agent/courses', body: { title: 'Test' } }
      );
      assert.deepEqual(result, { ok: true, id: 'c1' });
      assert.equal(capturedHeaders.Authorization, `Bearer ${apiKey}`);
      assert.equal(capturedHeaders['x-vercel-protection-bypass'], bypassSecret);

      globalThis.fetch = (async () =>
        new Response(
          JSON.stringify({ error: { message: `Invalid token ${apiKey} / ${bypassSecret}` } }),
          { status: 401, headers: { 'content-type': 'application/json' } }
        )) as typeof fetch;

      await assert.rejects(
        requestAgentJson(
          { origin: 'https://preview.example.com', apiKey, bypassSecret, viaVercel: false },
          { method: 'GET', path: '/api/agent/courses' }
        ),
        (err: unknown) => {
          assert.ok(err instanceof AgentHttpError);
          assert.equal(err.status, 401);
          assert.ok(!err.message.includes(apiKey), 'API key leaked in error message');
          assert.ok(!err.message.includes(bypassSecret), 'Bypass secret leaked in error message');
          return true;
        }
      );

      globalThis.fetch = (async () => {
        throw new Error(`network failure carrying ${apiKey}`);
      }) as typeof fetch;

      await assert.rejects(
        requestAgentJson(
          { origin: 'https://preview.example.com', apiKey, viaVercel: false },
          { method: 'GET', path: '/api/agent/courses' }
        ),
        (err: unknown) => {
          assert.ok(err instanceof Error);
          assert.ok(!err.message.includes(apiKey), 'API key leaked in fetch failure');
          return true;
        }
      );
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  await check('requestAgentJson viaVercel cleans up temp files and redacts errors on failure', async () => {
    const originalNpmExec = process.env.npm_execpath;
    const apiKey = 'sk_solv_cleanup_secret_789';
    const beforeFiles = new Set(
      readdirSync(os.tmpdir()).filter((name) => name.startsWith('solvmate-agent-'))
    );
    try {
      process.env.npm_execpath = path.join(os.tmpdir(), 'missing-npm-cli-for-test.js');
      await assert.rejects(
        requestAgentJson(
          { origin: 'https://preview.example.com', apiKey, viaVercel: true },
          { method: 'POST', path: '/api/agent/courses', body: { htmlContent: 'x'.repeat(25_000) } }
        ),
        (err: unknown) => {
          assert.ok(err instanceof Error);
          assert.ok(!err.message.includes(apiKey), 'API key leaked in viaVercel error');
          return true;
        }
      );
      const afterFiles = readdirSync(os.tmpdir()).filter((name) =>
        name.startsWith('solvmate-agent-')
      );
      const leaked = afterFiles.filter((name) => !beforeFiles.has(name));
      assert.deepEqual(leaked, [], `Temp files were not cleaned up: ${leaked.join(', ')}`);
    } finally {
      if (originalNpmExec === undefined) delete process.env.npm_execpath;
      else process.env.npm_execpath = originalNpmExec;
    }
  });

  console.log(`Agent HTTP transport: ${checks} checks passed.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
