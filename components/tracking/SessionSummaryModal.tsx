import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import {
  EffectivenessGrade,
  EffectivenessScore,
} from '@/lib/tracking/effectiveness-scorer';
import { FinalSessionSummary } from '@/lib/tracking/session-tracker';

interface SessionSummaryModalProps {
  visible: boolean;
  score: EffectivenessScore | null;
  summary: FinalSessionSummary | null;
  goalTargetMinutes?: number;
  onDismiss: () => void;
}

function getGradeBadgeStyle(grade: EffectivenessGrade) {
  switch (grade) {
    case 'S':
      return {
        bg: Colors.light.primaryLight,
        border: Colors.light.primary,
        text: Colors.light.primary,
        emoji: '🔥',
      };
    case 'A':
      return {
        bg: Colors.light.successBg,
        border: Colors.light.success,
        text: Colors.light.success,
        emoji: '🌟',
      };
    case 'B':
      return {
        bg: Colors.light.secondaryLight,
        border: Colors.light.secondary,
        text: Colors.light.secondary,
        emoji: '✨',
      };
    case 'C':
      return {
        bg: Colors.light.warningBg,
        border: Colors.light.warning,
        text: Colors.light.warning,
        emoji: '⚡',
      };
    case 'D':
      return {
        bg: Colors.light.surfaceMuted,
        border: Colors.light.borderStrong,
        text: Colors.light.textSecondary,
        emoji: '⏱️',
      };
    case 'F':
    default:
      return {
        bg: Colors.light.errorBg,
        border: Colors.light.error,
        text: Colors.light.error,
        emoji: '🌱',
      };
  }
}

export function SessionSummaryModal({
  visible,
  score,
  summary,
  goalTargetMinutes = 120,
  onDismiss,
}: SessionSummaryModalProps) {
  if (!visible || !score || !summary) {
    return null;
  }

  const badgeStyle = getGradeBadgeStyle(score.grade);
  const activeMin = Math.round(summary.activeDurationSeconds / 60);
  const idleMin = Math.round(summary.idleDurationSeconds / 60);
  const targetMin = goalTargetMinutes > 0 ? goalTargetMinutes : 120;
  const goalPercent = Math.min(100, Math.round((activeMin / targetMin) * 100));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.cardContainer}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Header */}
            <ThemedText style={styles.headerTitle}>
              Session Complete! 🎉
            </ThemedText>

            {/* Big Grade & Score Card */}
            <View
              style={[
                styles.gradeBox,
                { backgroundColor: badgeStyle.bg, borderColor: badgeStyle.border },
              ]}
            >
              <ThemedText style={[styles.gradeText, { color: badgeStyle.text }]}>
                {`Grade: ${score.grade}  ${badgeStyle.emoji}`}
              </ThemedText>
              <ThemedText style={[styles.scoreText, { color: badgeStyle.text }]}>
                {`Score: ${score.overallScore}/100`}
              </ThemedText>
            </View>

            {/* Metrics List */}
            <View style={styles.metricsList}>
              <View style={styles.metricRow}>
                <View style={styles.metricLabelRow}>
                  <Ionicons name="timer-outline" size={18} color={Colors.light.secondary} />
                  <ThemedText style={styles.metricLabel}>Active Time</ThemedText>
                </View>
                <ThemedText style={styles.metricValue}>{activeMin} min</ThemedText>
              </View>

              <View style={styles.metricRow}>
                <View style={styles.metricLabelRow}>
                  <Ionicons name="bed-outline" size={18} color={Colors.light.textSubdued} />
                  <ThemedText style={styles.metricLabel}>Idle Time</ThemedText>
                </View>
                <ThemedText style={styles.metricValue}>{idleMin} min</ThemedText>
              </View>

              <View style={styles.metricRow}>
                <View style={styles.metricLabelRow}>
                  <Ionicons name="school-outline" size={18} color={Colors.light.primary} />
                  <ThemedText style={styles.metricLabel}>Questions</ThemedText>
                </View>
                <ThemedText style={styles.metricValue}>
                  {`${summary.questionsCorrect}/${summary.questionsAttempted} correct`}
                </ThemedText>
              </View>

              <View style={styles.metricRow}>
                <View style={styles.metricLabelRow}>
                  <Ionicons name="bulb-outline" size={18} color={Colors.light.warning} />
                  <ThemedText style={styles.metricLabel}>Concepts</ThemedText>
                </View>
                <ThemedText style={styles.metricValue}>
                  {`${summary.conceptsProgressed} progressed`}
                </ThemedText>
              </View>

              <View style={styles.metricRow}>
                <View style={styles.metricLabelRow}>
                  <Ionicons name="flag-outline" size={18} color={Colors.light.secondary} />
                  <ThemedText style={styles.metricLabel}>Goal</ThemedText>
                </View>
                <ThemedText style={styles.metricValue}>
                  {`${activeMin}/${targetMin} min (${goalPercent}%)`}
                </ThemedText>
              </View>
            </View>

            {/* Feedback Callout */}
            <View style={styles.feedbackBox}>
              <ThemedText style={styles.feedbackText}>
                {`"${score.feedback}"`}
              </ThemedText>
            </View>

            {/* Comparison Benchmark */}
            <View style={styles.comparisonBox}>
              <Ionicons name="bar-chart-outline" size={16} color={Colors.light.primary} />
              <ThemedText style={styles.comparisonText}>
                {score.comparisonText}
              </ThemedText>
            </View>

            {/* Done Button */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss session complete summary"
              onPress={onDismiss}
              style={({ pressed }) => [
                styles.doneButton,
                pressed && styles.doneButtonPressed,
              ]}
            >
              <ThemedText style={styles.doneButtonText}>Done ✓</ThemedText>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  cardContainer: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '90%',
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  scrollContent: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  headerTitle: {
    ...Typography.screenTitle,
    fontSize: 22,
    color: Colors.light.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  gradeBox: {
    width: '100%',
    borderRadius: Radii.md,
    borderWidth: 1.5,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  gradeText: {
    ...Typography.sectionHeader,
    fontSize: 22,
    marginBottom: 4,
  },
  scoreText: {
    ...Typography.body,
    fontWeight: '700',
    fontSize: 16,
  },
  metricsList: {
    width: '100%',
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.xs,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  metricLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  metricLabel: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    fontWeight: '600',
  },
  metricValue: {
    ...Typography.caption,
    color: Colors.light.textPrimary,
    fontWeight: '700',
  },
  feedbackBox: {
    width: '100%',
    backgroundColor: Colors.light.secondaryLight,
    padding: Spacing.md,
    borderRadius: Radii.md,
    marginBottom: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.secondary,
  },
  feedbackText: {
    ...Typography.caption,
    fontStyle: 'italic',
    color: Colors.light.textPrimary,
    lineHeight: 18,
    textAlign: 'center',
  },
  comparisonBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    width: '100%',
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  comparisonText: {
    ...Typography.caption,
    color: Colors.light.textSubdued,
    fontWeight: '600',
    textAlign: 'center',
  },
  doneButton: {
    width: '100%',
    backgroundColor: Colors.light.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radii.md,
    alignItems: 'center',
  },
  doneButtonPressed: {
    opacity: 0.85,
  },
  doneButtonText: {
    ...Typography.button,
    color: Colors.light.textInverse,
    fontWeight: '700',
  },
});
