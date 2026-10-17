import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { STARTER_V01_DECK, StarterQuestion } from '@/constants/starter-v01-deck';
import {
  EvaluationResult,
  evaluateMcqAnswer,
  evaluateOneWordAnswer,
} from '@/lib/evaluation/deterministic-evaluator';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ThemedText } from '@/components/ui/ThemedText';
import { CognitiveLevelBadge } from '@/components/learning/CognitiveLevelBadge';

interface AnswerRecord {
  questionId: string;
  isCorrect: boolean;
  userAnswer: string;
  correctAnswer: string;
}

export default function StudySessionRunner() {
  const router = useRouter();
  const deck = STARTER_V01_DECK;
  const total = deck.questions.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [oneWordInput, setOneWordInput] = useState('');
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [results, setResults] = useState<AnswerRecord[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentQ: StarterQuestion = deck.questions[currentIndex];

  const handleSubmitAnswer = () => {
    if (evaluation) return;

    let evalResult: EvaluationResult;

    if (currentQ.question_type === 'mcq') {
      if (!selectedOption) return;
      evalResult = evaluateMcqAnswer(currentQ, selectedOption);
    } else {
      if (!oneWordInput.trim()) return;
      evalResult = evaluateOneWordAnswer(currentQ, oneWordInput);
    }

    setEvaluation(evalResult);
    setResults((prev) => [
      ...prev,
      {
        questionId: currentQ.id,
        isCorrect: evalResult.isCorrect,
        userAnswer: evalResult.userAnswer,
        correctAnswer: evalResult.correctAnswer,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < total) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setOneWordInput('');
      setEvaluation(null);
      setShowHint(false);
      setHintIndex(0);
    } else {
      setIsCompleted(true);
    }
  };

  const scoreCount = results.filter((r) => r.isCorrect).length;
  const accuracyPct = results.length > 0 ? Math.round((scoreCount / results.length) * 100) : 0;

  // Render Completed Summary
  if (isCompleted) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.summaryHeader}>
            <ThemedText variant="screenTitle" style={styles.summaryTitle}>
              Session Complete! 🎉
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary}>
              {deck.title}
            </ThemedText>
          </View>

          {/* Score Card */}
          <Card style={styles.scoreCard}>
            <ThemedText variant="caption" color={Colors.light.textSecondary}>
              OVERALL ACCURACY
            </ThemedText>
            <ThemedText variant="screenTitle" style={styles.bigScoreText}>
              {accuracyPct}%
            </ThemedText>
            <ThemedText variant="bodySemiBold" color={Colors.light.primary}>
              {scoreCount} of {total} Questions Correct
            </ThemedText>
          </Card>

          {/* Breakdown List */}
          <ThemedText variant="sectionHeader" style={styles.breakdownHeader}>
            Question Review
          </ThemedText>

          {deck.questions.map((q, idx) => {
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
              v0.1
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
                  onPress={() => setShowHint(!showHint)}
                  style={styles.hintToggleBtn}
                />
                {showHint && (
                  <View style={styles.hintBox}>
                    <ThemedText variant="caption" color={Colors.light.warning}>
                      💡 Hint: {currentQ.hints[hintIndex]}
                    </ThemedText>
                    {currentQ.hints.length > 1 && hintIndex < currentQ.hints.length - 1 && (
                      <TouchableOpacity
                        onPress={() => setHintIndex((prev) => prev + 1)}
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

              <View style={styles.explanationBox}>
                <ThemedText variant="caption" color={Colors.light.textSecondary} style={styles.explTitle}>
                  Explanation:
                </ThemedText>
                <ThemedText variant="body" color={Colors.light.textPrimary} style={styles.explText}>
                  {currentQ.explanation}
                </ThemedText>
              </View>

              <Button
                title={currentIndex + 1 < total ? 'Next Question →' : 'View Session Summary →'}
                variant="primary"
                onPress={handleNext}
                style={styles.nextBtn}
              />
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
        description="Are you sure you want to leave? Your progress in this session will not be saved."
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
  nextBtn: {
    marginTop: Spacing.xs,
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
  returnBtn: {
    marginVertical: Spacing.md,
  },
});
