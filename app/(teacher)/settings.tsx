import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ThemedText } from '@/components/ui/ThemedText';

export default function TeacherSettingsScreen() {
  const { user, profile, isDemoMode, signOut, signInWithDemoRole } = useAuth();
  const [showSignOutDialog, setShowSignOutDialog] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const initials = (profile?.full_name || 'Teacher')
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
            Teacher Settings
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
              {profile?.full_name || 'Teacher'}
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary}>
              {user?.email || 'teacher@solvmate.app'}
            </ThemedText>
            <View style={styles.roleBadge}>
              <ThemedText variant="caption" color={Colors.light.secondary}>
                Role: Teacher / Instructor {isDemoMode ? '(Demo Mode)' : ''}
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* Controls Card */}
        <Card style={styles.card}>
          <ThemedText variant="sectionHeader">Teaching Portal</ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            You have full authorization to manage curricula, student mind maps, and pipe question imports.
          </ThemedText>
        </Card>

        {/* Quick Role Switch Card */}
        <Card style={styles.card}>
          <ThemedText variant="sectionHeader">Switch View Mode</ThemedText>
          <ThemedText variant="caption" color={Colors.light.textSecondary}>
            Test student study sessions, FSRS grading, and concept mastery updates directly:
          </ThemedText>
          <Button
            title="Switch to Student View"
            variant="secondary"
            iconName="school-outline"
            onPress={() => signInWithDemoRole('student')}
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
        description="Are you sure you want to sign out of the teacher portal?"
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
  card: {
    gap: Spacing.sm,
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
    backgroundColor: Colors.light.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
    gap: Spacing.xs,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.sm,
    marginTop: Spacing.xs,
  },
  actionsCard: {
    marginTop: Spacing.sm,
  },
  switchRoleBtn: {
    marginTop: Spacing.sm,
  },
});
