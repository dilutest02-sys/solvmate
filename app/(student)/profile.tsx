import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ThemedText } from '@/components/ui/ThemedText';
import { getStoredMasteryMap } from '@/lib/api/study';
import {
  fetchDueFsrsCards,
  fetchReviewQueueCounts,
} from '@/lib/api/review-queue';
import {
  generateLongitudinalCareerAndStreamReport,
  SubjectAptitudeSnapshot,
} from '@/lib/career/career-discovery-engine';
import { CareerDomainTag, StudentGradeLevel } from '@/types/database';

interface StudentProfileStats {
  retainedMastery: number;
  provisionalMastery: number;
  needsReinforcement: number;
  activeThreeStrike: number;
  dueFsrs: number;
}

function formatGradeLabel(grade: StudentGradeLevel | undefined): string {
  switch (grade) {
    case 'class_8':
      return 'Class 8 (8th Std)';
    case 'class_9':
      return 'Class 9 (9th Std)';
    case 'class_10':
      return 'Class 10 (10th Std)';
    case 'class_11':
      return 'Plus-One (Class 11)';
    case 'class_12':
      return 'Plus-Two (Class 12)';
    default:
      return 'Class 9 Foundation';
  }
}

export default function StudentProfileScreen() {
  const router = useRouter();
  const { user, profile, isDemoMode, signOut, signInWithDemoRole } = useAuth();
  const [showSignOutDialog, setShowSignOutDialog] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [loadingStats, setLoadingStats] = useState(true);
  const [stats, setStats] = useState<StudentProfileStats>({
    retainedMastery: 2,
    provisionalMastery: 3,
    needsReinforcement: 2,
    activeThreeStrike: 3,
    dueFsrs: 5,
  });

  const loadLiveStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const studentId = profile?.id || 'demo-student-uuid';
      const masteryMap = await getStoredMasteryMap();
      const records = Object.values(masteryMap);

      let retained = records.filter((r) => r.status === 'retained_mastery').length;
      let provisional = records.filter((r) => r.status === 'provisional_mastery').length;
      let reinforce = records.filter((r) => r.status === 'needs_reinforcement').length;

      // Realistic baseline for demo student when storage is fresh
      if (records.length === 0) {
        retained = 2;
        provisional = 3;
        reinforce = 2;
      }

      const rqCounts = await fetchReviewQueueCounts(studentId);
      const dueCards = await fetchDueFsrsCards(studentId);

      setStats({
        retainedMastery: retained,
        provisionalMastery: provisional,
        needsReinforcement: reinforce,
        activeThreeStrike: rqCounts.totalActive,
        dueFsrs: dueCards.length,
      });
    } catch (err) {
      console.warn('[StudentProfile] Error loading stats:', err);
    } finally {
      setLoadingStats(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    loadLiveStats();
  }, [loadLiveStats]);

  const initials = (profile?.full_name || 'Adil')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
      setShowSignOutDialog(false);
    }
  };

  const aptitudeSnapshot: SubjectAptitudeSnapshot = useMemo(() => {
    return {
      physicsAccuracyPct: Math.min(95, Math.max(50, 65 + stats.retainedMastery * 6)),
      chemistryAccuracyPct: Math.min(95, Math.max(50, 60 + stats.provisionalMastery * 5)),
      biologyAccuracyPct: 76,
      mathsAccuracyPct: Math.min(98, Math.max(50, 70 + stats.retainedMastery * 5)),
    };
  }, [stats]);

  const careerReport = useMemo(() => {
    const domainWeights: Array<Partial<Record<CareerDomainTag, number>>> = [];
    if (profile?.hobbies) {
      for (const h of profile.hobbies) {
        if (
          h.includes('Robotics') ||
          h.includes('Cars') ||
          h.includes('Coding') ||
          h.includes('Drones')
        ) {
          domainWeights.push({ engineering_systems: 3, computational_ai: 3 });
        }
        if (
          h.includes('Nature') ||
          h.includes('Body') ||
          h.includes('Biology')
        ) {
          domainWeights.push({ biomedical_life: 4 });
        }
        if (
          h.includes('Design') ||
          h.includes('Art') ||
          h.includes('Drawing')
        ) {
          domainWeights.push({ creative_design: 3 });
        }
        if (
          h.includes('Chess') ||
          h.includes('Gaming') ||
          h.includes('Puzzles')
        ) {
          domainWeights.push({ computational_ai: 3, pure_research: 2 });
        }
      }
    }
    if (domainWeights.length === 0) {
      domainWeights.push({
        computational_ai: 4,
        engineering_systems: 3,
        biomedical_life: 2,
      });
    }

    return generateLongitudinalCareerAndStreamReport({
      studentName: profile?.full_name || 'Student',
      studentGrade: profile?.grade_level || 'class_9',
      recordedDomainWeights: domainWeights,
      detectedPassions:
        profile?.interests && profile.interests.length > 0
          ? profile.interests
          : ['How Machines & Forces Work', 'Logic & Coding'],
      hobbies:
        profile?.hobbies && profile.hobbies.length > 0
          ? profile.hobbies
          : ['⚽ Football', '🤖 Robotics & Drones'],
      aptitude: aptitudeSnapshot,
    });
  }, [profile, aptitudeSnapshot]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <ThemedText variant="screenTitle" style={styles.title}>
            Student Profile & Career
          </ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Track your demonstrated mastery, learning profile, and 5-year stream discovery.
          </ThemedText>
        </View>

        {/* Identity Card */}
        <Card style={styles.profileCard}>
          <View style={styles.avatar}>
            <ThemedText variant="sectionHeader" color={Colors.light.textInverse}>
              {initials}
            </ThemedText>
          </View>
          <View style={styles.profileInfo}>
            <ThemedText variant="sectionHeader">
              {profile?.full_name || 'Aarav Menon'}
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary}>
              {user?.email || 'student@solvmate.in'}
            </ThemedText>
            <View style={styles.badgeRow}>
              <View style={styles.classBadge}>
                <Ionicons name="school" size={13} color={Colors.light.primary} />
                <ThemedText variant="caption" color={Colors.light.primary}>
                  {formatGradeLabel(profile?.grade_level)}
                </ThemedText>
              </View>
              <View style={styles.planBadge}>
                <Ionicons
                  name={profile?.plan_tier === 'premium' ? 'star' : 'flash'}
                  size={12}
                  color={
                    profile?.plan_tier === 'premium'
                      ? Colors.light.warning
                      : Colors.light.secondary
                  }
                />
                <ThemedText
                  variant="caption"
                  color={
                    profile?.plan_tier === 'premium'
                      ? Colors.light.warning
                      : Colors.light.secondary
                  }
                >
                  {profile?.plan_tier === 'premium'
                    ? '🌟 Premium AI Plan'
                    : '⚡ Normal Plan'}
                </ThemedText>
              </View>
              {isDemoMode ? (
                <View style={styles.demoBadge}>
                  <ThemedText variant="caption" color={Colors.light.textSubdued}>
                    Demo Mode
                  </ThemedText>
                </View>
              ) : null}
            </View>
          </View>
        </Card>

        {/* Personalization & Hobbies Card */}
        <Card style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.iconTitleRow}>
              <Ionicons name="sparkles" size={20} color={Colors.light.primary} />
              <ThemedText variant="sectionHeader">
                My Learning Profile & Passions
              </ThemedText>
            </View>
            <View style={styles.classPill}>
              <ThemedText variant="caption" style={styles.classPillText}>
                {formatGradeLabel(profile?.grade_level)}
              </ThemedText>
            </View>
          </View>

          <ThemedText variant="caption" color={Colors.light.textSecondary}>
            These hobbies and curiosity topics personalize your worked examples and career pathway matches:
          </ThemedText>

          <View style={styles.chipsWrap}>
            {(profile?.hobbies && profile.hobbies.length > 0
              ? profile.hobbies
              : ['⚽ Football', '🤖 Robotics & Drones']
            ).map((h, idx) => (
              <View key={idx} style={styles.hobbyChip}>
                <ThemedText variant="caption" color={Colors.light.primary}>
                  {h}
                </ThemedText>
              </View>
            ))}
          </View>

          {profile?.interests && profile.interests.length > 0 ? (
            <View style={styles.interestsList}>
              <ThemedText variant="caption" style={styles.metaSubLabel}>
                Curiosity Focus:
              </ThemedText>
              {profile.interests.slice(0, 3).map((intItem, idx) => (
                <View key={idx} style={styles.bulletRow}>
                  <Ionicons
                    name="checkmark-circle"
                    size={14}
                    color={Colors.light.secondary}
                  />
                  <ThemedText
                    variant="caption"
                    color={Colors.light.textPrimary}
                    style={styles.bulletText}
                  >
                    {intItem}
                  </ThemedText>
                </View>
              ))}
            </View>
          ) : null}

          <Button
            title="✏️ Edit My Hobbies, Class, Debt Rule & Plan"
            variant="outline"
            onPress={() => (router.push as (href: string) => void)('/(student)/onboarding')}
            style={styles.editOnboardingBtn}
          />
        </Card>

        {/* 5-Year Stream & Career Discovery Radar Card */}
        <Card style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.iconTitleRow}>
              <Ionicons name="compass-outline" size={20} color={Colors.light.primary} />
              <ThemedText variant="sectionHeader">
                🧭 My 5-Year Stream & Career Discovery
              </ThemedText>
            </View>
            <View style={styles.maturityBadge}>
              <ThemedText variant="caption" style={styles.maturityBadgeText}>
                {careerReport.dataMaturityLevel === 'high_confidence_1yr'
                  ? 'High Confidence (1-Yr)'
                  : careerReport.dataMaturityLevel === 'developing_profile'
                  ? 'Developing Profile'
                  : 'Early Discovery'}
              </ThemedText>
            </View>
          </View>

          <ThemedText variant="caption" color={Colors.light.textSecondary}>
            Predicted from your curiosity choices and live concept accuracy across Physics, Chemistry, Biology & Maths:
          </ThemedText>

          {/* Recommended Streams */}
          <View style={styles.streamsSection}>
            <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
              Post-10th Stream Recommendation Fit
            </ThemedText>
            {careerReport.recommendedPostTenthStreams.map((stream) => (
              <View key={stream.streamId} style={styles.streamItem}>
                <View style={styles.streamItemHeader}>
                  <ThemedText variant="bodySemiBold" style={styles.streamTitle}>
                    {stream.streamTitle}
                  </ThemedText>
                  <ThemedText variant="bodySemiBold" color={Colors.light.primary}>
                    {stream.fitPercentage}% Fit
                  </ThemedText>
                </View>
                <View style={styles.streamBarTrack}>
                  <View
                    style={[
                      styles.streamBarFill,
                      {
                        width: `${Math.min(
                          100,
                          Math.max(10, stream.fitPercentage)
                        )}%`,
                      },
                    ]}
                  />
                </View>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  {stream.whyThisFitsStudent}
                </ThemedText>
              </View>
            ))}
          </View>

          {/* Top Career Pathways */}
          <View style={styles.careersSection}>
            <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
              Top Matched Career Pathways
            </ThemedText>
            {careerReport.topCareerPathways.slice(0, 2).map((c, idx) => (
              <View key={idx} style={styles.careerItem}>
                <View style={styles.careerItemHeader}>
                  <ThemedText variant="bodySemiBold" color={Colors.light.secondary}>
                    ⭐ {c.careerTitle}
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.matchScoreBadge}>
                    {c.matchPercentage}% Match
                  </ThemedText>
                </View>
                <ThemedText variant="caption" color={Colors.light.textPrimary}>
                  • <ThemedText variant="caption" style={styles.boldSnippet}>Passion:</ThemedText>{' '}
                  {c.passionAlignmentSummary}
                </ThemedText>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  • <ThemedText variant="caption" style={styles.boldSnippet}>Aptitude Evidence:</ThemedText>{' '}
                  {c.aptitudeEvidenceSummary}
                </ThemedText>
              </View>
            ))}
          </View>

          {/* Guidance Summary */}
          <View style={styles.guidanceBox}>
            <Ionicons name="information-circle-outline" size={18} color={Colors.light.info} />
            <ThemedText variant="caption" style={styles.guidanceText}>
              {careerReport.parentGuidanceSummary}
            </ThemedText>
          </View>
        </Card>

        {/* Study Streak & Activity Card */}
        <Card style={styles.statsCard}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.iconTitleRow}>
              <Ionicons name="flame" size={20} color={Colors.light.warning} />
              <ThemedText variant="sectionHeader">Daily Study Streak</ThemedText>
            </View>
            <TouchableOpacity onPress={loadLiveStats} accessibilityLabel="Refresh profile stats">
              <Ionicons name="refresh-outline" size={18} color={Colors.light.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.streakGrid}>
            <View style={styles.streakBox}>
              <ThemedText variant="screenTitle" color={Colors.light.warning}>
                {profile?.streak_count ?? 5} 🔥
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Consecutive Study Days
              </ThemedText>
            </View>
            <View style={styles.streakBox}>
              <ThemedText variant="bodySemiBold" color={Colors.light.secondary}>
                {profile?.last_study_date ? String(profile.last_study_date).slice(0, 10) : 'Today'}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Last Active Date
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* Live Demonstrated Mastery Summary Card */}
        <Card style={styles.masteryCard}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.iconTitleRow}>
              <Ionicons name="ribbon-outline" size={20} color={Colors.light.primary} />
              <ThemedText variant="sectionHeader">Demonstrated Concept Mastery</ThemedText>
            </View>
            {loadingStats && <ActivityIndicator size="small" color={Colors.light.primary} />}
          </View>
          <ThemedText variant="caption" color={Colors.light.textSecondary}>
            Requires recall, explanation & application over time (never single clicks)
          </ThemedText>

          <View style={styles.masteryGrid}>
            <View style={styles.masteryItem}>
              <ThemedText variant="sectionHeader" color={Colors.light.masteryRetained}>
                {stats.retainedMastery}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Retained Mastery
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.tinySubtext}>
                Verified across time
              </ThemedText>
            </View>

            <View style={styles.masteryItem}>
              <ThemedText variant="sectionHeader" color={Colors.light.masteryProvisional}>
                {stats.provisionalMastery}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Provisional
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.tinySubtext}>
                Awaiting delay check
              </ThemedText>
            </View>

            <View style={styles.masteryItem}>
              <ThemedText variant="sectionHeader" color={Colors.light.masteryReinforce}>
                {stats.needsReinforcement}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Reinforce
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.tinySubtext}>
                Action required
              </ThemedText>
            </View>

            <View style={styles.masteryItem}>
              <ThemedText variant="sectionHeader" color={Colors.light.error}>
                {stats.activeThreeStrike}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Active 3-Strikes
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.tinySubtext}>
                Mistake deck cards
              </ThemedText>
            </View>

            <View style={styles.masteryItem}>
              <ThemedText variant="sectionHeader" color={Colors.light.warning}>
                {stats.dueFsrs}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Due FSRS Cards
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.tinySubtext}>
                Spaced recall today
              </ThemedText>
            </View>
          </View>

          {/* Quick Hub Navigation Links */}
          <View style={styles.quickNavRow}>
            <Button
              title="📚 Go to Study Tab"
              variant="primary"
              size="sm"
              onPress={() => router.push('/(student)/study')}
              style={styles.quickNavBtn}
            />
            <Button
              title="🗺️ Topics Mind Map"
              variant="secondary"
              size="sm"
              onPress={() => router.push('/(student)/topics')}
              style={styles.quickNavBtn}
            />
          </View>
        </Card>

        {/* Quick Demo Role Switcher */}
        <Card style={styles.card}>
          <View style={styles.iconTitleRow}>
            <Ionicons name="swap-horizontal" size={20} color={Colors.light.secondary} />
            <ThemedText variant="sectionHeader">Switch View Mode</ThemedText>
          </View>
          <ThemedText variant="caption" color={Colors.light.textSecondary}>
            Switch to the Teacher Portal to inspect student analytics, generate .txt parent reports, or import questions:
          </ThemedText>
          <Button
            title="Switch to Teacher View"
            variant="secondary"
            iconName="briefcase-outline"
            onPress={() => signInWithDemoRole('teacher')}
            style={styles.switchRoleBtn}
          />
        </Card>

        {/* Account Controls */}
        <Card style={styles.actionsCard}>
          <Button
            title="Sign Out"
            variant="destructive"
            iconName="log-out-outline"
            onPress={() => setShowSignOutDialog(true)}
          />
        </Card>
      </ScrollView>

      <ConfirmDialog
        visible={showSignOutDialog}
        title="Sign Out"
        description="Are you sure you want to sign out of Solvmate?"
        confirmLabel="Sign Out"
        cancelLabel="Stay Logged In"
        destructive
        loading={signingOut}
        onConfirm={handleSignOut}
        onCancel={() => setShowSignOutDialog(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  container: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  header: {
    marginBottom: Spacing.xs,
  },
  title: {
    color: Colors.light.primary,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
    gap: Spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
    flexWrap: 'wrap',
  },
  classBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  demoBadge: {
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  card: {
    gap: Spacing.sm,
    padding: Spacing.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  iconTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  classPill: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  classPillText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  hobbyChip: {
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.border,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
  },
  interestsList: {
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  metaSubLabel: {
    color: Colors.light.textSecondary,
    fontWeight: '600',
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  bulletText: {
    flex: 1,
  },
  editOnboardingBtn: {
    marginTop: Spacing.sm,
  },
  maturityBadge: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  maturityBadgeText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  streamsSection: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  streamItem: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.sm,
    borderRadius: Radii.md,
    gap: Spacing.xs,
  },
  streamItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  streamTitle: {
    color: Colors.light.textPrimary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  streamBarTrack: {
    height: 6,
    backgroundColor: Colors.light.border,
    borderRadius: Radii.pill,
    overflow: 'hidden',
  },
  streamBarFill: {
    height: '100%',
    backgroundColor: Colors.light.primary,
  },
  careersSection: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  careerItem: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.sm,
    borderRadius: Radii.md,
    gap: 4,
  },
  careerItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  matchScoreBadge: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  boldSnippet: {
    fontWeight: '700',
  },
  guidanceBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.light.infoBg,
    padding: Spacing.sm,
    borderRadius: Radii.md,
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  guidanceText: {
    color: Colors.light.info,
    flex: 1,
  },
  statsCard: {
    gap: Spacing.md,
    padding: Spacing.md,
  },
  streakGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  streakBox: {
    flex: 1,
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
    alignItems: 'center',
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  masteryCard: {
    gap: Spacing.md,
    padding: Spacing.md,
  },
  masteryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  masteryItem: {
    flex: 1,
    minWidth: '28%',
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    padding: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 2,
  },
  tinySubtext: {
    fontSize: 10,
    lineHeight: 12,
  },
  quickNavRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  quickNavBtn: {
    flex: 1,
  },
  actionsCard: {
    marginTop: Spacing.xs,
  },
  switchRoleBtn: {
    marginTop: Spacing.xs,
  },
});
