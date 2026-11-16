// File: app/(auth)/sign-up.tsx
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

export default function SignUpScreen() {
  const router = useRouter();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.logoBadge}>
            <Ionicons name="school-outline" size={24} color={Colors.light.primary} />
          </View>
          <ThemedText variant="screenTitle" style={styles.brandTitle}>
            Create your student account
          </ThemedText>
          <ThemedText variant="body" style={styles.brandSubtitle}>
            Start with a 15-second setup. Your mentor then verifies your account before
            study access unlocks.
          </ThemedText>
        </View>

        <Card style={styles.card}>
          <View style={styles.notice}>
            <Ionicons name="shield-checkmark-outline" size={18} color={Colors.light.secondary} />
            <ThemedText variant="caption" style={styles.noticeText}>
              Public sign-up can only create a student awaiting activation. Teacher and
              owner roles require an operator-controlled bootstrap or invitation.
            </ThemedText>
          </View>

          <ClerkAuthPanel mode="sign-up" />
        </Card>

        <Card style={styles.card}>
          <ThemedText variant="bodySemiBold" style={styles.signInTitle}>
            Already have an account?
          </ThemedText>
          <Button
            title="← Back to Sign In"
            variant="ghost"
            onPress={() => router.replace('/(auth)/sign-in')}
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
  header: {
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  brandTitle: {
    color: Colors.light.primary,
    textAlign: 'center',
  },
  brandSubtitle: {
    color: Colors.light.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  card: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.light.secondaryLight,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
  },
  noticeText: {
    color: Colors.light.secondary,
    flex: 1,
  },
  signInTitle: {
    color: Colors.light.textPrimary,
    textAlign: 'center',
  },
});
