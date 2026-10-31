// File: components/habit/MindCoolingBreakModal.tsx
import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  MIND_COOLING_BREAK_OPTIONS,
  MindCoolingBreakActivityId,
} from '@/lib/habit/daily-mission-and-debt-engine';
import {
  CareerDiscoveryOption,
  CareerDiscoveryQuestionRow,
} from '@/types/database';

interface MindCoolingBreakModalProps {
  visible: boolean;
  completedBlockNumber: number;
  careerQuestion: CareerDiscoveryQuestionRow | null;
  onRecordCareerAnswer: (
    question: CareerDiscoveryQuestionRow,
    selectedOption: CareerDiscoveryOption
  ) => void;
  onFinishBreak: () => void;
}

const BREATH_PHASES: ReadonlyArray<{
  label: string;
  instruction: string;
  seconds: number;
}> = [
  {
    label: 'INHALE (4s)',
    instruction: 'Breathe in slowly through your nose...',
    seconds: 4,
  },
  {
    label: 'HOLD (7s)',
    instruction: 'Hold gently — let oxygen reach your prefrontal cortex...',
    seconds: 7,
  },
  {
    label: 'EXHALE (8s)',
    instruction: 'Exhale completely — release all exam tension...',
    seconds: 8,
  },
];

export function MindCoolingBreakModal({
  visible,
  completedBlockNumber,
  careerQuestion,
  onRecordCareerAnswer,
  onFinishBreak,
}: MindCoolingBreakModalProps) {
  const [stage, setStage] = useState<'career_pulse' | 'break_activity'>(
    careerQuestion ? 'career_pulse' : 'break_activity'
  );
  const [selectedActivity, setSelectedActivity] =
    useState<MindCoolingBreakActivityId>('box_breathing_478');
  const [remainingBreakSeconds, setRemainingBreakSeconds] =
    useState<number>(300);

  // Interactive states for the 4 calming activities
  const [breathPhaseIndex, setBreathPhaseIndex] = useState<number>(0);
  const [zenGrid, setZenGrid] = useState<boolean[]>([
    true, false, true,
    false, true, false,
    true, false, false,
  ]);
  const [eyeStepIndex, setEyeStepIndex] = useState<number>(0);
  const [riddleRevealed, setRiddleRevealed] = useState<boolean>(false);

  useEffect(() => {
    if (visible) {
      setStage(careerQuestion ? 'career_pulse' : 'break_activity');
      setRemainingBreakSeconds(300);
      setRiddleRevealed(false);
      setEyeStepIndex(0);
    }
  }, [visible, careerQuestion]);

  // 5-Minute (300s) Break Countdown Timer
  useEffect(() => {
    if (!visible || stage !== 'break_activity') return;
    const interval = setInterval(() => {
      setRemainingBreakSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [visible, stage]);

  // Breathing Phase Cycler
  useEffect(() => {
    if (
      !visible ||
      stage !== 'break_activity' ||
      selectedActivity !== 'box_breathing_478'
    ) {
      return;
    }
    const phaseDurationMs = BREATH_PHASES[breathPhaseIndex].seconds * 1000;
    const timeout = setTimeout(() => {
      setBreathPhaseIndex((prev) => (prev + 1) % BREATH_PHASES.length);
    }, phaseDurationMs);
    return () => clearTimeout(timeout);
  }, [visible, stage, selectedActivity, breathPhaseIndex]);

  const formatTimer = (totalSec: number): string => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleToggleZenCell = (index: number) => {
    setZenGrid((prev) => prev.map((val, i) => (i === index ? !val : val)));
  };

  const isZenSymmetric =
    zenGrid[0] === zenGrid[8] &&
    zenGrid[1] === zenGrid[7] &&
    zenGrid[2] === zenGrid[6] &&
    zenGrid[3] === zenGrid[5];

  return (
    <Modal animationType="slide" visible={visible} onRequestClose={onFinishBreak}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {stage === 'career_pulse' && careerQuestion ? (
            <Card style={styles.pulseCard}>
              <View style={styles.badgePill}>
                <Ionicons name="compass-outline" size={16} color={Colors.light.secondary} />
                <ThemedText variant="caption" style={styles.badgePillText}>
                  PEAK-THINKING PASSION PULSE • 20 SECONDS
                </ThemedText>
              </View>

              <ThemedText variant="screenTitle" style={styles.titleText}>
                25-Min Focus Block #{completedBlockNumber} Complete! 🎉
              </ThemedText>
              <ThemedText variant="body" style={styles.subtitleText}>
                While your brain is in peak flow before your 5-minute break, tap
                the option that feels most like you (this builds your 5-year
                Stream & Career profile):
              </ThemedText>

              <View style={styles.questionBox}>
                <ThemedText variant="questionPrompt" style={styles.promptText}>
                  {careerQuestion.prompt_text}
                </ThemedText>
              </View>

              <View style={styles.optionsList}>
                {careerQuestion.options_json.map((opt) => (
                  <Pressable
                    key={opt.id}
                    onPress={() => {
                      onRecordCareerAnswer(careerQuestion, opt);
                      setStage('break_activity');
                    }}
                    style={styles.pulseOptionBtn}
                  >
                    <View style={styles.pulseOptionContent}>
                      <ThemedText variant="bodySemiBold" style={styles.pulseOptionText}>
                        {opt.text}
                      </ThemedText>
                      <ThemedText variant="caption" style={styles.passionTagText}>
                        ✨ Signals interest in: {opt.passionTag}
                      </ThemedText>
                    </View>
                    <Ionicons name="chevron-forward-circle" size={22} color={Colors.light.primary} />
                  </Pressable>
                ))}
              </View>

              <Button
                title="Skip to 5-Minute Mind-Cooling Break →"
                variant="ghost"
                onPress={() => setStage('break_activity')}
              />
            </Card>
          ) : (
            <>
              {/* 5-Minute Mind-Cooling Break Header */}
              <View style={styles.breakHeaderRow}>
                <View style={styles.headerTextCol}>
                  <ThemedText variant="caption" style={styles.badgePillText}>
                    BLOCK #{completedBlockNumber} LOCKED IN • NO INSTAGRAM REELS
                  </ThemedText>
                  <ThemedText variant="screenTitle" style={styles.titleText}>
                    🧘 5-Minute Mind-Cooling Break
                  </ThemedText>
                </View>

                <View style={styles.timerBadge}>
                  <Ionicons name="time-outline" size={18} color={Colors.light.secondary} />
                  <ThemedText variant="sectionHeader" style={styles.timerBadgeText}>
                    {formatTimer(remainingBreakSeconds)}
                  </ThemedText>
                </View>
              </View>

              <ThemedText variant="body" style={styles.subtitleText}>
                Pick 1 calming activity below so your brain consolidates what
                you just studied without dopamine overload:
              </ThemedText>

              {/* 4 Activity Selector Tabs */}
              <View style={styles.activityTabsGrid}>
                {MIND_COOLING_BREAK_OPTIONS.map((act) => {
                  const isSelected = act.id === selectedActivity;
                  return (
                    <Pressable
                      key={act.id}
                      onPress={() => setSelectedActivity(act.id)}
                      style={[
                        styles.activityTabCard,
                        isSelected && styles.activityTabCardActive,
                      ]}
                    >
                      <ThemedText
                        variant="bodySemiBold"
                        style={isSelected ? styles.activityTabTitleActive : styles.activityTabTitle}
                      >
                        {act.title}
                      </ThemedText>
                      <ThemedText variant="caption" style={styles.activityTabSub}>
                        {act.subtitle}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>

              {/* Active Calming Activity Playground */}
              <Card style={styles.playgroundCard}>
                {selectedActivity === 'box_breathing_478' ? (
                  <View style={styles.centeredActivity}>
                    <View style={styles.breathCircle}>
                      <ThemedText variant="sectionHeader" style={styles.breathPhaseTitle}>
                        {BREATH_PHASES[breathPhaseIndex].label}
                      </ThemedText>
                    </View>
                    <ThemedText variant="bodySemiBold" style={styles.breathInstruction}>
                      {BREATH_PHASES[breathPhaseIndex].instruction}
                    </ThemedText>
                    <ThemedText variant="caption" style={styles.subtitleText}>
                      4-7-8 breathing lowers cortisol and boosts memory
                      consolidation by 20%.
                    </ThemedText>
                  </View>
                ) : null}

                {selectedActivity === 'zen_dot_symmetry' ? (
                  <View style={styles.centeredActivity}>
                    <ThemedText variant="sectionHeader">
                      Zen Mirror Symmetry Puzzle
                    </ThemedText>
                    <ThemedText variant="caption" style={styles.subtitleText}>
                      Tap the tiles until the pattern is perfectly symmetric
                      from top-left to bottom-right:
                    </ThemedText>

                    <View style={styles.zenGridWrap}>
                      {zenGrid.map((active, idx) => (
                        <Pressable
                          key={idx}
                          onPress={() => handleToggleZenCell(idx)}
                          style={[
                            styles.zenCell,
                            active && styles.zenCellActive,
                          ]}
                        >
                          <Ionicons
                            name={active ? 'radio-button-on' : 'ellipse-outline'}
                            size={22}
                            color={active ? Colors.light.card : Colors.light.textSubdued}
                          />
                        </Pressable>
                      ))}
                    </View>

                    <View
                      style={[
                        styles.symmetryStatusBanner,
                        isZenSymmetric ? styles.symmetrySuccess : styles.symmetryPending,
                      ]}
                    >
                      <ThemedText
                        variant="bodySemiBold"
                        style={isZenSymmetric ? styles.successText : styles.subtitleText}
                      >
                        {isZenSymmetric
                          ? '✨ Perfect Harmony Achieved! Your mind is balanced.'
                          : 'Tap tiles to balance the mirror symmetry...'}
                      </ThemedText>
                    </View>
                  </View>
                ) : null}

                {selectedActivity === 'eye_palming_reset' ? (
                  <View style={styles.centeredActivity}>
                    <ThemedText variant="sectionHeader">
                      20-20-20 Optic Nerve & Posture Reset
                    </ThemedText>
                    <View style={styles.eyeStepBox}>
                      <ThemedText variant="bodySemiBold" style={styles.primaryText}>
                        {eyeStepIndex === 0
                          ? 'Step 1 of 3: Rub both palms together for 10 seconds until warm, then gently cup them over your closed eyes.'
                          : eyeStepIndex === 1
                          ? 'Step 2 of 3: Look at an object at least 20 feet away (out a window or across the room) for 20 seconds.'
                          : 'Step 3 of 3: Roll your shoulders back 5 times and take 3 deep belly breaths.'}
                      </ThemedText>
                    </View>
                    <Button
                      title="Next Relaxation Step →"
                      variant="outline"
                      onPress={() => setEyeStepIndex((prev) => (prev + 1) % 3)}
                    />
                  </View>
                ) : null}

                {selectedActivity === 'calm_visual_riddle' ? (
                  <View style={styles.centeredActivity}>
                    <ThemedText variant="sectionHeader">
                      Peaceful Lateral Thinking Riddle
                    </ThemedText>
                    <View style={styles.eyeStepBox}>
                      <ThemedText variant="questionPrompt">
                        &ldquo;A girl drops a glass marble from a 10-meter
                        balcony onto a solid concrete floor, yet the marble does
                        not crack or break. How is that possible?&rdquo;
                      </ThemedText>
                    </View>
                    {riddleRevealed ? (
                      <View style={styles.symmetrySuccess}>
                        <ThemedText variant="bodySemiBold" style={styles.successText}>
                          💡 Answer: The balcony was 10 meters high, and she
                          dropped it from 10 meters—meaning it still has 1 more
                          meter left to fall before touching the floor! (Or we
                          switched perspective!)
                        </ThemedText>
                      </View>
                    ) : (
                      <Button
                        title="Reveal Calm Insight"
                        variant="outline"
                        onPress={() => setRiddleRevealed(true)}
                      />
                    )}
                  </View>
                ) : null}
              </Card>

              <View style={styles.footerRow}>
                <Button
                  title={
                    remainingBreakSeconds > 0
                      ? `I Feel Refreshed — Start Next 25m Block (${formatTimer(remainingBreakSeconds)} left)`
                      : '🚀 Break Complete — Start Next 25m Block'
                  }
                  variant="primary"
                  onPress={onFinishBreak}
                />
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  pulseCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
    gap: Spacing.xs,
  },
  badgePillText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  titleText: {
    color: Colors.light.textPrimary,
  },
  subtitleText: {
    color: Colors.light.textSecondary,
  },
  primaryText: {
    color: Colors.light.primary,
  },
  successText: {
    color: Colors.light.success,
  },
  questionBox: {
    backgroundColor: Colors.light.primaryLight,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
  },
  promptText: {
    color: Colors.light.textPrimary,
  },
  optionsList: {
    gap: Spacing.sm,
  },
  pulseOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  pulseOptionContent: {
    flex: 1,
    gap: 4,
  },
  pulseOptionText: {
    color: Colors.light.textPrimary,
  },
  passionTagText: {
    color: Colors.light.secondary,
    fontWeight: '600',
  },
  breakHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
  },
  headerTextCol: {
    flex: 1,
    gap: 4,
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.pill,
    gap: Spacing.xs,
  },
  timerBadgeText: {
    color: Colors.light.secondary,
  },
  activityTabsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  activityTabCard: {
    flexBasis: '48%',
    flexGrow: 1,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.card,
    gap: 4,
  },
  activityTabCardActive: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
    ...Shadows.sm,
  },
  activityTabTitle: {
    color: Colors.light.textPrimary,
  },
  activityTabTitleActive: {
    color: Colors.light.primary,
  },
  activityTabSub: {
    color: Colors.light.textSecondary,
  },
  playgroundCard: {
    padding: Spacing.xl,
  },
  centeredActivity: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  breathCircle: {
    width: 150,
    height: 150,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondaryLight,
    borderWidth: 4,
    borderColor: Colors.light.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
  },
  breathPhaseTitle: {
    color: Colors.light.secondary,
    textAlign: 'center',
  },
  breathInstruction: {
    color: Colors.light.textPrimary,
    textAlign: 'center',
  },
  zenGridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 198,
    gap: Spacing.sm,
    justifyContent: 'center',
  },
  zenCell: {
    width: 56,
    height: 56,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zenCellActive: {
    backgroundColor: Colors.light.secondary,
    borderColor: Colors.light.secondary,
  },
  symmetryStatusBanner: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    width: '100%',
    alignItems: 'center',
  },
  symmetrySuccess: {
    backgroundColor: Colors.light.successBg,
    padding: Spacing.md,
    borderRadius: Radii.md,
  },
  symmetryPending: {
    backgroundColor: Colors.light.surfaceMuted,
  },
  eyeStepBox: {
    backgroundColor: Colors.light.primaryLight,
    padding: Spacing.lg,
    borderRadius: Radii.md,
    width: '100%',
  },
  footerRow: {
    marginTop: Spacing.xs,
  },
});
