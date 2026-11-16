import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { isSupabaseConfigured } from '@/lib/supabase';
import { appStorage } from '@/lib/storage';
import { fetchTeacherStudents } from '@/lib/api/teacher-students';
import { fetchTeacherDecks } from '@/lib/api/decks';
import { fetchTeacherChapters } from '@/lib/api/curriculum';

interface TeacherOverviewStats {
  studentsCount: number;
  chaptersCount: number;
  decksCount: number;
}

const DEMO_RESET_KEYS = [
  '@solvmate:curriculum_progress',
  '@solvmate:student_stage_progress_v03',
  '@solvmate:student_prereq_checks_v03',
  '@solvmate:review_queue',
  '@solvmate:student_card_fsrs',
  '@solvmate:fsrs_cards',
  '@solvmate:concept_mastery',
  '@solvmate:diagnostic_evaluations',
];

export default function TeacherSettingsScreen() {
  const router = useRouter();
  const { user, profile, isDemoMode, signOut, signInWithDemoRole } = useAuth();

  const [showSignOutDialog, setShowSignOutDialog] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const [showResetDialog, setShowResetDialog] = useState(false);
  const [resetting, setResetting] = useState(false);

  const [loadingStats, setLoadingStats] = useState(true);
  const [stats, setStats] = useState<TeacherOverviewStats>({
    studentsCount: 3,
    chaptersCount: 2,
    decksCount: 7,
  });

  const loadTeacherStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const [students, decks, chapters] = await Promise.all([
        fetchTeacherStudents(profile?.id).catch(() => []),
        fetchTeacherDecks(profile?.id).catch(() => []),
        fetchTeacherChapters().catch(() => []),
      ]);

      setStats({
        studentsCount: students.length || 3,
        chaptersCount: chapters.length || 2,
        decksCount: decks.length || 7,
      });
    } catch (err) {
      console.warn('[TeacherSettings] Error loading stats:', err);
    } finally {
      setLoadingStats(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    loadTeacherStats();
  }, [loadTeacherStats]);

  const initials = (profile?.full_name || 'Dr. Sharma')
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

  const handleResetDemoData = async () => {
    setResetting(true);
    try {
      for (const key of DEMO_RESET_KEYS) {
        await appStorage.removeItem(key);
      }
      setShowResetDialog(false);
      Alert.alert(
        'Demo Data Reset Complete',
        'Student progress, mistake queues, and FSRS reviews have been reset to a fresh state. You can now test the student journey from Stage 1.'
      );
    } catch (err) {
      console.warn('Error resetting demo data:', err);
      Alert.alert('Reset Error', 'Failed to clear some local demo keys.');
    } finally {
      setResetting(false);
    }
  };

  const isConnected = isSupabaseConfigured && !isDemoMode;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <ThemedText variant="screenTitle" style={styles.title}>
            Teacher Settings
          </ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Coaching faculty workspace controls, backend environment status, and demo reset tools.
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
              {profile?.full_name || 'Dr. Sharma (Physics)'}
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary}>
              {user?.email || 'teacher.demo@solvmate.app'}
            </ThemedText>
            <View style={styles.badgeRow}>
              <View style={styles.roleBadge}>
                <Ionicons name="briefcase" size={13} color={Colors.light.secondary} />
                <ThemedText variant="caption" color={Colors.light.secondary}>
                  Coaching Faculty
                </ThemedText>
              </View>
              <View style={isConnected ? styles.statusPillLive : styles.statusPillDemo}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: isConnected ? Colors.light.success : Colors.light.warning },
                  ]}
                />
                <ThemedText
                  variant="caption"
                  color={isConnected ? Colors.light.success : Colors.light.warning}
                >
                  {isConnected ? 'Connected to Supabase' : 'Quick Demo Mode (AsyncStorage)'}
                </ThemedText>
              </View>
            </View>
          </View>
        </Card>

        {/* Coaching Overview Stats */}
        <Card style={styles.statsCard}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.iconTitleRow}>
              <Ionicons name="analytics-outline" size={20} color={Colors.light.primary} />
              <ThemedText variant="sectionHeader">Coaching Overview</ThemedText>
            </View>
            <TouchableOpacity onPress={loadTeacherStats} accessibilityLabel="Refresh stats">
              <Ionicons name="refresh-outline" size={18} color={Colors.light.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.statsGrid}>
            <TouchableOpacity
              style={styles.statBox}
              onPress={() => router.push('/(teacher)/students' as any)}
              accessibilityRole="button"
            >
              <ThemedText variant="screenTitle" color={Colors.light.primary}>
                {stats.studentsCount}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Linked Students
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.primary} style={styles.viewLinkText}>
                View Roster →
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.statBox}
              onPress={() => router.push('/(teacher)/curriculum' as any)}
              accessibilityRole="button"
            >
              <ThemedText variant="screenTitle" color={Colors.light.secondary}>
                {stats.chaptersCount}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                5-Stage Chapters
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.secondary} style={styles.viewLinkText}>
                Curriculum Builder →
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.statBox}
              onPress={() => router.push('/(teacher)/decks' as any)}
              accessibilityRole="button"
            >
              <ThemedText variant="screenTitle" color={Colors.light.info}>
                {stats.decksCount}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Practice Packs
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.info} style={styles.viewLinkText}>
                Question Bank →
              </ThemedText>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Demo Workspace Controls */}
        <Card style={styles.card}>
          <View style={styles.iconTitleRow}>
            <Ionicons name="construct-outline" size={20} color={Colors.light.primary} />
            <ThemedText variant="sectionHeader">Demo Workspace Controls</ThemedText>
          </View>
          <ThemedText variant="caption" color={Colors.light.textSecondary}>
            Clear selected local progress to replay prerequisites and mistake clearance. This legacy partial reset does not clear every sample, the unified live store, or cloud data:
          </ThemedText>

          <Button
            title="🔄 Reset Demo Progress Data"
            variant="secondary"
            onPress={() => setShowResetDialog(true)}
            style={styles.controlBtn}
          />

          <View style={styles.divider} />

          <ThemedText variant="caption" color={Colors.light.textSecondary}>
            Switch role to test the complete student learning experience (4-Phase Wizard, FSRS spaced repetition, and 3-strike review queue):
          </ThemedText>
          <Button
            title="Switch to Student View"
            variant="secondary"
            iconName="school-outline"
            onPress={() => signInWithDemoRole('student')}
            style={styles.controlBtn}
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

      {/* Confirm Sign Out Dialog */}
      <ConfirmDialog
        visible={showSignOutDialog}
        title="Sign Out"
        description="Are you sure you want to sign out of the Solvmate Teacher Portal?"
        confirmLabel="Sign Out"
        cancelLabel="Stay Logged In"
        destructive
        loading={signingOut}
        onConfirm={handleSignOut}
        onCancel={() => setShowSignOutDialog(false)}
      />

      {/* Confirm Demo Reset Dialog */}
      <ConfirmDialog
        visible={showResetDialog}
        title="Reset Demo Progress?"
        description="Clear selected local stage progress, review queues, FSRS cards, mastery and diagnostic records? This partial reset leaves other sample stores and cloud data unchanged."
        confirmLabel="Yes, Reset Data"
        cancelLabel="Cancel"
        destructive
        loading={resetting}
        onConfirm={handleResetDemoData}
        onCancel={() => setShowResetDialog(false)}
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
    backgroundColor: Colors.light.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
    gap: Spacing.xs,
  },
  badgeRow: {
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  statusPillLive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.successBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  statusPillDemo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  statusDot: {
    width: 6,
    height: 6,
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
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
    alignItems: 'center',
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  viewLinkText: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: Spacing.xs,
  },
  controlBtn: {
    marginTop: Spacing.xs,
  },
  actionsCard: {
    marginTop: Spacing.xs,
  },
});
