import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ThemedText } from '@/components/ui/ThemedText';
import { ConceptMasteryPill } from '@/components/curriculum/ConceptMasteryPill';
import { CognitiveLevelBadge } from '@/components/learning/CognitiveLevelBadge';

export default function IndexScreen() {
  const [dialogVisible, setDialogVisible] = useState(false);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <ThemedText variant="screenTitle" style={styles.title}>
            Solvmate
          </ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Learning that lasts. Understanding that transfers.
          </ThemedText>
        </View>

        {/* Cognitive Levels Demo */}
        <Card style={styles.card}>
          <ThemedText variant="sectionHeader" style={styles.cardHeader}>
            Cognitive Thinking Levels
          </ThemedText>
          <View style={styles.badgeRow}>
            <CognitiveLevelBadge level={1} />
            <CognitiveLevelBadge level={2} />
            <CognitiveLevelBadge level={3} />
            <CognitiveLevelBadge level={4} />
            <CognitiveLevelBadge level={5} />
          </View>
        </Card>

        {/* Mastery States Demo */}
        <Card style={styles.card}>
          <ThemedText variant="sectionHeader" style={styles.cardHeader}>
            Concept Mastery States
          </ThemedText>
          <View style={styles.pillCol}>
            <ConceptMasteryPill status="not_assessed" />
            <ConceptMasteryPill status="learning_in_progress" />
            <ConceptMasteryPill status="needs_reinforcement" />
            <ConceptMasteryPill status="provisional_mastery" />
            <ConceptMasteryPill status="retained_mastery" />
          </View>
        </Card>

        {/* Buttons Demo */}
        <Card style={styles.card}>
          <ThemedText variant="sectionHeader" style={styles.cardHeader}>
            UI Buttons & Dialogs
          </ThemedText>
          <View style={styles.buttonCol}>
            <Button
              title="Test Confirmation Dialog"
              variant="primary"
              iconName="help-circle-outline"
              onPress={() => setDialogVisible(true)}
            />
            <Button
              title="Secondary Action"
              variant="secondary"
              iconName="checkmark-circle-outline"
              onPress={() => {}}
            />
          </View>
        </Card>
      </ScrollView>

      <ConfirmDialog
        visible={dialogVisible}
        title="Sample Confirmation"
        description="This modal confirms that ConfirmDialog and core UI primitives are operating cleanly."
        confirmLabel="Understood"
        cancelLabel="Dismiss"
        onConfirm={() => setDialogVisible(false)}
        onCancel={() => setDialogVisible(false)}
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
    marginBottom: Spacing.sm,
  },
  title: {
    color: Colors.light.primary,
    marginBottom: Spacing.xs,
  },
  card: {
    gap: Spacing.md,
  },
  cardHeader: {
    color: Colors.light.textPrimary,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  pillCol: {
    gap: Spacing.sm,
  },
  buttonCol: {
    gap: Spacing.sm,
  },
});
