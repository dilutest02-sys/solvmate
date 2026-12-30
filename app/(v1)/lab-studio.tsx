// File: app/(v1)/lab-studio.tsx
import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { OwnerStudioShell } from '@/components/owner-studio/OwnerStudioShell';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';

export default function LabStudioScreen() {
  const { principal } = useAuth();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {principal?.kind === 'teacher' && principal.isOwner ? (
          <OwnerStudioShell key={principal.userId} />
        ) : (
          <Card style={styles.restrictedCard}>
            <Ionicons name="lock-closed-outline" size={28} color={Colors.light.textSubdued} />
            <ThemedText variant="sectionHeader">Owner access required</ThemedText>
            <ThemedText variant="body" style={styles.subdued}>
              This workspace is reserved for the Solvmate Owner account.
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
    maxWidth: 840,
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
