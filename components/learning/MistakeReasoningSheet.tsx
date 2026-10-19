import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import {
  evaluateAnswerWithAI,
  getRemainingDailyAiDiagnoses,
  ConceptBreakdownItem,
  EvaluateAnswerRequest,
  EvaluateAnswerResult,
  RubricCriterionInput,
  DEFAULT_DAILY_AI_DIAGNOSES_LIMIT,
} from '@/lib/evaluation/ai-evaluator-client';
import { recordConceptRubricDiagnosis } from '@/lib/api/study';

export interface EvaluableQuestion {
  id: string;
  prompt_text: string;
  question_type?: 'mcq' | 'one_word' | 'long_answer' | string;
  correct_answer?: string;
  explanation?: string;
  options_json?: any;
  rubric_criteria?: RubricCriterionInput[];
  linked_concepts?: Array<{ id: string; title: string }>;
  concept_tags?: string[];
  [key: string]: any;
}

export interface MistakeReasoningSheetProps {
  visible: boolean;
  onClose: () => void;
  question: EvaluableQuestion & {
    prompt_text: string;
    explanation?: string;
    rubric_criteria?: RubricCriterionInput[];
    linked_concepts?: Array<{ id: string; title: string }>;
  };
  selectedWrongOptionText?: string;
  onNavigateToConcept: (conceptId: string, action?: 'lesson' | 'slides' | 'practice') => void;
  onConceptDiagnosed?: (conceptId: string, scorePct: number) => void;
}

