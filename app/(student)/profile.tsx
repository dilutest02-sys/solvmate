import React, { useCallback, useEffect, useState } from 'react';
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
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';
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

interface StudentProfileStats {
  retainedMastery: number;
  provisionalMastery: number;
  needsReinforcement: number;
  activeThreeStrike: number;
  dueFsrs: number;
}

export default function StudentProfileScreen() {
  const router = useRouter();
  const { user, profile, isDemoMode, signOut, signInWithDemoRole, refreshProfile } = useAuth();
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

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <ThemedText variant="screenTitle" style={styles.title}>
            Student Profile
          </ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Track your demonstrated concept mastery, study streak, and memory retention.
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
              {profile?.full_name || 'Adil (NEET 2026)'}
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary}>
              {user?.email || 'student.demo@solvmate.app'}
            </ThemedText>
            <View style={styles.badgeRow}>
              <View style={styles.roleBadge}>
                <Ionicons name="school" size={13} color={Colors.light.primary} />
                <ThemedText variant="caption" color={Colors.light.primary}>
                  NEET/JEE Student {isDemoMode ? '(Demo Mode)' : ''}
                </ThemedText>
              </View>
              <View style={styles.verifiedPill}>
                <Ionicons name="shield-checkmark" size={12} color={Colors.light.secondary} />
                <ThemedText variant="caption" color={Colors.light.secondary}>
                  Verified
                </ThemedText>
              </View>
            </View>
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
              onPress={() => router.push('/(student)/study' as any)}
              style={styles.quickNavBtn}
            />
            <Button
              title="🗺️ Topics Mind Map"
              variant="secondary"
              size="sm"
              onPress={() => router.push('/(student)/topics' as any)}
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
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  card: {
    gap: Spacing.sm,
    padding: Spacing.md,
  },
  statsCard: {
    gap: Spacing.md,
    padding: Spacing.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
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
