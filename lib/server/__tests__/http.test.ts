import assert from 'node:assert/strict';
import { ApiError, MAX_JSON_BODY_BYTES, jsonResponse, readJsonObject, withApiRoute } from '../http';

let checks = 0;
async function test(name: string, run: () => Promise<void>): Promise<void> {
  await run();
  checks += 1;
  console.log(`PASS ${name}`);
}

function jsonRequest(body: string, headers: Record<string, string> = {}): Request {
  return new Request('https://solvmate.test/api/onboarding', {
    method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body,
  });
}

function status(expected: number) {
  return (error: unknown): boolean => error instanceof ApiError && error.status === expected;
}

async function run(): Promise<void> {
  await test('server generates distinct correlation IDs and ignores a spoofed incoming ID', async () => {
    const route = withApiRoute(async (_request, { requestId, params }) =>
      jsonResponse({ requestId, studentId: params.studentId })
    );
    const ids = new Set<string>();
    for (let index = 0; index < 2; index += 1) {
      const response = await route(new Request('https://solvmate.test/api/test', {
        headers: { 'x-request-id': 'untrusted-id' },
      }), { studentId: 'student-1' });
      const body = await response.json();
      assert.equal(response.status, 200);
      assert.match(body.requestId, /^[0-9a-f-]{36}$/);
      assert.equal(response.headers.get('x-request-id'), body.requestId);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.equal(body.studentId, 'student-1');
      ids.add(body.requestId);
    }
    assert.equal(ids.size, 2);
  });

  await test('known API errors retain their status, code and safe message', async () => {
    const route = withApiRoute(async () => { throw new ApiError(409, 'conflict', 'Try again.'); });
    const response = await route(new Request('https://solvmate.test/api/test'));
    const body = await response.json();
    assert.equal(response.status, 409);
    assert.deepEqual(body.error, { code: 'conflict', message: 'Try again.' });
    assert.equal(response.headers.get('x-request-id'), body.requestId);
  });

  await test('unexpected exceptions emit safe structured 5xx JSON without leaking details', async () => {
    const original = console.error;
    const logs: string[] = [];
    console.error = (...args: unknown[]) => { logs.push(args.map(String).join(' ')); };
    try {
      const route = withApiRoute(async () => {
        throw new Error('private-student-answer secret-token database-password');
      });
      const response = await route(new Request('https://solvmate.test/api/onboarding?token=query-secret', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: 'Bearer header-secret',
        },
        body: '{"private":"private-student-answer"}',
      }));
      const text = await response.text();
      const body = JSON.parse(text);
      assert.equal(response.status, 500);
      assert.equal(body.error.code, 'internal_error');
      assert.equal(logs.length, 1);
      const parsedLog = JSON.parse(logs[0]);
      assert.deepEqual(parsedLog, {
        level: 'error',
        event: 'api.unhandled_error',
        requestId: body.requestId,
        method: 'POST',
        path: '/api/onboarding',
        status: 500,
        code: 'internal_error',
        errorName: 'Error',
      });
      assert.doesNotMatch(
        text + logs.join(''),
        /private-student-answer|secret-token|database-password|query-secret|header-secret/
      );
    } finally { console.error = original; }
  });

  await test('JSON objects and UTF-8 charset parameters are accepted', async () => {
    assert.deepEqual(await readJsonObject(jsonRequest('{"name":"विद्या"}', {
      'content-type': 'application/json; charset=utf-8',
    })), { name: 'विद्या' });
  });

  await test('missing and unsupported content types return 415', async () => {
    for (const request of [
      new Request('https://solvmate.test/api/test', { method: 'POST' }),
      jsonRequest('{}', { 'content-type': 'text/plain' }),
    ]) await assert.rejects(() => readJsonObject(request), status(415));
  });

  await test('malformed, empty and non-object JSON return 400', async () => {
    for (const value of ['', '{', '[]', 'null', 'true', '1', '"text"']) {
      await assert.rejects(() => readJsonObject(jsonRequest(value)), status(400));
    }
  });

  await test('exact byte limit works and one extra byte fails', async () => {
    const exact = JSON.stringify({ value: 'a'.repeat(MAX_JSON_BODY_BYTES - 12) });
    assert.equal(Buffer.byteLength(exact), MAX_JSON_BODY_BYTES);
    assert.equal(typeof (await readJsonObject(jsonRequest(exact))).value, 'string');
    await assert.rejects(() => readJsonObject(jsonRequest(`${exact} `)), status(413));
    const unicode = JSON.stringify({ value: '界'.repeat(MAX_JSON_BODY_BYTES / 2) });
    await assert.rejects(() => readJsonObject(jsonRequest(unicode)), status(413));
  });

  await test('oversized declared lengths fail before reading and invalid lengths fail safely', async () => {
    await assert.rejects(() => readJsonObject(jsonRequest('{}', {
      'content-length': String(MAX_JSON_BODY_BYTES + 1),
    })), status(413));
    await assert.rejects(() => readJsonObject(jsonRequest('{}', { 'content-length': '-1' })), status(400));
  });

  await test('chunked input cannot bypass byte limit using a false Content-Length', async () => {
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(MAX_JSON_BODY_BYTES));
        controller.enqueue(new Uint8Array(1));
      },
      cancel() { cancelled = true; },
    });
    const init: RequestInit & { duplex: string } = {
      method: 'POST', body: stream, duplex: 'half',
      headers: { 'content-type': 'application/json', 'content-length': '2' },
    };
    await assert.rejects(() => readJsonObject(new Request('https://solvmate.test/api/test', init)), status(413));
    assert.equal(cancelled, true);
  });

  await test('a UTF-8 code point split across chunks is decoded correctly', async () => {
    const bytes = new TextEncoder().encode('{"value":"界"}');
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.slice(0, 11));
        controller.enqueue(bytes.slice(11));
        controller.close();
      },
    });
    const init: RequestInit & { duplex: string } = {
      method: 'POST', body: stream, duplex: 'half', headers: { 'content-type': 'application/json' },
    };
    assert.deepEqual(await readJsonObject(new Request('https://solvmate.test/api/test', init)), { value: '界' });
  });

  await test('invalid UTF-8 is rejected rather than silently changing submitted text', async () => {
    const bytes = new Uint8Array([123, 34, 120, 34, 58, 34, 255, 34, 125]);
    await assert.rejects(() => readJsonObject(new Request('https://solvmate.test/api/test', {
      method: 'POST', body: bytes, headers: { 'content-type': 'application/json' },
    })), status(400));
  });
}

run().then(
  () => console.log(`\n${checks} shared HTTP checks passed.`),
  (error: unknown) => { console.error(error); process.exitCode = 1; }
);
