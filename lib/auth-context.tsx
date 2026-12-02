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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth as useClerkAuth } from '@clerk/expo';
import { Session, User } from '@supabase/supabase-js';
import {
  fetchMe,
  submitOnboarding,
} from '@/lib/identity/api-client';
import type {
  SchoolLevel,
  SessionPrincipal,
  StudentOnboardingInput,
} from '@/lib/identity/contracts';
import { createIdentityLifecycle, type IdentityPhase, type IdentityUiError } from '@/lib/identity/lifecycle';
import { canEnterDemo, createDemoEntry, type DemoAccess } from '@/lib/development/demo-entry';
import {
  DebtRepaymentMode,
  PlanTier,
  StudentGradeLevel,
  UserRole,
} from '@/types/database';

export const FOUNDER_ADMIN_EMAIL = 'adhilkp3778@gmail.com';

const DEMO_ROLE_STORAGE_KEY = '@solvmate:demo_role';
const DEMO_PROFILE_OVERRIDES_KEY = '@solvmate:demo_profile_overrides';

export interface UserProfile {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
  streak_count: number;
  last_study_date: string | null;
  plan_tier: PlanTier;
  grade_level: StudentGradeLevel;
  hobbies: string[];
  interests: string[];
  ambitions: string[];
  learning_style_notes: string;
  onboarding_completed: boolean;
  daily_target_minutes: number;
  accumulated_debt_minutes: number;
  debt_repayment_mode: DebtRepaymentMode;
  streak_freeze_available: boolean;
  consecutive_absent_days: number;
  monthly_ai_minutes_used: number;
  monthly_ai_minutes_limit: number;
  total_leaderboard_points: number;
  total_s_grades: number;
}

export interface StudentOnboardingUpdateInput {
  full_name?: string;
  grade_level: StudentGradeLevel;
  plan_tier: PlanTier;
  hobbies: string[];
  interests: string[];
  ambitions: string[];
  debt_repayment_mode?: DebtRepaymentMode;
  onboarding_completed?: boolean;
}

