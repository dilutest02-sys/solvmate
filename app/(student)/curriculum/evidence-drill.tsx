import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';
import {
  ChapterFullStages,
  CurriculumEvidenceUnit,
  fetchChapterFullStages,
  markUnitCompleted,
} from '@/lib/api/curriculum';
import {
  createInitialFsrsCard,
  FSRS_RATINGS,
  FsrsCardState,
  scheduleFsrsCard,
} from '@/lib/fsrs/fsrs-scheduler';
import {
  generateEvidenceMcqOptions,
  shuffleArray,
} from '@/lib/evaluation/evidence-mcq-generator';
import { appStorage } from '@/lib/storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useStudySessionContext } from '@/contexts/StudySessionContext';

const DEFAULT_CHAPTER_ID = 'chap-laws-of-motion';
const DEMO_STUDENT_ID = 'student-demo-1';
const STORAGE_KEY_STUDENT_FSRS = '@solvmate:student_fsrs';

type DrillRound = 1 | 2;
type DrillSubState = 'STUDY_SLIDE' | 'MCQ_TEST' | 'RE_ENCODE' | 'COMPLETE';

export default function EvidenceDrillRunner() {
  const router = useRouter();
  const params = useLocalSearchParams<{ chapterId?: string }>();
  const chapterId = params.chapterId || DEFAULT_CHAPTER_ID;

  const [stagesData, setStagesData] = useState<ChapterFullStages | null>(null);
  const [initialItems, setInitialItems] = useState<CurriculumEvidenceUnit[]>([]);
  const [round, setRound] = useState<DrillRound>(1);
  const [subState, setSubState] = useState<DrillSubState>('STUDY_SLIDE');

  // Queues for Round 1 and Round 2
  const [round1Queue, setRound1Queue] = useState<CurriculumEvidenceUnit[]>([]);
  const [round2Queue, setRound2Queue] = useState<CurriculumEvidenceUnit[]>([]);

  // Current Card & Shuffled Options
  const [currentCard, setCurrentCard] = useState<CurriculumEvidenceUnit | null>(null);
  const [currentOptions, setCurrentOptions] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Timers (in ms)
  const [timerMsLeft, setTimerMsLeft] = useState<number>(10000);
  const [maxTimerMs, setMaxTimerMs] = useState<number>(10000);

  // Performance tracking
  const [firstPassMissedIds, setFirstPassMissedIds] = useState<Set<string>>(new Set());
  const [loopCount, setLoopCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { setScreenContext, recordInteraction } = useStudySessionContext();

  useEffect(() => {
    setScreenContext({ type: 'interactive' });
  }, [setScreenContext]);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 1. Initial Load
  useEffect(() => {
    async function load() {
      try {
        const full = await fetchChapterFullStages(chapterId);
        setStagesData(full);
        if (full && full.stage5.evidenceItems.length > 0) {
          const items = full.stage5.evidenceItems;
          setInitialItems(items);
          setRound1Queue([...items]);
          setupCard(items[0], 1, 'STUDY_SLIDE', items);
        }
      } catch (err) {
        console.warn('[EvidenceDrill] Load error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [chapterId]);

  // Setup a card with proper timer and shuffled options
  const setupCard = (
    card: CurriculumEvidenceUnit,
    targetRound: DrillRound,
    targetState: DrillSubState,
    allCards: CurriculumEvidenceUnit[]
  ) => {
    setCurrentCard(card);
    setSelectedOption(null);
    setIsAnswerChecked(false);
    setIsCorrect(null);
    setSubState(targetState);

    // Generate fresh 4 shuffled options
    const options = generateEvidenceMcqOptions(card, allCards);
    setCurrentOptions(options);

    if (targetState === 'STUDY_SLIDE') {
      setMaxTimerMs(10000);
      setTimerMsLeft(10000);
    } else if (targetState === 'MCQ_TEST') {
      if (targetRound === 2) {
        // Round 2 has a 15-second recall exam timer
        setMaxTimerMs(15000);
        setTimerMsLeft(15000);
      } else {
        // Round 1 MCQ test is untimed until option selected
        setMaxTimerMs(0);
        setTimerMsLeft(0);
      }
    } else if (targetState === 'RE_ENCODE') {
      setMaxTimerMs(10000);
      setTimerMsLeft(10000);
    }
  };

  // 2. Active Timer Countdown Effect
  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Only run timer if maxTimerMs > 0 and subState is STUDY_SLIDE, RE_ENCODE, or Round 2 MCQ_TEST
    const shouldRunTimer =
      !isAnswerChecked &&
      subState !== 'COMPLETE' &&
      (subState === 'STUDY_SLIDE' ||
        subState === 'RE_ENCODE' ||
        (subState === 'MCQ_TEST' && round === 2));

    if (shouldRunTimer) {
      timerRef.current = setInterval(() => {
        setTimerMsLeft((prev) => {
          if (prev <= 100) {
            if (timerRef.current) clearInterval(timerRef.current);
            handleTimerExpired();
            return 0;
          }
          return prev - 100;
        });
      }, 100);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [subState, round, isAnswerChecked, currentCard]);

  // Handle timer reaching 0
  const handleTimerExpired = () => {
    if (subState === 'STUDY_SLIDE') {
      // 10s study slide finished -> transition to immediate MCQ
      if (currentCard) {
        setSubState('MCQ_TEST');
        setMaxTimerMs(0);
        setTimerMsLeft(0);
      }
    } else if (subState === 'RE_ENCODE') {
      // 10s re-encode slide finished -> advance to next card in active queue
      advanceAfterMiss();
    } else if (subState === 'MCQ_TEST' && round === 2) {
      // 15s Round 2 timer expired without answer -> counts as miss!
      handleOptionSelect('__TIME_EXPIRED__');
    }
  };

  // Early Study Skip: student taps "I've memorized it — Test me now ⚡"
  const handleSkipStudySlide = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSubState('MCQ_TEST');
    setMaxTimerMs(0);
    setTimerMsLeft(0);
  };

  // Option selection in MCQ_TEST
  const handleOptionSelect = (option: string) => {
    if (isAnswerChecked || !currentCard) return;

    if (timerRef.current) clearInterval(timerRef.current);

    setSelectedOption(option);
    setIsAnswerChecked(true);

    const isCorrectChoice = option === currentCard.exact_value.trim();
    setIsCorrect(isCorrectChoice);
    recordInteraction('question_answered', { isCorrect: isCorrectChoice });

    if (!isCorrectChoice) {
      // Track first-pass miss if occurred
      setFirstPassMissedIds((prev) => new Set(prev).add(currentCard.id));
      setLoopCount((prev) => prev + 1);
    }
  };

  // Advance queue after correct answer
  const handleContinueAfterCorrect = () => {
    if (!currentCard) return;

    if (round === 1) {
      const nextQueue = round1Queue.slice(1);
      setRound1Queue(nextQueue);

      if (nextQueue.length === 0) {
        // Round 1 Complete! Transition to Round 2 (Shuffled MCQ Only)
        setRound(2);
        const shuffledR2 = shuffleArray(initialItems);
        setRound2Queue(shuffledR2);
        setupCard(shuffledR2[0], 2, 'MCQ_TEST', initialItems);
      } else {
        // Next card in Round 1
        setupCard(nextQueue[0], 1, 'STUDY_SLIDE', initialItems);
      }
    } else {
      // Round 2 Correct
      const nextQueue = round2Queue.slice(1);
      setRound2Queue(nextQueue);

      if (nextQueue.length === 0) {
        // Round 2 Complete! 100% Accuracy Mastered across all cards!
        handleDrillComplete();
      } else {
        // Next card in Round 2 (Opens directly in MCQ_TEST)
        setupCard(nextQueue[0], 2, 'MCQ_TEST', initialItems);
      }
    }
  };

  // Start 10-Second Re-Encode Slide after an incorrect answer
  const handleTriggerReEncode = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSubState('RE_ENCODE');
    setIsAnswerChecked(false);
    setMaxTimerMs(10000);
    setTimerMsLeft(10000);
  };

  // Advance queue after re-encoding a missed card (pushes missed card to back of queue)
  const advanceAfterMiss = () => {
    if (!currentCard) return;

    if (round === 1) {
      // Push currentCard to back of Round 1 queue
      const reordered = [...round1Queue.slice(1), currentCard];
      setRound1Queue(reordered);
      setupCard(reordered[0], 1, 'STUDY_SLIDE', initialItems);
    } else {
      // Push currentCard to back of Round 2 queue
      const reordered = [...round2Queue.slice(1), currentCard];
      setRound2Queue(reordered);
      setupCard(reordered[0], 2, 'MCQ_TEST', initialItems);
    }
  };

  // Final Completion & Auto-FSRS Enrollment
  const handleDrillComplete = async () => {
    setSubState('COMPLETE');
    setIsLoading(true);

    try {
      // 1. Auto-enroll all cards into FSRS (rating 4 Easy if never missed, 3 Good if required a loop)
      const rawFsrs = await appStorage.getItem(STORAGE_KEY_STUDENT_FSRS);
      const fsrsMap: Record<string, FsrsCardState> = rawFsrs ? JSON.parse(rawFsrs) : {};
      const now = new Date();

      for (const item of initialItems) {
        const cardKey = `${DEMO_STUDENT_ID}:${item.id}`;
        const existing = fsrsMap[cardKey] || createInitialFsrsCard();
        const rating = firstPassMissedIds.has(item.id) ? FSRS_RATINGS.GOOD : FSRS_RATINGS.EASY;
        const scheduled = scheduleFsrsCard(existing, rating, now);

        fsrsMap[cardKey] = {
          ...existing,
          ...scheduled,
        };

        if (isSupabaseConfigured && supabase) {
          try {
            await supabase.from('student_card_fsrs').upsert({
              student_id: DEMO_STUDENT_ID,
              question_id: item.id,
              stability: scheduled.stability,
              difficulty: scheduled.difficulty,
              elapsed_days: scheduled.elapsed_days,
              scheduled_days: scheduled.scheduled_days,
              reps: scheduled.reps,
              lapses: scheduled.lapses,
              state: scheduled.state,
              due_date: scheduled.due_date,
              last_review: scheduled.last_review,
            });
          } catch {
            // Ignore in offline demo
          }
        }
      }

      await appStorage.setItem(STORAGE_KEY_STUDENT_FSRS, JSON.stringify(fsrsMap));
      await appStorage.setItem('@solvmate:fsrs_cards', JSON.stringify(fsrsMap));
    } catch (err) {
      console.warn('[EvidenceDrill] Error enrolling into FSRS:', err);
    }

    // 2. Mark Stage 5 Completed in student_chapter_stage_progress
    try {
      await markUnitCompleted(
        DEMO_STUDENT_ID,
        chapterId,
        'evidence-drill-done',
        'stage_5_evidence_completed'
      );
    } catch (err) {
      console.warn('[EvidenceDrill] Error marking stage complete:', err);
    }

    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.success} />
      </SafeAreaView>
    );
  }

  const activeQueue = round === 1 ? round1Queue : round2Queue;
  const totalCount = initialItems.length || 1;
  const firstPassAccuracy = Math.round(
    ((initialItems.length - firstPassMissedIds.size) / totalCount) * 100
  );

  // Timer Bar Percentage
  const timerPercent =
    maxTimerMs > 0 ? Math.max(0, Math.min(100, (timerMsLeft / maxTimerMs) * 100)) : 0;
  const secondsLeft = Math.ceil(timerMsLeft / 1000);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <Pressable onPress={() => router.back()} style={styles.backButton} hitSlop={12}>
          <Ionicons name="close" size={24} color={Colors.light.textPrimary} />
        </Pressable>

        <View style={styles.headerTitleCol}>
          <ThemedText variant="caption" color={Colors.light.success} style={styles.boldText}>
            STAGE 5 • EVIDENCE & REFERENCE VAULT
          </ThemedText>
          <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} numberOfLines={1}>
            {stagesData?.chapter.title || 'Laws of Motion'}
          </ThemedText>
        </View>

        {/* 100% Loop Badge */}
        <View style={styles.loopBadge}>
          <Ionicons name="repeat" size={14} color={Colors.light.success} style={{ marginRight: 4 }} />
          <ThemedText variant="caption" color={Colors.light.success} style={styles.boldText}>
            100% Loop
          </ThemedText>
        </View>
      </View>

      {/* Round Indicator Banner */}
      <View style={styles.roundBanner}>
        <View style={styles.roundPill}>
          <Ionicons
            name={round === 1 ? 'time-outline' : 'flash-outline'}
            size={14}
            color={Colors.light.primary}
            style={{ marginRight: 4 }}
          />
          <ThemedText variant="caption" color={Colors.light.primary} style={styles.boldText}>
            {round === 1
              ? 'Round 1 of 2: Timed Memory Encoding (10s Study → MCQ)'
              : 'Round 2 of 2: Final Speed Verification (MCQ Only — No Study Slide)'}
          </ThemedText>
        </View>

        <View style={styles.queueCountPill}>
          <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.boldText}>
            {activeQueue.length} remaining in Round {round}
          </ThemedText>
        </View>
      </View>

      {/* Main Content Area */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {subState !== 'COMPLETE' && currentCard ? (
          <View>
            {/* Depleting Timer Bar (Visible in Study Slide, Re-Encode, or Round 2 MCQ) */}
            {maxTimerMs > 0 && (
              <View style={styles.timerContainer}>
                <View style={styles.timerLabelRow}>
                  <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.boldText}>
                    {subState === 'STUDY_SLIDE' && `Study Countdown: ${secondsLeft}s`}
                    {subState === 'RE_ENCODE' && `Re-Encoding Missed Fact: ${secondsLeft}s`}
                    {subState === 'MCQ_TEST' && round === 2 && `Exam Recall Timer: ${secondsLeft}s`}
                  </ThemedText>
                  <ThemedText
                    variant="caption"
                    color={
                      secondsLeft <= 3
                        ? Colors.light.error
                        : secondsLeft <= 5
                        ? Colors.light.warning
                        : Colors.light.secondary
                    }
                    style={styles.boldText}
                  >
                    {secondsLeft}s
                  </ThemedText>
                </View>
                <View style={styles.timerTrack}>
                  <View
                    style={[
                      styles.timerFill,
                      {
                        width: `${timerPercent}%`,
                        backgroundColor:
                          secondsLeft <= 3
                            ? Colors.light.error
                            : secondsLeft <= 5
                            ? Colors.light.warning
                            : Colors.light.secondary,
                      },
                    ]}
                  />
                </View>
              </View>
            )}

            {/* ============================================================= */}
            {/* SUB-STATE A: 10-SECOND TIMED STUDY SLIDE */}
            {/* ============================================================= */}
            {(subState === 'STUDY_SLIDE' || subState === 'RE_ENCODE') && (
              <Card style={styles.studyCard}>
                <View style={styles.contextBadge}>
                  <Ionicons name="sparkles" size={14} color={Colors.light.primary} style={{ marginRight: 4 }} />
                  <ThemedText variant="caption" color={Colors.light.primary} style={styles.boldText}>
                    {subState === 'RE_ENCODE'
                      ? '⚠️ Missed Fact Re-Encoding'
                      : currentCard.context_text || 'Exact Scientific Constant'}
                  </ThemedText>
                </View>

                <ThemedText variant="questionPrompt" color={Colors.light.textPrimary} style={styles.promptText}>
                  {currentCard.prompt}
                </ThemedText>

                {/* Highlighted Answer Box */}
                <View style={styles.highlightedAnswerBox}>
                  <ThemedText variant="caption" color={Colors.light.secondary} style={styles.boldText}>
                    EXACT VALUE & FORMULA:
                  </ThemedText>
                  <ThemedText variant="screenTitle" color={Colors.light.secondary} style={styles.exactValueText}>
                    {currentCard.exact_value}
                  </ThemedText>
                  {currentCard.unit && (
                    <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: 2 }}>
                      Standard Units: {currentCard.unit}
                    </ThemedText>
                  )}
                </View>

                {/* Explanation / Memory Tip */}
                {currentCard.explanation && (
                  <View style={styles.explanationBox}>
                    <ThemedText variant="caption" color={Colors.light.primary} style={styles.boldText}>
                      Memory Anchor / Intuition:
                    </ThemedText>
                    <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: 4, lineHeight: 22 }}>
                      {currentCard.explanation}
                    </ThemedText>
                  </View>
                )}

                {/* Early Action Button (Study Slide) */}
                {subState === 'STUDY_SLIDE' && (
                  <Button
                    title="I've memorized it — Test me now ⚡"
                    variant="primary"
                    size="lg"
                    onPress={handleSkipStudySlide}
                    style={{ marginTop: Spacing.xl }}
                  />
                )}

                {/* Early Skip Re-Encode */}
                {subState === 'RE_ENCODE' && (
                  <Button
                    title="Got it, Continue Drill →"
                    variant="secondary"
                    size="lg"
                    onPress={advanceAfterMiss}
                    style={{ marginTop: Spacing.xl }}
                  />
                )}
              </Card>
            )}

            {/* ============================================================= */}
            {/* SUB-STATE B: OBJECTIVE 4-OPTION MCQ CHECK */}
            {/* ============================================================= */}
            {subState === 'MCQ_TEST' && (
              <Card style={styles.mcqCard}>
                <View style={styles.contextBadge}>
                  <Ionicons name="help-circle-outline" size={14} color={Colors.light.primary} style={{ marginRight: 4 }} />
                  <ThemedText variant="caption" color={Colors.light.primary} style={styles.boldText}>
                    {round === 1 ? 'Objective Recall Check' : 'Final Speed Recall Check (15s)'}
                  </ThemedText>
                </View>

                <ThemedText variant="questionPrompt" color={Colors.light.textPrimary} style={styles.promptText}>
                  {currentCard.prompt}
                </ThemedText>

                {/* 4 Shuffled Options */}
                <View style={styles.optionsList}>
                  {currentOptions.map((opt, idx) => {
                    const isSelected = selectedOption === opt;
                    const isCorrectAnswer = opt === currentCard.exact_value.trim();

                    return (
                      <Pressable
                        key={idx}
                        disabled={isAnswerChecked}
                        onPress={() => handleOptionSelect(opt)}
                        style={[
                          styles.optionBtn,
                          isSelected && styles.optionBtnSelected,
                          isAnswerChecked && isCorrectAnswer && styles.optionBtnCorrect,
                          isAnswerChecked && isSelected && !isCorrectAnswer && styles.optionBtnWrong,
                        ]}
                      >
                        <View
                          style={[
                            styles.optionLetterBox,
                            isSelected && styles.optionLetterBoxSelected,
                            isAnswerChecked && isCorrectAnswer && styles.optionLetterBoxCorrect,
                            isAnswerChecked && isSelected && !isCorrectAnswer && styles.optionLetterBoxWrong,
                          ]}
                        >
                          <ThemedText
                            variant="caption"
                            color={
                              isAnswerChecked && (isCorrectAnswer || isSelected)
                                ? Colors.light.textInverse
                                : Colors.light.textPrimary
                            }
                            style={styles.boldText}
                          >
                            {String.fromCharCode(65 + idx)}
                          </ThemedText>
                        </View>
                        <ThemedText
                          variant="bodySemiBold"
                          color={Colors.light.textPrimary}
                          style={{ flex: 1, lineHeight: 22 }}
                        >
                          {opt}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Feedback Sheet (Correct) */}
                {isAnswerChecked && isCorrect && (
                  <View style={styles.successFeedbackSheet}>
                    <View style={styles.feedbackRow}>
                      <Ionicons name="checkmark-circle" size={24} color={Colors.light.success} style={{ marginRight: 8 }} />
                      <View style={{ flex: 1 }}>
                        <ThemedText variant="bodySemiBold" color={Colors.light.success}>
                          Exact Recall Correct! ✓
                        </ThemedText>
                        <ThemedText variant="caption" color={Colors.light.textSecondary}>
                          {round === 1
                            ? 'Cleared for Round 1! Fact locked in memory.'
                            : 'Mastered! Fact permanently verified for this session.'}
                        </ThemedText>
                      </View>
                    </View>
                    <Button
                      title="Next Fact →"
                      variant="primary"
                      size="md"
                      onPress={handleContinueAfterCorrect}
                      style={{ marginTop: Spacing.sm }}
                    />
                  </View>
                )}

                {/* Feedback Sheet (Incorrect or Expired) */}
                {isAnswerChecked && !isCorrect && (
                  <View style={styles.errorFeedbackSheet}>
                    <View style={styles.feedbackRow}>
                      <Ionicons name="alert-circle" size={24} color={Colors.light.error} style={{ marginRight: 8 }} />
                      <View style={{ flex: 1 }}>
                        <ThemedText variant="bodySemiBold" color={Colors.light.error}>
                          {selectedOption === '__TIME_EXPIRED__'
                            ? "Time's Up! (15s limit)"
                            : 'Missed Fact — 100% Loop Enforced'}
                        </ThemedText>
                        <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: 2 }}>
                          Correct Answer: <ThemedText variant="caption" color={Colors.light.error} style={styles.boldText}>{currentCard.exact_value}</ThemedText>
                        </ThemedText>
                      </View>
                    </View>

                    <Button
                      title="Start 10s Re-Encode Study Slide →"
                      variant="secondary"
                      size="md"
                      onPress={handleTriggerReEncode}
                      style={{ marginTop: Spacing.sm }}
                    />
                  </View>
                )}
              </Card>
            )}
          </View>
        ) : (
          /* ============================================================= */
          /* COMPLETE STATE: CELEBRATION & AUTO-FSRS ENROLLMENT */
          /* ============================================================= */
          <Card style={styles.completionCard}>
            <Ionicons name="checkmark-done-circle" size={68} color={Colors.light.success} />
            <ThemedText variant="screenTitle" style={{ marginTop: Spacing.md, textAlign: 'center' }}>
              100% Recall Achieved! 🏆
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary} style={{ textAlign: 'center', marginTop: 4, lineHeight: 22 }}>
              You successfully mastered 100% of the chapter constants, formulas, and exact values through both progressive rounds!
            </ThemedText>

            {/* Performance Stats */}
            <View style={styles.statsSummaryGrid}>
              <View style={styles.statBox}>
                <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.boldText}>
                  FACTS MASTERED
                </ThemedText>
                <ThemedText variant="sectionHeader" color={Colors.light.primary} style={{ marginTop: 2 }}>
                  {initialItems.length}
                </ThemedText>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statBox}>
                <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.boldText}>
                  FIRST-PASS ACCURACY
                </ThemedText>
                <ThemedText variant="sectionHeader" color={Colors.light.secondary} style={{ marginTop: 2 }}>
                  {firstPassAccuracy}%
                </ThemedText>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statBox}>
                <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.boldText}>
                  FINAL ACCURACY
                </ThemedText>
                <ThemedText variant="sectionHeader" color={Colors.light.success} style={{ marginTop: 2 }}>
                  100%
                </ThemedText>
              </View>
            </View>

            {/* Auto-FSRS Badge */}
            <View style={styles.autoFsrsBadge}>
              <Ionicons name="shield-checkmark" size={24} color={Colors.light.secondary} style={{ marginRight: 8 }} />
              <View style={{ flex: 1 }}>
                <ThemedText variant="bodySemiBold" color={Colors.light.secondary}>
                  All Facts Enrolled in Daily FSRS Memory Recall
                </ThemedText>
                <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: 2 }}>
                  Cards passed on first attempt are scheduled with Easy intervals; looped cards with Good intervals.
                </ThemedText>
              </View>
            </View>

            <Button
              title="Return to Chapter Path"
              variant="primary"
              size="lg"
              onPress={() => router.replace('/(student)/curriculum' as any)}
              style={{ width: '100%', marginTop: Spacing.xl }}
            />
          </Card>
        )}
      </ScrollView>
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
    backgroundColor: Colors.light.background,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    backgroundColor: Colors.light.card,
  },
  backButton: {
    padding: Spacing.xs,
  },
  headerTitleCol: {
    flex: 1,
    marginHorizontal: Spacing.sm,
  },
  loopBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.successBg,
    borderWidth: 1,
    borderColor: Colors.light.success,
  },
  roundBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.light.primaryLight,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  roundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  queueCountPill: {
    paddingVertical: 2,
    paddingHorizontal: Spacing.xs,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  timerContainer: {
    marginBottom: Spacing.md,
  },
  timerLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  timerTrack: {
    height: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.border,
    overflow: 'hidden',
  },
  timerFill: {
    height: '100%',
    borderRadius: Radii.pill,
  },
  studyCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radii.lg,
    ...Shadows.md,
  },
  mcqCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radii.lg,
    ...Shadows.md,
  },
  contextBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 3,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
  },
  promptText: {
    marginTop: Spacing.md,
    lineHeight: 26,
  },
  highlightedAnswerBox: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.secondaryLight,
    borderWidth: 1.5,
    borderColor: Colors.light.secondary,
  },
  exactValueText: {
    marginTop: 4,
    fontWeight: '800',
  },
  explanationBox: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  optionsList: {
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.sm,
  },
  optionBtnSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  optionBtnCorrect: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  optionBtnWrong: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
  },
  optionLetterBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.light.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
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
  successFeedbackSheet: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.successBg,
    borderWidth: 1,
    borderColor: Colors.light.success,
  },
  errorFeedbackSheet: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.errorBg,
    borderWidth: 1,
    borderColor: Colors.light.error,
  },
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  completionCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    backgroundColor: Colors.light.card,
  },
  statsSummaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '100%',
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.light.border,
  },
  autoFsrsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.lg,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.secondaryLight,
    borderWidth: 1,
    borderColor: Colors.light.secondary,
    width: '100%',
  },
  boldText: {
    fontWeight: '700',
  },
});
