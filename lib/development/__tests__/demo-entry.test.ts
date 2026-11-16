import assert from 'node:assert/strict';
import { canEnterDemo, createDemoEntry, type DemoAccess, type DemoRole } from '../demo-entry';

let checks = 0;
async function test(name: string, run: () => Promise<void>) {
  await run(); checks += 1; console.log(`PASS ${name}`);
}
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
const flush = async () => { for (let i = 0; i < 10; i += 1) await Promise.resolve(); };
function setup() {
  const access: DemoAccess = { development: true, clerkLoaded: true, clerkSignedIn: false,
    sessionKey: 'signed-out', phase: 'signed_out' };
  const accepted: DemoRole[] = [];
  const calls: string[] = [];
  let stored: string | null = null;
  const dependencies = {
    access: () => access,
    readRole: async () => { calls.push('read'); return stored; },
    saveRole: async (role: DemoRole) => { calls.push(`save:${role}`); stored = role; },
    removeRole: async () => { calls.push('remove'); stored = null; },
    loadProfile: async (role: DemoRole) => { calls.push(`load:${role}`); return role; },
    accept: (role: DemoRole) => { accepted.push(role); },
  };
  const entry = createDemoEntry(dependencies);
  return { access, accepted, calls, dependencies, entry, stored: () => stored };
}

async function main() {
  const blocked: Partial<DemoAccess>[] = [
    { development: false }, { clerkLoaded: false }, { clerkSignedIn: true },
    { clerkSignedIn: undefined }, ...(['initializing', 'loading', 'ready', 'recoverable_error',
      'session_expired', 'access_unavailable', 'signing_out', 'sign_out_incomplete'] as const)
      .map(phase => ({ phase })),
  ];
  for (const state of blocked) {
    await test(`entry rejects ${JSON.stringify(state)} before storage or profile access`, async () => {
      const f = setup(); Object.assign(f.access, state);
      assert.equal(canEnterDemo(f.access), false);
      await assert.rejects(f.entry.enter('student'));
      assert.deepEqual(f.calls, []); assert.deepEqual(f.accepted, []);
    });
  }
  await test('all existing personas use only local selection dependencies', async () => {
    const f = setup();
    for (const role of ['student', 'teacher', 'parent', 'admin'] as const) await f.entry.enter(role);
    assert.deepEqual(f.accepted, ['student', 'teacher', 'parent', 'admin']);
    assert.equal(f.stored(), 'admin');
    assert.deepEqual(f.calls, ['load:student', 'save:student', 'load:teacher', 'save:teacher',
      'load:parent', 'save:parent', 'load:admin', 'save:admin']);
  });
  await test('a newer persona supersedes a slow earlier profile load', async () => {
    const f = setup(); const slow = deferred<DemoRole>();
    f.dependencies.loadProfile = role => role === 'student' ? slow.promise : Promise.resolve(role);
    const first = f.entry.enter('student'); const rejected = assert.rejects(first);
    await f.entry.enter('parent'); slow.resolve('student'); await rejected;
    assert.deepEqual(f.accepted, ['parent']); assert.equal(f.stored(), 'parent');
  });
  await test('an in-flight storage write cannot overwrite the latest selection', async () => {
    const f = setup(); const slow = deferred<void>(); const save = f.dependencies.saveRole;
    f.dependencies.saveRole = async role => { if (role === 'student') await slow.promise; await save(role); };
    const first = f.entry.enter('student'); const rejected = assert.rejects(first); await flush();
    const latest = f.entry.enter('teacher'); slow.resolve(); await rejected; await latest;
    assert.deepEqual(f.accepted, ['teacher']); assert.equal(f.stored(), 'teacher');
  });
  await test('clear after an in-flight selection removes the delayed persisted role', async () => {
    const f = setup(); const slow = deferred<void>(); const save = f.dependencies.saveRole;
    f.dependencies.saveRole = async role => { await slow.promise; await save(role); };
    const selecting = f.entry.enter('student'); const rejected = assert.rejects(selecting); await flush();
    const clearing = f.entry.clear(); slow.resolve(); await rejected; await clearing;
    assert.deepEqual(f.accepted, []); assert.equal(f.stored(), null);
  });
  await test('new Clerk session before commit rejects the old preview and cleans its late write', async () => {
    const f = setup(); const slow = deferred<void>(); const save = f.dependencies.saveRole;
    f.dependencies.saveRole = async role => { await slow.promise; await save(role); };
    const selecting = f.entry.enter('parent'); const rejected = assert.rejects(selecting); await flush();
    f.access.clerkSignedIn = true; f.access.sessionKey = 'new-account';
    slow.resolve(); await rejected;
    assert.deepEqual(f.accepted, []); assert.equal(f.stored(), null);
  });
  await test('local persistence failure does not commit and a retry succeeds', async () => {
    const f = setup(); const save = f.dependencies.saveRole;
    f.dependencies.saveRole = async () => { throw new Error('storage unavailable'); };
    await assert.rejects(f.entry.enter('teacher')); assert.deepEqual(f.accepted, []);
    f.dependencies.saveRole = save; await f.entry.enter('teacher');
    assert.deepEqual(f.accepted, ['teacher']);
  });
  await test('restore supports initial signed-out startup but not a real account', async () => {
    const f = setup(); await f.entry.enter('parent'); f.accepted.length = 0;
    f.access.phase = 'initializing'; await f.entry.restore(); assert.deepEqual(f.accepted, ['parent']);
    f.accepted.length = 0; f.calls.length = 0; f.access.clerkSignedIn = true;
    await assert.rejects(f.entry.restore()); assert.deepEqual(f.calls, []); assert.deepEqual(f.accepted, []);
  });
  await test('production restore rejects a previously stored demo without reading it', async () => {
    const f = setup(); await f.entry.enter('student'); f.calls.length = 0; f.accepted.length = 0;
    f.access.development = false; await assert.rejects(f.entry.restore());
    assert.deepEqual(f.calls, []); assert.deepEqual(f.accepted, []);
  });
  await test('sign-out invalidation prevents a delayed restore from accepting', async () => {
    const f = setup(); const slow = deferred<string | null>();
    f.dependencies.readRole = () => slow.promise;
    const restore = f.entry.restore(); await f.entry.clear(); slow.resolve('student'); await restore;
    assert.deepEqual(f.accepted, []); assert.equal(f.stored(), null);
  });
  await test('session invalidation rejects old work even after returning to the same signed-out scope', async () => {
    const f = setup(); const slow = deferred<DemoRole>(); f.dependencies.loadProfile = () => slow.promise;
    const selecting = f.entry.enter('student'); const rejected = assert.rejects(selecting);
    f.entry.invalidate(); slow.resolve('student'); await rejected;
    assert.deepEqual(f.accepted, []); assert.equal(f.stored(), null);
  });
  console.log(`Development preview: ${checks} checks passed.`);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