export interface AuthContextValue {
  /** Legacy Supabase session shape retained for untouched V5 screens. Clerk sessions live in Clerk. */
  session: Session | null;
  /** Legacy-compatible user projection for V5 screens. V1 screens should use `principal`. */
  user: User | null;
  profile: UserProfile | null;
  principal: SessionPrincipal | null;
  isLoading: boolean;
  isDemoMode: boolean;
  canEnterDevelopmentPreview: boolean;
  isTeacher: boolean;
  isDebtLocked: boolean;
  identityError: IdentityUiError | null;
  identityPhase: IdentityPhase;
  requestAdminDebtUnlock: () => Promise<void>;
  simulateDebtLock: (locked: boolean) => Promise<void>;
  updateStudentOnboardingProfile: (
    updates: StudentOnboardingUpdateInput
  ) => Promise<{ error: string | null }>;
  completeOnboarding: (
    input: StudentOnboardingInput
  ) => Promise<{ error: string | null }>;
  refreshPrincipal: () => Promise<void>;
  signOut: () => Promise<void>;
  enableDemoRole: (role: UserRole) => Promise<void>;
  signInWithDemoRole: (role: UserRole) => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function buildDefaultDemoProfile(role: UserRole): UserProfile {
  if (role === 'teacher' || role === 'admin') {
    return {
      id: 'demo-teacher-admin-01',
      role: 'teacher',
      full_name: 'Adil (Founder & Master Teacher)',
      email: 'teacher@solvmate.in',
      streak_count: 30,
      last_study_date: new Date().toISOString().slice(0, 10),
      plan_tier: 'premium',
      grade_level: 'class_10',
      hobbies: ['Teaching', 'Physics Systems', 'AI Architecture'],
      interests: ['EdTech', 'First-Principles Thinking'],
      ambitions: ['Empowering Top 1% Learners'],
      learning_style_notes: 'Visual & First-Principles',
      onboarding_completed: true,
      daily_target_minutes: 120,
      accumulated_debt_minutes: 0,
      debt_repayment_mode: 'plus_10_daily',
      streak_freeze_available: true,
      consecutive_absent_days: 0,
      monthly_ai_minutes_used: 18,
      monthly_ai_minutes_limit: 350,
      total_leaderboard_points: 4800,
      total_s_grades: 14,
    };
  }

  if (role === 'parent') {
    return {
      id: 'demo-parent-01',
      role: 'parent',
      full_name: 'Rajesh Menon (Parent of Aarav — Class 9)',
      email: 'parent.menon@solvmate.in',
      streak_count: 12,
      last_study_date: new Date().toISOString().slice(0, 10),
      plan_tier: 'premium',
      grade_level: 'class_9',
      hobbies: [],
      interests: [],
      ambitions: [],
      learning_style_notes: '',
      onboarding_completed: true,
      daily_target_minutes: 120,
      accumulated_debt_minutes: 30,
      debt_repayment_mode: 'plus_10_daily',
      streak_freeze_available: true,
      consecutive_absent_days: 0,
      monthly_ai_minutes_used: 42,
      monthly_ai_minutes_limit: 350,
      total_leaderboard_points: 2450,
      total_s_grades: 8,
    };
  }

  return {
    id: 'demo-student-aarav',
    role: 'student',
    full_name: 'Aarav Menon (Class 9 Foundation)',
    email: 'aarav.menon@solvmate.in',
    streak_count: 12,
    last_study_date: new Date().toISOString().slice(0, 10),
    plan_tier: 'premium',
    grade_level: 'class_9',
    hobbies: ['Football', 'Robotics & Drones', 'Chess'],
    interests: ['How Machines Work', 'Space & Rockets', 'Coding'],
    ambitions: ['Top 1% Engineer / Scientist', 'IIT / IISc'],
    learning_style_notes: 'Visual 3D Mind Maps & Step-by-Step Models',
    onboarding_completed: true,
    daily_target_minutes: 120,
    accumulated_debt_minutes: 20,
    debt_repayment_mode: 'plus_10_daily',
    streak_freeze_available: true,
    consecutive_absent_days: 0,
    monthly_ai_minutes_used: 42,
    monthly_ai_minutes_limit: 350,
    total_leaderboard_points: 2450,
    total_s_grades: 8,
  };
}

async function loadDemoProfileWithOverrides(role: UserRole): Promise<UserProfile> {
  const base = buildDefaultDemoProfile(role);
  if (role !== 'student') return base;
  try {
    const rawOverrides = await AsyncStorage.getItem(DEMO_PROFILE_OVERRIDES_KEY);
    if (!rawOverrides) return base;
    const parsed = JSON.parse(rawOverrides) as Partial<UserProfile>;
    return { ...base, ...parsed, role: 'student' };
  } catch {
    return base;
  }
}

function gradeLevelFromSchoolLevel(level: SchoolLevel | null): StudentGradeLevel {
  if (level === 'plus_1') return 'class_11';
  if (level === 'plus_2') return 'class_12';
  return 'class_10';
}

function mapPrincipalToProfile(principal: SessionPrincipal): UserProfile {
  if (principal.kind === 'teacher') {
    return {
      ...buildDefaultDemoProfile('teacher'),
      id: principal.userId,
      role: 'teacher',
      full_name: principal.displayName,
      email: principal.email,
      onboarding_completed: true,
    };
  }

  return {
    ...buildDefaultDemoProfile('student'),
    id: principal.userId,
    role: 'student',
    full_name: principal.displayName,
    email: principal.email,
    grade_level: gradeLevelFromSchoolLevel(principal.student.schoolLevel),
    // The retained V5 profile still expects a plan_tier; all V1 students use
    // the single full experience until that legacy field is retired.
    plan_tier: 'premium',
    hobbies: [...principal.student.hobbies],
    onboarding_completed: principal.student.onboardingCompleted,
  };
}

function createLegacyUser(
  id: string,
  email: string,
  fullName: string,
  role: UserRole
): User {
  return {
    id,
    app_metadata: {},
    user_metadata: { full_name: fullName, role },
    aud: 'authenticated',
    created_at: new Date().toISOString(),
    email,
    phone: '',
    role: 'authenticated',
    updated_at: new Date().toISOString(),
  } as User;
}

function demoSessionFor(profile: UserProfile): Session {
  return {
    access_token: `demo-token-${profile.role}`,
    token_type: 'bearer',
    expires_in: 3600,
    refresh_token: 'demo-refresh-token',
    user: createLegacyUser(profile.id, profile.email, profile.full_name, profile.role),
    expires_at: Math.floor(Date.now() / 1000) + 3600,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const {
    isLoaded: isClerkLoaded,
    isSignedIn,
    userId: clerkUserId,
    sessionId: clerkSessionId,
    getToken,
    signOut: clerkSignOut,
  } = useClerkAuth();

  const [demoSelected, setIsDemoMode] = useState<boolean>(false);
  const [demoProfile, setDemoProfile] = useState<UserProfile | null>(null);
  const [isDemoBootstrapping, setIsDemoBootstrapping] = useState<boolean>(true);
  const development = typeof __DEV__ !== 'undefined' && __DEV__;
  // A newly signed-in Clerk account conceals the demo synchronously, before effects run.
  const isDemoMode = development && demoSelected && isClerkLoaded && isSignedIn === false;
  const demoAccessRef = useRef<DemoAccess>({ development, clerkLoaded: false,
    clerkSignedIn: undefined, sessionKey: '', phase: 'initializing' });
  const [demoEntry] = useState(() => createDemoEntry({
    access: () => demoAccessRef.current,
    readRole: () => AsyncStorage.getItem(DEMO_ROLE_STORAGE_KEY),
    saveRole: (role) => AsyncStorage.setItem(DEMO_ROLE_STORAGE_KEY, role),
    removeRole: () => AsyncStorage.removeItem(DEMO_ROLE_STORAGE_KEY),
    loadProfile: loadDemoProfileWithOverrides,
    accept: (demo: UserProfile) => { setDemoProfile(demo); setIsDemoMode(true); },
  }));

  const clerkRef = useRef({ getToken, clerkSignOut });
  clerkRef.current = { getToken, clerkSignOut };
  const [lifecycle] = useState(() => createIdentityLifecycle({
    getToken: (skipCache) => clerkRef.current.getToken({ skipCache }),
    fetchPrincipal: async (token, signal) => (await fetchMe(token, signal)).principal,
    submitOnboarding: async (token, input, signal) =>
      (await submitOnboarding(token, input, signal)).principal,
    signOut: async () => {
      // Start both operations even if local storage fails. The lifecycle owns recovery.
      await Promise.all([demoEntry.clear(), clerkRef.current.clerkSignOut()]);
    },
  }));
  const identitySnapshot = useSyncExternalStore(
    lifecycle.subscribe, lifecycle.getSnapshot, lifecycle.getSnapshot
  );
  const sessionKey = !isClerkLoaded || isDemoBootstrapping ? undefined
    : isDemoMode || !isSignedIn || !clerkUserId ? null
    : `${clerkUserId}:${clerkSessionId ?? ''}`;
  // Conceal the previous account during render, before the synchronization effect.
  const sessionMatches = identitySnapshot.sessionKey === sessionKey;
  const signingOut = identitySnapshot.phase === 'signing_out' ||
    identitySnapshot.phase === 'sign_out_incomplete';
  const identityPhase: IdentityPhase = sessionMatches || signingOut
    ? identitySnapshot.phase : 'initializing';
  const principal = sessionMatches && identityPhase === 'ready'
    ? identitySnapshot.principal : null;
  const identityError = sessionMatches || signingOut ? identitySnapshot.error : null;
  const clerkScope = `${isClerkLoaded}:${isSignedIn}:${clerkUserId ?? ''}:${clerkSessionId ?? ''}`;
  if (demoAccessRef.current.sessionKey !== clerkScope) demoEntry.invalidate();
  demoAccessRef.current = { development, clerkLoaded: isClerkLoaded,
    clerkSignedIn: isSignedIn, sessionKey: clerkScope, phase: identityPhase };
  const canEnterDevelopmentPreview = !isDemoBootstrapping && canEnterDemo(demoAccessRef.current);

  useEffect(() => {
    if (!isClerkLoaded) return;
    let isMounted = true;

    async function bootstrapDemo() {
      try {
        if (!development || isSignedIn !== false) {
          setIsDemoMode(false);
          setDemoProfile(null);
          await demoEntry.clear();
          return;
        }
        await demoEntry.restore();
      } catch {
        // Unavailable local demo storage cannot block real sign-in.
      } finally {
        if (isMounted) setIsDemoBootstrapping(false);
      }
    }

    bootstrapDemo();
    return () => {
      isMounted = false;
      demoEntry.invalidate();
    };
  }, [demoEntry, development, isClerkLoaded, isSignedIn, clerkUserId, clerkSessionId]);

  useEffect(() => {
    void lifecycle.setSession(sessionKey);
  }, [lifecycle, sessionKey]);

  useEffect(() => () => { demoEntry.invalidate(); lifecycle.disconnect(); }, [demoEntry, lifecycle]);

  const refreshPrincipal = useCallback(async (): Promise<void> => {
    if (isDemoMode) {
      if (demoProfile) await demoEntry.enter(demoProfile.role);
      return;
    }
    await lifecycle.refresh();
  }, [demoEntry, demoProfile, isDemoMode, lifecycle]);

  const completeOnboarding = useCallback(
    async (input: StudentOnboardingInput): Promise<{ error: string | null }> => {
      if (isDemoMode) {
        return { error: 'Onboarding requires a signed-in Clerk account.' };
      }
      return lifecycle.completeOnboarding(input);
    },
    [isDemoMode, lifecycle]
  );

  const enableDemoRole = useCallback(async (role: UserRole): Promise<void> => {
    await demoEntry.enter(role);
  }, [demoEntry]);

  const signInWithDemoRole = useCallback(
    (role: UserRole): void => {
      void enableDemoRole(role).catch(() => { /* Legacy shortcut; the shared panel displays errors. */ });
    },
    [enableDemoRole]
  );

  const signOut = useCallback(async (): Promise<void> => {
    demoEntry.invalidate();
    setIsDemoMode(false);
    setDemoProfile(null);
    await lifecycle.signOut();
  }, [demoEntry, lifecycle]);

  const updateStudentOnboardingProfile = useCallback(
    async (updates: StudentOnboardingUpdateInput): Promise<{ error: string | null }> => {
      if (!isDemoMode) {
        return { error: 'Use the V1 onboarding flow for Clerk accounts.' };
      }

      const current = demoProfile ?? buildDefaultDemoProfile('student');
      const updated: UserProfile = {
        ...current,
        full_name: updates.full_name?.trim() || current.full_name,
        grade_level: updates.grade_level,
        plan_tier: updates.plan_tier,
        hobbies: updates.hobbies,
        interests: updates.interests,
        ambitions: updates.ambitions,
        debt_repayment_mode:
          updates.debt_repayment_mode ?? current.debt_repayment_mode,
        onboarding_completed: updates.onboarding_completed ?? true,
      };
      setDemoProfile(updated);
      await AsyncStorage.setItem(DEMO_PROFILE_OVERRIDES_KEY, JSON.stringify(updated));
      return { error: null };
    },
    [demoProfile, isDemoMode]
  );

  const requestAdminDebtUnlock = useCallback(async (): Promise<void> => {
    if (!isDemoMode || !demoProfile) return;
    const updated = { ...demoProfile, accumulated_debt_minutes: 120 };
    setDemoProfile(updated);
    try {
      await AsyncStorage.setItem(DEMO_PROFILE_OVERRIDES_KEY, JSON.stringify(updated));
    } catch {
      // Local-only demo state.
    }
  }, [demoProfile, isDemoMode]);

  const simulateDebtLock = useCallback(
    async (locked: boolean): Promise<void> => {
      if (!isDemoMode || !demoProfile) return;
      const updated = {
        ...demoProfile,
        accumulated_debt_minutes: locked ? 360 : 20,
      };
      setDemoProfile(updated);
      try {
        await AsyncStorage.setItem(DEMO_PROFILE_OVERRIDES_KEY, JSON.stringify(updated));
      } catch {
        // Local-only demo state.
      }
    },
    [demoProfile, isDemoMode]
  );

  const refreshProfile = useCallback(async (): Promise<void> => {
    await refreshPrincipal();
  }, [refreshPrincipal]);

  const profile = useMemo<UserProfile | null>(() => {
    if (isDemoMode) return demoProfile;
    return principal ? mapPrincipalToProfile(principal) : null;
  }, [demoProfile, isDemoMode, principal]);

  const user = useMemo<User | null>(() => {
    if (isDemoMode) {
      return demoProfile
        ? createLegacyUser(demoProfile.id, demoProfile.email, demoProfile.full_name, demoProfile.role)
        : null;
    }
    return principal
      ? createLegacyUser(principal.userId, principal.email, principal.displayName, principal.kind === 'teacher' ? 'teacher' : 'student')
      : null;
  }, [demoProfile, isDemoMode, principal]);

  const session = useMemo<Session | null>(() => {
    return isDemoMode && demoProfile ? demoSessionFor(demoProfile) : null;
  }, [demoProfile, isDemoMode]);

  const isLoading = isDemoBootstrapping || (!isDemoMode &&
    (identityPhase === 'initializing' || identityPhase === 'loading'));
  const isTeacher = principal?.kind === 'teacher' || profile?.role === 'teacher' || profile?.role === 'admin';
  const isDebtLocked = Boolean(
    profile && profile.role === 'student' && profile.accumulated_debt_minutes >= 360
  );

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      principal,
      isLoading,
      isDemoMode,
      canEnterDevelopmentPreview,
      isTeacher,
      isDebtLocked,
      identityError,
      identityPhase,
      requestAdminDebtUnlock,
      simulateDebtLock,
      updateStudentOnboardingProfile,
      completeOnboarding,
      refreshPrincipal,
      signOut,
      enableDemoRole,
      signInWithDemoRole,
      refreshProfile,
    }),
    [
      session,
      user,
      profile,
      principal,
      isLoading,
      isDemoMode,
      canEnterDevelopmentPreview,
      isTeacher,
      isDebtLocked,
      identityError,
      identityPhase,
      requestAdminDebtUnlock,
      simulateDebtLock,
      updateStudentOnboardingProfile,
      completeOnboarding,
      refreshPrincipal,
      signOut,
      enableDemoRole,
      signInWithDemoRole,
      refreshProfile,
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
