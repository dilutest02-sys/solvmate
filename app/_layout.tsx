import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/lib/auth-context';

function RootNavigationGuard() {
  const { session, profile, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const firstSegment = String(segments[0] ?? '');
    const secondSegment = String(segments[1] ?? '');

    const inAuthGroup = firstSegment === '(auth)';
    const inStudentGroup = firstSegment === '(student)';
    const inTeacherGroup = firstSegment === '(teacher)';
    const inParentGroup = firstSegment === '(parent)';
    const isOnboarding =
      firstSegment === '(student)' && secondSegment === 'onboarding';

    if (!session) {
      if (!inAuthGroup) {
        router.replace('/(auth)/sign-in');
      }
      return;
    }

    const role = profile?.role ?? 'student';

    if (role === 'teacher' || role === 'admin') {
      if (!inTeacherGroup) {
        router.replace('/(teacher)/students');
      }
    } else if (role === 'parent') {
      if (!inParentGroup) {
        (router.replace as (href: string) => void)('/(parent)');
      }
    } else {
      // Student Portal
      if (!profile?.onboarding_completed) {
        if (!isOnboarding) {
          (router.replace as (href: string) => void)('/(student)/onboarding');
        }
      } else {
        if (!inStudentGroup || isOnboarding) {
          router.replace('/(student)/study');
        }
      }
    }
  }, [session, profile, isLoading, segments, router]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(student)" options={{ headerShown: false }} />
      <Stack.Screen name="(teacher)" options={{ headerShown: false }} />
      <Stack.Screen name="(parent)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigationGuard />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
