// File: app/(v1)/student.tsx
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { StudentLabAccess } from '@/components/lab/LabAccess';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';

export default function StudentLabStudioScreen() {
  const { principal } = useAuth();
  const isActiveStudent = principal?.kind === 'student' && principal.student.status === 'active';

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
            Ask for the resources your course needs. The Owner approves each request before
            anything opens.
          </ThemedText>
        </View>

        {isActiveStudent ? (
          <StudentLabAccess key={principal.userId} />
        ) : (
          <Card style={styles.card}>
            <ThemedText variant="sectionHeader">Lab Studio needs an active membership</ThemedText>
            <ThemedText variant="body" style={styles.subdued}>
              Only active students can request lab access. Ask the Owner to activate your
              account, then refresh this screen.
            </ThemedText>
          </Card>
        )}

        <View style={styles.actions}>
          <Button title="Back to home" variant="ghost" onPress={() => router.replace('/(v1)/home')} />
        </View>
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
  actions: { gap: Spacing.sm },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.primaryLight,
  },
});
