// File: app/_layout.tsx
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ClerkProvider } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import { IdentityRecoveryScreen } from '@/components/auth/IdentityRecoveryScreen';
import { canRenderLegacyRoutes, resolvePrincipalRoute } from '@/lib/identity/navigation';
import { CLERK_PUBLISHABLE_KEY, isClerkConfigured } from '@/lib/clerk-config';
import { DevelopmentTestingShell } from '@/components/development/DevelopmentTestingShell';

const ROOT_STACK_SCREEN_OPTIONS = {
  headerShown: false,
  contentStyle: { backgroundColor: Colors.light.background },
} as const;

function ClerkConfigurationScreen() {
  return (
    <View style={styles.configurationContainer}>
      <View style={styles.configurationCard}>
        <Ionicons name="key-outline" size={28} color={Colors.light.error} />
        <ThemedText variant="sectionHeader" style={styles.configurationTitle}>
          Identity is not configured
        </ThemedText>
        <ThemedText variant="body" style={styles.configurationBody}>
          Set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to the Clerk publishable key for this
          environment. Solvmate does not fall back to a demo identity in production.
        </ThemedText>
      </View>
    </View>
  );
}

function RootNavigationGuard() {
  const { profile, principal, isLoading, isDemoMode, identityPhase, refreshPrincipal, signOut } = useAuth();
  const identityBlocked = !isDemoMode && identityPhase !== 'ready' &&
    identityPhase !== 'signed_out' && identityPhase !== 'loading' && identityPhase !== 'initializing';
  const segments = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();
  const lastRedirectRef = useRef<string | null>(null);

  // Primitive dependencies keep the redirect effect stable across render cycles.
  const topSegment = segments[0] ?? '';
  const secondSegment = segments[1] ?? '';
  const navKey = navigationState?.key;
  const profileId = profile?.id ?? null;
  const role = profile?.role ?? null;
  const profileOnboarded = profile?.onboarding_completed ?? true;
  const principalKind = principal?.kind ?? null;
  const principalStatus = principal?.kind === 'student' ? principal.student.status : null;
  const principalOnboarded =
    principal?.kind === 'student' ? principal.student.onboardingCompleted : null;

  useEffect(() => {
    if (isLoading || identityBlocked || !navKey) {
      lastRedirectRef.current = null;
      return;
    }

    let targetRoute: string | null = null;

    if (isDemoMode) {
      // Development-only personas keep the untouched V5 learning screens useful.
      if (!profileId || !role) {
        if (topSegment !== '(auth)') targetRoute = '/(auth)/sign-in';
      } else if (role === 'teacher' || role === 'admin') {
        if (topSegment !== '(teacher)') targetRoute = '/(teacher)/students';
      } else if (role === 'parent') {
        if (topSegment !== '(parent)') targetRoute = '/(parent)';
      } else if (!profileOnboarded) {
        if (topSegment !== '(student)' || secondSegment !== 'onboarding') {
          targetRoute = '/(student)/onboarding';
        }
      } else if (topSegment !== '(student)' || secondSegment === 'onboarding') {
        targetRoute = '/(student)/study';
      }
    } else {
      targetRoute = resolvePrincipalRoute(
        {
          kind: principalKind,
          studentStatus: principalStatus,
          studentOnboarded: principalOnboarded,
        },
        { top: topSegment, second: secondSegment }
      );
    }

    if (!targetRoute) {
      lastRedirectRef.current = null;
      return;
    }

    const redirectSignature = [
      profileId ?? 'anon',
      role ?? 'none',
      isDemoMode ? 'demo' : 'clerk',
      principalKind ?? 'none',
      principalStatus ?? 'none',
      principalOnboarded === null ? 'unknown' : String(principalOnboarded),
      `${topSegment}/${secondSegment}`,
      targetRoute,
    ].join(':');

    if (lastRedirectRef.current === redirectSignature) return;

    lastRedirectRef.current = redirectSignature;
    router.replace(targetRoute as Parameters<typeof router.replace>[0]);
  }, [
    isLoading,
    identityBlocked,
    navKey,
    isDemoMode,
    profileId,
    role,
    profileOnboarded,
    principalKind,
    principalStatus,
    principalOnboarded,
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

  if (identityBlocked) {
    return <IdentityRecoveryScreen phase={identityPhase}
      onRetry={() => void refreshPrincipal()} onSignOut={() => void signOut()} />;
  }

  return (
    <DevelopmentTestingShell>
      <Stack screenOptions={ROOT_STACK_SCREEN_OPTIONS}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(v1)" />
        <Stack.Protected
          guard={canRenderLegacyRoutes(isDemoMode, Boolean(profile))}
          redirectTo={resolvePrincipalRoute(
            {
              kind: principalKind,
              studentStatus: principalStatus,
              studentOnboarded: principalOnboarded,
            },
            { top: '(student)', second: '' }
          ) ?? '/(auth)/sign-in'}
        >
          <Stack.Screen name="(student)" />
          <Stack.Screen name="(teacher)" />
          <Stack.Screen name="(parent)" />
        </Stack.Protected>
      </Stack>
    </DevelopmentTestingShell>
  );
}

function ClerkAppShell() {
  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} tokenCache={tokenCache}>
      <AuthProvider>
        <RootNavigationGuard />
      </AuthProvider>
    </ClerkProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      {isClerkConfigured ? <ClerkAppShell /> : <ClerkConfigurationScreen />}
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
  configurationContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.light.background,
  },
  configurationCard: {
    maxWidth: 480,
    width: '100%',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.xl,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.card,
  },
  configurationTitle: {
    color: Colors.light.textPrimary,
    textAlign: 'center',
  },
  configurationBody: {
    color: Colors.light.textSecondary,
    textAlign: 'center',
  },
});
