// File: app/_layout.tsx
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/lib/auth-context';

const ROOT_STACK_SCREEN_OPTIONS = {
  headerShown: false,
  contentStyle: { backgroundColor: Colors.light.background },
} as const;

function RootNavigationGuard({ children }: { children: React.ReactNode }) {
  const { profile, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();
  const lastRedirectRef = useRef<string | null>(null);

  // Extract primitive strings so useEffect NEVER loops on array reference changes
  const topSegment = segments[0] ?? '';
  const secondSegment = segments[1] ?? '';
  const navKey = navigationState?.key;
  const profileId = profile?.id ?? null;
  const role = profile?.role ?? null;
  const onboardingCompleted = profile?.onboarding_completed ?? true;

  useEffect(() => {
    if (isLoading || !navKey) return;

    let targetRoute: string | null = null;

    if (!profileId || !role) {
      if (topSegment !== '(auth)') {
        targetRoute = '/(auth)/sign-in';
      }
    } else if (role === 'teacher' || role === 'admin') {
      if (topSegment !== '(teacher)') {
        targetRoute = '/(teacher)/students';
      }
    } else if (role === 'parent') {
      if (topSegment !== '(parent)') {
        targetRoute = '/(parent)';
      }
    } else if (role === 'student') {
      if (!onboardingCompleted) {
        if (topSegment !== '(student)' || secondSegment !== 'onboarding') {
          targetRoute = '/(student)/onboarding';
        }
      } else {
        if (topSegment !== '(student)' || secondSegment === 'onboarding') {
          targetRoute = '/(student)/study';
        }
      }
    }

    if (!targetRoute) {
      lastRedirectRef.current = null;
      return;
    }

    // Prevent duplicate synchronous router.replace calls to the same route
    const redirectSignature = `${profileId ?? 'anon'}:${role ?? 'none'}:${onboardingCompleted}:${topSegment}/${secondSegment}->${targetRoute}`;
    if (lastRedirectRef.current === redirectSignature) {
      return;
    }

    lastRedirectRef.current = redirectSignature;
    router.replace(targetRoute as Parameters<typeof router.replace>[0]);
  }, [
    isLoading,
    navKey,
    onboardingCompleted,
    profileId,
    role,
    router,
    secondSegment,
    topSegment,
  ]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={Colors.light.primary} size="large" />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigationGuard>
          <Stack screenOptions={ROOT_STACK_SCREEN_OPTIONS}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(student)" />
            <Stack.Screen name="(teacher)" />
            <Stack.Screen name="(parent)" />
          </Stack>
        </RootNavigationGuard>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.background,
  },
});
