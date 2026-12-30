import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAuth as useClerkAuth } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { submitStudentLessonCheck } from '@/lib/courses/api-client';
import type {
  StudentQuestionGradeResult,
  StudentQuestionPrompt,
  SubmitLessonCheckResult,
} from '@/lib/courses/contracts';
import { IdentityApiError } from '@/lib/identity/errors';

export interface LessonQuizCardProps {
  lessonId: string;
  questions: StudentQuestionPrompt[];
  requiresQuizPass: boolean;
  onGraded: (result: SubmitLessonCheckResult) => void;
}

export function LessonQuizCard({
  lessonId,
  questions,
  requiresQuizPass,
  onGraded,
}: LessonQuizCardProps) {
  const { getToken } = useClerkAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  const [selected, setSelected] = useState<Record<string, string>>({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [gradeResponse, setGradeResponse] = useState<SubmitLessonCheckResult | null>(null);

  const allAnswered =
    questions.length > 0 && questions.every((q) => Boolean(selected[q.id]));

  const resultByQuestion = new Map<string, StudentQuestionGradeResult>(
    (gradeResponse?.results ?? []).map((item) => [item.questionId, item])
  );

  const handleSubmit = async () => {
    if (!allAnswered || submitting) return;
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      const result = await submitStudentLessonCheck(token, lessonId, {
        kind: 'quiz_submit',
        answers: questions.map((q) => ({
          questionId: q.id,
          selectedOptionId: selected[q.id],
        })),
      });
      setGradeResponse(result);
      onGraded(result);
    } catch (caught) {
      setErrorMessage(
        caught instanceof IdentityApiError ? caught.message : 'Could not submit your check.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Ionicons name="checkmark-done-circle-outline" size={20} color={Colors.light.primary} />
          <ThemedText variant="sectionHeader">Quick check</ThemedText>
        </View>
        <ThemedText variant="caption" style={styles.subdued}>
          {requiresQuizPass
            ? 'Score 70% or higher to complete this lesson and unlock the next one.'
            : 'Test your understanding with instant server-graded feedback.'}
        </ThemedText>
      </View>

      {questions.map((question, qIndex) => {
        const current = selected[question.id];
        const graded = resultByQuestion.get(question.id);
        const hintOpen = Boolean(openHints[question.id]);

        return (
          <View key={question.id} style={styles.questionBox}>
            <View style={styles.questionTop}>
              <ThemedText variant="bodySemiBold" style={styles.questionPrompt}>
                {qIndex + 1}. {question.prompt}
              </ThemedText>
              {graded ? (
                <View
                  style={[
                    styles.resultPill,
                    {
                      backgroundColor: graded.isCorrect
                        ? Colors.light.successBg
                        : Colors.light.errorBg,
                    },
                  ]}
                >
                  <Ionicons
                    name={graded.isCorrect ? 'checkmark-circle' : 'close-circle'}
                    size={14}
                    color={graded.isCorrect ? Colors.light.success : Colors.light.error}
                  />
                  <ThemedText
                    variant="caption"
                    style={{
                      color: graded.isCorrect ? Colors.light.success : Colors.light.error,
                      fontWeight: '700',
                    }}
                  >
                    {graded.isCorrect ? 'Correct' : 'Incorrect'}
                  </ThemedText>
                </View>
              ) : null}
            </View>

            <View style={styles.optionsList}>
              {question.options.map((opt) => {
                const isSelected = current === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      setSelected((prev) => ({ ...prev, [question.id]: opt.id }));
                      setGradeResponse(null);
                    }}
                    style={[styles.optionPill, isSelected && styles.optionPillSelected]}
                  >
                    <Ionicons
                      name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                      size={18}
                      color={isSelected ? Colors.light.primary : Colors.light.textSubdued}
                    />
                    <ThemedText
                      variant="body"
                      style={isSelected ? styles.optionLabelSelected : styles.optionLabel}
                    >
                      {opt.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            {question.hint ? (
              <View style={styles.hintWrap}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    setOpenHints((prev) => ({ ...prev, [question.id]: !prev[question.id] }))
                  }
                  style={styles.hintToggle}
                >
                  <Ionicons name="bulb-outline" size={14} color={Colors.light.warning} />
                  <ThemedText variant="caption" style={styles.hintToggleText}>
                    {hintOpen ? 'Hide hint' : 'Need a hint?'}
                  </ThemedText>
                </Pressable>
                {hintOpen ? (
                  <ThemedText variant="caption" style={styles.hintText}>
                    {question.hint}
                  </ThemedText>
                ) : null}
              </View>
            ) : null}

            {graded?.explanation ? (
              <View style={styles.explanationBox}>
                <ThemedText variant="caption" style={styles.explanationText}>
                  {graded.explanation}
                </ThemedText>
              </View>
            ) : null}
          </View>
        );
      })}

      {gradeResponse ? (
        <View
          style={[
            styles.scoreBanner,
            {
              backgroundColor: gradeResponse.passed
                ? Colors.light.successBg
                : Colors.light.warningBg,
            },
          ]}
        >
          <Ionicons
            name={gradeResponse.passed ? 'trophy' : 'refresh-circle'}
            size={20}
            color={gradeResponse.passed ? Colors.light.success : Colors.light.warning}
          />
          <ThemedText
            variant="bodySemiBold"
            style={{
              color: gradeResponse.passed ? Colors.light.success : Colors.light.warning,
              flex: 1,
            }}
          >
            {gradeResponse.passed
              ? `Passed with ${gradeResponse.scorePct}%!`
              : `Scored ${gradeResponse.scorePct}%. Review the feedback above and try again.`}
          </ThemedText>
        </View>
      ) : null}

      {errorMessage ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={16} color={Colors.light.error} />
          <ThemedText variant="caption" style={styles.errorText}>
            {errorMessage}
          </ThemedText>
        </View>
      ) : null}

      <Button
        title={
          submitting
            ? 'Grading check…'
            : gradeResponse && !gradeResponse.passed
              ? 'Try Again'
              : 'Submit Check'
        }
        variant="primary"
        loading={submitting}
        disabled={!allAnswered || submitting}
        onPress={() => void handleSubmit()}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.md },
  header: { gap: 2 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  subdued: { color: Colors.light.textSecondary },
  questionBox: {
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.surfaceMuted,
  },
  questionTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  questionPrompt: { flex: 1, color: Colors.light.textPrimary },
  resultPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  optionsList: { gap: Spacing.xs },
  optionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: 44,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  optionPillSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  optionLabel: { color: Colors.light.textPrimary, flex: 1 },
  optionLabelSelected: { color: Colors.light.primary, fontWeight: '600', flex: 1 },
  hintWrap: { gap: Spacing.xs },
  hintToggle: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  hintToggleText: { color: Colors.light.warning, fontWeight: '600' },
  hintText: {
    color: Colors.light.textSecondary,
    backgroundColor: Colors.light.warningBg,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
  },
  explanationBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.card,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.secondary,
  },
  explanationText: { color: Colors.light.textSecondary },
  scoreBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radii.sm,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.errorBg,
  },
  errorText: { color: Colors.light.error, flex: 1 },
});
