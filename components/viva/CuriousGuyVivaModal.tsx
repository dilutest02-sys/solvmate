// File: components/viva/CuriousGuyVivaModal.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  CuriousGuyVivaQuestionItem,
  evaluateCuriousGuyTurn,
  finalizeTenMinuteVivaSession,
  VivaSessionOutcomeSummary,
} from '@/lib/viva/curious-guy-viva-queue-engine';
import { FSRS5ConceptMemoryState } from '@/lib/deeptutor/student-case-file-engine';

export interface CuriousGuyVivaModalProps {
  visible: boolean;
  isMandatoryDailyOpeningGate: boolean;
  studentName: string;
  queue: readonly CuriousGuyVivaQuestionItem[];
  priorFsrsMap: Record<string, FSRS5ConceptMemoryState>;
  onCompleteSession: (summary: VivaSessionOutcomeSummary) => void;
  onCloseOptionalViva?: () => void;
  membershipTier?: 'vip_voice' | 'regular_mcq';
}

const TEN_MINUTES_IN_SECONDS = 600;

export const CuriousGuyVivaModal: React.FC<CuriousGuyVivaModalProps> = ({
  visible,
  isMandatoryDailyOpeningGate,
  studentName,
  queue,
  priorFsrsMap,
  onCompleteSession,
  onCloseOptionalViva,
  membershipTier = 'vip_voice',
}) => {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    TEN_MINUTES_IN_SECONDS
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [spokenOrTypedText, setSpokenOrTypedText] = useState<string>('');
  const [selectedOption, setSelectedOption] = useState<
    'A' | 'B' | 'C' | 'D' | null
  >(null);
  const [isVoiceListening, setIsVoiceListening] = useState<boolean>(false);
  const [turnFeedback, setTurnFeedback] = useState<{
    mastered: boolean;
    reply: string;
  } | null>(null);
  const [outcomesById, setOutcomesById] = useState<
    Record<string, 'mastered' | 'failed'>
  >({});
  const [finalSummary, setFinalSummary] =
    useState<VivaSessionOutcomeSummary | null>(null);

  // Reset state when modal opens
  useEffect(() => {
    if (visible) {
      setRemainingSeconds(TEN_MINUTES_IN_SECONDS);
      setCurrentIndex(0);
      setSpokenOrTypedText('');
      setSelectedOption(null);
      setTurnFeedback(null);
      setOutcomesById({});
      setFinalSummary(null);
    }
  }, [visible]);

  // 10-Minute (600-Second) Hard Cutoff Timer
  useEffect(() => {
    if (!visible || finalSummary) return;

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          const summary = finalizeTenMinuteVivaSession({
            queue,
            outcomesById,
            priorFsrsMap,
            elapsedSeconds: TEN_MINUTES_IN_SECONDS,
            endedByTenMinuteCutoff: true,
          });
          setFinalSummary(summary);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [finalSummary, outcomesById, priorFsrsMap, queue, visible]);

  const currentQuestion = queue[currentIndex] ?? queue[0];

  const tierCounts = useMemo(() => {
    return {
      t1: queue.filter((q) => q.priorityTier === 'tier_1_yesterday_new').length,
      t2: queue.filter((q) => q.priorityTier === 'tier_2_carryover_unasked')
        .length,
      t3: queue.filter((q) => q.priorityTier === 'tier_3_fsrs_weak_due').length,
    };
  }, [queue]);

  const formatTimer = (sec: number): string => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleToggleSimulatedVoiceMic = () => {
    if (!currentQuestion) return;
    setIsVoiceListening((prev) => {
      const next = !prev;
      if (next && !spokenOrTypedText) {
        setSpokenOrTypedText(
          `In my own words: ${currentQuestion.explanationSummary}`
        );
      }
      return next;
    });
  };

  const handleSubmitCurrentAnswer = () => {
    if (!currentQuestion) return;
    const evaluation = evaluateCuriousGuyTurn({
      question: currentQuestion,
      spokenOrTypedText,
      selectedMcqOption: selectedOption,
    });

    setTurnFeedback({
      mastered: evaluation.mastered,
      reply: evaluation.curiousGuyReply,
    });

    setOutcomesById((prev) => ({
      ...prev,
      [currentQuestion.id]: evaluation.mastered ? 'mastered' : 'failed',
    }));
  };

  const handleNextOrFinish = () => {
    if (currentIndex + 1 < queue.length) {
      setCurrentIndex((prev) => prev + 1);
      setSpokenOrTypedText('');
      setSelectedOption(null);
      setTurnFeedback(null);
      setIsVoiceListening(false);
    } else {
      const summary = finalizeTenMinuteVivaSession({
        queue,
        outcomesById,
        priorFsrsMap,
        elapsedSeconds: TEN_MINUTES_IN_SECONDS - remainingSeconds,
        endedByTenMinuteCutoff: false,
      });
      setFinalSummary(summary);
    }
  };

  // Instant Test Button: Simulates the 10-Minute Timer Expiring Right Now
  const handleSimulateTenMinuteCutoffNow = () => {
    const summary = finalizeTenMinuteVivaSession({
      queue,
      outcomesById,
      priorFsrsMap,
      elapsedSeconds: TEN_MINUTES_IN_SECONDS,
      endedByTenMinuteCutoff: true,
    });
    setRemainingSeconds(0);
    setFinalSummary(summary);
  };

  if (!currentQuestion) return null;

  return (
    <Modal animationType="slide" transparent visible={visible}>
      <View style={styles.backdrop}>
        <Card style={styles.modalCard}>
          {/* 1. HEADER: MANDATORY 10-MIN VIVA OR OPTIONAL CONCEPT VIVA */}
          <View style={styles.rowBetween}>
            <View style={styles.rowCenter}>
              <View style={styles.micCircle}>
                <Ionicons color={Colors.light.card} name="mic" size={18} />
              </View>
              <View>
                <ThemedText style={styles.primaryText} variant="caption">
                  {isMandatoryDailyOpeningGate
                    ? membershipTier === 'vip_voice'
                      ? 'VIP TIER • LIVE VAPI AI VOICE INTERVIEWER GATE'
                      : 'REGULAR TIER • 10-MIN SHUFFLED MCQ RECALL GATE (YESTERDAY + FSRS)'
                    : 'OPTIONAL POST-VIDEO CONCEPT VIVA'}
                </ThemedText>
                <ThemedText variant="sectionHeader">
                  {isMandatoryDailyOpeningGate
                    ? `Welcome Back, ${studentName}! Let's Check What Stuck`
                    : `Concept Viva: ${currentQuestion.conceptTitle}`}
                </ThemedText>
              </View>
            </View>

            <View style={styles.rowCenter}>
              <View style={styles.timerPill}>
                <Ionicons
                  color={Colors.light.warning}
                  name="timer-outline"
                  size={15}
                />
                <ThemedText style={styles.warningText} variant="caption">
                  {formatTimer(remainingSeconds)} / 10:00 Cutoff
                </ThemedText>
              </View>

              {!isMandatoryDailyOpeningGate && onCloseOptionalViva ? (
                <Pressable onPress={onCloseOptionalViva}>
                  <Ionicons
                    color={Colors.light.textSecondary}
                    name="close-circle"
                    size={24}
                  />
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* 2. 3-TIER PRIORITY QUEUE BAR */}
          {isMandatoryDailyOpeningGate ? (
            <View style={styles.priorityStrip}>
              <View style={styles.priorityChipPrimary}>
                <ThemedText style={styles.primaryText} variant="caption">
                  1. Yesterday New ({tierCounts.t1})
                </ThemedText>
              </View>
              <Ionicons
                color={Colors.light.textSecondary}
                name="arrow-forward"
                size={12}
              />
              <View style={styles.priorityChipWarning}>
                <ThemedText style={styles.warningText} variant="caption">
                  2. Time-Out Rollover ({tierCounts.t2})
                </ThemedText>
              </View>
              <Ionicons
                color={Colors.light.textSecondary}
                name="arrow-forward"
                size={12}
              />
              <View style={styles.priorityChipSecondary}>
                <ThemedText style={styles.secondaryAccentText} variant="caption">
                  3. FSRS Weak Due ({tierCounts.t3})
                </ThemedText>
              </View>

              {!finalSummary ? (
                <Pressable
                  onPress={handleSimulateTenMinuteCutoffNow}
                  style={styles.testCutoffBtn}
                >
                  <Ionicons
                    color={Colors.light.primary}
                    name="flash-outline"
                    size={12}
                  />
                  <ThemedText style={styles.primaryText} variant="caption">
                    Test 10m Time-Out Rollover
                  </ThemedText>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {/* 3. BODY: ACTIVE VIVA QUESTION OR 10-MIN CUTOFF / COMPLETION SUMMARY */}
          {finalSummary ? (
            <ScrollView style={styles.summaryScroll}>
              <View style={styles.summaryStack}>
                <View style={styles.summaryBanner}>
                  <Ionicons
                    color={Colors.light.secondary}
                    name="checkmark-done-circle"
                    size={28}
                  />
                  <View style={styles.flexOne}>
                    <ThemedText variant="sectionHeader">
                      {finalSummary.endedByTenMinuteCutoff
                        ? '10-Minute Viva Cutoff Reached — Unasked Items Rolled Over!'
                        : 'Opening Viva Complete — Today’s Duolingo Path Unlocked!'}
                    </ThemedText>
                    <ThemedText style={styles.secondaryText} variant="caption">
                      Mastered: {finalSummary.masteredQuestionIds.length} • Sent
                      to FSRS Repair:{' '}
                      {finalSummary.failedQuestionsToFsrs.length} • Rolled Over
                      to Tomorrow (Priority 2):{' '}
                      {finalSummary.unaskedTimedOutCarryoverQuestions.length}
                    </ThemedText>
                  </View>
                </View>

                {finalSummary.unaskedTimedOutCarryoverQuestions.length > 0 ? (
                  <View style={styles.rolloverBox}>
                    <ThemedText style={styles.warningText} variant="bodySemiBold">
                      Saved for Tomorrow’s Priority 2 Queue (Unasked Due to
                      10-Min Limit):
                    </ThemedText>
                    {finalSummary.unaskedTimedOutCarryoverQuestions.map((q) => (
                      <ThemedText key={q.id} variant="caption">
                        • {q.conceptTitle} ({q.priorityBadgeLabel})
                      </ThemedText>
                    ))}
                  </View>
                ) : null}

                {finalSummary.failedQuestionsToFsrs.length > 0 ? (
                  <View style={styles.failedFsrsBox}>
                    <ThemedText style={styles.errorText} variant="bodySemiBold">
                      Added to FSRS Spaced Repetition Queue (Mistakes Made):
                    </ThemedText>
                    {finalSummary.failedQuestionsToFsrs.map((q) => (
                      <ThemedText key={q.id} variant="caption">
                        • {q.conceptTitle} ➔ {q.explanationSummary}
                      </ThemedText>
                    ))}
                  </View>
                ) : null}

                <Button
                  onPress={() => onCompleteSession(finalSummary)}
                  title="✓ Unlock Today’s Duolingo Path (+35 XP)"
                  variant="primary"
                />
              </View>
            </ScrollView>
          ) : (
            <ScrollView style={styles.questionScroll}>
              <View style={styles.questionStack}>
                <View style={styles.rowBetween}>
                  <View style={styles.tierTagPill}>
                    <Ionicons
                      color={Colors.light.secondary}
                      name="bookmark-outline"
                      size={13}
                    />
                    <ThemedText style={styles.secondaryAccentText} variant="caption">
                      {currentQuestion.priorityBadgeLabel} • Question{' '}
                      {currentIndex + 1} of {queue.length}
                    </ThemedText>
                  </View>
                </View>

                {/* "Curious Guy" Speech Bubble */}
                <View style={styles.curiousBubbleCard}>
                  <View style={styles.rowCenter}>
                    <Ionicons
                      color={Colors.light.primary}
                      name="chatbubble-ellipses-outline"
                      size={16}
                    />
                    <ThemedText style={styles.primaryText} variant="caption">
                      CURIOUS AI INTERVIEWER (VAPI / VOICE + TEXT)
                    </ThemedText>
                  </View>
                  <ThemedText variant="bodySemiBold">
                    "{currentQuestion.curiousGuyOpeningPrompt}"
                  </ThemedText>
                </View>

                {/* Voice Mic Button + Spoken/Typed Input */}
                {membershipTier !== 'regular_mcq' ? (
                  <View style={styles.voiceInputSection}>
                    <View style={styles.rowBetween}>
                      <ThemedText style={styles.secondaryText} variant="caption">
                        Answer by Voice (Vapi Mic) or Type / Pick Option Below:
                      </ThemedText>
                      <Pressable
                        onPress={handleToggleSimulatedVoiceMic}
                        style={[
                          styles.voiceMicButton,
                          isVoiceListening && styles.voiceMicButtonActive,
                        ]}
                      >
                        <Ionicons
                          color={
                            isVoiceListening
                              ? Colors.light.card
                              : Colors.light.primary
                          }
                          name={isVoiceListening ? 'radio' : 'mic-outline'}
                          size={15}
                        />
                        <ThemedText
                          style={
                            isVoiceListening
                              ? styles.cardText
                              : styles.primaryText
                          }
                          variant="caption"
                        >
                          {isVoiceListening
                            ? 'Listening (Tap to Stop)...'
                            : 'Speak to AI Interviewer'}
                        </ThemedText>
                      </Pressable>
                    </View>

                    <TextInput
                      multiline
                      onChangeText={setSpokenOrTypedText}
                      placeholder="Explain in your own words why this happens..."
                      placeholderTextColor={Colors.light.textSubdued}
                      style={styles.textInputBox}
                      value={spokenOrTypedText}
                    />
                  </View>
                ) : null}

                {/* Quick Diagnostic MCQ Check */}
                <View style={styles.mcqBox}>
                  <ThemedText variant="bodySemiBold">
                    Quick Concept Check: {currentQuestion.mcqFallbackStem}
                  </ThemedText>
                  {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                    const isSelected = selectedOption === optKey;
                    return (
                      <Pressable
                        key={optKey}
                        onPress={() => setSelectedOption(optKey)}
                        style={[
                          styles.mcqOptionRow,
                          isSelected && styles.mcqOptionSelected,
                        ]}
                      >
                        <ThemedText
                          style={
                            isSelected
                              ? styles.primaryText
                              : styles.defaultText
                          }
                          variant="caption"
                        >
                          {optKey}) {currentQuestion.mcqOptions[optKey]}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Turn Feedback Bubble */}
                {turnFeedback ? (
                  <View
                    style={[
                      styles.feedbackBox,
                      turnFeedback.mastered
                        ? styles.feedbackBoxPass
                        : styles.feedbackBoxFail,
                    ]}
                  >
                    <Ionicons
                      color={
                        turnFeedback.mastered
                          ? Colors.light.success
                          : Colors.light.error
                      }
                      name={
                        turnFeedback.mastered
                          ? 'checkmark-circle'
                          : 'alert-circle'
                      }
                      size={20}
                    />
                    <ThemedText style={styles.flexOne} variant="caption">
                      {turnFeedback.reply}
                    </ThemedText>
                  </View>
                ) : null}

                <View style={styles.rowBetween}>
                  {!turnFeedback ? (
                    <Button
                      onPress={handleSubmitCurrentAnswer}
                      title="Submit Answer to Curious AI"
                      variant="primary"
                    />
                  ) : (
                    <Button
                      onPress={handleNextOrFinish}
                      title={
                        currentIndex + 1 < queue.length
                          ? 'Next Priority Question ➔'
                          : 'Finish Opening Viva ➔'
                      }
                      variant="primary"
                    />
                  )}
                </View>
              </View>
            </ScrollView>
          )}
        </Card>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.light.surfaceMuted,
    justifyContent: 'center',
    padding: Spacing.md,
  },
  modalCard: {
    maxWidth: 640,
    width: '100%',
    maxHeight: '92%',
    alignSelf: 'center',
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.md,
  },
  flexOne: {
    flex: 1,
  },
  micCircle: {
    width: 36,
    height: 36,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    gap: 4,
  },
  priorityStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    gap: 6,
  },
  priorityChipPrimary: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  priorityChipWarning: {
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  priorityChipSecondary: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  testCutoffBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    gap: 4,
    marginLeft: 'auto',
  },
  questionScroll: {
    maxHeight: 490,
  },
  questionStack: {
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  tierTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  curiousBubbleCard: {
    padding: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.primaryLight,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
    gap: 4,
  },
  voiceInputSection: {
    gap: 6,
  },
  voiceMicButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    gap: 4,
  },
  voiceMicButtonActive: {
    backgroundColor: Colors.light.primary,
  },
  textInputBox: {
    minHeight: 64,
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    fontSize: 13,
    textAlignVertical: 'top',
  },
  mcqBox: {
    gap: 6,
  },
  mcqOptionRow: {
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  mcqOptionSelected: {
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.primary,
    borderWidth: 2,
  },
  feedbackBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    gap: Spacing.sm,
  },
  feedbackBoxPass: {
    backgroundColor: Colors.light.successBg,
  },
  feedbackBoxFail: {
    backgroundColor: Colors.light.errorBg,
  },
  summaryScroll: {
    maxHeight: 440,
  },
  summaryStack: {
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  summaryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.secondaryLight,
    gap: Spacing.sm,
  },
  rolloverBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.warningBg,
    gap: 4,
  },
  failedFsrsBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.errorBg,
    gap: 4,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  primaryText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  secondaryAccentText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  secondaryText: {
    color: Colors.light.textSecondary,
  },
  defaultText: {
    color: Colors.light.textPrimary,
  },
  cardText: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  warningText: {
    color: Colors.light.warning,
    fontWeight: '700',
  },
  errorText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
});
