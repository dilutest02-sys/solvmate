// File: app/(auth)/sign-in.tsx
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ClerkAuthPanel } from '@/components/auth/ClerkAuthPanel';
import { useAuth } from '@/lib/auth-context';

export default function SignInScreen() {
  const router = useRouter();
  const { identityError } = useAuth();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.brandHeader}>
          <View style={styles.logoBadge}>
            <Ionicons name="sparkles" size={24} color={Colors.light.primary} />
          </View>
          <ThemedText variant="screenTitle" style={styles.brandTitle}>
            Solvmate
          </ThemedText>
          <ThemedText variant="caption" style={styles.brandTagline}>
            Learn how to learn • Mentor-verified activation
          </ThemedText>
        </View>

        <Card style={styles.authCard}>
          <ThemedText variant="sectionHeader" style={styles.headline}>
            Sign in to continue
          </ThemedText>
          <ThemedText variant="body" style={styles.subheadline}>
            Clerk verifies who you are. An active Solvmate membership, not an email
            address, decides what you can access.
          </ThemedText>

          {identityError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={Colors.light.error} />
              <ThemedText variant="caption" style={styles.errorBannerText}>
                {identityError.message}
              </ThemedText>
            </View>
          ) : null}

          <ClerkAuthPanel mode="sign-in" />
        </Card>

        <Card style={styles.secondaryCard}>
          <ThemedText variant="bodySemiBold" style={styles.secondaryTitle}>
            New to Solvmate?
          </ThemedText>
          <ThemedText variant="caption" style={styles.secondaryBody}>
            Public sign-up creates a student account awaiting mentor activation. It can
            never grant a teacher or owner role.
          </ThemedText>
          <Button
            title="Create a Student Account →"
            variant="outline"
            onPress={() => router.push('/(auth)/sign-up')}
          />
        </Card>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  brandHeader: {
    alignItems: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  brandTitle: {
    color: Colors.light.primary,
  },
  brandTagline: {
    color: Colors.light.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  authCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  headline: {
    color: Colors.light.textPrimary,
  },
  subheadline: {
    color: Colors.light.textSecondary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.errorBg,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    gap: Spacing.sm,
  },
  errorBannerText: {
    color: Colors.light.error,
    flex: 1,
  },
  secondaryCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  secondaryTitle: {
    color: Colors.light.textPrimary,
  },
  secondaryBody: {
    color: Colors.light.textSecondary,
  },
});
