// File: app/(student)/curriculum/evidence-drill.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { shuffleItems } from '@/lib/evaluation/v2-question-evaluators';
import { getIdleThresholdSecondsForContext } from '@/lib/habit/daily-mission-and-debt-engine';

const STAGE5_STUDY_DURATION_SECONDS = 60;
const ROUND2_MCQ_SPEED_SECONDS = 25;

interface EvidenceReferenceCard {
  id: string;
  title: string;
  questionPrompt: string;
  exactValueAnswer: string;
  distractorOptions: string[];
  memoryHookExplanation: string;
  tableOrVisualSummary: string;
}

const STARTER_EVIDENCE_CARDS: readonly EvidenceReferenceCard[] = [
  {
    id: 'ev-ref-1',
    title: 'Standard Acceleration Due to Gravity (Earth Surface)',
    questionPrompt:
      'What is the standard value of acceleration due to gravity (g) near the Earth’s surface in SI units?',
    exactValueAnswer: '9.8 m/s² (approx. 10 m/s² in fast entrance checks)',
    distractorOptions: [
      '4.9 m/s²',
      '98 m/s²',
      '6.67 × 10⁻¹¹ N·m²/kg²',
    ],
    memoryHookExplanation:
      'Every second a stone falls freely, its downward speed increases by 9.8 meters per second. Don’t confuse small g (9.8 m/s²) with Universal Gravitational Constant G!',
    tableOrVisualSummary:
      'Weight W = m × g  |  At poles: ~9.83 m/s²  |  At equator: ~9.78 m/s²',
  },
  {
    id: 'ev-ref-2',
    title: 'Static vs. Kinetic Friction Inequality Rule',
    questionPrompt:
      'For the same pair of surfaces, how does the coefficient of static friction (μs) compare to kinetic friction (μk)?',
    exactValueAnswer: 'μs > μk (Starting motion takes more force than keeping it sliding)',
    distractorOptions: [
      'μk > μs (Sliding friction is always larger)',
      'μs = μk = 1.0 always',
      'μs is measured in Newtons while μk has no unit',
    ],
    memoryHookExplanation:
      'Think of pushing a heavy almirah across the floor: getting it to budge (static peak) is harder than keeping it sliding once it’s moving (kinetic)! Both μs and μk are unitless ratios.',
    tableOrVisualSummary:
      'f_s(max) = μs × N   |   f_k = μk × N   |   Unit of μ: Unitless (No units)',
  },
  {
    id: 'ev-ref-3',
    title: 'CGS vs. SI Force Unit Conversion (Newton to Dyne)',
    questionPrompt:
      'How many Dynes (CGS unit of force) are equal to 1 Newton (SI unit of force)?',
    exactValueAnswer: '1 N = 10⁵ dynes (100,000 dynes)',
    distractorOptions: [
      '1 N = 10⁷ dynes',
      '1 N = 10³ dynes',
      '1 N = 10⁻⁵ dynes',
    ],
    memoryHookExplanation:
      '1 N = 1 kg × 1 m/s² = (10³ g) × (10² cm/s²) = 10⁵ g·cm/s² = 10⁵ dynes. (Remember: 10⁵ for Newton→Dyne, 10⁷ for Joule→Erg!)',
    tableOrVisualSummary:
      'SI Force: Newton (kg·m/s²)  |  CGS Force: Dyne (g·cm/s²)  |  Ratio: 10⁵',
  },
];

