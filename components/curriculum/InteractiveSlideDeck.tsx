import React, { useState, useEffect } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';

export interface SlideMicroCheck {
  question: string;
  options: [string, string];
  correctIndex: 0 | 1;
  explanation: string;
}

export interface BlackboardStep {
  stepNumber: number;
  label?: string;
  content: string;
}

export interface VisualNoteSlide {
  id: string;
  title: string;
  slideType?: 'concept_summary' | 'worked_example' | 'procedure_recipe' | 'formula_focus';
  content?: string;
  // Mechanic A: Blackboard Step-by-Step Reveal
  blackboardSteps?: BlackboardStep[] | string[];
  // Mechanic B: Tap-to-Uncover Formula Card
  keyFormula?:
    | {
        formula: string;
        label?: string;
        takeaway?: string;
      }
    | string;
  // Mechanic C: 1-Tap Micro-Check
  microCheck?: SlideMicroCheck;
  diagramUrl?: string;
}

export interface InteractiveSlideDeckProps {
  slides: VisualNoteSlide[];
  onCompleteAllSlides: () => void;
  onSlideChange?: (index: number) => void;
}

export function InteractiveSlideDeck({
  slides,
  onCompleteAllSlides,
  onSlideChange,
}: InteractiveSlideDeckProps) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);

  // Per-slide interactive states
  // Blackboard: how many steps revealed on current slide
  const [revealedSteps, setRevealedSteps] = useState<Record<number, number>>({ 0: 1 });
  // Formula: whether key formula was uncovered on current slide
  const [uncoveredFormulas, setUncoveredFormulas] = useState<Record<number, boolean>>({});
  // Micro-check: selected answer on current slide
  const [microCheckAnswers, setMicroCheckAnswers] = useState<Record<number, number | null>>({});

  const totalSlides = slides && slides.length > 0 ? slides.length : 1;
  const currentSlide: VisualNoteSlide | undefined = slides[currentSlideIndex];

  // Normalize blackboard steps
  const rawSteps = currentSlide?.blackboardSteps;
  const normalizedSteps: BlackboardStep[] = React.useMemo(() => {
    if (!rawSteps) {
      // Auto-extract numbered steps from content if present (e.g., "1. ... \n 2. ...")
      if (currentSlide?.content) {
        const lines = currentSlide.content.split('\n').filter((l) => l.trim().length > 0);
        const stepLines = lines.filter((l) => /^\d+[\.\)]\s+|^Step\s+\d+/i.test(l.trim()));
        if (stepLines.length >= 2) {
          return stepLines.map((line, idx) => ({
            stepNumber: idx + 1,
            content: line.replace(/^\d+[\.\)]\s+|^Step\s+\d+[:\s-]*/i, '').trim(),
          }));
        }
      }
      return [];
    }

    if (Array.isArray(rawSteps)) {
      return rawSteps.map((st, idx) => {
        if (typeof st === 'string') {
          return { stepNumber: idx + 1, content: st };
        }
        return {
          stepNumber: st.stepNumber || idx + 1,
          label: st.label,
          content: st.content,
        };
      });
    }
    return [];
  }, [rawSteps, currentSlide?.content]);

  // Normalize formula
  const normalizedFormula = React.useMemo(() => {
    if (!currentSlide?.keyFormula) {
      // Auto-detect formula in content (e.g. "F = ma" or code backticks)
      if (currentSlide?.content) {
        const formulaMatch = currentSlide.content.match(/`([^`]+)`/);
        if (formulaMatch && formulaMatch[1] && formulaMatch[1].length > 2) {
          return {
            formula: formulaMatch[1],
            label: 'Key Takeaway Principle',
            takeaway: 'Notice how this governing relationship links the fundamental variables.',
          };
        }
      }
      return null;
    }

    if (typeof currentSlide.keyFormula === 'string') {
      return {
        formula: currentSlide.keyFormula,
        label: 'Key Formula / Rule',
        takeaway: 'Core quantitative law governing this concept.',
      };
    }
    return currentSlide.keyFormula;
  }, [currentSlide]);

  const revealedCount = revealedSteps[currentSlideIndex] ?? 1;
  const isFormulaRevealed = uncoveredFormulas[currentSlideIndex] ?? false;
  const selectedMicroCheck = microCheckAnswers[currentSlideIndex] ?? null;

  const hasMicroCheck = Boolean(currentSlide?.microCheck);
  const isMicroCheckPassed = hasMicroCheck
    ? selectedMicroCheck === currentSlide?.microCheck?.correctIndex
    : true;

  // Has the student interacted with blackboard if it exists?
  const hasBlackboard = normalizedSteps.length > 0;
  const isBlackboardComplete = !hasBlackboard || revealedCount >= normalizedSteps.length;

  const handleRevealNextStep = () => {
    if (revealedCount < normalizedSteps.length) {
      setRevealedSteps((prev) => ({
        ...prev,
        [currentSlideIndex]: revealedCount + 1,
      }));
    }
  };

  const handleUncoverFormula = () => {
    setUncoveredFormulas((prev) => ({
      ...prev,
      [currentSlideIndex]: true,
    }));
  };

  const handleSelectMicroCheck = (optionIndex: 0 | 1) => {
    setMicroCheckAnswers((prev) => ({
      ...prev,
      [currentSlideIndex]: optionIndex,
    }));
  };

  const handleNextSlide = () => {
    if (currentSlideIndex < totalSlides - 1) {
      const nextIdx = currentSlideIndex + 1;
      setCurrentSlideIndex(nextIdx);
      if (onSlideChange) onSlideChange(nextIdx);
      if (revealedSteps[nextIdx] === undefined) {
        setRevealedSteps((prev) => ({ ...prev, [nextIdx]: 1 }));
      }
    } else {
      // Final slide completed!
      onCompleteAllSlides();
    }
  };

  const handlePrevSlide = () => {
    if (currentSlideIndex > 0) {
      const prevIdx = currentSlideIndex - 1;
      setCurrentSlideIndex(prevIdx);
      if (onSlideChange) onSlideChange(prevIdx);
    }
  };

  if (!currentSlide) {
    return (
      <Card style={styles.emptyCard}>
        <ThemedText variant="body" color={Colors.light.textSecondary}>
          No visual slides available for this unit.
        </ThemedText>
        <Button
          title="Continue to Think & Explain →"
          variant="primary"
          style={{ marginTop: Spacing.md }}
          onPress={onCompleteAllSlides}
        />
      </Card>
    );
  }

  return (
    <View style={styles.deckContainer}>
      {/* Top Segmented Progress & Slide Counter */}
      <View style={styles.deckHeader}>
        <View style={styles.headerTopRow}>
          <View style={styles.slideCounterPill}>
            <Ionicons name="layers-outline" size={14} color={Colors.light.primary} style={{ marginRight: 4 }} />
            <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
              Slide {currentSlideIndex + 1} of {totalSlides}
            </ThemedText>
          </View>

          {/* Quick Prev / Next Controls */}
          <View style={styles.miniNavRow}>
            <Pressable
              disabled={currentSlideIndex === 0}
              onPress={handlePrevSlide}
              style={[styles.miniNavBtn, currentSlideIndex === 0 && styles.miniNavBtnDisabled]}
              accessibilityLabel="Previous slide"
            >
              <Ionicons
                name="chevron-back"
                size={18}
                color={currentSlideIndex === 0 ? Colors.light.borderStrong : Colors.light.textPrimary}
              />
            </Pressable>
            <Pressable
              onPress={handleNextSlide}
              style={styles.miniNavBtn}
              accessibilityLabel="Next slide"
            >
              <Ionicons name="chevron-forward" size={18} color={Colors.light.textPrimary} />
            </Pressable>
          </View>
        </View>

        {/* Segmented Progress Bar */}
        <View style={styles.progressSegmentsRow}>
          {slides.map((_, idx) => {
            const isCompleted = idx < currentSlideIndex;
            const isCurrent = idx === currentSlideIndex;
            return (
              <View
                key={idx}
                style={[
                  styles.progressSegment,
                  isCompleted && styles.progressSegmentDone,
                  isCurrent && styles.progressSegmentActive,
                ]}
              />
            );
          })}
        </View>
      </View>

      {/* Main Single-Slide Card Area */}
      <ScrollView
        contentContainerStyle={styles.slideScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.slideCard}>
          {/* Slide Title */}
          <ThemedText variant="sectionHeader" color={Colors.light.textPrimary} style={{ marginBottom: Spacing.xs }}>
            {currentSlide.title}
          </ThemedText>

          {/* Introductory / Summary Content (if any) */}
          {currentSlide.content && (
            <ThemedText
              variant="body"
              color={Colors.light.textSecondary}
              style={{ lineHeight: 22, marginBottom: Spacing.md }}
            >
              {currentSlide.content}
            </ThemedText>
          )}

          {/* ========================================================= */}
          {/* MECHANIC A: BLACKBOARD STEP-BY-STEP REVEAL */}
          {/* ========================================================= */}
          {hasBlackboard && (
            <View style={styles.blackboardCard}>
              <View style={styles.blackboardHeader}>
                <Ionicons name="school" size={16} color={Colors.light.primary} style={{ marginRight: 6 }} />
                <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700', letterSpacing: 0.5 }}>
                  BLACKBOARD STEP-BY-STEP REVEAL
                </ThemedText>
              </View>

              {/* Steps revealed so far */}
              <View style={styles.blackboardStepsList}>
                {normalizedSteps.slice(0, revealedCount).map((step, idx) => (
                  <View key={step.stepNumber || idx} style={styles.blackboardStepItem}>
                    <View style={styles.blackboardStepBadge}>
                      <ThemedText variant="caption" color={Colors.light.textInverse} style={{ fontWeight: '800', fontSize: 11 }}>
                        {step.stepNumber}
                      </ThemedText>
                    </View>
                    <View style={{ flex: 1 }}>
                      {step.label && (
                        <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '600', marginBottom: 2 }}>
                          {step.label}
                        </ThemedText>
                      )}
                      <ThemedText variant="body" color={Colors.light.textPrimary} style={{ lineHeight: 22 }}>
                        {step.content}
                      </ThemedText>
                    </View>
                  </View>
                ))}
              </View>

              {/* Reveal Next Step Button */}
              {revealedCount < normalizedSteps.length ? (
                <Pressable
                  onPress={handleRevealNextStep}
                  style={styles.revealNextBtn}
                >
                  <Ionicons name="hand-right-outline" size={18} color={Colors.light.primary} style={{ marginRight: 6 }} />
                  <ThemedText variant="bodySemiBold" color={Colors.light.primary}>
                    👆 Tap to reveal Step {revealedCount + 1} of {normalizedSteps.length}
                  </ThemedText>
                </Pressable>
              ) : (
                <View style={styles.allStepsRevealedBanner}>
                  <Ionicons name="checkmark-done-circle" size={18} color={Colors.light.success} style={{ marginRight: 6 }} />
                  <ThemedText variant="caption" color={Colors.light.success} style={{ fontWeight: '700' }}>
                    All {normalizedSteps.length} derivation steps revealed!
                  </ThemedText>
                </View>
              )}
            </View>
          )}

          {/* ========================================================= */}
          {/* MECHANIC B: TAP-TO-UNCOVER FORMULA / KEY TAKEAWAY CARD */}
          {/* ========================================================= */}
          {normalizedFormula && (
            <View style={{ marginTop: Spacing.md }}>
              {!isFormulaRevealed ? (
                <Pressable
                  onPress={handleUncoverFormula}
                  style={styles.formulaCoveredCard}
                  accessibilityRole="button"
                  accessibilityLabel="Tap to uncover key formula"
                >
                  <Ionicons name="sparkles" size={20} color={Colors.light.secondary} style={{ marginBottom: Spacing.xs }} />
                  <ThemedText variant="bodySemiBold" color={Colors.light.secondary}>
                    🔮 Tap to uncover key formula / rule
                  </ThemedText>
                  <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginTop: 2 }}>
                    (Predict the governing equation in your mind first!)
                  </ThemedText>
                </Pressable>
              ) : (
                <View style={styles.formulaRevealedCard}>
                  <View style={styles.formulaCardHeader}>
                    <View style={styles.formulaTag}>
                      <Ionicons name="flash" size={12} color={Colors.light.textInverse} style={{ marginRight: 4 }} />
                      <ThemedText variant="caption" color={Colors.light.textInverse} style={{ fontWeight: '700', fontSize: 11 }}>
                        {normalizedFormula.label || 'KEY FORMULA'}
                      </ThemedText>
                    </View>
                    <Ionicons name="eye-outline" size={16} color={Colors.light.secondary} />
                  </View>

                  <ThemedText variant="screenTitle" color={Colors.light.primary} style={styles.formulaText}>
                    {normalizedFormula.formula}
                  </ThemedText>

                  {normalizedFormula.takeaway && (
                    <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ lineHeight: 18 }}>
                      {normalizedFormula.takeaway}
                    </ThemedText>
                  )}
                </View>
              )}
            </View>
          )}

          {/* ========================================================= */}
          {/* MECHANIC C: 1-TAP MICRO-CHECK CARD */}
          {/* ========================================================= */}
          {hasMicroCheck && currentSlide.microCheck && (
            <View style={styles.microCheckCard}>
              <View style={styles.microCheckHeader}>
                <Ionicons name="help-buoy-outline" size={16} color={Colors.light.primary} style={{ marginRight: 6 }} />
                <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                  QUICK INTUITION CHECK
                </ThemedText>
              </View>

              <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} style={{ marginBottom: Spacing.sm }}>
                {currentSlide.microCheck.question}
              </ThemedText>

              <View style={styles.microCheckOptionsRow}>
                {currentSlide.microCheck.options.map((opt, optIdx) => {
                  const isSelected = selectedMicroCheck === optIdx;
                  const isCorrect = optIdx === currentSlide.microCheck!.correctIndex;
                  const isWrong = isSelected && !isCorrect;

                  return (
                    <Pressable
                      key={optIdx}
                      onPress={() => handleSelectMicroCheck(optIdx as 0 | 1)}
                      style={[
                        styles.microCheckOptBtn,
                        isSelected && styles.microCheckOptBtnSelected,
                        isSelected && isCorrect && styles.microCheckOptBtnCorrect,
                        isWrong && styles.microCheckOptBtnWrong,
                      ]}
                    >
                      <View style={styles.microCheckOptBullet}>
                        <ThemedText variant="caption" color={isSelected ? Colors.light.textInverse : Colors.light.textSecondary} style={{ fontWeight: '700' }}>
                          {optIdx === 0 ? 'A' : 'B'}
                        </ThemedText>
                      </View>
                      <ThemedText
                        variant="body"
                        color={isSelected && isCorrect ? Colors.light.success : isWrong ? Colors.light.error : Colors.light.textPrimary}
                        style={{ flex: 1, fontWeight: isSelected ? '600' : '400' }}
                      >
                        {opt}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>

              {/* Micro-Check Feedback */}
              {selectedMicroCheck !== null && (
                <View
                  style={[
                    styles.microCheckFeedbackBox,
                    isMicroCheckPassed ? styles.microCheckFeedbackSuccess : styles.microCheckFeedbackError,
                  ]}
                >
                  <Ionicons
                    name={isMicroCheckPassed ? 'checkmark-circle' : 'alert-circle'}
                    size={16}
                    color={isMicroCheckPassed ? Colors.light.success : Colors.light.error}
                    style={{ marginRight: 6 }}
                  />
                  <ThemedText
                    variant="caption"
                    color={isMicroCheckPassed ? Colors.light.success : Colors.light.error}
                    style={{ flex: 1, fontWeight: '600' }}
                  >
                    {isMicroCheckPassed
                      ? `Spot on! ${currentSlide.microCheck.explanation}`
                      : `Not quite. ${currentSlide.microCheck.explanation}`}
                  </ThemedText>
                </View>
              )}
            </View>
          )}

          {/* Advance Action / Checkpoint Button */}
          <View style={styles.slideFooterAction}>
            <Button
              title={
                currentSlideIndex === totalSlides - 1
                  ? '⚡ Complete Interactive Notes & Unlock Chat →'
                  : '⚡ I understand this step — Next Slide →'
              }
              variant="primary"
              size="lg"
              onPress={handleNextSlide}
              style={{ width: '100%' }}
            />
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  deckContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  deckHeader: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  slideCounterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
  },
  miniNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  miniNavBtn: {
    padding: Spacing.xs,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
  },
  miniNavBtnDisabled: {
    opacity: 0.4,
  },
  progressSegmentsRow: {
    flexDirection: 'row',
    gap: 4,
    width: '100%',
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.light.border,
  },
  progressSegmentDone: {
    backgroundColor: Colors.light.secondary,
  },
  progressSegmentActive: {
    backgroundColor: Colors.light.primary,
  },
  slideScrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  slideCard: {
    backgroundColor: Colors.light.card,
    padding: Spacing.lg,
    borderRadius: Radii.lg,
    ...Shadows.md,
  },
  emptyCard: {
    margin: Spacing.lg,
    padding: Spacing.xl,
    alignItems: 'center',
  },

  // Blackboard Mode Styles
  blackboardCard: {
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    marginVertical: Spacing.sm,
  },
  blackboardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    paddingBottom: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  blackboardStepsList: {
    gap: Spacing.sm,
  },
  blackboardStepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.light.card,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  blackboardStepBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.light.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
    marginTop: 2,
  },
  revealNextBtn: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.light.primary,
    borderRadius: Radii.md,
    paddingVertical: Spacing.md,
  },
  allStepsRevealedBanner: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.successBg,
    borderRadius: Radii.sm,
    paddingVertical: Spacing.sm,
  },

  // Tap-to-Uncover Formula Card Styles
  formulaCoveredCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.light.secondaryLight,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.light.secondary,
    borderRadius: Radii.md,
  },
  formulaRevealedCard: {
    backgroundColor: Colors.light.secondaryLight,
    borderWidth: 2,
    borderColor: Colors.light.secondary,
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  formulaCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  formulaTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  formulaText: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.primary,
    marginVertical: Spacing.xs,
    fontFamily: Typography.screenTitle.fontFamily,
  },

  // 1-Tap Micro-Check Styles
  microCheckCard: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
  },
  microCheckHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  microCheckOptionsRow: {
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  microCheckOptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radii.md,
    padding: Spacing.sm,
  },
  microCheckOptBtnSelected: {
    borderColor: Colors.light.primary,
  },
  microCheckOptBtnCorrect: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  microCheckOptBtnWrong: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
  },
  microCheckOptBullet: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.light.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  microCheckFeedbackBox: {
    marginTop: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    borderRadius: Radii.sm,
  },
  microCheckFeedbackSuccess: {
    backgroundColor: Colors.light.successBg,
  },
  microCheckFeedbackError: {
    backgroundColor: Colors.light.errorBg,
  },

  // Footer Action
  slideFooterAction: {
    marginTop: Spacing.xl,
  },
});
