import type { IdentityPhase } from '../identity/lifecycle';

export type DemoRole = 'student' | 'teacher' | 'parent' | 'admin';
export interface DemoAccess {
  development: boolean;
  clerkLoaded: boolean;
  clerkSignedIn: boolean | undefined;
  sessionKey: string;
  phase: IdentityPhase;
}

export function canEnterDemo(access: DemoAccess): boolean {
  return access.development && access.clerkLoaded && access.clerkSignedIn === false &&
    access.phase === 'signed_out';
}

export function isDemoRole(value: string | null): value is DemoRole {
  return value === 'student' || value === 'teacher' || value === 'parent' || value === 'admin';
}

/** Orders only local demo selection; Clerk and production identity remain owned by their lifecycle. */
export function createDemoEntry<Profile>(dependencies: {
  access: () => DemoAccess;
  readRole: () => Promise<string | null>;
  saveRole: (role: DemoRole) => Promise<void>;
  removeRole: () => Promise<void>;
  loadProfile: (role: DemoRole) => Promise<Profile>;
  accept: (profile: Profile) => void;
}) {
  let generation = 0;
  let writes: Promise<unknown> = Promise.resolve();
  const invalidate = () => { generation += 1; };
  function enqueue<T>(write: () => Promise<T>): Promise<T> {
    const result = writes.then(write, write);
    writes = result.catch(() => {});
    return result;
  }
  function operation(restoring: boolean) {
    const initial = dependencies.access();
    const allowed = () => {
      const access = dependencies.access();
      return canEnterDemo(access) || (restoring && access.development && access.clerkLoaded &&
        access.clerkSignedIn === false && access.phase === 'initializing');
    };
    if (!allowed()) throw new Error('Finish signing out before entering a development preview.');
    const version = ++generation;
    return () => version === generation && dependencies.access().sessionKey === initial.sessionKey && allowed();
  }
  return {
    invalidate,
    async restore() {
      const current = operation(true);
      const role = await dependencies.readRole();
      if (!current() || !isDemoRole(role)) return;
      const profile = await dependencies.loadProfile(role);
      if (current()) dependencies.accept(profile);
    },
    async enter(role: DemoRole) {
      const current = operation(false);
      if (!isDemoRole(role)) throw new Error('Unknown development preview.');
      const profile = await dependencies.loadProfile(role);
      const saved = await enqueue(async () => {
        if (!current()) return false;
        await dependencies.saveRole(role);
        // A non-cancellable storage write may finish after sign-out/session change.
        if (!current()) { await dependencies.removeRole(); return false; }
        return true;
      });
      if (!saved || !current()) throw new Error('Preview selection changed. Please try again.');
      dependencies.accept(profile);
    },
    clear() {
      invalidate();
      return enqueue(dependencies.removeRole);
    },
  };
}
