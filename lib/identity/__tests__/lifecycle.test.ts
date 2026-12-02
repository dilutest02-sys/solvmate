import assert from 'node:assert/strict';
import type { SessionPrincipal, StudentOnboardingInput, StudentSessionPrincipal } from '../contracts';
import { IdentityApiError } from '../errors';
import { createIdentityLifecycle } from '../lifecycle';

let checks = 0;
async function test(name: string, run: () => Promise<void>) {
  await run();
  checks += 1;
  console.log(`PASS ${name}`);
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

function student(id = 'student-a', status: StudentSessionPrincipal['student']['status'] = 'active',
  onboarded = true): StudentSessionPrincipal {
  return {
    kind: 'student', role: 'student', userId: id, tenantId: 'solvmate_main',
    displayName: id, email: `${id}@example.test`,
    student: {
      id, status, schoolLevel: 'plus_1', hobbies: ['Chess', 'Music', 'Reading'],
      biggestStudyStruggle: 'Recall', onboardingCompleted: onboarded,
      onboardingAt: null, activatedAt: null, enrollment: null,
    },
  };
}

const input: StudentOnboardingInput = {
  schoolLevel: 'plus_1', hobbies: ['Chess', 'Music', 'Reading'], biggestStudyStruggle: 'Recall',
};
const flush = async () => { await Promise.resolve(); await Promise.resolve(); };
function setup(overrides: Partial<Parameters<typeof createIdentityLifecycle>[0]> = {}) {
  return createIdentityLifecycle({
    getToken: async () => 'verified-token',
    fetchPrincipal: async () => student(),
    submitOnboarding: async () => student('student-a', 'awaiting_activation'),
    signOut: async () => {},
    ...overrides,
  });
}

async function main() {
  await test('initial load and refresh conceal identity until verification succeeds', async () => {
    let next = deferred<SessionPrincipal>();
    const lifecycle = setup({ fetchPrincipal: () => next.promise });
    const initial = lifecycle.setSession('a:session-1');
    assert.equal(lifecycle.getSnapshot().phase, 'loading');
    assert.equal(lifecycle.getSnapshot().principal, null);
    next.resolve(student()); await initial;
    assert.equal(lifecycle.getSnapshot().phase, 'ready');
    next = deferred();
    const refresh = lifecycle.refresh();
    assert.equal(lifecycle.getSnapshot().principal, null);
    next.resolve(student()); await refresh;
    assert.equal(lifecycle.getSnapshot().principal?.userId, 'student-a');
  });

  for (const status of [0, 500, 503]) {
    await test(`${status} failures block access without signing out; retry is manual`, async () => {
      let calls = 0;
      const lifecycle = setup({ fetchPrincipal: async () => {
        calls += 1;
        if (calls === 2) throw new IdentityApiError(status, 'internal_error', 'Unavailable', null);
        return student();
      } });
      await lifecycle.setSession('a:1'); await lifecycle.refresh();
      assert.equal(lifecycle.getSnapshot().phase, 'recoverable_error');
      assert.equal(lifecycle.getSnapshot().principal, null);
      assert.equal(lifecycle.getSnapshot().sessionKey, 'a:1');
      await flush(); assert.equal(calls, 2);
      await lifecycle.refresh();
      assert.equal(lifecycle.getSnapshot().phase, 'ready');
    });
  }

  for (const [status, phase] of [[401, 'session_expired'], [403, 'access_unavailable']] as const) {
    await test(`${status} has a distinct blocked outcome`, async () => {
      const lifecycle = setup({ fetchPrincipal: async () => {
        throw new IdentityApiError(status, status === 401 ? 'unauthenticated' : 'forbidden', 'Denied', null);
      } });
      await lifecycle.setSession('a:1');
      assert.equal(lifecycle.getSnapshot().phase, phase);
      assert.equal(lifecycle.getSnapshot().principal, null);
    });
  }

  await test('a rejected cached session token is refreshed once before asking the user to sign in', async () => {
    const calls: (boolean | undefined)[] = [];
    const lifecycle = setup({
      getToken: async (fresh?: boolean) => {
        calls.push(fresh);
        return fresh ? 'fresh-token' : 'old-token';
      },
      fetchPrincipal: async (token) => {
        if (token === 'old-token') {
          throw new IdentityApiError(401, 'unauthenticated', 'Sign in to continue.', null);
        }
        return student();
      },
    });
    await lifecycle.setSession('a:1');
    assert.equal(lifecycle.getSnapshot().phase, 'ready');
    assert.deepEqual(calls.map(Boolean), [false, true]);
  });

  for (const status of ['suspended', 'archived'] as const) {
    await test(`${status} never exposes a pending-activation identity`, async () => {
      const lifecycle = setup({ fetchPrincipal: async () => student('a', status) });
      await lifecycle.setSession('a:1');
      assert.equal(lifecycle.getSnapshot().phase, 'access_unavailable');
      assert.equal(lifecycle.getSnapshot().principal, null);
    });
  }

  await test('only the latest refresh can commit, even when old transport ignores abort', async () => {
    const first = deferred<SessionPrincipal>();
    const second = deferred<SessionPrincipal>();
    let count = 0;
    let firstSignal: AbortSignal | undefined;
    const lifecycle = setup({ fetchPrincipal: (_, signal) => {
      if (++count === 1) { firstSignal = signal; return first.promise; }
      return second.promise;
    } });
    const old = lifecycle.setSession('a:1'); await flush();
    const latest = lifecycle.refresh(); await flush();
    assert.equal(firstSignal?.aborted, true);
    second.resolve(student('latest')); await latest;
    first.resolve(student('old')); await old; await flush();
    assert.equal(lifecycle.getSnapshot().principal?.userId, 'latest');
  });

  await test('account and session changes reject old response successes and failures', async () => {
    for (const nextKey of ['b:1', 'a:2']) {
      for (const rejectOld of [false, true]) {
        const oldResponse = deferred<SessionPrincipal>();
        let calls = 0;
        const lifecycle = setup({ fetchPrincipal: async () => ++calls === 1
          ? oldResponse.promise : student('new') });
        const old = lifecycle.setSession('a:1'); await flush();
        await lifecycle.setSession(nextKey);
        if (rejectOld) oldResponse.reject(new Error('old failure'));
        else oldResponse.resolve(student('old'));
        await old; await flush();
        assert.equal(lifecycle.getSnapshot().principal?.userId, 'new');
        assert.equal(lifecycle.getSnapshot().sessionKey, nextKey);
      }
    }
  });

  await test('account change during token lookup never starts an old-account fetch', async () => {
    const oldToken = deferred<string | null>(); let lookups = 0; const tokens: string[] = [];
    const lifecycle = setup({
      getToken: async () => ++lookups === 1 ? oldToken.promise : 'new-token',
      fetchPrincipal: async (token) => { tokens.push(token); return student('new'); },
    });
    const old = lifecycle.setSession('a:1');
    await lifecycle.setSession('b:1');
    oldToken.resolve('old-token'); await old; await flush();
    assert.deepEqual(tokens, ['new-token']);
  });

  await test('disconnect rejects pending work and reconnect verifies again (Strict Mode)', async () => {
    const oldResponse = deferred<SessionPrincipal>(); let calls = 0;
    const lifecycle = setup({ fetchPrincipal: async () => ++calls === 1 ? oldResponse.promise : student('new') });
    const old = lifecycle.setSession('a:1'); await flush();
    lifecycle.disconnect();
    await lifecycle.setSession('a:1');
    oldResponse.resolve(student('old')); await old;
    assert.equal(lifecycle.getSnapshot().principal?.userId, 'new');
  });

  await test('moving into demo/signed-out state cancels current identity loading', async () => {
    const pending = deferred<SessionPrincipal>();
    const lifecycle = setup({ fetchPrincipal: () => pending.promise });
    const load = lifecycle.setSession('a:1'); await flush();
    await lifecycle.setSession(null);
    pending.resolve(student()); await load;
    assert.equal(lifecycle.getSnapshot().phase, 'signed_out');
    assert.equal(lifecycle.getSnapshot().principal, null);
  });

  for (const atToken of [true, false]) {
    await test(`timeout covers ${atToken ? 'token lookup' : 'fetch/response reading'} and rejects late success`, async () => {
      const late = deferred<SessionPrincipal>(); const lateToken = deferred<string | null>();
      let signal: AbortSignal | undefined;
      const lifecycle = setup({ timeoutMs: 10,
        getToken: () => atToken ? lateToken.promise : Promise.resolve('token'),
        fetchPrincipal: (_, currentSignal) => { signal = currentSignal; return late.promise; },
      });
      await lifecycle.setSession('a:1');
      assert.equal(lifecycle.getSnapshot().phase, 'recoverable_error');
      if (!atToken) assert.equal(signal?.aborted, true);
      lateToken.resolve('token'); late.resolve(student()); await flush();
      assert.equal(lifecycle.getSnapshot().principal, null);
    });
  }

  await test('missing token requires re-authentication', async () => {
    const lifecycle = setup({ getToken: async () => null });
    await lifecycle.setSession('a:1');
    assert.equal(lifecycle.getSnapshot().phase, 'session_expired');
  });

  await test('sign-out hides data synchronously and stale refresh cannot restore it', async () => {
    const response = deferred<SessionPrincipal>(); const provider = deferred<void>(); let calls = 0;
    const lifecycle = setup({ fetchPrincipal: async () => ++calls === 1 ? student() : response.promise,
      signOut: () => provider.promise });
    await lifecycle.setSession('a:1'); const refresh = lifecycle.refresh(); await flush();
    const signOut = lifecycle.signOut();
    assert.equal(lifecycle.getSnapshot().phase, 'signing_out');
    assert.equal(lifecycle.getSnapshot().principal, null);
    response.resolve(student()); await refresh;
    assert.equal(lifecycle.getSnapshot().phase, 'signing_out');
    // Clerk may announce signed-out before its signOut promise settles.
    await lifecycle.setSession(null);
    provider.resolve(); await signOut;
    assert.equal(lifecycle.getSnapshot().phase, 'signed_out');
  });

  await test('incomplete sign-out cannot be bypassed by refresh, onboarding or account changes', async () => {
    let attempts = 0; let loads = 0;
    const lifecycle = setup({ fetchPrincipal: async () => { loads += 1; return student(); },
      signOut: async () => { if (++attempts === 1) throw new Error('offline'); } });
    await lifecycle.setSession('a:1'); await lifecycle.signOut();
    assert.equal(lifecycle.getSnapshot().phase, 'sign_out_incomplete');
    await lifecycle.refresh();
    assert.ok((await lifecycle.completeOnboarding(input)).error);
    await lifecycle.setSession('b:1'); await lifecycle.setSession(null);
    assert.equal(lifecycle.getSnapshot().phase, 'sign_out_incomplete');
    assert.equal(lifecycle.getSnapshot().principal, null); assert.equal(loads, 1);
    await lifecycle.signOut();
    assert.equal(lifecycle.getSnapshot().phase, 'signed_out');
    await lifecycle.setSession('b:2');
    assert.equal(lifecycle.getSnapshot().phase, 'ready');
  });

  await test('sign-out timeout remains incomplete even after late provider success', async () => {
    const provider = deferred<void>();
    const lifecycle = setup({ timeoutMs: 10, signOut: () => provider.promise });
    await lifecycle.setSession('a:1'); await lifecycle.signOut();
    assert.equal(lifecycle.getSnapshot().phase, 'sign_out_incomplete');
    provider.resolve(); await flush();
    assert.equal(lifecycle.getSnapshot().phase, 'sign_out_incomplete');
    assert.equal(lifecycle.getSnapshot().principal, null);
  });

  await test('successful sign-out prevents reload of the still-reported old session', async () => {
    const lifecycle = setup();
    await lifecycle.setSession('a:1'); await lifecycle.signOut();
    await lifecycle.refresh(); await lifecycle.setSession('a:1');
    assert.equal(lifecycle.getSnapshot().phase, 'signed_out');
    await lifecycle.setSession(null); await lifecycle.setSession('b:1');
    assert.equal(lifecycle.getSnapshot().phase, 'ready');
  });

  await test('onboarding validation stays usable, then accepted setup updates current identity', async () => {
    let attempts = 0;
    const lifecycle = setup({ fetchPrincipal: async () => student('a', 'awaiting_activation', false),
      submitOnboarding: async () => {
        if (++attempts === 1) throw new IdentityApiError(400, 'validation_failed', 'Choose three hobbies.', null);
        return student('a', 'awaiting_activation', true);
      } });
    await lifecycle.setSession('a:1');
    assert.equal((await lifecycle.completeOnboarding(input)).error, 'Choose three hobbies.');
    assert.equal(lifecycle.getSnapshot().phase, 'ready');
    assert.equal(lifecycle.getSnapshot().principal?.kind, 'student');
    assert.equal((await lifecycle.completeOnboarding(input)).error, null);
    const principal = lifecycle.getSnapshot().principal;
    assert.equal(principal?.kind === 'student' && principal.student.onboardingCompleted, true);
  });

  for (const interruption of ['sign-out', 'new-account', 'refresh'] as const) {
    await test(`late onboarding cannot commit after ${interruption}`, async () => {
      const saved = deferred<SessionPrincipal>();
      const lifecycle = setup({ submitOnboarding: () => saved.promise });
      await lifecycle.setSession('a:1');
      const onboarding = lifecycle.completeOnboarding(input); await flush();
      if (interruption === 'sign-out') await lifecycle.signOut();
      else if (interruption === 'new-account') await lifecycle.setSession('b:1');
      else await lifecycle.refresh();
      const before = lifecycle.getSnapshot();
      saved.resolve(student('old-onboarding'));
      assert.ok((await onboarding).error);
      assert.equal(lifecycle.getSnapshot(), before);
    });
  }

  await test('subscriptions observe public outcomes and can unsubscribe', async () => {
    const lifecycle = setup(); const phases: string[] = [];
    const unsubscribe = lifecycle.subscribe(() => phases.push(lifecycle.getSnapshot().phase));
    await lifecycle.setSession('a:1'); unsubscribe(); await lifecycle.signOut();
    assert.deepEqual(phases, ['loading', 'ready']);
  });

  console.log(`\n${checks} identity lifecycle checks passed.`);
}
main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
