// File: app/(v1)/home.tsx
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { OwnerPilotAssignments, StudentPilotCourses } from '@/components/pilot/PilotCourseAccess';
import { useAuth } from '@/lib/auth-context';
import type { SessionPrincipal } from '@/lib/identity/contracts';

const SCHOOL_LEVEL_LABELS: Record<string, string> = {
  grade_10: 'Grade 10',
  plus_1: 'Plus 1',
  plus_2: 'Plus 2',
};

const STATUS_LABELS: Record<string, string> = {
  awaiting_activation: 'Awaiting activation',
  active: 'Active',
  suspended: 'Suspended',
  archived: 'Archived',
};

function schoolLevelLabel(level: string | null): string {
  return level ? SCHOOL_LEVEL_LABELS[level] ?? level : 'Not set';
}

function roleLabel(principal: SessionPrincipal): string {
  if (principal.kind === 'teacher') {
    return 'Owner';
  }
  return 'Student';
}

function TeacherHome({ principal }: { principal: Extract<SessionPrincipal, { kind: 'teacher' }> }) {
  return (
    <Card style={styles.card}>
      <View style={styles.cardTitleRow}>
        <Ionicons name="shield-checkmark-outline" size={20} color={Colors.light.secondary} />
        <ThemedText variant="sectionHeader">Owner access</ThemedText>
      </View>
      <ThemedText variant="body" style={styles.bodyText}>
        You are signed in as the Owner. Student activation is recorded against your account.
      </ThemedText>
      <View style={styles.summaryRow}>
        <ThemedText variant="caption" style={styles.summaryLabel}>
          Authority
        </ThemedText>
        <ThemedText variant="caption" style={styles.summaryValue}>
          Owner
        </ThemedText>
      </View>
    </Card>
  );
}

function StudentHome({ principal }: { principal: Extract<SessionPrincipal, { kind: 'student' }> }) {
  const { student } = principal;
  return (
    <>
      <Card style={styles.card}>
        <View style={styles.cardTitleRow}>
          <Ionicons name="school-outline" size={20} color={Colors.light.primary} />
          <ThemedText variant="sectionHeader">Learning profile</ThemedText>
        </View>
        <View style={styles.summaryRow}>
          <ThemedText variant="caption" style={styles.summaryLabel}>
            Status
          </ThemedText>
          <ThemedText variant="caption" style={styles.summaryValue}>
            {STATUS_LABELS[student.status] ?? student.status}
          </ThemedText>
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
            Onboarding
          </ThemedText>
          <ThemedText variant="caption" style={styles.summaryValue}>
            {student.onboardingCompleted ? 'Complete' : 'Not complete'}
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

      <Card style={styles.card}>
        <View style={styles.cardTitleRow}>
          <Ionicons name="compass-outline" size={20} color={Colors.light.secondary} />
          <ThemedText variant="sectionHeader">Study settings</ThemedText>
        </View>
        {student.enrollment ? (
          <>
            <View style={styles.summaryRow}>
              <ThemedText variant="caption" style={styles.summaryLabel}>
                Daily target
              </ThemedText>
              <ThemedText variant="caption" style={styles.summaryValue}>
                {student.enrollment.dailyTargetMinutes} minutes
              </ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText variant="caption" style={styles.summaryLabel}>
                Streak
              </ThemedText>
              <ThemedText variant="caption" style={styles.summaryValue}>
                {student.enrollment.streakDays} days
              </ThemedText>
            </View>
          </>
        ) : (
          <ThemedText variant="body" style={styles.bodyText}>
            No study settings are available yet.
          </ThemedText>
        )}
      </Card>
    </>
  );
}

