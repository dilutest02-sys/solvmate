import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';
import { CognitiveLevelBadge } from '@/components/learning/CognitiveLevelBadge';
import { MistakeReasoningSheet } from '@/components/learning/MistakeReasoningSheet';
import { SessionQuestion } from '@/lib/api/study';
import {
  completeIntegrationQuizSession,
  CompleteIntegrationQuizSummary,
  fetchIntegrationQuizForLessonN,
  QuizQuestionResult,
  saveQuizSessionProgress,
} from '@/lib/api/quiz-sessions';
import { markUnitCompleted } from '@/lib/api/curriculum';
import { useStudySessionContext } from '@/contexts/StudySessionContext';

const DEFAULT_CHAPTER_ID = 'chap-laws-of-motion';
const DEMO_STUDENT_ID = 'student-demo-1';

export default function CumulativeIntegrationQuizRunner() {
  const router = useRouter();
  const params = useLocalSearchParams<{ chapterId?: string; targetOrder?: string }>();
  const chapterId = params.chapterId || DEFAULT_CHAPTER_ID;
  const targetOrder = params.targetOrder ? parseInt(params.targetOrder, 10) : 2;

  const [deckId, setDeckId] = useState<string>('');
  const [deckTitle, setDeckTitle] = useState<string>('');
  const [questions, setQuestions] = useState<SessionQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answersState, setAnswersState] = useState<Record<string, { selectedAnswer: string; isCorrect: boolean; answeredAt: string }>>({});
  const [currentSelectedOption, setCurrentSelectedOption] = useState<string | null>(null);
  const [oneWordInput, setOneWordInput] = useState<string>('');
  const [isAnswerRevealed, setIsAnswerRevealed] = useState<boolean>(false);
  const [isQuizCompleted, setIsQuizCompleted] = useState<boolean>(false);
  const [quizSummary, setQuizSummary] = useState<CompleteIntegrationQuizSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMistakeSheetVisible, setIsMistakeSheetVisible] = useState<boolean>(false);
  const { setScreenContext, recordInteraction } = useStudySessionContext();

  useEffect(() => {
    setScreenContext({ type: 'interactive' });
  }, [setScreenContext]);

  useEffect(() => {
    async function loadQuiz() {
      try {
        const quizData = await fetchIntegrationQuizForLessonN({
          chapterId,
          targetSequenceOrderN: targetOrder,
          studentId: DEMO_STUDENT_ID,
        });

        setDeckId(quizData.deckId);
        setDeckTitle(quizData.deckTitle);
        setQuestions(quizData.questions);

        // Resume active draft if available
        if (quizData.canResume && quizData.draft) {
          setCurrentIndex(quizData.draft.currentQuestionIndex);
          setAnswersState(quizData.draft.answersState || {});
        }
      } catch (err) {
        console.warn('[IntegrationQuiz] Load error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadQuiz();
  }, [chapterId, targetOrder]);

  const currentQ = questions[currentIndex];

  // Pause and save progress confirmation
  const handlePauseAndExit = () => {
    Alert.alert(
      'Pause & Save Quiz? ⏸️',
      'Your progress is saved and you can resume anytime right from where you left off.',
      [
        { text: 'Keep Playing', style: 'cancel' },
        {
          text: 'Save & Exit',
          onPress: async () => {
            if (deckId) {
              await saveQuizSessionProgress({
                deckId,
                studentId: DEMO_STUDENT_ID,
                currentQuestionIndex: currentIndex,
                answersState,
              });
            }
            router.back();
          },
        },
      ]
    );
  };

  const handleSelectOption = (optId: string) => {
    if (isAnswerRevealed) return;
    setCurrentSelectedOption(optId);
  };

  const handleVerifyAnswer = async () => {
    if (!currentQ) return;

    let studentAnswer = '';
    let isCorrect = false;

    if (currentQ.question_type === 'mcq') {
      if (!currentSelectedOption) return;
      studentAnswer = currentSelectedOption;
      // Match option ID or option text
      isCorrect =
        currentSelectedOption === currentQ.correct_answer ||
        currentQ.options_json?.some(
          (o) => o.id === currentSelectedOption && (o.text === currentQ.correct_answer || o.id === currentQ.correct_answer)
        ) ||
        false;
    } else {
      if (!oneWordInput.trim()) return;
      studentAnswer = oneWordInput.trim();
      const normInput = studentAnswer.toLowerCase().replace(/[^a-z0-9]/g, '');
      const normCorrect = currentQ.correct_answer.toLowerCase().replace(/[^a-z0-9]/g, '');
      const variations = (currentQ.accepted_variations || []).map((v) => v.toLowerCase().replace(/[^a-z0-9]/g, ''));
      isCorrect = normInput === normCorrect || variations.includes(normInput);
    }

    const updatedAnswers = {
      ...answersState,
      [currentQ.id]: {
        selectedAnswer: studentAnswer,
        isCorrect,
        answeredAt: new Date().toISOString(),
      },
    };
    setAnswersState(updatedAnswers);
    setIsAnswerRevealed(true);
    recordInteraction('question_answered', { isCorrect });

    // Save auto-draft progress
    await saveQuizSessionProgress({
      deckId,
      studentId: DEMO_STUDENT_ID,
      currentQuestionIndex: currentIndex,
      answersState: updatedAnswers,
    });
  };

  const handleNextOrFinish = async () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setCurrentSelectedOption(null);
      setOneWordInput('');
      setIsAnswerRevealed(false);
    } else {
      // Completed all questions in the cumulative quiz!
      setIsLoading(true);
      const results: QuizQuestionResult[] = questions.map((q) => {
        const ans = answersState[q.id];
        return {
          questionId: q.id,
          conceptTags: q.concept_tags || [],
          isCorrect: ans ? ans.isCorrect : false,
          selectedAnswer: ans ? ans.selectedAnswer : '',
          correctAnswer: q.correct_answer,
          cognitiveLevel: q.cognitive_level,
        };
      });

      const summary = await completeIntegrationQuizSession({
        studentId: DEMO_STUDENT_ID,
        chapterId,
        deckId,
        targetSequenceOrderN: targetOrder,
        results,
      });

      setQuizSummary(summary);
      setIsQuizCompleted(true);
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.secondary} />
      </SafeAreaView>
    );
  }

  if (questions.length === 0) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="close" size={24} color={Colors.light.textPrimary} />
          </Pressable>
          <View style={{ flex: 1, marginHorizontal: Spacing.sm }}>
            <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
              STAGE 2 MILESTONE • CUMULATIVE INTEGRATION
            </ThemedText>
            <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
              {deckTitle || 'Integration Quiz'}
            </ThemedText>
          </View>
        </View>
        <View style={{ flex: 1, padding: Spacing.xl, justifyContent: 'center', alignItems: 'center' }}>
          <Card style={{ padding: Spacing.xl, alignItems: 'center', width: '100%', maxWidth: 440 }}>
            <Ionicons name="checkmark-done-circle" size={54} color={Colors.light.success} />
            <ThemedText variant="screenTitle" style={{ marginTop: Spacing.md, textAlign: 'center' }}>
              Auto-Unlocked! 🎉
            </ThemedText>
            <ThemedText
              variant="body"
              color={Colors.light.textSecondary}
              style={{ textAlign: 'center', marginTop: Spacing.xs, lineHeight: 22 }}
            >
              No integration questions added yet — Auto-Unlocked. You may proceed directly to the next concept.
            </ThemedText>
            <Button
              title="Continue to Next Concept →"
              variant="primary"
              size="lg"
              style={{ width: '100%', marginTop: Spacing.xl }}
              onPress={async () => {
                await markUnitCompleted(DEMO_STUDENT_ID, DEFAULT_CHAPTER_ID, 'cumul-milestone-2');
                router.replace('/(student)/curriculum' as any);
              }}
            />
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  const progressPct = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handlePauseAndExit} style={styles.closeBtn}>
          <Ionicons name="close" size={24} color={Colors.light.textPrimary} />
        </Pressable>

        <View style={{ flex: 1, marginHorizontal: Spacing.sm }}>
          <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
            STAGE 2 MILESTONE • CUMULATIVE INTEGRATION
          </ThemedText>
          <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} numberOfLines={1}>
            {deckTitle}
          </ThemedText>
        </View>

        <View style={styles.counterPill}>
          <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
            {currentIndex + 1}/{questions.length}
          </ThemedText>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarTrack}>
        <View style={[styles.progressBarFill, { width: `${progressPct}%` }]} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {!isQuizCompleted && currentQ ? (
          <View>
            {/* Integrated Concepts Badge Row */}
            <View style={styles.conceptsBadgeRow}>
              <CognitiveLevelBadge level={currentQ.cognitive_level as 1 | 2 | 3 | 4 | 5} />
              <View style={styles.integratedPill}>
                <Ionicons name="git-merge-outline" size={14} color={Colors.light.secondary} style={{ marginRight: 4 }} />
                <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '600' }}>
                  Integrates: {currentQ.concept_tags.join(' + ')}
                </ThemedText>
              </View>
            </View>

            {/* Question Card */}
            <Card style={styles.questionCard}>
              <ThemedText variant="questionPrompt" color={Colors.light.textPrimary} style={{ lineHeight: 26 }}>
                {currentQ.prompt_text}
              </ThemedText>

              {/* MCQ Options */}
              {currentQ.question_type === 'mcq' && currentQ.options_json && (
                <View style={styles.optionsList}>
                  {currentQ.options_json.map((opt, i) => {
                    const isSelected = currentSelectedOption === opt.id || currentSelectedOption === opt.text;
                    const isCorrect = opt.id === currentQ.correct_answer || opt.text === currentQ.correct_answer;

                    return (
                      <Pressable
                        key={opt.id}
                        disabled={isAnswerRevealed}
                        onPress={() => handleSelectOption(opt.id)}
                        style={[
                          styles.optionItem,
                          isSelected && styles.optionItemSelected,
                          isAnswerRevealed && isCorrect && styles.optionItemCorrect,
                          isAnswerRevealed && isSelected && !isCorrect && styles.optionItemWrong,
                        ]}
                      >
                        <View style={styles.optionLetterBox}>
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

              {/* One Word Input */}
              {currentQ.question_type === 'one_word' && (
                <View style={styles.oneWordContainer}>
                  <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginBottom: 4 }}>
                    Type exact value or scientific term:
                  </ThemedText>
                  <TextInput
                    style={[styles.oneWordInput, isAnswerRevealed && { backgroundColor: Colors.light.surfaceMuted }]}
                    placeholder="Enter answer..."
                    value={oneWordInput}
                    onChangeText={setOneWordInput}
                    editable={!isAnswerRevealed}
                  />
                </View>
              )}

              {/* Revealed Explanation & Error Diagnosis */}
              {isAnswerRevealed && (
                <View style={styles.explanationBox}>
                  <View style={styles.resultBannerRow}>
                    <Ionicons
                      name={answersState[currentQ.id]?.isCorrect ? 'checkmark-circle' : 'alert-circle'}
                      size={20}
                      color={answersState[currentQ.id]?.isCorrect ? Colors.light.success : Colors.light.error}
                      style={{ marginRight: 6 }}
                    />
                    <ThemedText
                      variant="bodySemiBold"
                      color={answersState[currentQ.id]?.isCorrect ? Colors.light.success : Colors.light.error}
                    >
                      {answersState[currentQ.id]?.isCorrect ? 'Correct!' : 'Incorrect'}
                    </ThemedText>
                  </View>

                  {/* Path 1: Deterministic Misconception Box ($0 AI Cost) */}
                  {!answersState[currentQ.id]?.isCorrect && (() => {
                    const selectedOpt = currentQ.question_type === 'mcq' && currentQ.options_json
                      ? currentQ.options_json.find((o) => o.id === currentSelectedOption || o.text === currentSelectedOption)
                      : null;
                    if (!selectedOpt?.misconception_note && !selectedOpt?.linked_concept_id) return null;

                    return (
                      <View style={styles.misconceptionBox}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                          <Ionicons name="warning-outline" size={16} color={Colors.light.error} style={{ marginRight: 6 }} />
                          <ThemedText variant="caption" color={Colors.light.error} style={{ fontWeight: '700' }}>
                            Pinpointed Gap:
                          </ThemedText>
                        </View>
                        <ThemedText variant="body" color={Colors.light.textPrimary} style={{ lineHeight: 20 }}>
                          {selectedOpt?.misconception_note || 'Concept gap identified from your selected option.'}
                        </ThemedText>
                        {selectedOpt?.linked_concept_id && (
                          <View style={{ marginTop: Spacing.sm }}>
                            <Button
                              title="🎯 Explore Weak Concept"
                              variant="secondary"
                              size="sm"
                              onPress={() => {
                                router.push(`/(student)/concept/${selectedOpt.linked_concept_id}` as any);
                              }}
                            />
                          </View>
                        )}
                      </View>
                    );
                  })()}

                  {/* Path 2: Opt-In "Help me understand my mistake" AI Reasoning Diagnosis */}
                  {!answersState[currentQ.id]?.isCorrect && (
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

                  <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: 4, lineHeight: 22 }}>
                    {currentQ.explanation}
                  </ThemedText>
                </View>
              )}
            </Card>

            {/* Actions */}
            {!isAnswerRevealed ? (
              <Button
                title="Verify Answer"
                variant="primary"
                size="lg"
                disabled={currentQ.question_type === 'mcq' ? !currentSelectedOption : !oneWordInput.trim()}
                onPress={handleVerifyAnswer}
                style={{ marginTop: Spacing.lg }}
              />
            ) : (
              <Button
                title={currentIndex < questions.length - 1 ? 'Next Question →' : 'Finish Integration Quiz 🎉'}
                variant="primary"
                size="lg"
                onPress={handleNextOrFinish}
                style={{ marginTop: Spacing.lg }}
              />
            )}
          </View>
        ) : (
          /* Completion Summary */
          <Card style={styles.completionCard}>
            <Ionicons
              name={quizSummary?.passed ? 'ribbon' : 'refresh-circle'}
              size={56}
              color={quizSummary?.passed ? Colors.light.secondary : Colors.light.warning}
            />
            <ThemedText variant="screenTitle" style={{ marginTop: Spacing.md, textAlign: 'center' }}>
              {quizSummary?.passed ? 'Cumulative Milestone Passed! 🎓' : 'Good Effort! Keep Reviewing'}
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary} style={{ textAlign: 'center', marginTop: 4 }}>
              {quizSummary?.passed
                ? `You successfully integrated Concepts 1 through ${targetOrder}! The next chapter concepts are now unlocked.`
                : 'Some multi-concept questions were missed and have been automatically added to your Review Deck.'}
            </ThemedText>

            <View style={styles.scoreBox}>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700' }}>
                INTEGRATION SCORE:
              </ThemedText>
              <ThemedText variant="screenTitle" color={Colors.light.primary} style={{ marginTop: 2 }}>
                {quizSummary?.scorePct}%
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: 2 }}>
                {quizSummary?.correctCount} of {quizSummary?.totalQuestions} correct
              </ThemedText>
            </View>

            {quizSummary && quizSummary.missedQuestionsCount > 0 && (
              <View style={styles.reviewQueueNotice}>
                <Ionicons name="refresh-outline" size={18} color={Colors.light.warning} style={{ marginRight: 6 }} />
                <ThemedText variant="caption" color={Colors.light.warning} style={{ flex: 1, fontWeight: '600' }}>
                  {quizSummary.missedQuestionsCount} missed question(s) enqueued into Review Deck (3-consecutive-correct rule).
                </ThemedText>
              </View>
            )}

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

      {/* Mistake Reasoning Diagnosis Sheet */}
      {currentQ && (
        <MistakeReasoningSheet
          visible={isMistakeSheetVisible}
          onClose={() => setIsMistakeSheetVisible(false)}
          question={{
            id: currentQ.id,
            prompt_text: currentQ.prompt_text,
            correct_answer: currentQ.correct_answer,
            explanation: currentQ.explanation,
            rubric_criteria: (currentQ as any).rubric_criteria,
            linked_concepts: (currentQ as any).linked_concepts,
          }}
          selectedWrongOptionText={
            (currentQ.question_type === 'mcq' && currentQ.options_json
              ? currentQ.options_json.find((o) => o.id === currentSelectedOption || o.text === currentSelectedOption)?.text
              : oneWordInput) || currentSelectedOption || undefined
          }
          onNavigateToConcept={(conceptId) => {
            setIsMistakeSheetVisible(false);
            router.push(`/(student)/concept/${conceptId}` as any);
          }}
        />
      )}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.light.card,
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  counterPill: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: Colors.light.border,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.light.secondary,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  conceptsBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  integratedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  questionCard: {
    padding: Spacing.md,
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
  optionLetterBox: {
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
  explanationBox: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.sm,
  },
  resultBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  completionCard: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  scoreBox: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.light.secondaryLight,
    borderRadius: Radii.md,
    alignItems: 'center',
    width: '100%',
  },
  reviewQueueNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.warningBg,
    padding: Spacing.md,
    borderRadius: Radii.md,
    marginTop: Spacing.md,
    width: '100%',
  },
});