export function MistakeReasoningSheet({
  visible,
  onClose,
  question,
  selectedWrongOptionText,
  onNavigateToConcept,
  onConceptDiagnosed,
}: MistakeReasoningSheetProps) {
  const [step, setStep] = useState<'input' | 'clarifying' | 'diagnosed'>('input');
  const [studentWorking, setStudentWorking] = useState<string>('');
  const [clarificationInput, setClarificationInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [evalResult, setEvalResult] = useState<EvaluateAnswerResult | null>(null);
  const [quota, setQuota] = useState<{ usedToday: number; limit: number; remaining: number }>({
    usedToday: 0,
    limit: DEFAULT_DAILY_AI_DIAGNOSES_LIMIT,
    remaining: DEFAULT_DAILY_AI_DIAGNOSES_LIMIT,
  });

  // Reset state when opening sheet
  useEffect(() => {
    if (visible) {
      setStep('input');
      setStudentWorking('');
      setClarificationInput('');
      setErrorMessage(null);
      setEvalResult(null);
      void fetchQuota();
    }
  }, [visible, question?.id]);

  const fetchQuota = async () => {
    try {
      const q = await getRemainingDailyAiDiagnoses('demo-student');
      setQuota(q);
    } catch {
      // Keep defaults
    }
  };

  if (!visible || !question) return null;

  // Resolve rubric criteria for the evaluation
  const resolveCriteria = (): RubricCriterionInput[] => {
    if (question.rubric_criteria && question.rubric_criteria.length > 0) {
      return question.rubric_criteria;
    }
    if (question.linked_concepts && question.linked_concepts.length > 0) {
      return question.linked_concepts.map((lc) => ({
        conceptId: lc.id,
        conceptTag: lc.title,
        criterionText: `Demonstrates understanding and accurate derivation of ${lc.title}`,
        maxPoints: 10,
      }));
    }
    if (question.concept_tags && question.concept_tags.length > 0) {
      return question.concept_tags.map((tag) => ({
        conceptId: tag,
        conceptTag: tag
          .replace('concept-', '')
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' '),
        criterionText: `Applies principles of ${tag}`,
        maxPoints: 10,
      }));
    }
    return [
      {
        conceptId: null,
        conceptTag: 'Core Principles',
        criterionText: 'Applies correct physical relationships and formulas',
        maxPoints: 10,
      },
    ];
  };

  const handleDiagnose = async () => {
    if (studentWorking.trim().length < 5) {
      setErrorMessage('Please enter at least 5 characters describing your steps or formulas.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    const criteria = resolveCriteria();

    const request: EvaluateAnswerRequest = {
      questionId: question.id,
      evaluationMode: 'mistake_reasoning_diagnosis',
      promptText: question.prompt_text,
      expectedAnswer: question.correct_answer || question.explanation || '',
      studentResponseText: studentWorking.trim(),
      selectedWrongOptionText,
      isClarificationFollowup: false,
      rubricCriteria: criteria,
    };

    try {
      const result = await evaluateAnswerWithAI(request);
      setEvalResult(result);
      void fetchQuota();

      if (result.confidenceState === 'needs_clarification') {
        setStep('clarifying');
      } else {
        setStep('diagnosed');
        await recordMasteryUpdates(result);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Evaluation service unavailable.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitClarification = async () => {
    if (clarificationInput.trim().length < 3) {
      setErrorMessage('Please enter your response to the clarification question.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    const combinedWorking = `${studentWorking.trim()}\n\nClarification: ${clarificationInput.trim()}`;
    const criteria = resolveCriteria();

    const request: EvaluateAnswerRequest = {
      questionId: question.id,
      evaluationMode: 'mistake_reasoning_diagnosis',
      promptText: question.prompt_text,
      expectedAnswer: question.correct_answer || question.explanation || '',
      studentResponseText: combinedWorking,
      selectedWrongOptionText,
      isClarificationFollowup: true,
      rubricCriteria: criteria,
    };

    try {
      const result = await evaluateAnswerWithAI(request);
      setEvalResult(result);
      setStep('diagnosed');
      void fetchQuota();
      await recordMasteryUpdates(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Evaluation service unavailable.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const recordMasteryUpdates = async (result: EvaluateAnswerResult) => {
    for (const item of result.conceptBreakdown) {
      const targetConceptId = item.conceptId || item.conceptTag;
      if (item.scorePct !== null && targetConceptId) {
        try {
          await recordConceptRubricDiagnosis(
            'demo-student',
            targetConceptId,
            item.scorePct,
            question.id
          );
          onConceptDiagnosed?.(targetConceptId, item.scorePct);
        } catch (err) {
          console.warn('[MistakeReasoningSheet] Error recording rubric diagnosis:', err);
        }
      }
    }
  };

  const getStatusColor = (status: ConceptBreakdownItem['status']) => {
    switch (status) {
      case 'correct':
        return Colors.light.success;
      case 'partial':
        return Colors.light.warning;
      case 'incorrect':
        return Colors.light.error;
      default:
        return Colors.light.masteryNotAssessed;
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheetContainer}
        >
          {/* Header & Grabber */}
          <View style={styles.sheetHeader}>
            <View style={styles.grabber} />
            <View style={styles.headerTitleRow}>
              <View style={styles.titleWithIcon}>
                <Ionicons name="bulb-outline" size={20} color={Colors.light.secondary} style={{ marginRight: 6 }} />
                <ThemedText variant="sectionHeader" color={Colors.light.textPrimary}>
                  Diagnose My Mistake
                </ThemedText>
              </View>

              <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={12}>
                <Ionicons name="close-circle" size={26} color={Colors.light.textSubdued} />
              </Pressable>
            </View>

            {/* Quota Badge */}
            <View style={styles.quotaRow}>
              <View
                style={[
                  styles.quotaBadge,
                  quota.remaining === 0 ? styles.quotaBadgeWarning : styles.quotaBadgeNormal,
                ]}
              >
                <Ionicons
                  name={quota.remaining === 0 ? 'alert-circle-outline' : 'sparkles'}
                  size={13}
                  color={quota.remaining === 0 ? Colors.light.warning : Colors.light.secondary}
                  style={{ marginRight: 4 }}
                />
                <ThemedText
                  variant="caption"
                  color={quota.remaining === 0 ? Colors.light.warning : Colors.light.secondary}
                  style={{ fontWeight: '700' }}
                >
                  {quota.remaining > 0
                    ? `${quota.remaining}/${quota.limit} AI Diagnoses left today`
                    : '15/15 Limit Reached (Local Rubric Active)'}
                </ThemedText>
              </View>
            </View>
          </View>

          <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollContent}>
            {/* Question Prompt Preview */}
            <Card style={styles.promptPreviewCard}>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700' }}>
                QUESTION:
              </ThemedText>
              <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginTop: 2 }}>
                {question.prompt_text}
              </ThemedText>

              {selectedWrongOptionText && (
                <View style={styles.selectedWrongBadge}>
                  <Ionicons name="close" size={14} color={Colors.light.error} style={{ marginRight: 4 }} />
                  <ThemedText variant="caption" color={Colors.light.error} style={{ fontWeight: '600', flex: 1 }}>
                    You selected: {selectedWrongOptionText}
                  </ThemedText>
                </View>
              )}
            </Card>

            {errorMessage && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={16} color={Colors.light.error} style={{ marginRight: 6 }} />
                <ThemedText variant="caption" color={Colors.light.error} style={{ flex: 1 }}>
                  {errorMessage}
                </ThemedText>
              </View>
            )}

            {/* ========================================================= */}
            {/* STEP 1: INITIAL REASONING INPUT */}
            {/* ========================================================= */}
            {step === 'input' && (
              <View style={styles.stepSection}>
                <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
                  Explain your step-by-step thinking or formulas:
                </ThemedText>
                <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: 2, marginBottom: Spacing.sm }}>
                  Write or dictate the steps you used so we can pinpoint the exact step where your reasoning slipped:
                </ThemedText>

                <TextInput
                  multiline
                  numberOfLines={5}
                  value={studentWorking}
                  onChangeText={setStudentWorking}
                  placeholder="e.g., Step 1: I resolved forces parallel to incline: F - mg sin θ. Step 2: Found normal force N = mg cos θ. Step 3: Substituted friction..."
                  placeholderTextColor={Colors.light.textSubdued}
                  style={styles.textInputArea}
                  textAlignVertical="top"
                />

                <Button
                  title={isLoading ? 'Analyzing Reasoning...' : '🔍 Diagnose My Working'}
                  variant="primary"
                  size="lg"
                  disabled={isLoading || studentWorking.trim().length < 5}
                  onPress={handleDiagnose}
                  style={{ marginTop: Spacing.md }}
                />

                {isLoading && (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator size="small" color={Colors.light.primary} />
                    <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginLeft: 8 }}>
                      Running step-by-step rubric diagnosis...
                    </ThemedText>
                  </View>
                )}
              </View>
            )}

            {/* ========================================================= */}
            {/* STEP 2: CLARIFICATION FOLLOW-UP (Strict 1-Turn Cap) */}
            {/* ========================================================= */}
            {step === 'clarifying' && (
              <View style={styles.stepSection}>
                <Card style={styles.clarificationCard}>
                  <View style={styles.clarificationHeaderRow}>
                    <Ionicons name="help-circle" size={20} color={Colors.light.info} style={{ marginRight: 6 }} />
                    <ThemedText variant="bodySemiBold" color={Colors.light.info}>
                      One Quick Clarification Needed
                    </ThemedText>
                  </View>

                  <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginTop: Spacing.xs }}>
                    {evalResult?.clarificationQuestion ||
                      'Which formula or force relationship did you apply in Step 1, and what sign (+ or -) did you assign to each term?'}
                  </ThemedText>

                  <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginTop: Spacing.xs }}>
                    To diagnose your concepts accurately without guessing, please clarify this single step:
                  </ThemedText>

                  <TextInput
                    multiline
                    numberOfLines={3}
                    value={clarificationInput}
                    onChangeText={setClarificationInput}
                    placeholder="e.g., I used F = ma and took downward as positive..."
                    placeholderTextColor={Colors.light.textSubdued}
                    style={[styles.textInputArea, { minHeight: 70, marginTop: Spacing.sm }]}
                    textAlignVertical="top"
                  />

                  <Button
                    title={isLoading ? 'Finalizing Evaluation...' : 'Submit Clarification (Final Check) →'}
                    variant="primary"
                    size="md"
                    disabled={isLoading || clarificationInput.trim().length < 2}
                    onPress={handleSubmitClarification}
                    style={{ marginTop: Spacing.sm }}
                  />
                </Card>
              </View>
            )}

            {/* ========================================================= */}
            {/* STEP 3: DIAGNOSIS & PER-CONCEPT RUBRIC BREAKDOWN */}
            {/* ========================================================= */}
            {step === 'diagnosed' && evalResult && (
              <View style={styles.stepSection}>
                {/* Fallback info note if offline or rate limited */}
                {evalResult.rateLimitReached && (
                  <View style={styles.infoBanner}>
                    <Ionicons name="information-circle" size={16} color={Colors.light.warning} style={{ marginRight: 6 }} />
                    <ThemedText variant="caption" color={Colors.light.warning} style={{ flex: 1 }}>
                      Daily AI limit reached (15/day). Diagnosed with deterministic local rubric matcher ($0 cost).
                    </ThemedText>
                  </View>
                )}

                {/* Earliest Error Step Banner */}
                {evalResult.earliestErrorStep ? (
                  <Card style={styles.errorStepBanner}>
                    <View style={styles.errorBannerHeader}>
                      <Ionicons name="alert-circle" size={20} color={Colors.light.error} style={{ marginRight: 6 }} />
                      <ThemedText variant="bodySemiBold" color={Colors.light.error}>
                        Earliest Error Detected
                      </ThemedText>
                    </View>

                    <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} style={{ marginTop: Spacing.xs }}>
                      {evalResult.earliestErrorStep}
                    </ThemedText>

                    <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: 4, lineHeight: 20 }}>
                      {evalResult.misconceptionSummary}
                    </ThemedText>

                    {evalResult.briefCorrection ? (
                      <View style={styles.correctionBox}>
                        <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
                          💡 KEY CORRECTION:
                        </ThemedText>
                        <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginTop: 2 }}>
                          {evalResult.briefCorrection}
                        </ThemedText>
                      </View>
                    ) : null}
                  </Card>
                ) : (
                  <Card style={styles.successStepBanner}>
                    <View style={styles.errorBannerHeader}>
                      <Ionicons name="checkmark-circle" size={20} color={Colors.light.success} style={{ marginRight: 6 }} />
                      <ThemedText variant="bodySemiBold" color={Colors.light.success}>
                        All Solution Steps Valid!
                      </ThemedText>
                    </View>
                    <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: Spacing.xs }}>
                      {evalResult.misconceptionSummary || 'Great work! Your written reasoning accurately matched all required solution criteria.'}
                    </ThemedText>
                  </Card>
                )}

                {/* Per-Concept Rubric Score Bars */}
                <View style={{ marginTop: Spacing.md }}>
                  <ThemedText variant="sectionHeader" color={Colors.light.textPrimary} style={{ marginBottom: Spacing.xs }}>
                    Per-Concept Rubric Breakdown
                  </ThemedText>
                  <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginBottom: Spacing.sm }}>
                    Exact evaluation for each concept integrated into this question:
                  </ThemedText>

                  {evalResult.conceptBreakdown.map((item, idx) => {
                    const score = item.scorePct;
                    const isWeak = score === null || score < 75 || item.status !== 'correct';
                    const barColor = getStatusColor(item.status);
                    const conceptId = item.conceptId || item.conceptTag.toLowerCase().replace(/\s+/g, '-');

                    return (
                      <Card key={idx} style={styles.conceptCard}>
                        <View style={styles.conceptCardHeader}>
                          <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} style={{ flex: 1 }}>
                            {item.conceptTag}
                          </ThemedText>

                          {/* Score Badge */}
                          <View style={[styles.scoreBadge, { backgroundColor: `${barColor}15` }]}>
                            <ThemedText variant="caption" color={barColor} style={{ fontWeight: '700' }}>
                              {score !== null ? `${score}%` : 'Needs Evidence'}
                            </ThemedText>
                          </View>
                        </View>

                        {/* Progress Bar */}
                        <View style={styles.progressTrack}>
                          <View
                            style={[
                              styles.progressFill,
                              {
                                width: score !== null ? `${score}%` : '0%',
                                backgroundColor: barColor,
                              },
                            ]}
                          />
                        </View>

                        {/* Evidence description */}
                        {item.evidence ? (
                          <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: Spacing.xs }}>
                            {item.evidence}
                          </ThemedText>
                        ) : null}

                        {/* 1-Click Explore Weak Concept Action */}
                        {isWeak && (
                          <View style={{ marginTop: Spacing.sm }}>
                            <Button
                              title="🎯 Explore this concept →"
                              variant="secondary"
                              size="sm"
                              onPress={() => {
                                onClose();
                                onNavigateToConcept(conceptId, 'lesson');
                              }}
                            />
                          </View>
                        )}
                      </Card>
                    );
                  })}
                </View>

                {/* Bottom Dismiss Button */}
                <Button
                  title="Done & Continue →"
                  variant="primary"
                  size="lg"
                  onPress={onClose}
                  style={{ marginTop: Spacing.lg, marginBottom: Spacing.xl }}
                />
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: Colors.light.card,
    borderTopLeftRadius: Radii.lg,
    borderTopRightRadius: Radii.lg,
    maxHeight: '92%',
    ...Shadows.md,
  },
  sheetHeader: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.borderStrong,
    alignSelf: 'center',
    marginBottom: Spacing.xs,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  quotaRow: {
    marginTop: Spacing.xs,
    flexDirection: 'row',
  },
  quotaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  quotaBadgeNormal: {
    backgroundColor: Colors.light.secondaryLight,
  },
  quotaBadgeWarning: {
    backgroundColor: Colors.light.warningBg,
  },
  scrollArea: {
    flexGrow: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  promptPreviewCard: {
    backgroundColor: Colors.light.surfaceMuted,
    borderColor: Colors.light.border,
    marginBottom: Spacing.md,
    padding: Spacing.md,
  },
  selectedWrongBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
    backgroundColor: Colors.light.errorBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.sm,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.errorBg,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    marginBottom: Spacing.sm,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.warningBg,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    marginBottom: Spacing.sm,
  },
  stepSection: {
    marginTop: Spacing.xs,
  },
  textInputArea: {
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    padding: Spacing.md,
    fontSize: 15,
    color: Colors.light.textPrimary,
    minHeight: 110,
    lineHeight: 22,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  clarificationCard: {
    backgroundColor: Colors.light.infoBg,
    borderColor: Colors.light.info,
    padding: Spacing.md,
  },
  clarificationHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorStepBanner: {
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
    padding: Spacing.md,
  },
  successStepBanner: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
    padding: Spacing.md,
  },
  errorBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  correctionBox: {
    backgroundColor: Colors.light.secondaryLight,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    marginTop: Spacing.sm,
  },
  conceptCard: {
    backgroundColor: Colors.light.card,
    borderColor: Colors.light.border,
    marginBottom: Spacing.sm,
    padding: Spacing.md,
  },
  conceptCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.pill,
    overflow: 'hidden',
    marginTop: Spacing.sm,
  },
  progressFill: {
    height: '100%',
    borderRadius: Radii.pill,
  },
});
