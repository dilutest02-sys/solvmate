import assert from 'node:assert/strict';
import type { IdentityErrorBody } from '@/lib/identity/contracts';
import { IdentityError } from '../errors';
import { ApiError } from '@/lib/server/http';
import { jsonResponse, readJsonObject, withIdentityRoute } from '../http';

let checks = 0;

async function test(name: string, run: () => Promise<void>): Promise<void> {
  await run();
  checks += 1;
  console.log(`PASS ${name}`);
}

async function run(): Promise<void> {
  await test('successful handlers return a typed request ID and JSON body', async () => {
    const handler = withIdentityRoute(async (_request, context) =>
      jsonResponse({ requestId: context.requestId, received: context.params.studentId })
    );

    const response = await handler(new Request('http://localhost/api/test'), {
      studentId: 'student-1',
    });
    const body = (await response.json()) as {
      requestId: string;
      received: string;
    };

    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') ?? '', /application\/json/);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(body.received, 'student-1');
    assert.match(body.requestId, /^[0-9a-f-]{36}$/);
  });

  await test('typed identity errors keep status, code and request ID', async () => {
    const handler = withIdentityRoute(async () => {
      throw new IdentityError(403, 'forbidden', 'This account does not have access.');
    });

    const response = await handler(new Request('http://localhost/api/test'), {});
    const body = (await response.json()) as IdentityErrorBody;

    assert.equal(response.status, 403);
    assert.equal(body.error.code, 'forbidden');
    assert.match(body.requestId, /^[0-9a-f-]{36}$/);
    assert.equal(body.error.message, 'This account does not have access.');
  });

  await test('unexpected failures log only the request ID and return a safe error', async () => {
    const originalConsoleError = console.error;
    const logLines: string[] = [];
    console.error = (...args: unknown[]) => {
      logLines.push(args.map(String).join(' '));
    };

    try {
      const handler = withIdentityRoute(async () => {
        throw new Error('leaked@example.invalid CLERK_SECRET_KEY=sk_test_secret');
      });

      const response = await handler(new Request('http://localhost/api/test'), {});
      const body = (await response.json()) as IdentityErrorBody;

      assert.equal(response.status, 500);
      assert.equal(body.error.code, 'internal_error');
      assert.equal(body.error.message, 'Something went wrong. Try again.');
      assert.doesNotMatch(JSON.stringify(body), /leaked|secret|sk_test/i);
      assert.equal(logLines.length, 1);
      assert.match(logLines[0], /requestId=/);
      assert.doesNotMatch(logLines[0], /leaked|secret|sk_test/i);
    } finally {
      console.error = originalConsoleError;
    }
  });

  await test('invalid JSON is rejected with a safe validation error', async () => {
    const request = new Request('http://localhost/api/onboarding', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{"hobbies": ["private hobby text"',
    });

    await assert.rejects(
      () => readJsonObject(request),
      (error: unknown) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.status, 400);
        assert.equal(error.code, 'validation_failed');
        assert.doesNotMatch(error.message, /private hobby/i);
        return true;
      }
    );
  });

  await test('non-object JSON bodies are rejected', async () => {
    for (const body of ['[]', '"text"', 'null']) {
      await assert.rejects(
        () =>
          readJsonObject(
            new Request('http://localhost/api/onboarding', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body,
            })
          ),
        (error: unknown) => error instanceof ApiError && error.code === 'validation_failed'
      );
    }
  });
}

run().then(
  () => console.log(`\n${checks} identity HTTP checks passed.`),
  (error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  }
);
