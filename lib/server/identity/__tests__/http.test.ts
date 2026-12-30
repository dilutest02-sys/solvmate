import assert from 'node:assert/strict';
import type { IdentityErrorBody } from '@/lib/identity/contracts';
import { IdentityError } from '../errors';
import { ApiError } from '@/lib/server/http';
import { jsonResponse, readJsonObject, withIdentityRoute } from '../http';
import { getClerkClient, getVerifiedClerkIdentity, verifyClerkRequest } from '../clerk';
import { ClerkAPIResponseError } from '@clerk/backend/errors';

let checks = 0;

async function test(name: string, run: () => Promise<void>): Promise<void> {
  await run();
  checks += 1;
  console.log(`PASS ${name}`);
}

async function run(): Promise<void> {
  await test('missing Clerk publishable key is a configuration failure instead of an expired session', async () => {
    process.env.CLERK_SECRET_KEY = 'sk_test_fixture';
    delete process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
    const handler = withIdentityRoute(async (request) => jsonResponse(await verifyClerkRequest(request)));
    const response = await handler(new Request('http://localhost/api/auth/me'));
    assert.equal(response.status, 503);
    assert.equal((await response.json() as IdentityErrorBody).error.code, 'not_configured');
  });

  await test('temporary Clerk account lookup errors stay retryable and missing accounts stay blocked', async () => {
    process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY = 'pk_test_' + Buffer.from('clerk.example.test$').toString('base64');
    const client = getClerkClient();
    const original = client.users.getUser;
    try {
      const handler = withIdentityRoute(async () => jsonResponse(await getVerifiedClerkIdentity('user_fixture')));
      for (const [upstreamStatus, expected] of [[429, 503], [500, 503], [404, 401]]) {
        client.users.getUser = async () => {
          throw new ClerkAPIResponseError('private upstream message', { status: upstreamStatus, data: [] });
        };
        const response = await handler(new Request('http://localhost/api/auth/me'));
        assert.equal(response.status, expected);
        assert.doesNotMatch(await response.text(), /private upstream message/);
      }
    } finally {
      client.users.getUser = original;
    }
  });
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
      const parsedLog = JSON.parse(logLines[0]) as Record<string, unknown>;
      assert.equal(parsedLog.level, 'error');
      assert.equal(parsedLog.event, 'api.unhandled_error');
      assert.equal(parsedLog.requestId, body.requestId);
      assert.equal(parsedLog.status, 500);
      assert.equal(parsedLog.code, 'internal_error');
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
