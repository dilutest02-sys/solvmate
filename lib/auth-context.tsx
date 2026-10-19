import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { Profile, UserRole } from '@/types/database';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isLoading: boolean;
  isTeacher: boolean;
  isDemoMode: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  signInWithDemoRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  const fetchProfile = useCallback(async (userId: string, userMeta?: Record<string, unknown>): Promise<Profile | null> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.warn('[AuthContext] Error fetching profile:', error.message);
        return null;
      }

      if (data) {
        return data as Profile;
      }

      // If user profile is not found yet, create one
      const fallbackRole: UserRole = (userMeta?.role as UserRole) === 'teacher' ? 'teacher' : 'student';
      const fallbackName = typeof userMeta?.full_name === 'string' ? userMeta.full_name : '';

      const { data: createdProfile, error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          full_name: fallbackName,
          role: fallbackRole,
          streak_count: 0,
        })
        .select('*')
        .single();

      if (insertError) {
        console.warn('[AuthContext] Error creating fallback profile:', insertError.message);
        return null;
      }

      return createdProfile as Profile;
    } catch (err) {
      console.warn('[AuthContext] Unexpected error fetching profile:', err);
      return null;
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (isDemoMode && profile) {
      return;
    }
    if (user?.id) {
      const p = await fetchProfile(user.id, user.user_metadata);
      setProfile(p);
    }
  }, [user, isDemoMode, profile, fetchProfile]);

  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      try {
        const { data: { session: initialSession }, error } = await supabase.auth.getSession();
        if (error) {
          console.warn('[AuthContext] Error restoring session:', error.message);
        }

        if (isMounted) {
          if (initialSession) {
            setSession(initialSession);
            setUser(initialSession.user);
            const p = await fetchProfile(initialSession.user.id, initialSession.user.user_metadata);
            if (isMounted) setProfile(p);
          } else {
            setSession(null);
            setUser(null);
            setProfile(null);
          }
        }
      } catch (err) {
        console.warn('[AuthContext] Unexpected error during initAuth:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        if (!isMounted) return;

        if (isDemoMode) {
          // If in demo mode, do not override unless signed out
          if (event === 'SIGNED_OUT') {
            setIsDemoMode(false);
            setSession(null);
            setUser(null);
            setProfile(null);
          }
          return;
        }

        setSession(newSession);
        setUser(newSession?.user ?? null);

        if (newSession?.user) {
          const p = await fetchProfile(newSession.user.id, newSession.user.user_metadata);
          if (isMounted) setProfile(p);
        } else {
          setProfile(null);
        }
      }
    );

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile, isDemoMode]);

  const signOut = useCallback(async () => {
    setIsLoading(true);
    try {
      if (isDemoMode) {
        setIsDemoMode(false);
        setSession(null);
        setUser(null);
        setProfile(null);
      } else {
        await supabase.auth.signOut();
        setSession(null);
        setUser(null);
        setProfile(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isDemoMode]);

  const signInWithDemoRole = useCallback((role: UserRole) => {
    setIsDemoMode(true);
    const mockUserId = role === 'teacher' ? 'demo-teacher-uuid' : 'demo-student-uuid';
    const mockEmail = role === 'teacher' ? 'teacher.demo@solvmate.app' : 'student.demo@solvmate.app';
    const mockName = role === 'teacher' ? 'Dr. Sharma (Physics)' : 'Adil (NEET 2026)';

    const mockUser: User = {
      id: mockUserId,
      app_metadata: {},
      user_metadata: { full_name: mockName, role },
      aud: 'authenticated',
      created_at: new Date().toISOString(),
      email: mockEmail,
      phone: '',
      role: 'authenticated',
      updated_at: new Date().toISOString(),
    };

    const mockSession: Session = {
      access_token: 'demo-access-token',
      token_type: 'bearer',
      expires_in: 3600,
      refresh_token: 'demo-refresh-token',
      user: mockUser,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
    };

    const mockProfile: Profile = {
      id: mockUserId,
      email: mockEmail,
      full_name: mockName,
      role,
      streak_count: role === 'student' ? 7 : 0,
      last_study_date: new Date().toISOString().slice(0, 10),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setSession(mockSession);
    setUser(mockUser);
    setProfile(mockProfile);
    setIsLoading(false);
  }, []);

  const isTeacher = profile?.role === 'teacher';

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        isLoading,
        isTeacher,
        isDemoMode,
        refreshProfile,
        signOut,
        signInWithDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
