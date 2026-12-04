// File: app/(v1)/lab-studio.tsx
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { OwnerLabAccess, StudentLabAccess } from '@/components/lab/LabAccess';
import { OwnerPilotAssignments } from '@/components/pilot/PilotCourseAccess';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';

export default function LabStudioScreen() {
  const { principal } = useAuth();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.hero}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Ionicons name="flask" size={22} color={Colors.light.primary} />
            </View>
            <ThemedText variant="screenTitle" style={styles.brandTitle}>
              Lab Studio
            </ThemedText>
          </View>
          <ThemedText variant="body" style={styles.subdued}>
            Email resources and lab environments, and who may use them.
          </ThemedText>
        </View>

        {principal?.kind === 'teacher' && principal.isOwner ? (
          <React.Fragment key={principal.userId}>
            <OwnerPilotAssignments />
            <OwnerLabAccess />
          </React.Fragment>
        ) : null}

        {principal?.kind === 'student' && principal.student.status === 'active' ? (
          <StudentLabAccess key={principal.userId} />
        ) : null}

        {principal ? null : (
          <Card style={styles.card}>
            <ThemedText variant="sectionHeader">No active membership</ThemedText>
            <ThemedText variant="body" style={styles.subdued}>
              This account has no active Solvmate membership in this tenant.
            </ThemedText>
          </Card>
        )}

        <Card style={styles.card}>
          <View style={styles.brandRow}>
            <Ionicons name="construct-outline" size={20} color={Colors.light.textSubdued} />
            <ThemedText variant="sectionHeader">Working surface</ThemedText>
          </View>
          <ThemedText variant="body" style={styles.subdued}>
            The shared mailbox and the browser lab arrive here once a lab is defined. Access
            control comes first, so a lab never opens before the Owner can close it.
          </ThemedText>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.light.background },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  hero: { gap: Spacing.xs },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  brandTitle: { color: Colors.light.primary },
  subdued: { color: Colors.light.textSecondary },
  card: { padding: Spacing.lg, gap: Spacing.sm },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.primaryLight,
  },
});
