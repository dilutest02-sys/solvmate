import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';
import { CognitiveLevelBadge, CognitiveLevel } from '@/components/learning/CognitiveLevelBadge';
import { Question } from '@/types/database';
import { useRouter } from 'expo-router';
import {
  evaluateMcqAnswer,
  evaluateOneWordAnswer,
  EvaluationResult,
  McqOption,
} from '@/lib/evaluation/deterministic-evaluator';
import { MistakeReasoningSheet } from '@/components/learning/MistakeReasoningSheet';
import { useStudySessionContext } from '@/contexts/StudySessionContext';

export interface SingleQuestionAttempt {
  questionId: string;
  isCorrect: boolean;
  selectedAnswer: string;
  correctAnswer: string;
  misconceptionNote?: string | null;
}

export interface SingleQuestionQuizResult {
  score: number;
  totalQuestions: number;
  passed: boolean;
  attempts: SingleQuestionAttempt[];
}

export interface SingleQuestionStageProps {
  questions: Question[];
  onCompleteQuiz: (results: SingleQuestionQuizResult) => void;
  showFsrsRatings?: boolean;
}

export function SingleQuestionStage({
  questions,
  onCompleteQuiz,
  showFsrsRatings = false,
}: SingleQuestionStageProps) {
  const router = useRouter();
  const { recordInteraction } = useStudySessionContext();
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [oneWordInput, setOneWordInput] = useState<string>('');
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [attempts, setAttempts] = useState<SingleQuestionAttempt[]>([]);
  const [isQuizComplete, setIsQuizComplete] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [isMistakeSheetVisible, setIsMistakeSheetVisible] = useState<boolean>(false);

  const totalQuestions = questions && questions.length > 0 ? questions.length : 1;
  const currentQuestion: Question | undefined = questions[currentIdx];

  // Parse MCQ options
  const parsedOptions: McqOption[] = React.useMemo(() => {
    if (!currentQuestion || currentQuestion.question_type !== 'mcq') return [];
    const raw = currentQuestion.options_json;
    if (Array.isArray(raw)) {
      return raw.map((item, idx) => {
        if (typeof item === 'string') {
          return {
            id: `opt-${idx + 1}`,
            text: item,
          };
        }
        if (item && typeof item === 'object') {
          const opt = item as Record<string, unknown>;
          return {
            id: String(opt.id || `opt-${idx + 1}`),
            text: String(opt.text || ''),
            linked_concept_id: opt.linked_concept_id ? String(opt.linked_concept_id) : undefined,
            misconception_note: opt.misconception_note ? String(opt.misconception_note) : undefined,
          };
        }
        return {
          id: `opt-${idx + 1}`,
          text: String(item),
        };
      });
    }
    return [];
  }, [currentQuestion]);

  if (!currentQuestion) {
    return (
      <Card style={styles.emptyCard}>
        <ThemedText variant="body" color={Colors.light.textSecondary}>
          No practice questions available for this stage.
        </ThemedText>
        <Button
          title="Complete Practice Stage →"
          variant="primary"
          style={{ marginTop: Spacing.md }}
          onPress={() =>
            onCompleteQuiz({
              score: 0,
              totalQuestions: 0,
              passed: true,
              attempts: [],
            })
          }
        />
      </Card>
    );
  }

  const isMcq = currentQuestion.question_type === 'mcq';
  const hasSelectedAnswer = isMcq ? Boolean(selectedOption) : Boolean(oneWordInput.trim());

  const handleCheckAnswer = () => {
    if (!hasSelectedAnswer || isAnswerChecked) return;

    let evalRes: EvaluationResult;
    let studentAnsText = '';

    if (isMcq && selectedOption) {
      evalRes = evaluateMcqAnswer(
        {
          question_type: 'mcq',
          correct_answer: currentQuestion.correct_answer,
          options_json: parsedOptions,
          explanation: currentQuestion.explanation,
          diagnostic_followup_json: currentQuestion.diagnostic_followup_json,
        },
        selectedOption
      );
      studentAnsText = selectedOption;
    } else {
      evalRes = evaluateOneWordAnswer(
        {
          question_type: 'one_word',
          correct_answer: currentQuestion.correct_answer,
          accepted_variations: currentQuestion.accepted_variations || [],
          explanation: currentQuestion.explanation,
        },
        oneWordInput
      );
      studentAnsText = oneWordInput.trim();
    }

    setEvaluationResult(evalRes);
    setIsAnswerChecked(true);

    const newAttempt: SingleQuestionAttempt = {
      questionId: currentQuestion.id,
      isCorrect: evalRes.isCorrect,
      selectedAnswer: studentAnsText,
      correctAnswer: currentQuestion.correct_answer,
      misconceptionNote: evalRes.misconceptionNote,
    };

    setAttempts((prev) => [...prev, newAttempt]);
    recordInteraction('question_answered', { isCorrect: evalRes.isCorrect });
    if (evalRes.isCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  const handleContinue = () => {
    if (currentIdx < totalQuestions - 1) {
      // Advance to next question
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setOneWordInput('');
      setEvaluationResult(null);
      setIsAnswerChecked(false);
      setShowHint(false);
    } else {
      // Complete Quiz
      setIsQuizComplete(true);
      onCompleteQuiz({
        score,
        totalQuestions,
        passed: score / totalQuestions >= 0.7,
        attempts,
      });
    }
  };

  if (isQuizComplete) {
    const passed = score / totalQuestions >= 0.7;
    return (
      <View style={styles.quizSummaryContainer}>
        <Card style={styles.summaryCard}>
          <View
            style={[
              styles.summaryIconBadge,
              passed ? styles.summaryIconBadgeSuccess : styles.summaryIconBadgeWarning,
            ]}
          >
            <Ionicons
              name={passed ? 'trophy' : 'refresh-circle'}
              size={36}
              color={passed ? Colors.light.success : Colors.light.warning}
            />
          </View>

          <ThemedText variant="screenTitle" color={Colors.light.textPrimary} style={{ textAlign: 'center', marginTop: Spacing.sm }}>
            {passed ? 'Practice Completed!' : 'Practice Needs Review'}
          </ThemedText>

          <ThemedText variant="body" color={Colors.light.textSecondary} style={{ textAlign: 'center', marginTop: Spacing.xs }}>
            You scored {score} out of {totalQuestions} ({Math.round((score / totalQuestions) * 100)}%)
          </ThemedText>

          <View style={styles.summaryStatsRow}>
            <View style={styles.summaryStatItem}>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700' }}>
                ACCURACY
              </ThemedText>
              <ThemedText variant="sectionHeader" color={passed ? Colors.light.success : Colors.light.warning}>
                {Math.round((score / totalQuestions) * 100)}%
              </ThemedText>
            </View>
            <View style={styles.summaryStatDivider} />
            <View style={styles.summaryStatItem}>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700' }}>
                QUESTIONS
              </ThemedText>
              <ThemedText variant="sectionHeader" color={Colors.light.primary}>
                {totalQuestions}
              </ThemedText>
            </View>
          </View>

          <Button
            title="Finish & Save Progress ✓"
            variant="primary"
            size="lg"
            style={{ width: '100%', marginTop: Spacing.lg }}
            onPress={() =>
              onCompleteQuiz({
                score,
                totalQuestions,
                passed,
                attempts,
              })
            }
          />
        </Card>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      {/* Top Segmented Progress Header */}
      <View style={styles.headerBar}>
        <View style={styles.headerInfoRow}>
          <View style={styles.questionCounterPill}>
            <Ionicons name="help-circle-outline" size={14} color={Colors.light.primary} style={{ marginRight: 4 }} />
            <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
              Question {currentIdx + 1} of {totalQuestions}
            </ThemedText>
          </View>

          <View style={styles.scorePill}>
            <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '600' }}>
              Score: {score}/{currentIdx + (isAnswerChecked && evaluationResult?.isCorrect ? 1 : 0)}
            </ThemedText>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${((currentIdx + 1) / totalQuestions) * 100}%` },
            ]}
          />
        </View>
      </View>

      {/* Question Content Body */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.questionCard}>
          {/* Badges Row */}
          <View style={styles.badgesRow}>
            <CognitiveLevelBadge
              level={((currentQuestion.cognitive_level || 1) as CognitiveLevel)}
              compact={false}
            />
            <View style={styles.typeBadge}>
              <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700', fontSize: 11 }}>
                {isMcq ? 'MULTIPLE CHOICE' : 'ONE-WORD / NUMERICAL'}
              </ThemedText>
            </View>
          </View>

          {/* Prompt Text */}
          <ThemedText
            variant="questionPrompt"
            color={Colors.light.textPrimary}
            style={styles.promptText}
          >
            {currentQuestion.prompt_text}
          </ThemedText>

          {/* Hint Trigger */}
          {currentQuestion.hints && currentQuestion.hints.length > 0 && !isAnswerChecked && (
            <View style={{ marginBottom: Spacing.md }}>
              {!showHint ? (
                <Pressable
                  onPress={() => setShowHint(true)}
                  style={styles.hintTriggerBtn}
                >
                  <Ionicons name="bulb-outline" size={16} color={Colors.light.secondary} style={{ marginRight: 6 }} />
                  <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '600' }}>
                    💡 Need a hint?
                  </ThemedText>
                </Pressable>
              ) : (
                <View style={styles.hintCard}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                    <Ionicons name="bulb" size={16} color={Colors.light.secondary} style={{ marginRight: 4 }} />
                    <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
                      GUIDED HINT
                    </ThemedText>
                  </View>
                  <ThemedText variant="body" color={Colors.light.textSecondary}>
                    {currentQuestion.hints[0]}
                  </ThemedText>
                </View>
              )}
            </View>
          )}

          {/* MCQ Option Cards */}
          {isMcq && (
            <View style={styles.optionsList}>
              {parsedOptions.map((opt, i) => {
                const isSelected = selectedOption === opt.text || selectedOption === opt.id;
                const isEvaluated = isAnswerChecked;
                const isCorrectOption =
                  opt.text.toLowerCase() === currentQuestion.correct_answer.toLowerCase() ||
                  opt.id.toLowerCase() === currentQuestion.correct_answer.toLowerCase();

                return (
                  <Pressable
                    key={opt.id}
                    disabled={isAnswerChecked}
                    onPress={() => setSelectedOption(opt.text)}
                    style={[
                      styles.optionCard,
                      isSelected && !isEvaluated && styles.optionCardSelected,
                      isEvaluated && isCorrectOption && styles.optionCardCorrect,
                      isEvaluated && isSelected && !isCorrectOption && styles.optionCardWrong,
                    ]}
                  >
                    <View
                      style={[
                        styles.optionLetterBox,
                        isSelected && !isEvaluated && styles.optionLetterBoxSelected,
                        isEvaluated && isCorrectOption && styles.optionLetterBoxCorrect,
                        isEvaluated && isSelected && !isCorrectOption && styles.optionLetterBoxWrong,
                      ]}
                    >
                      <ThemedText
                        variant="caption"
                        color={
                          isSelected || (isEvaluated && isCorrectOption)
                            ? Colors.light.textInverse
                            : Colors.light.textPrimary
                        }
                        style={{ fontWeight: '700' }}
                      >
                        {String.fromCharCode(65 + i)}
                      </ThemedText>
                    </View>
                    <ThemedText
                      variant="body"
                      color={Colors.light.textPrimary}
                      style={{ flex: 1, lineHeight: 22 }}
                    >
                      {opt.text}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          )}

          {/* One-Word / Numerical Input */}
          {!isMcq && (
            <View style={styles.oneWordInputContainer}>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginBottom: Spacing.xs, fontWeight: '600' }}>
                ENTER YOUR ANSWER:
              </ThemedText>
              <TextInput
                editable={!isAnswerChecked}
                style={[
                  styles.oneWordInput,
                  isAnswerChecked &&
                    (evaluationResult?.isCorrect ? styles.inputCorrect : styles.inputWrong),
                ]}
                placeholder="Type numerical value or exact formula..."
                placeholderTextColor={Colors.light.textSubdued}
                value={oneWordInput}
                onChangeText={setOneWordInput}
                autoCapitalize="none"
              />
            </View>
          )}

          {/* Check Answer Button (only visible before evaluation) */}
          {!isAnswerChecked && (
            <View style={{ marginTop: Spacing.xl }}>
              <Button
                title="Check Answer"
                variant="primary"
                size="lg"
                disabled={!hasSelectedAnswer}
                onPress={handleCheckAnswer}
                style={{ width: '100%' }}
              />
            </View>
          )}
        </Card>
      </ScrollView>

      {/* ============================================================= */}
      {/* DUOLINGO-STYLE SLIDE-UP FEEDBACK SHEET */}
      {/* ============================================================= */}
      {isAnswerChecked && evaluationResult && (
        <View
          style={[
            styles.feedbackSheet,
            evaluationResult.isCorrect ? styles.feedbackSheetCorrect : styles.feedbackSheetWrong,
          ]}
        >
          <View style={styles.feedbackHeaderRow}>
            <Ionicons
              name={evaluationResult.isCorrect ? 'checkmark-circle' : 'close-circle'}
              size={24}
              color={evaluationResult.isCorrect ? Colors.light.success : Colors.light.error}
              style={{ marginRight: Spacing.sm }}
            />
            <ThemedText
              variant="sectionHeader"
              color={evaluationResult.isCorrect ? Colors.light.success : Colors.light.error}
            >
              {evaluationResult.isCorrect ? 'Spot on!' : "Not quite — here's why:"}
            </ThemedText>
          </View>

          {/* Path 1: Deterministic Misconception Box ($0 AI Cost) */}
          {!evaluationResult.isCorrect &&
            (evaluationResult.misconceptionNote ||
              evaluationResult.linkedMisconceptionConceptId ||
              parsedOptions.find((o) => o.text === selectedOption || o.id === selectedOption)?.linked_concept_id) && (
              <View style={styles.misconceptionBox}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                  <Ionicons name="warning-outline" size={16} color={Colors.light.error} style={{ marginRight: 6 }} />
                  <ThemedText variant="caption" color={Colors.light.error} style={{ fontWeight: '700' }}>
                    Pinpointed Gap:
                  </ThemedText>
                </View>
                <ThemedText variant="body" color={Colors.light.textPrimary} style={{ lineHeight: 20 }}>
                  {evaluationResult.misconceptionNote || 'Concept gap identified from your selected option.'}
                </ThemedText>
                {(evaluationResult.linkedMisconceptionConceptId ||
                  parsedOptions.find((o) => o.text === selectedOption || o.id === selectedOption)?.linked_concept_id) && (
                  <View style={{ marginTop: Spacing.sm }}>
                    <Button
                      title="🎯 Explore Weak Concept"
                      variant="secondary"
                      size="sm"
                      onPress={() => {
                        const targetConcept =
                          evaluationResult.linkedMisconceptionConceptId ||
                          parsedOptions.find((o) => o.text === selectedOption || o.id === selectedOption)?.linked_concept_id;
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
          {!evaluationResult.isCorrect && (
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

          {/* Explanation Text */}
          <ThemedText variant="body" color={Colors.light.textPrimary} style={styles.feedbackExplanation}>
            {currentQuestion.explanation ||
              `The correct answer is "${currentQuestion.correct_answer}".`}
          </ThemedText>

          {/* Optional FSRS Rating Info */}
          {showFsrsRatings && (
            <View style={styles.fsrsInfoRow}>
              <Ionicons name="time-outline" size={14} color={Colors.light.secondary} style={{ marginRight: 4 }} />
              <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '600' }}>
                {evaluationResult.isCorrect ? 'Next Spaced Review: +3 Days' : 'Added to Active Review Queue'}
              </ThemedText>
            </View>
          )}

          {/* Continue Action */}
          <Button
            title={currentIdx < totalQuestions - 1 ? 'Continue →' : 'Complete Practice Quiz →'}
            variant={evaluationResult.isCorrect ? 'secondary' : 'primary'}
            size="lg"
            onPress={handleContinue}
            style={{ width: '100%', marginTop: Spacing.sm }}
          />
        </View>
      )}

      {/* Mistake Reasoning Diagnosis Modal Sheet */}
      {currentQuestion && (
        <MistakeReasoningSheet
          visible={isMistakeSheetVisible}
          onClose={() => setIsMistakeSheetVisible(false)}
          question={currentQuestion as any}
          selectedWrongOptionText={selectedOption || undefined}
          onNavigateToConcept={(conceptId) => router.push(`/(student)/concept/${conceptId}` as any)}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  headerBar: {
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  headerInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  questionCounterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  scorePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  progressBarTrack: {
    height: 4,
    backgroundColor: Colors.light.border,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.light.primary,
    borderRadius: 2,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: 160,
  },
  questionCard: {
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    padding: Spacing.lg,
    ...Shadows.md,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  typeBadge: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.sm,
  },
  promptText: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 26,
    marginBottom: Spacing.lg,
  },
  emptyCard: {
    margin: Spacing.lg,
    padding: Spacing.xl,
    alignItems: 'center',
  },

  // Hints
  hintTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  hintCard: {
    backgroundColor: Colors.light.secondaryLight,
    borderRadius: Radii.sm,
    padding: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.secondary,
  },

  // MCQ Options
  optionsList: {
    gap: Spacing.sm,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  optionCardSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  optionCardCorrect: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  optionCardWrong: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
  },
  optionLetterBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.light.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  optionLetterBoxSelected: {
    backgroundColor: Colors.light.primary,
  },
  optionLetterBoxCorrect: {
    backgroundColor: Colors.light.success,
  },
  optionLetterBoxWrong: {
    backgroundColor: Colors.light.error,
  },

  // One Word Input
  oneWordInputContainer: {
    marginTop: Spacing.sm,
  },
  oneWordInput: {
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    borderRadius: Radii.md,
    padding: Spacing.md,
    fontSize: 16,
    color: Colors.light.textPrimary,
  },
  inputCorrect: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  inputWrong: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
  },

  // Duolingo-Style Feedback Sheet
  feedbackSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: Radii.lg,
    borderTopRightRadius: Radii.lg,
    padding: Spacing.lg,
    borderTopWidth: 2,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    ...Shadows.lg,
  },
  feedbackSheetCorrect: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  feedbackSheetWrong: {
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
  },
  feedbackHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  misconceptionBox: {
    backgroundColor: Colors.light.errorBg,
    borderRadius: Radii.sm,
    padding: Spacing.sm,
    marginVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.light.error,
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
  feedbackExplanation: {
    lineHeight: 22,
    marginVertical: Spacing.xs,
  },
  fsrsInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.xs,
  },

  // Summary
  quizSummaryContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.light.background,
  },
  summaryCard: {
    width: '100%',
    maxWidth: 480,
    alignItems: 'center',
    padding: Spacing.xl,
    borderRadius: Radii.lg,
    ...Shadows.md,
  },
  summaryIconBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryIconBadgeSuccess: {
    backgroundColor: Colors.light.successBg,
  },
  summaryIconBadgeWarning: {
    backgroundColor: Colors.light.warningBg,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    paddingVertical: Spacing.md,
    marginTop: Spacing.lg,
  },
  summaryStatItem: {
    alignItems: 'center',
  },
  summaryStatDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.light.borderStrong,
  },
});