export default function V1HomeScreen() {
  const { principal, refreshPrincipal, signOut, identityError } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshPrincipal();
    setIsRefreshing(false);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.hero}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Ionicons name="sparkles" size={22} color={Colors.light.primary} />
            </View>
            <ThemedText variant="screenTitle" style={styles.brandTitle}>
              Solvmate
            </ThemedText>
          </View>
          <ThemedText variant="body" style={styles.heroSubtitle}>
            Your identity is verified. This is the Phase 1 foundation shell.
          </ThemedText>
        </View>

        {principal ? (
          <>
            <Card style={styles.identityCard}>
              <View style={styles.identityHeader}>
                <View style={styles.avatar}>
                  <ThemedText variant="sectionHeader" style={styles.avatarText}>
                    {principal.displayName.trim().charAt(0).toUpperCase() || 'S'}
                  </ThemedText>
                </View>
                <View style={styles.identityText}>
                  <ThemedText variant="sectionHeader">{principal.displayName}</ThemedText>
                  <ThemedText variant="caption" style={styles.subduedText}>
                    {principal.email}
                  </ThemedText>
                </View>
                <View style={styles.rolePill}>
                  <ThemedText variant="caption" style={styles.rolePillText}>
                    {roleLabel(principal)}
                  </ThemedText>
                </View>
              </View>
              <View style={styles.summaryRow}>
                <ThemedText variant="caption" style={styles.summaryLabel}>
                  Tenant
                </ThemedText>
                <ThemedText variant="caption" style={styles.summaryValue}>
                  {principal.tenantId}
                </ThemedText>
              </View>
              <View style={styles.summaryRow}>
                <ThemedText variant="caption" style={styles.summaryLabel}>
                  User ID
                </ThemedText>
                <ThemedText variant="caption" style={styles.summaryValue}>
                  {principal.userId}
                </ThemedText>
              </View>
            </Card>

            {principal.kind === 'teacher' ? (
              <>
                <TeacherHome principal={principal} />
                {principal.isOwner ? <OwnerPilotAssignments key={principal.userId} /> : null}
              </>
            ) : (
              <>
                <StudentPilotCourses key={principal.userId} />
                <StudentHome principal={principal} />
                <Card style={styles.card}>
                  <View style={styles.cardTitleRow}>
                    <Ionicons name="flask-outline" size={20} color={Colors.light.primary} />
                    <ThemedText variant="sectionHeader">Lab Studio</ThemedText>
                  </View>
                  <ThemedText variant="body" style={styles.bodyText}>
                    Request an email resource or a lab environment. The Owner approves each
                    request before anything opens.
                  </ThemedText>
                  <Button
                    title="Open Lab Studio"
                    variant="outline"
                    onPress={() => router.replace('/(v1)/student')}
                  />
                </Card>
              </>
            )}
          </>
        ) : (
          <Card style={styles.card}>
            <ThemedText variant="sectionHeader">No active membership</ThemedText>
            <ThemedText variant="body" style={styles.bodyText}>
              This account has no active Solvmate membership in this tenant. Sign out and
              contact an operator if you believe this is a mistake.
            </ThemedText>
          </Card>
        )}

        <Card style={styles.placeholderCard}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="layers-outline" size={20} color={Colors.light.textSubdued} />
            <ThemedText variant="sectionHeader">Learning experience</ThemedText>
          </View>
          <ThemedText variant="body" style={styles.bodyText}>
            Course Studio, Path, Brain Vault, Rank &amp; Prizes and the rest of the
            learning UI arrive in Phase 2+. This shell intentionally does not call the
            legacy V5 learning screens.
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
            title={isRefreshing ? 'Refreshing identity…' : 'Refresh identity'}
            variant="outline"
            loading={isRefreshing}
            onPress={handleRefresh}
          />
          <Button title="Sign out" variant="ghost" onPress={() => void signOut()} />
        </View>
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
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  hero: {
    gap: Spacing.xs,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.primaryLight,
  },
  brandTitle: {
    color: Colors.light.primary,
  },
  heroSubtitle: {
    color: Colors.light.textSecondary,
  },
  identityCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  identityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xs,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.secondaryLight,
  },
  avatarText: {
    color: Colors.light.secondary,
  },
  identityText: {
    flex: 1,
    gap: Spacing.xs,
  },
  subduedText: {
    color: Colors.light.textSubdued,
  },
  rolePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
  },
  rolePillText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  card: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  bodyText: {
    color: Colors.light.textSecondary,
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
  placeholderCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    backgroundColor: Colors.light.surfaceMuted,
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
});
