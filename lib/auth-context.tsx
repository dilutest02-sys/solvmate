// File: lib/auth-context.tsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { useAuth as useClerkAuth } from '@clerk/expo';
import { fetchMe, submitOnboarding } from '@/lib/identity/api-client';
import { invalidateCourseCache } from '@/lib/courses/client-cache';
import { invalidateHabitsCache } from '@/lib/habits/client-cache';
import { invalidateReviewCache } from '@/lib/review/client-cache';
import type { SessionPrincipal, StudentOnboardingInput } from '@/lib/identity/contracts';
import {
  createIdentityLifecycle,
  type IdentityPhase,
  type IdentityUiError,
} from '@/lib/identity/lifecycle';

export interface AuthContextValue {
  principal: SessionPrincipal | null;
  isLoading: boolean;
  isTeacher: boolean;
  identityError: IdentityUiError | null;
  identityPhase: IdentityPhase;
  completeOnboarding: (
    input: StudentOnboardingInput
  ) => Promise<{ error: string | null }>;
  refreshPrincipal: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const {
    isLoaded: isClerkLoaded,
    isSignedIn,
    userId: clerkUserId,
    sessionId: clerkSessionId,
    getToken,
    signOut: clerkSignOut,
  } = useClerkAuth();

  const clerkRef = useRef({ getToken, clerkSignOut });
  clerkRef.current = { getToken, clerkSignOut };

  const [lifecycle] = useState(() =>
    createIdentityLifecycle({
      getToken: (skipCache) => clerkRef.current.getToken({ skipCache }),
      fetchPrincipal: async (token, signal) => (await fetchMe(token, signal)).principal,
      submitOnboarding: async (token, input, signal) =>
        (await submitOnboarding(token, input, signal)).principal,
      signOut: async () => {
        await clerkRef.current.clerkSignOut();
      },
    })
  );

  const identitySnapshot = useSyncExternalStore(
    lifecycle.subscribe,
    lifecycle.getSnapshot,
    lifecycle.getSnapshot
  );

  const sessionKey = !isClerkLoaded
    ? undefined
    : !isSignedIn || !clerkUserId
      ? null
      : `${clerkUserId}:${clerkSessionId ?? ''}`;

  // Conceal the previous account during render, before the synchronization effect.
  const sessionMatches = identitySnapshot.sessionKey === sessionKey;
  const signingOut =
    identitySnapshot.phase === 'signing_out' ||
    identitySnapshot.phase === 'sign_out_incomplete';
  const identityPhase: IdentityPhase =
    sessionMatches || signingOut ? identitySnapshot.phase : 'initializing';
  const principal =
    sessionMatches && identityPhase === 'ready' ? identitySnapshot.principal : null;
  const identityError = sessionMatches || signingOut ? identitySnapshot.error : null;

  useEffect(() => {
    void lifecycle.setSession(sessionKey);
  }, [lifecycle, sessionKey]);

  useEffect(() => () => lifecycle.disconnect(), [lifecycle]);

  const refreshPrincipal = useCallback(async (): Promise<void> => {
    await lifecycle.refresh();
  }, [lifecycle]);

  const completeOnboarding = useCallback(
    async (input: StudentOnboardingInput): Promise<{ error: string | null }> => {
      return lifecycle.completeOnboarding(input);
    },
    [lifecycle]
  );

  const signOut = useCallback(async (): Promise<void> => {
    invalidateCourseCache();
    invalidateReviewCache();
    invalidateHabitsCache();
    await lifecycle.signOut();
  }, [lifecycle]);

  const isLoading = identityPhase === 'initializing' || identityPhase === 'loading';
  const isTeacher = principal?.kind === 'teacher';

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      principal,
      isLoading,
      isTeacher,
      identityError,
      identityPhase,
      completeOnboarding,
      refreshPrincipal,
      signOut,
    }),
    [
      principal,
      isLoading,
      isTeacher,
      identityError,
      identityPhase,
      completeOnboarding,
      refreshPrincipal,
      signOut,
    ]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
