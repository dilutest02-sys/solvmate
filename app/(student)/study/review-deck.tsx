import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CognitiveLevelBadge } from '@/components/learning/CognitiveLevelBadge';
import { MistakeReasoningSheet } from '@/components/learning/MistakeReasoningSheet';
import {
  fetchActiveReviewQueue,
  recordReviewQueueAttempt,
  ReviewQueueCardItem,
} from '@/lib/api/review-queue';
import {
  evaluateMcqAnswer,
  evaluateOneWordAnswer,
  EvaluationResult,
} from '@/lib/evaluation/deterministic-evaluator';
import { useAuth } from '@/lib/auth-context';
import { useStudySessionContext } from '@/contexts/StudySessionContext';

export default function ReviewDeckSessionScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const studentId = user?.id || 'demo-student-uuid';
  const { setScreenContext, recordInteraction } = useStudySessionContext();

  useEffect(() => {
    setScreenContext({ type: 'interactive' });
  }, [setScreenContext]);

  // Session & Queue State
  const [sessionQueue, setSessionQueue] = useState<ReviewQueueCardItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showExitDialog, setShowExitDialog] = useState<boolean>(false);
  const [allowSameSessionLoop, setAllowSameSessionLoop] = useState<boolean>(false);

  // Active Card Interaction State
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [oneWordInput, setOneWordInput] = useState<string>('');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [usedHint, setUsedHint] = useState<boolean>(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [evaluationNotice, setEvaluationNotice] = useState<string>('');
  const [isAnswerChecked, setIsAnswerChecked] = useState<boolean>(false);
  const [isMistakeSheetVisible, setIsMistakeSheetVisible] = useState<boolean>(false);

  // Session Outcome Accumulator
  const [clearedCards, setClearedCards] = useState<ReviewQueueCardItem[]>([]);
  const [advancedCards, setAdvancedCards] = useState<
    Array<{ card: ReviewQueueCardItem; from: number; to: number }>
  >([]);
  const [isSessionComplete, setIsSessionComplete] = useState<boolean>(false);

  // Load Active Review Queue on Mount
  useEffect(() => {
    let isMounted = true;
    async function loadQueue() {
      try {
        const activeItems = await fetchActiveReviewQueue(studentId);
        if (isMounted) {
          setSessionQueue(activeItems);
          setIsLoading(false);
        }
      } catch (err) {
        console.warn('[ReviewDeck] Error loading queue:', err);
        if (isMounted) setIsLoading(false);
      }
    }
    loadQueue();
    return () => {
      isMounted = false;
    };
  }, [studentId]);

  const currentCard: ReviewQueueCardItem | undefined = sessionQueue[currentIndex];

  // Reset interactive inputs when advancing cards
  const resetCardInputState = () => {
    setSelectedOption(null);
    setOneWordInput('');
    setShowHint(false);
    setUsedHint(false);
    setEvaluation(null);
    setEvaluationNotice('');
    setIsAnswerChecked(false);
  };

  // Handle Hint Toggle (Strictly marks unassisted state)
  const handleToggleHint = () => {
    setShowHint((prev) => !prev);
    setUsedHint(true);
  };

  // Evaluate Answer
  const handleVerifyAnswer = async () => {
    if (!currentCard || isAnswerChecked) return;

    const q = currentCard.question;
    let evalResult: EvaluationResult;

    if (q.question_type === 'mcq') {
      if (!selectedOption) return;
      evalResult = evaluateMcqAnswer(q, selectedOption);
    } else {
      if (!oneWordInput.trim()) return;
      evalResult = evaluateOneWordAnswer(q, oneWordInput);
    }

    setEvaluation(evalResult);
    setIsAnswerChecked(true);
    recordInteraction('question_answered', { isCorrect: evalResult.isCorrect });

    const isUnassistedCorrect = evalResult.isCorrect && !usedHint;

    // Record transition in Review Queue engine
    const transition = await recordReviewQueueAttempt({
      studentId,
      questionId: currentCard.question_id,
      isCorrect: evalResult.isCorrect,
      usedHint,
    });

    if (isUnassistedCorrect) {
      if (transition.consecutive_correct_count >= 3) {
        // Strike 3/3 reached! Permanent clearance!
        setClearedCards((prev) => [...prev, currentCard]);
        setEvaluationNotice('🎉 3/3 Strikes Complete! Mastered & Permanently Cleared!');
      } else {
        // Strike 1 or 2
        setAdvancedCards((prev) => [
          ...prev,
          {
            card: currentCard,
            from: currentCard.consecutive_correct_count,
            to: transition.consecutive_correct_count,
          },
        ]);

        if (allowSameSessionLoop) {
          // Dev Mode: Re-queue to test immediate consecutive strike
          setEvaluationNotice(
            `⚡ Dev Mode: Strike ${transition.consecutive_correct_count}/3 locked in! Re-queuing to test immediate clearance.`
          );
        } else {
          // Standard Spaced Mode: Max +1 strike per session
          setEvaluationNotice(
            `✓ Strike ${transition.consecutive_correct_count}/3 locked in for this session! Come back in your next review session for Strike ${transition.consecutive_correct_count + 1}.`
          );
        }
      }
    } else {
      // Missed or Hint Used: Streak reset back to 0
      if (usedHint && evalResult.isCorrect) {
        setEvaluationNotice(
          '⚠️ Hint was used: Strike reset to 0/3. Unassisted recall is required to advance strikes!'
        );
      } else {
        setEvaluationNotice('⚠️ Strike count reset to 0/3 — let’s master this before leaving.');
      }
    }
  };

  // Continue to Next Question in Queue
  const handleProceedNext = () => {
    if (!currentCard || !evaluation) return;

    const isUnassistedCorrect = evaluation.isCorrect && !usedHint;
    const currentCount = currentCard.consecutive_correct_count;
    const nextCount = isUnassistedCorrect ? currentCount + 1 : 0;

    let updatedQueue = [...sessionQueue];

    if (isUnassistedCorrect) {
      if (nextCount >= 3) {
        // Permanently cleared: do not re-queue
      } else if (allowSameSessionLoop) {
        // Dev Mode: Re-queue with new strike count
        updatedQueue.push({
          ...currentCard,
          consecutive_correct_count: nextCount,
        });
      } else {
        // Standard Mode: Do not re-queue in this session (max +1 strike/session)
      }
    } else {
      // Miss or hint used: Re-queue to back of session with 0 strikes
      updatedQueue.push({
        ...currentCard,
        consecutive_correct_count: 0,
      });
    }

    // Check if session has more items
    if (currentIndex + 1 < updatedQueue.length) {
      setSessionQueue(updatedQueue);
      setCurrentIndex((prev) => prev + 1);
      resetCardInputState();
    } else {
      setSessionQueue(updatedQueue);
      setIsSessionComplete(true);
    }
  };

  // Render 3-Dot Strike Progress Indicator
  const renderStrikeDots = (strikeCount: number) => {
    return (
      <View style={styles.strikeRow}>
        <View style={styles.dotsRow}>
          {[0, 1, 2].map((idx) => {
            const isFilled = idx < strikeCount;
            return (
              <View
                key={idx}
                style={[
                  styles.dotCircle,
                  isFilled ? styles.dotFilled : styles.dotEmpty,
                ]}
              >
                {isFilled && <View style={styles.dotInner} />}
              </View>
            );
          })}
        </View>
        <ThemedText variant="caption" color={Colors.light.primary} style={styles.strikeLabel}>
          {strikeCount}/3 Consecutive Correct
        </ThemedText>
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
          <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: Spacing.md }}>
            Loading active mistake review cards...
          </ThemedText>
        </View>
      </SafeAreaView>
    );
  }

  // Empty Queue View
  if (sessionQueue.length === 0 && !isSessionComplete) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.headerBar}>
          <Pressable onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.light.textPrimary} />
          </Pressable>
          <ThemedText variant="sectionHeader">Mistake Review Deck</ThemedText>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="sparkles" size={36} color={Colors.light.success} />
          </View>
          <ThemedText variant="screenTitle" color={Colors.light.textPrimary} style={{ textAlign: 'center' }}>
            Zero Active Mistakes!
          </ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary} style={{ textAlign: 'center', marginTop: Spacing.xs }}>
            You have answered all missed questions 3 consecutive times unassisted. Your Review Deck is fully clear!
          </ThemedText>
          <Button
            title="Return to Study Hub"
            variant="primary"
            size="lg"
            onPress={() => router.replace('/(student)/study')}
            style={{ marginTop: Spacing.xl, width: '100%', maxWidth: 320 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {/* Top Header & Dev Mode Fast-Clear Toggle */}
        <View style={styles.headerBar}>
          <Pressable
            onPress={() => {
              if (isSessionComplete) {
                router.replace('/(student)/study');
              } else {
                setShowExitDialog(true);
              }
            }}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Close session"
          >
            <Ionicons name="close" size={24} color={Colors.light.textPrimary} />
          </Pressable>

          <View style={styles.headerTitlesCol}>
            <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} numberOfLines={1}>
              Mistake Review Deck (3-Strike Rule)
            </ThemedText>
            <ThemedText variant="caption" color={Colors.light.textSubdued} numberOfLines={1}>
              {!isSessionComplete ? `Card ${currentIndex + 1} of ${sessionQueue.length}` : 'Session Complete'}
            </ThemedText>
          </View>

          {/* Dev Mode Fast-Clear Toggle Pill */}
          <Pressable
            onPress={() => setAllowSameSessionLoop((prev) => !prev)}
            style={[
              styles.devModePill,
              allowSameSessionLoop ? styles.devModePillActive : styles.devModePillInactive,
            ]}
          >
            <Ionicons
              name={allowSameSessionLoop ? 'flash' : 'flash-outline'}
              size={12}
              color={allowSameSessionLoop ? Colors.light.secondary : Colors.light.textSubdued}
            />
            <ThemedText
              variant="caption"
              color={allowSameSessionLoop ? Colors.light.secondary : Colors.light.textSubdued}
              style={{ fontWeight: '700', fontSize: 11 }}
            >
              Dev 3x Loop: {allowSameSessionLoop ? 'ON' : 'OFF'}
            </ThemedText>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {!isSessionComplete && currentCard ? (
            <View>
              {/* Card Meta Row: Concept Badge, Cognitive Level & Strike Dots */}
              <View style={styles.metaRow}>
                <View style={styles.conceptBadge}>
                  <Ionicons name="git-branch-outline" size={13} color={Colors.light.primary} />
                  <ThemedText variant="caption" color={Colors.light.primary} style={styles.conceptText} numberOfLines={1}>
                    {currentCard.concept_title}
                  </ThemedText>
                </View>
                <CognitiveLevelBadge level={currentCard.question.cognitive_level} />
              </View>

              {/* Question Card */}
              <Card style={styles.questionCard}>
                {/* Strike Progress Indicator */}
                {renderStrikeDots(currentCard.consecutive_correct_count)}

                {/* Prompt Text */}
                <ThemedText variant="questionPrompt" color={Colors.light.textPrimary} style={styles.promptText}>
                  {currentCard.question.prompt_text}
                </ThemedText>

                {/* MCQ Options */}
                {currentCard.question.question_type === 'mcq' && currentCard.question.options_json && (
                  <View style={styles.optionsList}>
                    {currentCard.question.options_json.map((opt, i) => {
                      const isSelected = selectedOption === opt.id || selectedOption === opt.text;
                      const isCorrect =
                        opt.id === currentCard.question.correct_answer ||
                        opt.text === currentCard.question.correct_answer;

                      return (
                        <Pressable
                          key={opt.id}
                          disabled={isAnswerChecked}
                          onPress={() => setSelectedOption(opt.id)}
                          style={[
                            styles.optionItem,
                            isSelected && styles.optionItemSelected,
                            isAnswerChecked && isCorrect && styles.optionItemCorrect,
                            isAnswerChecked && isSelected && !isCorrect && styles.optionItemWrong,
                          ]}
                        >
                          <View style={styles.letterCircle}>
                            <ThemedText variant="caption" style={{ fontWeight: '700' }}>
                              {String.fromCharCode(65 + i)}
                            </ThemedText>
                          </View>
                          <ThemedText variant="body" color={Colors.light.textPrimary} style={{ flex: 1 }}>
                            {opt.text}
                          </ThemedText>
                        </Pressable>
                      );
                    })}
                  </View>
                )}

                {/* One Word / Formula Input */}
                {currentCard.question.question_type === 'one_word' && (
                  <View style={styles.oneWordContainer}>
                    <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginBottom: 4 }}>
                      Type exact value or scientific term:
                    </ThemedText>
                    <TextInput
                      style={[
                        styles.oneWordInput,
                        isAnswerChecked && (evaluation?.isCorrect ? styles.inputCorrect : styles.inputWrong),
                      ]}
                      placeholder="Enter exact formula or number..."
                      value={oneWordInput}
                      onChangeText={setOneWordInput}
                      editable={!isAnswerChecked}
                    />
                  </View>
                )}

                {/* Hint Accordion */}
                {currentCard.question.hints && currentCard.question.hints.length > 0 && !isAnswerChecked && (
                  <View style={styles.hintContainer}>
                    <Pressable onPress={handleToggleHint} style={styles.hintToggleBtn}>
                      <Ionicons
                        name={showHint ? 'bulb' : 'bulb-outline'}
                        size={16}
                        color={showHint ? Colors.light.warning : Colors.light.textSecondary}
                      />
                      <ThemedText
                        variant="caption"
                        color={showHint ? Colors.light.warning : Colors.light.textSecondary}
                        style={{ fontWeight: '600', marginLeft: 4 }}
                      >
                        {showHint ? 'Hide Hint' : '💡 Need a Hint? (Resets 3-Strike Count)'}
                      </ThemedText>
                    </Pressable>

                    {showHint && (
                      <View style={styles.hintContentBox}>
                        <ThemedText variant="body" color={Colors.light.textPrimary} style={{ fontStyle: 'italic' }}>
                          {currentCard.question.hints[0]}
                        </ThemedText>
                        <ThemedText variant="caption" color={Colors.light.error} style={{ marginTop: 4, fontWeight: '600' }}>
                          ⚠️ Reminder: Using a hint resets your 3-strike streak for this card back to 0/3. Unassisted recall is required to advance strikes.
                        </ThemedText>
                      </View>
                    )}
                  </View>
                )}

                {/* Feedback Card (After Verification) */}
                {isAnswerChecked && evaluation && (
                  <View
                    style={[
                      styles.feedbackCard,
                      evaluation.isCorrect && !usedHint
                        ? styles.feedbackCorrect
                        : styles.feedbackWrong,
                    ]}
                  >
                    <View style={styles.feedbackHeaderRow}>
                      <Ionicons
                        name={
                          evaluation.isCorrect && !usedHint
                            ? 'checkmark-circle'
                            : 'alert-circle'
                        }
                        size={22}
                        color={
                          evaluation.isCorrect && !usedHint
                            ? Colors.light.success
                            : Colors.light.error
                        }
                      />
                      <ThemedText
                        variant="bodySemiBold"
                        color={
                          evaluation.isCorrect && !usedHint
                            ? Colors.light.success
                            : Colors.light.error
                        }
                        style={{ marginLeft: 6, flex: 1 }}
                      >
                        {evaluationNotice}
                      </ThemedText>
                    </View>

                    {/* Path 1: Deterministic Misconception Box ($0 AI Cost) */}
                    {!evaluation.isCorrect &&
                      (evaluation.misconceptionNote ||
                        evaluation.linkedMisconceptionConceptId ||
                        currentCard.question.options_json?.find(
                          (o) => o.id === selectedOption || o.text === selectedOption
                        )?.linked_concept_id) && (
                        <View style={styles.misconceptionBox}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                            <Ionicons name="warning-outline" size={16} color={Colors.light.error} style={{ marginRight: 6 }} />
                            <ThemedText variant="caption" color={Colors.light.error} style={{ fontWeight: '700' }}>
                              Pinpointed Gap:
                            </ThemedText>
                          </View>
                          <ThemedText variant="body" color={Colors.light.textPrimary} style={{ lineHeight: 20 }}>
                            {evaluation.misconceptionNote || 'Concept gap identified from your selected option.'}
                          </ThemedText>
                          {(evaluation.linkedMisconceptionConceptId ||
                            currentCard.question.options_json?.find(
                              (o) => o.id === selectedOption || o.text === selectedOption
                            )?.linked_concept_id) && (
                            <View style={{ marginTop: Spacing.sm }}>
                              <Button
                                title="🎯 Explore Weak Concept"
                                variant="secondary"
                                size="sm"
                                onPress={() => {
                                  const targetConcept =
                                    evaluation.linkedMisconceptionConceptId ||
                                    currentCard.question.options_json?.find(
                                      (o) => o.id === selectedOption || o.text === selectedOption
                                    )?.linked_concept_id;
                                  if (targetConcept) {
                                    router.push(`/(student)/concept/${targetConcept}` as any);
                                  }
                                }}
                              />
                            </View>
                          )}
                        </View>
                      )}

                    {/* Path 2: Opt-In "Help me understand my mistake" AI Reasoning Diagnosis */}
                    {!evaluation.isCorrect && (
                      <Pressable
                        style={styles.helpMeUnderstandBtn}
                        onPress={() => setIsMistakeSheetVisible(true)}
                      >
                        <Ionicons name="sparkles" size={15} color={Colors.light.primary} style={{ marginRight: 6 }} />
                        <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                          🧠 Help me understand my mistake (Step-by-Step Diagnosis)
                        </ThemedText>
                      </Pressable>
                    )}

                    {/* Model Explanation */}
                    <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: Spacing.xs, lineHeight: 22 }}>
                      {currentCard.question.explanation}
                    </ThemedText>
                  </View>
                )}
              </Card>

              {/* Action Button */}
              {!isAnswerChecked ? (
                <Button
                  title="Verify Answer"
                  variant="primary"
                  size="lg"
                  disabled={
                    currentCard.question.question_type === 'mcq'
                      ? !selectedOption
                      : !oneWordInput.trim()
                  }
                  onPress={handleVerifyAnswer}
                  style={{ marginTop: Spacing.lg }}
                />
              ) : (
                <Button
                  title={
                    currentIndex + 1 < sessionQueue.length || !evaluation?.isCorrect
                      ? 'Continue →'
                      : 'Finish Review Session 🎉'
                  }
                  variant="primary"
                  size="lg"
                  onPress={handleProceedNext}
                  style={{ marginTop: Spacing.lg }}
                />
              )}
            </View>
          ) : (
            /* Session Complete Summary */
            <Card style={styles.completionCard}>
              <View style={styles.completionIconBadge}>
                <Ionicons name="trophy" size={36} color={Colors.light.primary} />
              </View>
              <ThemedText variant="screenTitle" color={Colors.light.textPrimary} style={{ marginTop: Spacing.md, textAlign: 'center' }}>
                Review Session Complete!
              </ThemedText>
              <ThemedText variant="body" color={Colors.light.textSecondary} style={{ textAlign: 'center', marginTop: Spacing.xs }}>
                Every unassisted correct answer locks in memory traces and drives you closer to permanent mistake clearance.
              </ThemedText>

              {/* Cleared Cards (3/3 Strikes) */}
              {clearedCards.length > 0 && (
                <View style={styles.summarySection}>
                  <View style={styles.summarySectionHeader}>
                    <Ionicons name="checkmark-circle" size={18} color={Colors.light.success} />
                    <ThemedText variant="bodySemiBold" color={Colors.light.success} style={{ marginLeft: 6 }}>
                      {clearedCards.length} Mistake(s) Permanently Cleared (3/3 Strikes!)
                    </ThemedText>
                  </View>
                  {clearedCards.map((item, idx) => (
                    <View key={idx} style={styles.summaryItemRow}>
                      <ThemedText variant="body" color={Colors.light.textPrimary} style={{ flex: 1 }}>
                        • {item.concept_title}
                      </ThemedText>
                      <ThemedText variant="caption" color={Colors.light.success} style={{ fontWeight: '700' }}>
                        CLEARED ✓
                      </ThemedText>
                    </View>
                  ))}
                </View>
              )}

              {/* Advanced Cards */}
              {advancedCards.length > 0 && (
                <View style={styles.summarySection}>
                  <View style={styles.summarySectionHeader}>
                    <Ionicons name="arrow-up-circle" size={18} color={Colors.light.primary} />
                    <ThemedText variant="bodySemiBold" color={Colors.light.primary} style={{ marginLeft: 6 }}>
                      {advancedCards.length} Card(s) Advanced Strike Progress
                    </ThemedText>
                  </View>
                  {advancedCards.map((entry, idx) => (
                    <View key={idx} style={styles.summaryItemRow}>
                      <ThemedText variant="body" color={Colors.light.textPrimary} style={{ flex: 1 }}>
                        • {entry.card.concept_title}
                      </ThemedText>
                      <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                        {entry.from}/3 &rarr; {entry.to}/3 Strikes
                      </ThemedText>
                    </View>
                  ))}
                </View>
              )}

              <Button
                title="Return to Study Hub"
                variant="primary"
                size="lg"
                onPress={() => router.replace('/(student)/study')}
                style={{ width: '100%', marginTop: Spacing.xl }}
              />
            </Card>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Mistake Reasoning Sheet for Deep Error Diagnosis */}
      {currentCard && (
        <MistakeReasoningSheet
          visible={isMistakeSheetVisible}
          onClose={() => setIsMistakeSheetVisible(false)}
          question={{
            id: currentCard.question.id,
            prompt_text: currentCard.question.prompt_text,
            correct_answer: currentCard.question.correct_answer,
            explanation: currentCard.question.explanation,
            rubric_criteria: (currentCard.question as any).rubric_criteria,
            linked_concepts: (currentCard.question as any).linked_concepts,
          }}
          selectedWrongOptionText={selectedOption || oneWordInput || undefined}
          onNavigateToConcept={(conceptId) => {
            setIsMistakeSheetVisible(false);
            router.push(`/(student)/concept/${conceptId}` as any);
          }}
        />
      )}

      {/* Exit Confirmation Dialog */}
      <ConfirmDialog
        visible={showExitDialog}
        title="Exit Review Session?"
        description="Are you sure you want to leave? Your earned strikes have been safely recorded, but remaining session cards will await your next review."
        confirmLabel="Exit Review"
        cancelLabel="Keep Reviewing"
        destructive
        onConfirm={() => {
          setShowExitDialog(false);
          router.replace('/(student)/study');
        }}
        onCancel={() => setShowExitDialog(false)}
      />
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
    padding: Spacing.xl,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.sm,
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  headerTitlesCol: {
    flex: 1,
  },
  devModePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    gap: 4,
  },
  devModePillActive: {
    backgroundColor: Colors.light.secondaryLight,
    borderColor: Colors.light.secondary,
  },
  devModePillInactive: {
    backgroundColor: Colors.light.surfaceMuted,
    borderColor: Colors.light.border,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  conceptBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    flex: 1,
    marginRight: Spacing.sm,
    gap: 4,
  },
  conceptText: {
    fontWeight: '700',
    flex: 1,
  },
  questionCard: {
    padding: Spacing.md,
  },
  strikeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radii.md,
    marginBottom: Spacing.md,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dotCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  dotFilled: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primary,
  },
  dotEmpty: {
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  dotInner: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.light.card,
  },
  strikeLabel: {
    fontWeight: '700',
  },
  promptText: {
    lineHeight: 26,
  },
  optionsList: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.card,
  },
  optionItemSelected: {
    borderColor: Colors.light.secondary,
    backgroundColor: Colors.light.secondaryLight,
  },
  optionItemCorrect: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  optionItemWrong: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
  },
  letterCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.light.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  oneWordContainer: {
    marginTop: Spacing.md,
  },
  oneWordInput: {
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 15,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  inputCorrect: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  inputWrong: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
  },
  hintContainer: {
    marginTop: Spacing.md,
  },
  hintToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  hintContentBox: {
    marginTop: Spacing.xs,
    padding: Spacing.sm,
    backgroundColor: Colors.light.warningBg,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  feedbackCard: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  feedbackCorrect: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  feedbackWrong: {
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
  },
  feedbackHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  misconceptionBox: {
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
    borderWidth: 1,
    borderRadius: Radii.sm,
    padding: Spacing.sm,
    gap: 2,
    marginVertical: Spacing.xs,
  },
  helpMeUnderstandBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
  },
  completionCard: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  completionIconBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.light.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summarySection: {
    marginTop: Spacing.lg,
    width: '100%',
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
  },
  summarySectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  summaryItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.light.successBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
});
