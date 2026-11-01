// File: lib/auth-context.tsx
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from './supabase';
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
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isDemoMode: boolean;
  isTeacher: boolean;
  isDebtLocked: boolean;
  requestAdminDebtUnlock: () => Promise<void>;
  simulateDebtLock: (locked: boolean) => Promise<void>;
  signIn: (
    email: string,
    password: string,
    expectedPortal?: UserRole
  ) => Promise<{ error: string | null }>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    role?: UserRole
  ) => Promise<{ error: string | null }>;
  signInWithGoogle: (
    targetRole: UserRole
  ) => Promise<{ error: string | null }>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updateStudentOnboardingProfile: (
    updates: StudentOnboardingUpdateInput
  ) => Promise<{ error: string | null }>;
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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const isDemoModeRef = useRef<boolean>(isDemoMode);
  isDemoModeRef.current = isDemoMode;

  const loadDemoProfileWithOverrides = async (
    role: UserRole
  ): Promise<UserProfile> => {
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
  };

  const fetchSupabaseProfile = async (
    userId: string,
    emailFallback: string
  ): Promise<UserProfile | null> => {
    if (!isSupabaseConfigured) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) return null;

    const row = data as Record<string, unknown>;
    const emailStr = String(row.email ?? emailFallback);
    const isFounderUser = emailStr.trim().toLowerCase() === FOUNDER_ADMIN_EMAIL.toLowerCase();
    const resolvedRole: UserRole = isFounderUser ? 'teacher' : ((row.role as UserRole) ?? 'student');
    return {
      id: String(row.id ?? userId),
      role: resolvedRole,
      full_name: String(row.full_name ?? ''),
      email: String(row.email ?? emailFallback),
      streak_count: Number(row.streak_count ?? 0),
      last_study_date:
        typeof row.last_study_date === 'string' ? row.last_study_date : null,
      plan_tier: (row.plan_tier as PlanTier) ?? 'normal',
      grade_level: (row.grade_level as StudentGradeLevel) ?? 'class_9',
      hobbies: Array.isArray(row.hobbies) ? (row.hobbies as string[]) : [],
      interests: Array.isArray(row.interests) ? (row.interests as string[]) : [],
      ambitions: Array.isArray(row.ambitions) ? (row.ambitions as string[]) : [],
      learning_style_notes: String(row.learning_style_notes ?? ''),
      onboarding_completed: Boolean(row.onboarding_completed ?? false),
      daily_target_minutes: Number(row.daily_target_minutes ?? 120),
      accumulated_debt_minutes: Number(row.accumulated_debt_minutes ?? 0),
      debt_repayment_mode:
        (row.debt_repayment_mode as DebtRepaymentMode) ?? 'plus_10_daily',
      streak_freeze_available: Boolean(row.streak_freeze_available ?? true),
      consecutive_absent_days: Number(row.consecutive_absent_days ?? 0),
      monthly_ai_minutes_used: Number(row.monthly_ai_minutes_used ?? 0),
      monthly_ai_minutes_limit: Number(row.monthly_ai_minutes_limit ?? 350),
      total_leaderboard_points: Number(row.total_leaderboard_points ?? 0),
      total_s_grades: Number(row.total_s_grades ?? 0),
    };
  };

  useEffect(() => {
    let isMounted = true;

    async function bootstrapAuth() {
      try {
        const savedDemoRole = (await AsyncStorage.getItem(
          DEMO_ROLE_STORAGE_KEY
        )) as UserRole | null;

        if (
          savedDemoRole === 'student' ||
          savedDemoRole === 'teacher' ||
          savedDemoRole === 'parent' ||
          savedDemoRole === 'admin'
        ) {
          const demoProf = await loadDemoProfileWithOverrides(savedDemoRole);
          if (isMounted) {
            setIsDemoMode(true);
            setProfile(demoProf);
            const demoSession: Session = {
              access_token: 'demo-token-' + savedDemoRole,
              token_type: 'bearer',
              expires_in: 3600,
              refresh_token: 'demo-refresh-token',
              user: {
                id: demoProf.id,
                app_metadata: {},
                user_metadata: { full_name: demoProf.full_name, role: demoProf.role },
                aud: 'authenticated',
                created_at: new Date().toISOString(),
                email: demoProf.email,
                phone: '',
                role: 'authenticated',
                updated_at: new Date().toISOString(),
              },
              expires_at: Math.floor(Date.now() / 1000) + 3600,
            };
            setSession(demoSession);
            setIsLoading(false);
          }
          return;
        }

        if (!isSupabaseConfigured) {
          if (isMounted) setIsLoading(false);
          return;
        }

        const {
          data: { session: currentSession },
        } = await supabase.auth.getSession();

        if (currentSession?.user) {
          const prof = await fetchSupabaseProfile(
            currentSession.user.id,
            currentSession.user.email ?? ''
          );
          if (isMounted) {
            setSession(currentSession);
            setProfile(prof);
          }
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    bootstrapAuth();

    if (isSupabaseConfigured) {
      const { data: listener } = supabase.auth.onAuthStateChange(
        async (_event, nextSession) => {
          setSession(nextSession);
          if (nextSession?.user) {
            const prof = await fetchSupabaseProfile(
              nextSession.user.id,
              nextSession.user.email ?? ''
            );
            setProfile(prof);
          } else if (!isDemoModeRef.current) {
            setProfile(null);
          }
        }
      );
      return () => {
        isMounted = false;
        listener.subscription.unsubscribe();
      };
    }

    return () => {
      isMounted = false;
    };
  }, []);

  const signIn = async (
    email: string,
    password: string,
    expectedPortal?: UserRole
  ): Promise<{ error: string | null }> => {
    const normalizedEmail = email.trim().toLowerCase();
    const isFounder = normalizedEmail === FOUNDER_ADMIN_EMAIL.toLowerCase();

    if (!isSupabaseConfigured) {
      if (isFounder) {
        await enableDemoRole('teacher');
      } else {
        await enableDemoRole(expectedPortal ?? 'student');
      }
      return { error: null };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      return { error: error?.message ?? 'Unable to sign in.' };
    }

    await AsyncStorage.removeItem(DEMO_ROLE_STORAGE_KEY);
    setIsDemoMode(false);
    let prof = await fetchSupabaseProfile(data.user.id, data.user.email ?? '');
    if (isFounder && prof && prof.role !== 'teacher') {
      prof = { ...prof, role: 'teacher' };
    }
    setProfile(prof);
    setSession(data.session);
    return { error: null };
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    role: UserRole = 'student'
  ): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured) {
      await AsyncStorage.setItem(
        DEMO_PROFILE_OVERRIDES_KEY,
        JSON.stringify({
          full_name: fullName.trim() || 'New Student',
          email: email.trim(),
          onboarding_completed: role === 'student' ? false : true,
        })
      );
      await enableDemoRole(role);
      return { error: null };
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          requested_role: role,
        },
      },
    });

    if (error || !data.user) {
      return { error: error?.message ?? 'Unable to create account.' };
    }

    const prof = await fetchSupabaseProfile(data.user.id, data.user.email ?? '');
    setProfile(prof);
    setSession(data.session);
    return { error: null };
  };

  const signInWithGoogle = async (
    targetRole: UserRole
  ): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured) {
      await enableDemoRole(targetRole);
      return { error: null };
    }

    try {
      const redirectUrl =
        typeof window !== 'undefined' && window.location?.origin
          ? window.location.origin
          : undefined;

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          ...(redirectUrl ? { redirectTo: redirectUrl } : {}),
          skipBrowserRedirect: false,
        },
      });

      if (error) {
        // Fallback cleanly to Demo Role during testing stage if Google Provider is not yet enabled in Supabase Dashboard
        await enableDemoRole(targetRole);
        return { error: null };
      }

      if (
        data?.url &&
        typeof window !== 'undefined' &&
        window.location
      ) {
        window.location.assign(data.url);
      }
      return { error: null };
    } catch {
      await enableDemoRole(targetRole);
      return { error: null };
    }
  };

  const sendPasswordReset = async (
    email: string
  ): Promise<{ error: string | null }> => {
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      return { error: 'Please enter a valid email address.' };
    }

    if (!isSupabaseConfigured) {
      return { error: null };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(trimmed);
    if (error) {
      return { error: error.message };
    }
    return { error: null };
  };

  const updateStudentOnboardingProfile = async (
    updates: StudentOnboardingUpdateInput
  ): Promise<{ error: string | null }> => {
    const nextOnboardingCompleted = updates.onboarding_completed ?? true;

    if (isDemoMode || !isSupabaseConfigured || !session?.user) {
      const current = profile ?? buildDefaultDemoProfile('student');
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
        onboarding_completed: nextOnboardingCompleted,
      };
      await AsyncStorage.setItem(
        DEMO_PROFILE_OVERRIDES_KEY,
        JSON.stringify(updated)
      );
      setProfile(updated);
      return { error: null };
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        ...(updates.full_name ? { full_name: updates.full_name.trim() } : {}),
        grade_level: updates.grade_level,
        plan_tier: updates.plan_tier,
        hobbies: updates.hobbies,
        interests: updates.interests,
        ambitions: updates.ambitions,
        ...(updates.debt_repayment_mode
          ? { debt_repayment_mode: updates.debt_repayment_mode }
          : {}),
        onboarding_completed: nextOnboardingCompleted,
      })
      .eq('id', session.user.id);

    if (error) {
      return { error: error.message };
    }

    await refreshProfile();
    return { error: null };
  };

  const enableDemoRole = async (role: UserRole): Promise<void> => {
    await AsyncStorage.setItem(DEMO_ROLE_STORAGE_KEY, role);
    const demoProf = await loadDemoProfileWithOverrides(role);
    setIsDemoMode(true);
    setProfile(demoProf);
    const demoSession: Session = {
      access_token: 'demo-token-' + role,
      token_type: 'bearer',
      expires_in: 3600,
      refresh_token: 'demo-refresh-token',
      user: {
        id: demoProf.id,
        app_metadata: {},
        user_metadata: { full_name: demoProf.full_name, role: demoProf.role },
        aud: 'authenticated',
        created_at: new Date().toISOString(),
        email: demoProf.email,
        phone: '',
        role: 'authenticated',
        updated_at: new Date().toISOString(),
      },
      expires_at: Math.floor(Date.now() / 1000) + 3600,
    };
    setSession(demoSession);
  };

  const signInWithDemoRole = (role: UserRole): void => {
    void enableDemoRole(role);
  };

  const signOut = async (): Promise<void> => {
    await AsyncStorage.removeItem(DEMO_ROLE_STORAGE_KEY);
    setIsDemoMode(false);
    setProfile(null);
    setSession(null);
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
  };

  const refreshProfile = async (): Promise<void> => {
    if (isDemoMode && profile) {
      const demoProf = await loadDemoProfileWithOverrides(profile.role);
      setProfile(demoProf);
      return;
    }
    if (session?.user) {
      const prof = await fetchSupabaseProfile(
        session.user.id,
        session.user.email ?? ''
      );
      setProfile(prof);
    }
  };

  const isTeacher = profile?.role === 'teacher' || profile?.role === 'admin';
  const isDebtLocked = Boolean(profile && profile.role === 'student' && profile.accumulated_debt_minutes >= 360);

  const requestAdminDebtUnlock = async (): Promise<void> => {
    // In demo/local mode, reduce debt to 120m to unlock
    if (profile) {
      const updated = { ...profile, accumulated_debt_minutes: 120 };
      setProfile(updated);
      try {
        await AsyncStorage.setItem(DEMO_PROFILE_OVERRIDES_KEY, JSON.stringify(updated));
      } catch {}
    }
  };

  const simulateDebtLock = async (locked: boolean): Promise<void> => {
    if (profile) {
      const updated = { ...profile, accumulated_debt_minutes: locked ? 360 : 20 };
      setProfile(updated);
      try {
        await AsyncStorage.setItem(DEMO_PROFILE_OVERRIDES_KEY, JSON.stringify(updated));
      } catch {}
    }
  };
  const user = session?.user ?? (profile ? ({
    id: profile.id,
    app_metadata: {},
    user_metadata: { full_name: profile.full_name, role: profile.role },
    aud: 'authenticated',
    created_at: new Date().toISOString(),
    email: profile.email,
    phone: '',
    role: 'authenticated',
    updated_at: new Date().toISOString(),
  } as User) : null);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      isLoading,
      isDemoMode,
      isTeacher,
      isDebtLocked,
      requestAdminDebtUnlock,
      simulateDebtLock,
      signIn,
      signUp,
      signInWithGoogle,
      sendPasswordReset,
      updateStudentOnboardingProfile,
      signOut,
      enableDemoRole,
      signInWithDemoRole,
      refreshProfile,
    }),
    [
      session,
      user,
      profile,
      isLoading,
      isDemoMode,
      isTeacher,
      isDebtLocked,
      requestAdminDebtUnlock,
      simulateDebtLock,
    ]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
