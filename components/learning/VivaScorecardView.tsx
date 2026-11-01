// File: components/learning/VivaScorecardView.tsx
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { VivaConceptAnchor, VivaEvaluationResult } from '@/types/viva';
import { extractUnmasteredConceptsForRetake } from '@/lib/mastery/viva-mastery-bridge';

export interface VivaScorecardViewProps {
  evaluation: VivaEvaluationResult;
  allConcepts: readonly VivaConceptAnchor[];
  onRetakeUnmastered: (unmasteredConcepts: VivaConceptAnchor[]) => void;
  onOpenMistakeReasoningSheet: (
    conceptId: string,
    conceptTitle: string,
    detectedCrack: string
  ) => void;
  onOpenNeuralGraphReveal: () => void;
}

export const VivaScorecardView: React.FC<VivaScorecardViewProps> = ({
  evaluation,
  allConcepts,
  onRetakeUnmastered,
  onOpenMistakeReasoningSheet,
  onOpenNeuralGraphReveal,
}) => {
  const unmasteredConcepts = extractUnmasteredConceptsForRetake(
    allConcepts,
    evaluation
  );

  return (
    <ScrollView contentContainerStyle={styles.contentContainer} style={styles.container}>
      {/* Top Score & Graduation Badge Banner */}
      <View style={styles.heroCard}>
        <ThemedText style={styles.badgeLabel} variant="caption">
          {evaluation.graduatedToday
            ? '🎓 STUDIED GRADUATION BADGE UNLOCKED'
            : '⚠️ REINFORCEMENT REQUIRED TO GRADUATE'}
        </ThemedText>
        <ThemedText style={styles.overallScoreText} variant="screenTitle">
          {evaluation.overallVivaScore} / 100
        </ThemedText>
        <ThemedText style={styles.parentNoteText} variant="body">
          {evaluation.parentSummaryNote}
        </ThemedText>
      </View>

      {/* Per-Concept Verification Status & Red Misconception Sheet Trigger */}
      <ThemedText style={styles.sectionHeading} variant="sectionHeader">
        Concept-by-Concept Verification
      </ThemedText>
      {evaluation.conceptBreakdown.map((item) => {
        const isMastered = item.status === 'mastered';
        return (
          <View key={item.conceptId} style={styles.conceptRowCard}>
            <View style={styles.conceptHeaderRow}>
              <ThemedText style={styles.conceptTitle} variant="bodySemiBold">
                {item.conceptTitle}
              </ThemedText>
              <ThemedText
                style={isMastered ? styles.statusMastered : styles.statusReinforce}
                variant="caption"
              >
                {isMastered
                  ? `✓ MASTERED (FSRS ×${item.stabilityMultiplier})`
                  : '⚠️ NEEDS REINFORCEMENT'}
              </ThemedText>
            </View>

            {item.detectedCrack ? (
              <View style={styles.crackBox}>
                <ThemedText style={styles.crackTitle} variant="caption">
                  🚨 Diagnosed Reasoning Crack: {item.detectedCrack}
                </ThemedText>
                <Pressable
                  onPress={() =>
                    onOpenMistakeReasoningSheet(
                      item.conceptId,
                      item.conceptTitle,
                      item.detectedCrack ?? ''
                    )
                  }
                  style={styles.mistakeSheetButton}
                >
                  <ThemedText style={styles.mistakeSheetButtonText} variant="caption">
                    Open Red Misconception Help Sheet →
                  </ThemedText>
                </Pressable>
              </View>
            ) : null}
          </View>
        );
      })}

      {/* 5 Cognitive Mastery Rubrics */}
      <ThemedText style={styles.sectionHeading} variant="sectionHeader">
        5-Pillar Cognitive Rubric Breakdown
      </ThemedText>
      {evaluation.categoryScores.map((cat, index) => (
        <View key={cat.name} style={styles.rubricCard}>
          <View style={styles.rubricHeader}>
            <ThemedText style={styles.rubricName} variant="bodySemiBold">
              {index + 1}. {cat.name}
            </ThemedText>
            <ThemedText style={styles.rubricScore} variant="bodySemiBold">
              {cat.score} / 100
            </ThemedText>
          </View>
          <ThemedText style={styles.rubricComment} variant="caption">
            {cat.comment}
          </ThemedText>
        </View>
      ))}

      {/* Action Buttons: 1-Tap Targeted Retake OR Neural Graph Reveal */}
      <View style={styles.actionRow}>
        {unmasteredConcepts.length > 0 ? (
          <Pressable
            onPress={() => onRetakeUnmastered(unmasteredConcepts)}
            style={styles.retakeButton}
          >
            <ThemedText style={styles.retakeButtonText} variant="bodySemiBold">
              🔁 Retake Viva for {unmasteredConcepts.length} Unmastered
              Concept(s)
            </ThemedText>
          </Pressable>
        ) : null}

        <Pressable onPress={onOpenNeuralGraphReveal} style={styles.neuralGraphButton}>
          <ThemedText style={styles.neuralGraphButtonText} variant="bodySemiBold">
            🧠 View Second-Brain Neural Graph Reveal →
          </ThemedText>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  contentContainer: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  heroCard: {
    padding: Spacing.lg,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: 'center',
    ...Shadows.sm,
  },
  badgeLabel: {
    color: Colors.light.primary,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  overallScoreText: {
    color: Colors.light.textPrimary,
    marginVertical: Spacing.xs,
  },
  parentNoteText: {
    color: Colors.light.textSecondary,
    textAlign: 'center',
  },
  sectionHeading: {
    color: Colors.light.textPrimary,
    marginTop: Spacing.xs,
  },
  conceptRowCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.xs,
  },
  conceptHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  conceptTitle: {
    color: Colors.light.textPrimary,
    flex: 1,
  },
  statusMastered: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  statusReinforce: {
    color: Colors.light.warning,
    fontWeight: '700',
  },
  crackBox: {
    marginTop: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    gap: Spacing.xs,
  },
  crackTitle: {
    color: Colors.light.error,
    fontWeight: '600',
  },
  mistakeSheetButton: {
    alignSelf: 'flex-start',
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.error,
  },
  mistakeSheetButtonText: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  rubricCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 4,
  },
  rubricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rubricName: {
    color: Colors.light.textPrimary,
  },
  rubricScore: {
    color: Colors.light.primary,
  },
  rubricComment: {
    color: Colors.light.textSecondary,
  },
  actionRow: {
    gap: Spacing.sm,
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  retakeButton: {
    paddingVertical: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.warning,
    alignItems: 'center',
  },
  retakeButtonText: {
    color: Colors.light.card,
  },
  neuralGraphButton: {
    paddingVertical: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
  },
  neuralGraphButtonText: {
    color: Colors.light.card,
  },
});
