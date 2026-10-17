import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ThemedText } from '@/components/ui/ThemedText';

export default function StudentProfileScreen() {
  const { user, profile, isDemoMode, signOut, signInWithDemoRole } = useAuth();
  const [showSignOutDialog, setShowSignOutDialog] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const initials = (profile?.full_name || 'Student')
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
              {profile?.full_name || 'Student'}
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary}>
              {user?.email || 'student@solvmate.app'}
            </ThemedText>
            <View style={styles.roleBadge}>
              <ThemedText variant="caption" color={Colors.light.primary}>
                Role: Student {isDemoMode ? '(Demo Mode)' : ''}
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* Stats Card */}
        <Card style={styles.statsCard}>
          <ThemedText variant="sectionHeader">Learning Activity</ThemedText>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <ThemedText variant="screenTitle" color={Colors.light.primary}>
                {profile?.streak_count ?? 0} 🔥
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Day Streak
              </ThemedText>
            </View>
            <View style={styles.statBox}>
              <ThemedText variant="screenTitle" color={Colors.light.secondary}>
                Active
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Syllabus Status
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* Quick Role Switch Card */}
        <Card style={styles.card}>
          <ThemedText variant="sectionHeader">Switch View Mode</ThemedText>
          <ThemedText variant="caption" color={Colors.light.textSecondary}>
            Switch to the Teacher Portal to manage decks, create assessments, and import questions:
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
    gap: Spacing.lg,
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
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.sm,
    marginTop: Spacing.xs,
  },
  card: {
    gap: Spacing.sm,
  },
  statsCard: {
    gap: Spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  actionsCard: {
    marginTop: Spacing.sm,
  },
  switchRoleBtn: {
    marginTop: Spacing.sm,
  },
});
