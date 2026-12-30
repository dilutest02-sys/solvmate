// File: app/(v1)/student.tsx
import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { StudentDashboardShell } from '@/components/student-courses/StudentDashboardShell';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';

export default function StudentHomeScreen() {
  const { principal } = useAuth();
  const isActiveStudent = principal?.kind === 'student' && principal.student.status === 'active';

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {isActiveStudent ? (
          <StudentDashboardShell key={principal.userId} />
        ) : (
          <Card style={styles.restrictedCard}>
            <Ionicons name="lock-closed-outline" size={28} color={Colors.light.textSubdued} />
            <ThemedText variant="sectionHeader">Active student access required</ThemedText>
            <ThemedText variant="body" style={styles.subdued}>
              Ask the Owner to activate your account, then refresh this screen.
            </ThemedText>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.light.background },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  restrictedCard: {
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.xl,
  },
  subdued: { color: Colors.light.textSecondary, textAlign: 'center' },
});
