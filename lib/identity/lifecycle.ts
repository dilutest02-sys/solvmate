import type { IdentityErrorCode, SessionPrincipal, StudentOnboardingInput } from './contracts';
import { IdentityApiError } from './errors';

export type IdentityPhase =
  | 'initializing' | 'signed_out' | 'loading' | 'ready'
  | 'recoverable_error' | 'session_expired' | 'access_unavailable'
  | 'signing_out' | 'sign_out_incomplete';

export interface IdentityUiError {
  code: IdentityErrorCode;
  message: string;
}

export interface IdentitySnapshot {
  phase: IdentityPhase;
  /** Clerk user + session identity; undefined means Clerk is still initializing. */
  sessionKey: string | null | undefined;
  principal: SessionPrincipal | null;
  error: IdentityUiError | null;
}

interface IdentityDependencies {
  getToken: (skipCache?: boolean) => Promise<string | null>;
  fetchPrincipal: (token: string, signal: AbortSignal) => Promise<SessionPrincipal>;
  submitOnboarding: (
    token: string, input: StudentOnboardingInput, signal: AbortSignal
  ) => Promise<SessionPrincipal>;
  signOut: () => Promise<void>;
  timeoutMs?: number;
}

const INITIAL: IdentitySnapshot = {
  phase: 'initializing', sessionKey: undefined, principal: null, error: null,
};
const STALE = 'Your session changed. Please try again.';

/**
 * One owner for all identity commits. Each operation supersedes prior work;
 * invalidation also settles its wait, even when an external dependency ignores abort.
 * The provider adapts Clerk and HTTP; callers and tests use this same interface.
 */
export function createIdentityLifecycle(dependencies: IdentityDependencies) {
  let snapshot = INITIAL;
  let sessionKey: string | null | undefined;
  let generation = 0;
  let signOutBarrier = false;
  let cancelOperation: (() => void) | undefined;
  const listeners = new Set<() => void>();

  function publish(phase: IdentityPhase, principal: SessionPrincipal | null = null,
    error: IdentityUiError | null = null): void {
    snapshot = { phase, sessionKey, principal, error };
    listeners.forEach((listener) => listener());
  }

  function invalidate(): number {
    generation += 1;
    cancelOperation?.();
    cancelOperation = undefined;
    return generation;
  }

  async function bounded<T>(work: (signal: AbortSignal) => Promise<T>): Promise<T> {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancel: (() => void) | undefined;
    const cancelled = new Promise<never>((_, reject) => {
      cancel = () => {
        controller.abort();
        reject(new Error(STALE));
      };
      cancelOperation = cancel;
      timer = setTimeout(() => {
        controller.abort();
        reject(new IdentityApiError(0, 'internal_error',
          'The identity check took too long. Please try again.', null));
      }, dependencies.timeoutMs ?? 15_000);
    });
    try {
      return await Promise.race([work(controller.signal), cancelled]);
    } finally {
      clearTimeout(timer);
      // A newer operation may already own the cancellation slot.
      if (cancelOperation === cancel) cancelOperation = undefined;
    }
  }

  async function withToken<T>(signal: AbortSignal,
    work: (token: string) => Promise<T>, skipCache = false): Promise<T> {
    if (signal.aborted) throw new Error(STALE);
    const token = await dependencies.getToken(skipCache);
    if (signal.aborted) throw new Error(STALE);
    if (!token) throw new IdentityApiError(401, 'unauthenticated', 'Sign in to continue.', null);
    return work(token);
  }

  async function fetchCurrentPrincipal(signal: AbortSignal): Promise<SessionPrincipal> {
    const fetchPrincipal = (token: string) => dependencies.fetchPrincipal(token, signal);
    try {
      return await withToken(signal, fetchPrincipal);
    } catch (error) {
      if (!(error instanceof IdentityApiError) || error.status !== 401) throw error;
      return withToken(signal, fetchPrincipal, true);
    }
  }

  function fail(error: unknown): void {
    const detail: IdentityUiError = error instanceof IdentityApiError
      ? { code: error.code, message: error.message }
      : { code: 'internal_error', message: 'Could not verify your access. Please try again.' };
    if (error instanceof IdentityApiError && error.status === 401) {
      publish('session_expired', null, detail);
    } else if (error instanceof IdentityApiError && error.status === 403) {
      publish('access_unavailable', null, detail);
    } else {
      publish('recoverable_error', null, detail);
    }
  }

  function accept(principal: SessionPrincipal): void {
    if (principal.kind === 'student' &&
        (principal.student.status === 'suspended' || principal.student.status === 'archived')) {
      publish('access_unavailable');
    } else {
      publish('ready', principal);
    }
  }

  async function refresh(): Promise<void> {
    if (signOutBarrier || !sessionKey) return;
    const operation = invalidate();
    publish('loading');
    try {
      const principal = await bounded(fetchCurrentPrincipal);
      if (operation === generation) accept(principal);
    } catch (error) {
      if (operation === generation) fail(error);
    }
  }

  async function setSession(key: string | null | undefined): Promise<void> {
    if (key === sessionKey) return;
    if (signOutBarrier) {
      // Failed/in-flight sign-out cannot be bypassed by another identity load.
      if (snapshot.phase !== 'signed_out') {
        sessionKey = key;
        publish(snapshot.phase);
        return;
      }
      signOutBarrier = false;
    }
    invalidate();
    sessionKey = key;
    if (key === undefined) publish('initializing');
    else if (key === null) publish('signed_out');
    else await refresh();
  }

  async function completeOnboarding(input: StudentOnboardingInput): Promise<{ error: string | null }> {
    if (signOutBarrier || snapshot.phase !== 'ready' || snapshot.principal?.kind !== 'student') {
      return { error: 'Verify your student account before saving setup.' };
    }
    const previousPrincipal = snapshot.principal;
    const operation = invalidate();
    try {
      const principal = await bounded((signal) => withToken(signal,
        (token) => dependencies.submitOnboarding(token, input, signal)));
      if (operation !== generation) return { error: STALE };
      accept(principal);
      return { error: null };
    } catch (error) {
      if (operation !== generation) return { error: STALE };
      if (error instanceof IdentityApiError && error.code === 'validation_failed') {
        publish('ready', previousPrincipal, { code: error.code, message: error.message });
      } else {
        fail(error);
      }
      return { error: snapshot.error?.message ?? 'Could not save your setup. Please try again.' };
    }
  }

  async function signOut(): Promise<void> {
    if (snapshot.phase === 'signing_out') return;
    const operation = invalidate();
    signOutBarrier = true;
    publish('signing_out');
    try {
      await bounded(() => dependencies.signOut());
      if (operation === generation) publish('signed_out');
    } catch {
      if (operation === generation) publish('sign_out_incomplete', null, {
        code: 'internal_error',
        message: 'Your information is hidden, but sign-out could not finish. Please retry sign-out.',
      });
    }
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    setSession, refresh, completeOnboarding, signOut,
    disconnect() {
      invalidate();
      sessionKey = undefined;
      if (!signOutBarrier) publish('initializing');
    },
  };
}