export default function Stage5EvidenceDrillScreen() {
  const router = useRouter();

  const [round, setRound] = useState<1 | 2>(1);
  const [subState, setSubState] = useState<
    'STUDY_SLIDE_60S' | 'MCQ_TEST' | 'COMPLETE'
  >('STUDY_SLIDE_60S');
  const [queue, setQueue] = useState<EvidenceReferenceCard[]>(() => [
    ...STARTER_EVIDENCE_CARDS,
  ]);
  const [studySecondsLeft, setStudySecondsLeft] = useState<number>(
    STAGE5_STUDY_DURATION_SECONDS
  );
  const [mcqSecondsLeft, setMcqSecondsLeft] = useState<number>(
    ROUND2_MCQ_SPEED_SECONDS
  );
  const [feedbackBanner, setFeedbackBanner] = useState<{
    isCorrect: boolean;
    message: string;
  } | null>(null);
  const [totalLoopsTriggered, setTotalLoopsTriggered] = useState<number>(0);

  // Context-Aware Idle Detection (90s during 60s study slide; 60s during MCQ)
  const lastTouchRef = useRef<number>(Date.now());
  const [idleAlertVisible, setIdleAlertVisible] = useState<boolean>(false);

  const registerTouch = useCallback(() => {
    lastTouchRef.current = Date.now();
    if (idleAlertVisible) {
      setIdleAlertVisible(false);
    }
  }, [idleAlertVisible]);

  const currentCard = queue[0] ?? null;

  // Shuffle the 4 MCQ options every time the card enters MCQ_TEST
  const shuffledOptions = useMemo(() => {
    if (!currentCard) return [];
    return shuffleItems([
      currentCard.exactValueAnswer,
      ...currentCard.distractorOptions,
    ]);
  }, [currentCard, subState, round, queue.length]);

  // 60-Second Study Slide Countdown + 90-Second Context-Aware Idle Check
  useEffect(() => {
    if (subState === 'COMPLETE' || !currentCard) return;

    const interval = setInterval(() => {
      const idleThreshold =
        getIdleThresholdSecondsForContext(
          subState === 'STUDY_SLIDE_60S'
            ? 'stage5_evidence_study_60s'
            : 'stage5_evidence_mcq'
        ) ?? 90;

      const idleElapsed = Math.floor((Date.now() - lastTouchRef.current) / 1000);
      if (idleElapsed >= idleThreshold) {
        setIdleAlertVisible(true);
        return;
      }

      if (subState === 'STUDY_SLIDE_60S') {
        setStudySecondsLeft((prev) => {
          if (prev <= 1) {
            // Reset interaction clock when the 60s reading slide auto-transitions to MCQ
            // so the student gets a fresh 60s window to answer the MCQ!
            lastTouchRef.current = Date.now();
            setSubState('MCQ_TEST');
            return STAGE5_STUDY_DURATION_SECONDS;
          }
          return prev - 1;
        });
      } else if (subState === 'MCQ_TEST' && round === 2) {
        setMcqSecondsLeft((prev) => {
          if (prev <= 1) {
            // Round 2 speed timer expired -> force 60s re-encode slide and push to back of queue
            setFeedbackBanner({
              isCorrect: false,
              message:
                '⏱️ Time expired! Re-encoding this reference fact for 60 seconds and looping it to the end of Round 2.',
            });
            setTotalLoopsTriggered((c) => c + 1);
            setStudySecondsLeft(STAGE5_STUDY_DURATION_SECONDS);
            setSubState('STUDY_SLIDE_60S');
            return ROUND2_MCQ_SPEED_SECONDS;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [currentCard, round, subState]);

  const handleTransitionToMcqNow = () => {
    registerTouch();
    setFeedbackBanner(null);
    setMcqSecondsLeft(ROUND2_MCQ_SPEED_SECONDS);
    setSubState('MCQ_TEST');
  };

  const handleSelectOption = (chosen: string) => {
    registerTouch();
    if (!currentCard) return;

    const isCorrect = chosen === currentCard.exactValueAnswer;
    if (isCorrect) {
      setFeedbackBanner({
        isCorrect: true,
        message: '✓ Spot on! Fact locked into memory.',
      });

      const remaining = queue.slice(1);
      if (remaining.length > 0) {
        setQueue(remaining);
        setStudySecondsLeft(STAGE5_STUDY_DURATION_SECONDS);
        setMcqSecondsLeft(ROUND2_MCQ_SPEED_SECONDS);
        setSubState(round === 1 ? 'STUDY_SLIDE_60S' : 'MCQ_TEST');
      } else if (round === 1) {
        // Transition to Round 2: Shuffled Final MCQ-Only Verification
        setRound(2);
        setQueue(shuffleItems(STARTER_EVIDENCE_CARDS));
        setMcqSecondsLeft(ROUND2_MCQ_SPEED_SECONDS);
        setSubState('MCQ_TEST');
      } else {
        setSubState('COMPLETE');
      }
    } else {
      // Wrong MCQ choice -> Mandatory 60s Re-Encode Study Slide + push card to back of queue
      setTotalLoopsTriggered((c) => c + 1);
      setFeedbackBanner({
        isCorrect: false,
        message: `✗ Incorrect. Correct value: "${currentCard.exactValueAnswer}". Study this card for 60 seconds—it will return at the end of the round until you hit 100%!`,
      });
      const reordered = [...queue.slice(1), currentCard];
      setQueue(reordered);
      setStudySecondsLeft(STAGE5_STUDY_DURATION_SECONDS);
      setSubState('STUDY_SLIDE_60S');
    }
  };

  const studyProgressPct = Math.round(
    (studySecondsLeft / STAGE5_STUDY_DURATION_SECONDS) * 100
  );

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      onTouchStart={registerTouch}
      style={styles.safeArea}
    >
      {/* Top Header */}
      <View style={styles.topHeader}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons
            name="arrow-back"
            size={22}
            color={Colors.light.textPrimary}
          />
        </Pressable>
        <View style={styles.headerCenter}>
          <ThemedText variant="caption" style={styles.stageBadge}>
            {round === 1
              ? 'ROUND 1 OF 2 • 60-SECOND DEEP STUDY → IMMEDIATE MCQ'
              : 'ROUND 2 OF 2 • SHUFFLED SPEED VERIFICATION (100% LOOP)'}
          </ThemedText>
          <ThemedText variant="bodySemiBold">
            Stage 5: Evidence & Reference Vault ({queue.length} Remaining)
          </ThemedText>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {feedbackBanner ? (
          <Card
            style={[
              styles.bannerCard,
              feedbackBanner.isCorrect
                ? styles.bannerPass
                : styles.bannerFail,
            ]}
          >
            <ThemedText
              variant="bodySemiBold"
              style={
                feedbackBanner.isCorrect
                  ? styles.successText
                  : styles.errorText
              }
            >
              {feedbackBanner.message}
            </ThemedText>
          </Card>
        ) : null}

        {/* SUB-STATE A: 60-SECOND DEEP READING & MEMORY ENCODING SLIDE */}
        {subState === 'STUDY_SLIDE_60S' && currentCard ? (
          <Card style={styles.mainCard}>
            <View style={styles.timerHeaderRow}>
              <View style={styles.timerPill}>
                <Ionicons
                  name="hourglass-outline"
                  size={16}
                  color={Colors.light.secondary}
                />
                <ThemedText variant="bodySemiBold" style={styles.timerPillText}>
                  60s Deep Reading Timer: {studySecondsLeft}s left
                </ThemedText>
              </View>
              <ThemedText variant="caption" style={styles.secondaryText}>
                Idle Guard: 90s (No interruption while reading)
              </ThemedText>
            </View>

            <View style={styles.timerBarTrack}>
              <View
                style={[
                  styles.timerBarFill,
                  { width: `${Math.max(3, studyProgressPct)}%` },
                ]}
              />
            </View>

            <ThemedText variant="screenTitle">{currentCard.title}</ThemedText>
            <ThemedText variant="body" style={styles.secondaryText}>
              {currentCard.questionPrompt}
            </ThemedText>

            {/* Highlighted Reference Answer Box */}
            <View style={styles.answerHighlightBox}>
              <ThemedText variant="caption" style={styles.stageBadge}>
                EXACT REFERENCE VALUE TO MEMORIZE
              </ThemedText>
              <ThemedText variant="sectionHeader" style={styles.primaryText}>
                {currentCard.exactValueAnswer}
              </ThemedText>
            </View>

            {/* Reference Table / Formula Summary */}
            <View style={styles.tableSummaryBox}>
              <ThemedText variant="bodySemiBold" style={styles.bodyText}>
                📊 {currentCard.tableOrVisualSummary}
              </ThemedText>
            </View>

            {/* Memory Hook */}
            <View style={styles.hookBox}>
              <ThemedText variant="caption" style={styles.primaryText}>
                🧠 VISUAL MEMORY HOOK (WHY THIS MAKES SENSE)
              </ThemedText>
              <ThemedText variant="body" style={styles.bodyText}>
                {currentCard.memoryHookExplanation}
              </ThemedText>
            </View>

            <Button
              title={`⚡ I Understand & Memorized It — Test Me Now (${studySecondsLeft}s)`}
              onPress={handleTransitionToMcqNow}
              variant="primary"
            />
          </Card>
        ) : null}

        {/* SUB-STATE B: SHUFFLED 4-OPTION MCQ VERIFICATION */}
        {subState === 'MCQ_TEST' && currentCard ? (
          <Card style={styles.mainCard}>
            <View style={styles.timerHeaderRow}>
              <View style={styles.timerPill}>
                <ThemedText variant="caption" style={styles.timerPillText}>
                  {round === 1
                    ? 'IMMEDIATE RECALL CHECK • OPTIONS SHUFFLED'
                    : `ROUND 2 SPEED VERIFICATION • ${mcqSecondsLeft}s LEFT`}
                </ThemedText>
              </View>
            </View>

            <ThemedText variant="questionPrompt">
              {currentCard.questionPrompt}
            </ThemedText>

            <View style={styles.optionsCol}>
              {shuffledOptions.map((opt, idx) => (
                <Pressable
                  key={`${opt}-${idx}`}
                  onPress={() => handleSelectOption(opt)}
                  style={styles.mcqOptionBtn}
                >
                  <View style={styles.optionLetterBadge}>
                    <ThemedText variant="bodySemiBold" style={styles.primaryText}>
                      {String.fromCharCode(65 + idx)}
                    </ThemedText>
                  </View>
                  <ThemedText variant="bodySemiBold" style={styles.optionText}>
                    {opt}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </Card>
        ) : null}

        {/* SUB-STATE C: 100% ACCURACY COMPLETE + IMPLICIT FSRS ENROLLMENT */}
        {subState === 'COMPLETE' ? (
          <Card style={styles.completeCard}>
            <Ionicons
              name="shield-checkmark"
              size={52}
              color={Colors.light.success}
            />
            <ThemedText variant="screenTitle">
              100% Stage 5 Reference Mastery! 🎉
            </ThemedText>
            <ThemedText variant="body" style={styles.secondaryText}>
              You verified all {STARTER_EVIDENCE_CARDS.length} scientific
              constants and reference facts across both rounds (Re-encode loops
              used: {totalLoopsTriggered}). All items are now enrolled in your
              automatic Implicit FSRS memory schedule!
            </ThemedText>

            <Button
              title="✓ Return to 2-Hour Daily Mission Flow"
              onPress={() => {
                (router.replace as (href: string) => void)('/(student)/study');
              }}
              variant="primary"
            />
          </Card>
        ) : null}
      </ScrollView>

      {/* Context-Aware Idle Pop-up (Only triggers after 90s on Study Slide or 60s on MCQ) */}
      <Modal
        animationType="fade"
        transparent
        visible={idleAlertVisible}
        onRequestClose={registerTouch}
      >
        <View style={styles.idleBackdrop}>
          <Card style={styles.idleModalCard}>
            <Ionicons
              name="pause-circle"
              size={40}
              color={Colors.light.warning}
            />
            <ThemedText variant="sectionHeader">
              Are you still studying?
            </ThemedText>
            <ThemedText variant="body" style={styles.secondaryText}>
              Tap below to resume your Stage 5 Reference Vault timer.
            </ThemedText>
            <Button
              title="Yes — Resume Stage 5 Drill"
              onPress={registerTouch}
              variant="primary"
            />
          </Card>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.sm,
  },
  backBtn: {
    padding: Spacing.xs,
  },
  headerCenter: {
    flex: 1,
  },
  stageBadge: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  bannerCard: {
    padding: Spacing.md,
  },
  bannerPass: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  bannerFail: {
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
  },
  mainCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.md,
  },
  timerHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: Spacing.xs,
  },
  timerPillText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  timerBarTrack: {
    height: 8,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.pill,
    overflow: 'hidden',
  },
  timerBarFill: {
    height: '100%',
    backgroundColor: Colors.light.secondary,
  },
  answerHighlightBox: {
    backgroundColor: Colors.light.secondaryLight,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.secondary,
    gap: 4,
  },
  tableSummaryBox: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
  },
  hookBox: {
    backgroundColor: Colors.light.primaryLight,
    padding: Spacing.md,
    borderRadius: Radii.md,
    gap: 4,
  },
  optionsCol: {
    gap: Spacing.sm,
  },
  mcqOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
    gap: Spacing.sm,
  },
  optionLetterBadge: {
    width: 32,
    height: 32,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
    color: Colors.light.textPrimary,
  },
  completeCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  primaryText: {
    color: Colors.light.primary,
  },
  secondaryText: {
    color: Colors.light.textSecondary,
  },
  bodyText: {
    color: Colors.light.textPrimary,
  },
  successText: {
    color: Colors.light.success,
  },
  errorText: {
    color: Colors.light.error,
  },
  idleBackdrop: {
    flex: 1,
    backgroundColor: `${Colors.light.textPrimary}8C`,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  idleModalCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
});
