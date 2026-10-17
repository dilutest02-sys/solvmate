import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { STARTER_V01_DECK } from '@/constants/starter-v01-deck';
import {
  EvaluationResult,
  evaluateMcqAnswer,
  evaluateOneWordAnswer,
} from '@/lib/evaluation/deterministic-evaluator';
import {
  createInitialFsrsCard,
  deriveFsrsRatingFromAttempt,
  FSRS_RATINGS,
  FsrsCardState,
  FsrsRating,
  scheduleFsrsCard,
} from '@/lib/fsrs/fsrs-scheduler';
import {
  fetchDeckQuestions,
  fetchQuestionFsrsCard,
  recordAttemptAndFsrsRating,
  SessionQuestion,
} from '@/lib/api/study';
import { MasteryTransitionResult } from '@/lib/mastery/concept-mastery-engine';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ThemedText } from '@/components/ui/ThemedText';
import { CognitiveLevelBadge } from '@/components/learning/CognitiveLevelBadge';
import { ConceptMasteryPill } from '@/components/curriculum/ConceptMasteryPill';

interface AnswerRecord {
  questionId: string;
  isCorrect: boolean;
  userAnswer: string;
  correctAnswer: string;
  ratingChosen: FsrsRating;
  scheduledDays: number;
}

export default function StudySessionRunner() {
  const router = useRouter();
  const { user } = useAuth();
  const studentId = user?.id || 'demo-student-uuid';

  const params = useLocalSearchParams<{ deckId?: string; title?: string }>();
  const deckId = params.deckId || 'deck-v01-starter';
  const deckTitle = params.title || (deckId === 'deck-v01-starter' ? STARTER_V01_DECK.title : 'Study Practice');

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<SessionQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [oneWordInput, setOneWordInput] = useState('');
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [usedHint, setUsedHint] = useState(false);
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
  const [responseTimeMs, setResponseTimeMs] = useState<number>(0);
  const [existingFsrsCard, setExistingFsrsCard] = useState<FsrsCardState | null>(null);
  const [isPersisting, setIsPersisting] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [results, setResults] = useState<AnswerRecord[]>([]);
  const [sessionTransitions, setSessionTransitions] = useState<MasteryTransitionResult[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);

  // Load questions for the deck
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchDeckQuestions(deckId)
      .then((data) => {
        if (isMounted) {
          setQuestions(data.length > 0 ? data : (STARTER_V01_DECK.questions as any));
          setLoading(false);
          setQuestionStartTime(Date.now());
        }
      })
      .catch((err) => {
        console.warn('[StudySession] Error loading questions:', err);
        if (isMounted) {
          setQuestions(STARTER_V01_DECK.questions as any);
          setLoading(false);
          setQuestionStartTime(Date.now());
        }
      });

    return () => {
      isMounted = false;
    };
  }, [deckId]);

  const total = questions.length;
  const currentQ: SessionQuestion | undefined = questions[currentIndex];

  // Fetch FSRS card state for current question
  useEffect(() => {
    if (!currentQ) return;
    setQuestionStartTime(Date.now());
    fetchQuestionFsrsCard(studentId, currentQ.id)
      .then((card) => setExistingFsrsCard(card))
      .catch(() => setExistingFsrsCard(null));
  }, [currentQ?.id, studentId]);

  // Compute preview intervals and recommended rating
  const { recommendedRating, ratingOptions } = useMemo(() => {
    if (!evaluation || !currentQ) {
      return { recommendedRating: FSRS_RATINGS.GOOD, ratingOptions: [] };
    }

    const rec = deriveFsrsRatingFromAttempt({
      isCorrect: evaluation.isCorrect,
      usedHint,
      responseTimeMs,
      cognitiveLevel: currentQ.cognitive_level,
    });

    const baseCard = existingFsrsCard || createInitialFsrsCard();
    const againSched = scheduleFsrsCard(baseCard, FSRS_RATINGS.AGAIN);
    const hardSched = scheduleFsrsCard(baseCard, FSRS_RATINGS.HARD);
    const goodSched = scheduleFsrsCard(baseCard, FSRS_RATINGS.GOOD);
    const easySched = scheduleFsrsCard(baseCard, FSRS_RATINGS.EASY);

    const options = [
      {
        rating: FSRS_RATINGS.AGAIN,
        label: 'Again',
        intervalDays: againSched.scheduled_days,
        desc: 'Review Soon',
        color: Colors.light.error,
        bgColor: Colors.light.errorBg,
      },
      {
        rating: FSRS_RATINGS.HARD,
        label: 'Hard',
        intervalDays: hardSched.scheduled_days,
        desc: 'Struggled',
        color: Colors.light.warning,
        bgColor: Colors.light.warningBg,
      },
      {
        rating: FSRS_RATINGS.GOOD,
        label: 'Good',
        intervalDays: goodSched.scheduled_days,
        desc: 'Optimal',
        color: Colors.light.primary,
        bgColor: Colors.light.primaryLight,
      },
      {
        rating: FSRS_RATINGS.EASY,
        label: 'Easy',
        intervalDays: easySched.scheduled_days,
        desc: 'Mastered',
        color: Colors.light.success,
        bgColor: Colors.light.successBg,
      },
    ];

    return { recommendedRating: rec, ratingOptions: options };
  }, [evaluation, currentQ, existingFsrsCard, usedHint, responseTimeMs]);

  const handleSubmitAnswer = () => {
    if (evaluation || !currentQ) return;

    const duration = Date.now() - questionStartTime;
    setResponseTimeMs(duration);

    let evalResult: EvaluationResult;

    if (currentQ.question_type === 'mcq') {
      if (!selectedOption) return;
      evalResult = evaluateMcqAnswer(currentQ, selectedOption);
    } else {
      if (!oneWordInput.trim()) return;
      evalResult = evaluateOneWordAnswer(currentQ, oneWordInput);
    }

    setEvaluation(evalResult);
  };

  const handleRateAndProceed = async (rating: FsrsRating) => {
    if (!evaluation || !currentQ || isPersisting) return;

    setIsPersisting(true);

    try {
      const { scheduleResult, masteryTransitions } = await recordAttemptAndFsrsRating({
        studentId,
        question: currentQ,
        rating,
        isCorrect: evaluation.isCorrect,
        usedHint,
        responseTimeMs,
      });

      setResults((prev) => [
        ...prev,
        {
          questionId: currentQ.id,
          isCorrect: evaluation.isCorrect,
          userAnswer: evaluation.userAnswer,
          correctAnswer: evaluation.correctAnswer,
          ratingChosen: rating,
          scheduledDays: scheduleResult.scheduled_days,
        },
      ]);

      if (masteryTransitions.length > 0) {
        setSessionTransitions((prev) => [...prev, ...masteryTransitions]);
      }
    } catch (err) {
      console.warn('[StudySession] Error recording rating & mastery:', err);
    } finally {
      setIsPersisting(false);
      handleNextQuestion();
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < total) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setOneWordInput('');
      setEvaluation(null);
      setShowHint(false);
      setHintIndex(0);
      setUsedHint(false);
      setQuestionStartTime(Date.now());
      setResponseTimeMs(0);
    } else {
      setIsCompleted(true);
    }
  };

  // Render Loader
  if (loading || !currentQ) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Preparing practice deck questions...
          </ThemedText>
        </View>
      </SafeAreaView>
    );
  }

  // Render Completed Summary
  if (isCompleted) {
    const scoreCount = results.filter((r) => r.isCorrect).length;
    const accuracyPct = results.length > 0 ? Math.round((scoreCount / results.length) * 100) : 0;

    // Deduplicate unique mastery transition statuses
    const uniqueTransitions = Array.from(
      new Map(sessionTransitions.map((item) => [item.concept_id, item])).values()
    );

    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.summaryHeader}>
            <ThemedText variant="screenTitle" style={styles.summaryTitle}>
              Session Complete! 🎉
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary}>
              {deckTitle}
            </ThemedText>
          </View>

          {/* Overall Accuracy Card */}
          <Card style={styles.scoreCard}>
            <ThemedText variant="caption" color={Colors.light.textSecondary}>
              PRACTICE ACCURACY
            </ThemedText>
            <ThemedText variant="screenTitle" style={styles.bigScoreText}>
              {accuracyPct}%
            </ThemedText>
            <ThemedText variant="bodySemiBold" color={Colors.light.primary}>
              {scoreCount} of {total} Questions Correct
            </ThemedText>
          </Card>

          {/* Concept Mastery Engine Transitions */}
          {uniqueTransitions.length > 0 && (
            <Card style={styles.masteryProgressCard}>
              <View style={styles.masterySectionHeader}>
                <Ionicons name="ribbon-outline" size={20} color={Colors.light.primary} />
                <ThemedText variant="sectionHeader" color={Colors.light.textPrimary}>
                  Concept Mastery Updates
                </ThemedText>
              </View>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Evidence-based mastery evaluated across your responses and cognitive depth:
              </ThemedText>

              <View style={styles.masteryList}>
                {uniqueTransitions.map((item) => (
                  <View key={item.concept_id} style={styles.masteryItemRow}>
                    <View style={styles.masteryConceptCol}>
                      <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                        {item.concept_id}
                      </ThemedText>
                      <ThemedText variant="caption" color={Colors.light.textSubdued}>
                        Accuracy: {item.accuracy_score}% · {item.total_attempts} attempts
                      </ThemedText>
                    </View>
                    <ConceptMasteryPill status={item.status} />
                  </View>
                ))}
              </View>
            </Card>
          )}

          {/* FSRS Retention Stats Card */}
          <Card style={styles.fsrsStatsCard}>
            <View style={styles.fsrsStatsHeader}>
              <Ionicons name="calendar-outline" size={20} color={Colors.light.secondary} />
              <ThemedText variant="sectionHeader" color={Colors.light.secondary}>
                FSRS Spaced Repetition
              </ThemedText>
            </View>
            <ThemedText variant="body" color={Colors.light.textPrimary}>
              {results.length} cards scheduled for spaced repetition review based on your recall ratings.
            </ThemedText>
          </Card>

          {/* Question Review Breakdown */}
          <ThemedText variant="sectionHeader" style={styles.breakdownHeader}>
            Question Review
          </ThemedText>

          {questions.map((q, idx) => {
            const res = results.find((r) => r.questionId === q.id);
            const isCorrect = res?.isCorrect ?? false;

            return (
              <Card key={q.id} style={styles.reviewItemCard}>
                <View style={styles.reviewHeaderRow}>
                  <View style={styles.qIndexPill}>
                    <ThemedText variant="caption" color={Colors.light.primary}>
                      Q{idx + 1}
                    </ThemedText>
                  </View>
                  <CognitiveLevelBadge level={q.cognitive_level} compact />
                  <View style={styles.statusIndicator}>
                    <Ionicons
                      name={isCorrect ? 'checkmark-circle' : 'close-circle'}
                      size={20}
                      color={isCorrect ? Colors.light.success : Colors.light.error}
                    />
                    <ThemedText
                      variant="caption"
                      color={isCorrect ? Colors.light.success : Colors.light.error}
                    >
                      {isCorrect ? 'Correct' : 'Needs Review'}
                    </ThemedText>
                  </View>
                </View>

                {q.concept_tags && q.concept_tags.length > 0 && (
                  <View style={styles.tagWrapRow}>
                    {q.concept_tags.map((tag) => (
                      <View key={tag} style={styles.conceptTagPill}>
                        <ThemedText variant="caption" color={Colors.light.textSecondary}>
                          #{tag}
                        </ThemedText>
                      </View>
                    ))}
                  </View>
                )}

                <ThemedText variant="body" style={styles.reviewPrompt}>
                  {q.prompt_text}
                </ThemedText>

                <View style={styles.answersRow}>
                  <ThemedText variant="caption" color={Colors.light.textSecondary}>
                    Your Answer:{' '}
                    <ThemedText
                      variant="caption"
                      color={isCorrect ? Colors.light.success : Colors.light.error}
                    >
                      {res?.userAnswer || '(none)'}
                    </ThemedText>
                  </ThemedText>
                  {!isCorrect && (
                    <ThemedText variant="caption" color={Colors.light.textSubdued}>
                      Expected: {q.correct_answer}
                    </ThemedText>
                  )}
                </View>

                {res && (
                  <View style={styles.scheduledIntervalRow}>
                    <ThemedText variant="caption" color={Colors.light.textSecondary}>
                      FSRS Next Review Interval: {res.scheduledDays}d
                    </ThemedText>
                  </View>
                )}
              </Card>
            );
          })}

          <Button
            title="Return to Study Dashboard"
            variant="primary"
            iconName="checkmark-done"
            onPress={() => router.replace('/(student)/study')}
            style={styles.returnBtn}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Active Runner
  const progressRatio = (currentIndex + 1) / total;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        {/* Top Navigation Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => setShowExitDialog(true)}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Exit Session"
          >
            <Ionicons name="close" size={24} color={Colors.light.textPrimary} />
          </TouchableOpacity>

          <ThemedText variant="bodySemiBold" color={Colors.light.textSecondary}>
            Question {currentIndex + 1} of {total}
          </ThemedText>

          <View style={styles.deckBadge}>
            <ThemedText variant="caption" color={Colors.light.primary}>
              Stage A
            </ThemedText>
          </View>
        </View>

        {/* Progress Bar Line */}
        <View style={styles.progressBarTrack}>
          <View style={[styles.progressBarFill, { width: `${progressRatio * 100}%` }]} />
        </View>

        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          {/* Question Card */}
          <Card style={styles.questionCard}>
            <View style={styles.qMetaRow}>
              <CognitiveLevelBadge level={currentQ.cognitive_level} />
              <View style={styles.topicTag}>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  {currentQ.subject} · {currentQ.topic}
                </ThemedText>
              </View>
            </View>

            {/* Linked Concept Tags */}
            {currentQ.concept_tags && currentQ.concept_tags.length > 0 && (
              <View style={styles.tagWrapRow}>
                {currentQ.concept_tags.map((tag) => (
                  <View key={tag} style={styles.conceptTagPill}>
                    <ThemedText variant="caption" color={Colors.light.primary}>
                      #{tag}
                    </ThemedText>
                  </View>
                ))}
              </View>
            )}

            <ThemedText variant="questionPrompt" style={styles.promptText}>
              {currentQ.prompt_text}
            </ThemedText>

            {/* Hint Collapsible */}
            {currentQ.hints.length > 0 && (
              <View style={styles.hintSection}>
                <Button
                  title={showHint ? 'Hide Hint' : 'Need a Hint?'}
                  variant="ghost"
                  size="sm"
                  iconName={showHint ? 'eye-off-outline' : 'bulb-outline'}
                  onPress={() => {
                    setShowHint(!showHint);
                    setUsedHint(true);
                  }}
                  style={styles.hintToggleBtn}
                />
                {showHint && (
                  <View style={styles.hintBox}>
                    <ThemedText variant="caption" color={Colors.light.warning}>
                      💡 Hint: {currentQ.hints[hintIndex]}
                    </ThemedText>
                    {currentQ.hints.length > 1 && hintIndex < currentQ.hints.length - 1 && (
                      <TouchableOpacity
                        onPress={() => {
                          setHintIndex((prev) => prev + 1);
                          setUsedHint(true);
                        }}
                        style={styles.nextHintBtn}
                      >
                        <ThemedText variant="caption" color={Colors.light.primary}>
                          Next Hint →
                        </ThemedText>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            )}
          </Card>

          {/* Answering Area */}
          {currentQ.question_type === 'mcq' ? (
            <View style={styles.optionsList}>
              {(currentQ.options_json || []).map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isEvaluated = evaluation !== null;
                const isThisCorrect =
                  isEvaluated &&
                  (opt.id.toLowerCase() === currentQ.correct_answer.toLowerCase() ||
                    opt.text.toLowerCase() === currentQ.correct_answer.toLowerCase());
                const isThisWrongSelected = isEvaluated && isSelected && !isThisCorrect;

                let cardBorder: string = Colors.light.border;
                let cardBg: string = Colors.light.card;

                if (isEvaluated) {
                  if (isThisCorrect) {
                    cardBorder = Colors.light.success;
                    cardBg = Colors.light.successBg;
                  } else if (isThisWrongSelected) {
                    cardBorder = Colors.light.error;
                    cardBg = Colors.light.errorBg;
                  }
                } else if (isSelected) {
                  cardBorder = Colors.light.primary;
                  cardBg = Colors.light.primaryLight;
                }

                return (
                  <TouchableOpacity
                    key={opt.id}
                    disabled={isEvaluated}
                    onPress={() => setSelectedOption(opt.id)}
                    style={[
                      styles.optionCard,
                      Shadows.sm,
                      { borderColor: cardBorder, backgroundColor: cardBg },
                    ]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <View style={styles.optionLetterBox}>
                      <ThemedText variant="bodySemiBold" color={Colors.light.primary}>
                        {opt.id}
                      </ThemedText>
                    </View>
                    <ThemedText variant="body" style={styles.optionText}>
                      {opt.text}
                    </ThemedText>
                    {isEvaluated && isThisCorrect && (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color={Colors.light.success}
                        style={styles.optionIcon}
                      />
                    )}
                    {isEvaluated && isThisWrongSelected && (
                      <Ionicons
                        name="close-circle"
                        size={22}
                        color={Colors.light.error}
                        style={styles.optionIcon}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <Card style={styles.oneWordCard}>
              <ThemedText variant="sectionHeader">One-Word Answer</ThemedText>
              <TextInput
                value={oneWordInput}
                onChangeText={setOneWordInput}
                editable={!evaluation}
                placeholder="Type your answer here..."
                placeholderTextColor={Colors.light.textSubdued}
                autoCapitalize="none"
                style={[
                  styles.oneWordInput,
                  evaluation
                    ? evaluation.isCorrect
                      ? styles.inputSuccess
                      : styles.inputError
                    : null,
                ]}
              />
            </Card>
          )}

          {/* Feedback Section */}
          {evaluation && (
            <Card
              style={[
                styles.feedbackCard,
                {
                  backgroundColor: evaluation.isCorrect
                    ? Colors.light.successBg
                    : Colors.light.errorBg,
                  borderColor: evaluation.isCorrect
                    ? Colors.light.success
                    : Colors.light.error,
                },
              ]}
            >
              <View style={styles.feedbackHeaderRow}>
                <Ionicons
                  name={evaluation.isCorrect ? 'checkmark-circle' : 'alert-circle'}
                  size={24}
                  color={evaluation.isCorrect ? Colors.light.success : Colors.light.error}
                />
                <ThemedText
                  variant="sectionHeader"
                  color={evaluation.isCorrect ? Colors.light.success : Colors.light.error}
                >
                  {evaluation.isCorrect ? 'Correct!' : 'Incorrect'}
                </ThemedText>
              </View>

              <ThemedText variant="body" color={Colors.light.textPrimary} style={styles.feedbackText}>
                {evaluation.feedback}
              </ThemedText>

              {/* Distractor Misconception Note if present */}
              {evaluation.misconceptionNote && (
                <View style={styles.misconceptionBox}>
                  <ThemedText variant="caption" color={Colors.light.error} style={styles.misconceptionTitle}>
                    ⚠️ Misconception Analysis:
                  </ThemedText>
                  <ThemedText variant="body" color={Colors.light.textPrimary}>
                    {evaluation.misconceptionNote}
                  </ThemedText>
                </View>
              )}

              {/* Explanation */}
              <View style={styles.explanationBox}>
                <ThemedText variant="caption" color={Colors.light.textSecondary} style={styles.explTitle}>
                  Explanation:
                </ThemedText>
                <ThemedText variant="body" color={Colors.light.textPrimary} style={styles.explText}>
                  {currentQ.explanation}
                </ThemedText>
              </View>
            </Card>
          )}

          {/* FSRS Rating Bar (Displayed after Evaluation) */}
          {evaluation && (
            <Card style={styles.fsrsRatingCard}>
              <View style={styles.fsrsRatingHeader}>
                <Ionicons name="sparkles" size={18} color={Colors.light.primary} />
                <ThemedText variant="sectionHeader" color={Colors.light.primary}>
                  Rate Recall Difficulty (FSRS)
                </ThemedText>
              </View>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Select how easily you recalled this concept to schedule your next review:
              </ThemedText>

              <View style={styles.fsrsButtonsGrid}>
                {ratingOptions.map((opt) => {
                  const isRec = opt.rating === recommendedRating;

                  return (
                    <TouchableOpacity
                      key={opt.rating}
                      disabled={isPersisting}
                      onPress={() => handleRateAndProceed(opt.rating)}
                      style={[
                        styles.ratingBtn,
                        { borderColor: isRec ? opt.color : Colors.light.border },
                        isRec && { backgroundColor: opt.bgColor },
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`Rate ${opt.label}, interval ${opt.intervalDays} days`}
                    >
                      {isRec && (
                        <View style={[styles.recBadge, { backgroundColor: opt.color }]}>
                          <ThemedText variant="caption" style={styles.recText}>
                            ★ Recommended
                          </ThemedText>
                        </View>
                      )}

                      <ThemedText
                        variant="bodySemiBold"
                        style={[styles.ratingLabel, { color: opt.color }]}
                      >
                        {opt.label}
                      </ThemedText>

                      <ThemedText variant="caption" color={Colors.light.textSecondary}>
                        {opt.intervalDays}d next
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Card>
          )}

          {/* Submit Button (if not yet evaluated) */}
          {!evaluation && (
            <Button
              title="Submit Answer"
              variant="primary"
              disabled={
                currentQ.question_type === 'mcq'
                  ? !selectedOption
                  : !oneWordInput.trim()
              }
              onPress={handleSubmitAnswer}
              style={styles.submitBtn}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Exit Confirmation Dialog */}
      <ConfirmDialog
        visible={showExitDialog}
        title="Exit Study Session?"
        description="Are you sure you want to leave? Your answered cards will remain scheduled, but unfinished questions will not be saved."
        confirmLabel="Exit Session"
        cancelLabel="Keep Practicing"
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
  keyboardView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  deckBadge: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  progressBarTrack: {
    height: 4,
    backgroundColor: Colors.light.border,
    width: '100%',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.light.primary,
  },
  container: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  questionCard: {
    gap: Spacing.sm,
  },
  qMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topicTag: {
    backgroundColor: Colors.light.surfaceMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.sm,
  },
  tagWrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: 2,
  },
  conceptTagPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  promptText: {
    color: Colors.light.textPrimary,
    marginVertical: Spacing.xs,
  },
  hintSection: {
    marginTop: Spacing.xs,
  },
  hintToggleBtn: {
    alignSelf: 'flex-start',
  },
  hintBox: {
    backgroundColor: Colors.light.warningBg,
    borderColor: `${Colors.light.warning}55`,
    borderWidth: 1,
    borderRadius: Radii.sm,
    padding: Spacing.sm,
    marginTop: Spacing.xs,
  },
  nextHintBtn: {
    alignSelf: 'flex-end',
    marginTop: Spacing.xs,
  },
  optionsList: {
    gap: Spacing.sm,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1.5,
    gap: Spacing.sm,
  },
  optionLetterBox: {
    width: 28,
    height: 28,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
    color: Colors.light.textPrimary,
  },
  optionIcon: {
    marginLeft: Spacing.xs,
  },
  oneWordCard: {
    gap: Spacing.sm,
  },
  oneWordInput: {
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 4,
    ...Typography.body,
    color: Colors.light.textPrimary,
  },
  inputSuccess: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  inputError: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
  },
  submitBtn: {
    marginTop: Spacing.sm,
  },
  feedbackCard: {
    borderWidth: 1.5,
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  feedbackHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  feedbackText: {
    lineHeight: 22,
  },
  misconceptionBox: {
    backgroundColor: Colors.light.errorBg,
    borderColor: `${Colors.light.error}55`,
    borderWidth: 1,
    borderRadius: Radii.sm,
    padding: Spacing.sm,
    gap: 2,
  },
  misconceptionTitle: {
    fontWeight: '700',
  },
  explanationBox: {
    backgroundColor: Colors.light.card,
    borderRadius: Radii.sm,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 2,
  },
  explTitle: {
    fontWeight: '700',
  },
  explText: {
    lineHeight: 20,
  },
  fsrsRatingCard: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
    borderColor: Colors.light.primary,
    borderWidth: 1.5,
  },
  fsrsRatingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  fsrsButtonsGrid: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  ratingBtn: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: 4,
    borderRadius: Radii.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  recBadge: {
    position: 'absolute',
    top: -10,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: Radii.pill,
  },
  recText: {
    color: Colors.light.card,
    fontSize: 9,
    fontWeight: '800',
  },
  ratingLabel: {
    marginTop: 2,
  },
  summaryHeader: {
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  summaryTitle: {
    color: Colors.light.primary,
    marginBottom: Spacing.xs,
  },
  scoreCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.xs,
  },
  bigScoreText: {
    fontSize: 48,
    fontWeight: '800',
    color: Colors.light.primary,
  },
  masteryProgressCard: {
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.light.primary,
  },
  masterySectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  masteryList: {
    gap: Spacing.xs,
    marginTop: 4,
  },
  masteryItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  masteryConceptCol: {
    flex: 1,
    gap: 2,
  },
  fsrsStatsCard: {
    backgroundColor: Colors.light.secondaryLight,
    borderColor: `${Colors.light.secondary}44`,
    gap: Spacing.xs,
  },
  fsrsStatsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  breakdownHeader: {
    marginTop: Spacing.sm,
  },
  reviewItemCard: {
    gap: Spacing.xs,
  },
  reviewHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  qIndexPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.sm,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 'auto',
  },
  reviewPrompt: {
    color: Colors.light.textPrimary,
    marginVertical: 4,
  },
  answersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: 4,
  },
  scheduledIntervalRow: {
    marginTop: 4,
  },
  returnBtn: {
    marginVertical: Spacing.md,
  },
});
