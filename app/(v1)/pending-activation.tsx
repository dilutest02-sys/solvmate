// File: app/(v1)/pending-activation.tsx
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import type { SessionStudent } from '@/lib/identity/contracts';

function schoolLevelLabel(level: SessionStudent['schoolLevel']): string {
  if (level === 'grade_10') return 'Grade 10';
  if (level === 'plus_1') return 'Plus 1';
  if (level === 'plus_2') return 'Plus 2';
  return 'Not set';
}

function PendingActivationView({ student }: { student: SessionStudent }) {
  const router = useRouter();
  const { refreshPrincipal, signOut, identityError } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (student.status === 'active') {
      router.replace('/(v1)/home');
    }
  }, [router, student.status]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshPrincipal();
    setIsRefreshing(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={styles.hero}>
        <View style={styles.statusIconWrap}>
          <Ionicons name="hourglass-outline" size={30} color={Colors.light.warning} />
        </View>
        <ThemedText variant="screenTitle" style={styles.title}>
          Awaiting activation
        </ThemedText>
        <ThemedText variant="body" style={styles.subtitle}>
          Your setup is saved. The Owner must activate your account before study
          access unlocks.
        </ThemedText>
      </View>

      <Card style={styles.statusCard}>
        <View style={styles.statusRow}>
          <ThemedText variant="bodySemiBold">Current status</ThemedText>
          <View style={styles.statusPill}>
            <Ionicons name="time-outline" size={14} color={Colors.light.warning} />
            <ThemedText variant="caption" style={styles.statusPillText}>
              {student.status === 'active' ? 'ACTIVE' : 'AWAITING ACTIVATION'}
            </ThemedText>
          </View>
        </View>

        <View style={styles.summaryRow}>
          <ThemedText variant="caption" style={styles.summaryLabel}>
            School level
          </ThemedText>
          <ThemedText variant="caption" style={styles.summaryValue}>
            {schoolLevelLabel(student.schoolLevel)}
          </ThemedText>
        </View>
        <View style={styles.summaryRow}>
          <ThemedText variant="caption" style={styles.summaryLabel}>
            Hobbies
          </ThemedText>
          <ThemedText variant="caption" style={styles.summaryValue}>
            {student.hobbies.join(' • ') || 'Not recorded'}
          </ThemedText>
        </View>
        <View style={styles.summaryRow}>
          <ThemedText variant="caption" style={styles.summaryLabel}>
            Study struggle
          </ThemedText>
          <ThemedText variant="caption" style={styles.summaryValue}>
            {student.biggestStudyStruggle ?? 'Not recorded'}
          </ThemedText>
        </View>
      </Card>

      <Card style={styles.nextCard}>
        <ThemedText variant="bodySemiBold" style={styles.nextTitle}>
          What happens next
        </ThemedText>
        <View style={styles.nextStep}>
          <ThemedText variant="caption" style={styles.nextStepNumber}>
            1
          </ThemedText>
          <ThemedText variant="caption" style={styles.nextStepText}>
            The Owner reviews your school level, hobbies and study struggle.
          </ThemedText>
        </View>
        <View style={styles.nextStep}>
          <ThemedText variant="caption" style={styles.nextStepNumber}>
            2
          </ThemedText>
          <ThemedText variant="caption" style={styles.nextStepText}>
            The Owner activates your account and enrolls you in the course.
          </ThemedText>
        </View>
        <View style={styles.nextStep}>
          <ThemedText variant="caption" style={styles.nextStepNumber}>
            3
          </ThemedText>
          <ThemedText variant="caption" style={styles.nextStepText}>
            Refresh this screen. Once active, your authenticated home replaces this page.
          </ThemedText>
        </View>
        <ThemedText variant="caption" style={styles.noBypass}>
          There is no study link, preview or bypass on this screen.
        </ThemedText>
      </Card>

      {identityError ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={18} color={Colors.light.error} />
          <ThemedText variant="caption" style={styles.errorText}>
            {identityError.message}
          </ThemedText>
        </View>
      ) : null}

      <View style={styles.actions}>
        <Button
          title={isRefreshing ? 'Checking activation…' : 'Refresh activation status'}
          variant="primary"
          loading={isRefreshing}
          onPress={handleRefresh}
        />
        <Button title="Sign out" variant="outline" onPress={() => void signOut()} />
      </View>
    </ScrollView>
  );
}

export default function PendingActivationScreen() {
  const { principal } = useAuth();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {principal?.kind === 'student' ? (
        <PendingActivationView student={principal.student} />
      ) : (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={Colors.light.primary} size="large" />
        </View>
      )}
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
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  hero: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  statusIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.warningBg,
  },
  title: {
    color: Colors.light.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    color: Colors.light.textSecondary,
    textAlign: 'center',
  },
  statusCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.warningBg,
  },
  statusPillText: {
    color: Colors.light.warning,
    fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: Spacing.sm,
  },
  summaryLabel: {
    color: Colors.light.textSubdued,
    minWidth: 96,
  },
  summaryValue: {
    color: Colors.light.textPrimary,
    flex: 1,
    textAlign: 'right',
  },
  nextCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  nextTitle: {
    color: Colors.light.textPrimary,
  },
  nextStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  nextStepNumber: {
    width: 20,
    height: 20,
    borderRadius: 10,
    textAlign: 'center',
    color: Colors.light.textInverse,
    backgroundColor: Colors.light.primary,
    fontWeight: '700',
    overflow: 'hidden',
  },
  nextStepText: {
    color: Colors.light.textSecondary,
    flex: 1,
  },
  noBypass: {
    color: Colors.light.textSubdued,
    fontStyle: 'italic',
    marginTop: Spacing.xs,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.light.errorBg,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
  },
  errorText: {
    color: Colors.light.error,
    flex: 1,
  },
  actions: {
    gap: Spacing.sm,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
