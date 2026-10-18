import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';
import {
  ChapterFullStages,
  CurriculumEvidenceUnit,
  enrollEvidenceUnitsInFsrs,
  fetchChapterFullStages,
  markUnitCompleted,
} from '@/lib/api/curriculum';

const DEFAULT_CHAPTER_ID = 'chap-laws-of-motion';
const DEMO_STUDENT_ID = 'student-demo-1';

export default function EvidenceDrillRunner() {
  const router = useRouter();
  const params = useLocalSearchParams<{ chapterId?: string }>();
  const chapterId = params.chapterId || DEFAULT_CHAPTER_ID;

  const [stagesData, setStagesData] = useState<ChapterFullStages | null>(null);
  const [initialItems, setInitialItems] = useState<CurriculumEvidenceUnit[]>([]);
  const [queue, setQueue] = useState<CurriculumEvidenceUnit[]>([]);
  const [completedCount, setCompletedCount] = useState<number>(0);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState<boolean>(false);
  const [isDrillFinished, setIsDrillFinished] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function load() {
      try {
        const full = await fetchChapterFullStages(chapterId);
        setStagesData(full);
        if (full && full.stage5.evidenceItems.length > 0) {
          setInitialItems(full.stage5.evidenceItems);
          setQueue([...full.stage5.evidenceItems]);
        }
      } catch (err) {
        console.warn('[EvidenceDrill] Load error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [chapterId]);

  const currentCard = queue[0];
  const totalUnique = initialItems.length;

  const handleCardResult = async (wasCorrect: boolean) => {
    if (!currentCard) return;

    if (wasCorrect) {
      // Remove from queue and increment completed count
      const nextQueue = queue.slice(1);
      setQueue(nextQueue);
      setCompletedCount((prev) => prev + 1);
      setIsAnswerRevealed(false);

      if (nextQueue.length === 0) {
        // 100% Loop Finished! Enroll into FSRS & mark complete!
        setIsLoading(true);
        await enrollEvidenceUnitsInFsrs(DEMO_STUDENT_ID, initialItems);
        await markUnitCompleted(
          DEMO_STUDENT_ID,
          chapterId,
          'evidence-drill-done',
          'stage_5_evidence_completed'
        );
        setIsDrillFinished(true);
        setIsLoading(false);
      }
    } else {
      // 100% Rule: Repeat missed card by pushing to back of queue!
      const repeated = queue.slice(1);
      repeated.push(currentCard);
      setQueue(repeated);
      setIsAnswerRevealed(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.success} />
      </SafeAreaView>
    );
  }

  const progressPct = totalUnique > 0 ? (completedCount / totalUnique) * 100 : 100;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Header */}
      <View style={styles.topHeader}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.light.textPrimary} />
        </Pressable>

        <View style={{ flex: 1, marginHorizontal: Spacing.sm }}>
          <ThemedText variant="caption" color={Colors.light.success} style={{ fontWeight: '700' }}>
            STAGE 5 • 100% DRILL LOOP
          </ThemedText>
          <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
            Evidence & Reference Vault
          </ThemedText>
        </View>

        <View style={styles.loopBadge}>
          <Ionicons name="repeat" size={14} color={Colors.light.success} style={{ marginRight: 4 }} />
          <ThemedText variant="caption" color={Colors.light.success} style={{ fontWeight: '700' }}>
            100% Loop
          </ThemedText>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarTrack}>
        <View style={[styles.progressBarFill, { width: `${progressPct}%` }]} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {!isDrillFinished && currentCard ? (
          <View>
            <View style={styles.statusRow}>
              <ThemedText variant="caption" color={Colors.light.textSubdued}>
                {queue.length} card(s) remaining in session queue
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.success} style={{ fontWeight: '700' }}>
                {completedCount}/{totalUnique} Mastered (100% Goal)
              </ThemedText>
            </View>

            {/* Flashcard Card */}
            <Card style={styles.flashCard}>
              <View style={styles.contextTag}>
                <Ionicons name="flash-outline" size={14} color={Colors.light.primary} style={{ marginRight: 4 }} />
                <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '600' }}>
                  {currentCard.context_text || 'Physics Constant & Exact Law'}
                </ThemedText>
              </View>

              <ThemedText variant="questionPrompt" color={Colors.light.textPrimary} style={{ marginTop: Spacing.md, lineHeight: 26 }}>
                {currentCard.prompt}
              </ThemedText>

              {/* Revealed Answer Box */}
              {isAnswerRevealed ? (
                <View style={styles.revealedBox}>
                  <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700' }}>
                    EXACT VALUE & FORMULA:
                  </ThemedText>
                  <ThemedText variant="screenTitle" color={Colors.light.success} style={{ marginTop: 4 }}>
                    {currentCard.exact_value}
                  </ThemedText>
                  {currentCard.unit && (
                    <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: 2 }}>
                      Standard Units: {currentCard.unit}
                    </ThemedText>
                  )}
                  {currentCard.explanation && (
                    <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: Spacing.sm }}>
                      {currentCard.explanation}
                    </ThemedText>
                  )}
                </View>
              ) : (
                <Pressable
                  style={styles.tapToRevealBtn}
                  onPress={() => setIsAnswerRevealed(true)}
                >
                  <Ionicons name="eye-outline" size={20} color={Colors.light.primary} style={{ marginRight: 6 }} />
                  <ThemedText variant="bodySemiBold" color={Colors.light.primary}>
                    Tap to Reveal Exact Value
                  </ThemedText>
                </Pressable>
              )}
            </Card>

            {/* Rating Actions */}
            {isAnswerRevealed && (
              <View style={styles.actionButtonsRow}>
                <Button
                  title="Missed (Repeat Card) 🔄"
                  variant="outline"
                  onPress={() => handleCardResult(false)}
                  style={{ flex: 1 }}
                />
                <Button
                  title="I Knew It [✓]"
                  variant="primary"
                  onPress={() => handleCardResult(true)}
                  style={{ flex: 1 }}
                />
              </View>
            )}
          </View>
        ) : (
          /* Finished 100% Drill Summary */
          <Card style={styles.completionCard}>
            <Ionicons name="checkmark-done-circle" size={64} color={Colors.light.success} />
            <ThemedText variant="screenTitle" style={{ marginTop: Spacing.md, textAlign: 'center' }}>
              100% Recall Achieved! 🏆
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary} style={{ textAlign: 'center', marginTop: 4, lineHeight: 22 }}>
              You answered 100% of the chapter constants, formulas, and exact values correctly without skipping!
            </ThemedText>

            <View style={styles.autoFsrsBadge}>
              <Ionicons name="shield-checkmark" size={20} color={Colors.light.secondary} style={{ marginRight: 6 }} />
              <View style={{ flex: 1 }}>
                <ThemedText variant="bodySemiBold" color={Colors.light.secondary}>
                  Auto-Enrolled in Spaced Repetition
                </ThemedText>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  All {totalUnique} cards are now active in your Study tab FSRS reviews.
                </ThemedText>
              </View>
            </View>

            <Button
              title="Return to Chapter Stepping Stones"
              variant="primary"
              size="lg"
              onPress={() => router.replace('/(student)/curriculum' as any)}
              style={{ width: '100%', marginTop: Spacing.xl }}
            />
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    backgroundColor: Colors.light.card,
  },
  backButton: {
    padding: Spacing.xs,
  },
  loopBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: Colors.light.border,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.light.success,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  flashCard: {
    padding: Spacing.lg,
    minHeight: 240,
    justifyContent: 'space-between',
  },
  contextTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  tapToRevealBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    marginTop: Spacing.xl,
  },
  revealedBox: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: '#F0FDF4',
    borderColor: Colors.light.success,
    borderWidth: 1,
    borderRadius: Radii.md,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  completionCard: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  autoFsrsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    borderColor: Colors.light.secondary,
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginTop: Spacing.lg,
    width: '100%',
  },
});
