// File: app/(student)/study/index.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import {
  DailyMissionStepItem,
  generateDailyTwoHourMissionBlueprint,
  HARD_DEBT_LOCK_THRESHOLD_MINUTES,
  StudentDebtLockReason,
} from '@/lib/habit/daily-mission-and-debt-engine';
import {
  buildDailyWeaknessAndFsrsReviewQueue,
  ConceptWeaknessState,
} from '@/lib/fsrs/weakness-priority-engine';
import {
  selectNextCareerMicroQuestion,
} from '@/lib/career/career-discovery-engine';
import { MindCoolingBreakModal } from '@/components/habit/MindCoolingBreakModal';
import { EarlyExitAndGradeModal } from '@/components/habit/EarlyExitAndGradeModal';
import {
  CareerDiscoveryOption,
  CareerDiscoveryQuestionRow,
  DebtRepaymentMode,
  WeaknessRankLevel,
} from '@/types/database';

const DAILY_MISSION_STORAGE_KEY = '@solvmate:v2_daily_mission_state';
const CAREER_RESPONSES_STORAGE_KEY = '@solvmate:v2_career_responses';

const DEBT_LOCK_REASONS: readonly {
  reason: StudentDebtLockReason;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
}[] = [
  {
    reason: 'health_medical',
    label: 'Health / Medical',
    icon: 'medkit-outline',
    description: 'Fell ill, medical emergency, or doctor advice to rest.',
  },
  {
    reason: 'school_exams',
    label: 'School Exams',
    icon: 'school-outline',
    description: 'School midterms, board exams, or practical exam schedules.',
  },
  {
    reason: 'concept_difficulty',
    label: 'Concept Difficulty',
    icon: 'bulb-outline',
    description: 'Got stuck on complex physics/maths concepts and need teacher guidance.',
  },
  {
    reason: 'time_management',
    label: 'Time Management',
    icon: 'time-outline',
    description: 'Fell behind schedule and need a manageable catch-up plan.',
  },
];

const STARTER_CONCEPT_WEAKNESS_LIST: readonly ConceptWeaknessState[] = [
  {
    conceptId: 'concept-lom-2',
    conceptTitle: 'Newton’s Second Law & Net Force (F = ma)',
    chapterId: 'chapter-laws-of-motion',
    status: 'needs_reinforcement',
    accuracyScore: 48,
    totalAttempts: 6,
    repeatedMistakeCount: 3,
    weaknessRank: 'weakest',
    weaknessScore: 86,
    isGraduatedToStudied: true,
    fsrsCard: null,
  },
  {
    conceptId: 'concept-lom-3',
    conceptTitle: 'Resolving Inclined Plane Components (mg sinθ)',
    chapterId: 'chapter-laws-of-motion',
    status: 'needs_reinforcement',
    accuracyScore: 62,
    totalAttempts: 5,
    repeatedMistakeCount: 2,
    weaknessRank: 'weak',
    weaknessScore: 64,
    isGraduatedToStudied: true,
    fsrsCard: null,
  },
  {
    conceptId: 'concept-lom-1',
    conceptTitle: 'Inertia & Reference Frames',
    chapterId: 'chapter-laws-of-motion',
    status: 'provisional_mastery',
    accuracyScore: 82,
    totalAttempts: 8,
    repeatedMistakeCount: 0,
    weaknessRank: 'good',
    weaknessScore: 24,
    isGraduatedToStudied: true,
    fsrsCard: null,
  },
  {
    conceptId: 'concept-math-trig-1',
    conceptTitle: 'Standard Trigonometric Ratios (30°, 45°, 60°)',
    chapterId: 'chapter-laws-of-motion',
    status: 'retained_mastery',
    accuracyScore: 94,
    totalAttempts: 12,
    repeatedMistakeCount: 0,
    weaknessRank: 'very_good',
    weaknessScore: 10,
    isGraduatedToStudied: true,
    fsrsCard: null,
  },
];

const SAMPLE_QUESTION_POOL_BY_CONCEPT: Readonly<Record<string, readonly string[]>> = {
  'concept-lom-2': [
    'q-lom2-1', 'q-lom2-2', 'q-lom2-3', 'q-lom2-4', 'q-lom2-5',
    'q-lom2-6', 'q-lom2-7', 'q-lom2-8', 'q-lom2-9', 'q-lom2-10',
  ],
  'concept-lom-3': ['q-lom3-1', 'q-lom3-2', 'q-lom3-3', 'q-lom3-4', 'q-lom3-5'],
  'concept-lom-1': ['q-lom1-1', 'q-lom1-2', 'q-lom1-3'],
  'concept-math-trig-1': ['q-trig-1', 'q-trig-2', 'q-trig-3'],
};

function getWeaknessRankBadgeLabel(rank: WeaknessRankLevel): string {
  switch (rank) {
    case 'weakest':
      return '🚨 Weakest (10 Daily Qs)';
    case 'weak':
      return '⚠️ Weak (5 Daily Qs)';
    case 'okay':
      return '◐ Okay (3 Daily Qs)';
    case 'good':
      return '✓ Good (3 FSRS Qs)';
    case 'very_good':
      return '🌟 Very Good (Retained)';
  }
}

export default function StudentAutonomousStudyFlowScreen() {
  const router = useRouter();
  const {
    profile,
    updateStudentOnboardingProfile,
    isDebtLocked,
    requestAdminDebtUnlock,
    simulateDebtLock,
  } = useAuth();

  const isLocked = Boolean(
    isDebtLocked ||
      (profile?.role === 'student' &&
        (profile?.accumulated_debt_minutes ?? 0) >=
          HARD_DEBT_LOCK_THRESHOLD_MINUTES)
  );

  const [selectedLockReason, setSelectedLockReason] =
    useState<StudentDebtLockReason>('concept_difficulty');
  const [isSubmittingUnlock, setIsSubmittingUnlock] = useState<boolean>(false);
  const [unlockSuccessMessage, setUnlockSuccessMessage] = useState<string | null>(
    null
  );

  const handleRequestUnlock = async () => {
    setIsSubmittingUnlock(true);
    try {
      await requestAdminDebtUnlock();
      setUnlockSuccessMessage(
        '✓ Admin permission request submitted. In Demo mode, your debt has been reduced to 120m so you can resume study!'
      );
    } catch {
      setUnlockSuccessMessage(
        'Failed to submit request. Please try contacting admin directly.'
      );
    } finally {
      setIsSubmittingUnlock(false);
    }
  };

  // Automatic In-App vs. Effective Timer State (Starts automatically on screen mount)
  const [inAppSecondsToday, setInAppSecondsToday] = useState<number>(0);
  const [effectiveSecondsToday, setEffectiveSecondsToday] = useState<number>(0);
  const [elapsedSecondsInBlock, setElapsedSecondsInBlock] = useState<number>(0);
  const [completedBlocksCount, setCompletedBlocksCount] = useState<number>(0);
  const [completedStepIds, setCompletedStepIds] = useState<string[]>([]);

  // 60-Second Context-Aware Idle Detection State
  const lastInteractionTimestampRef = useRef<number>(Date.now());
  const [isIdleModalVisible, setIsIdleModalVisible] = useState<boolean>(false);

  // Modals State
  const [breakModalVisible, setBreakModalVisible] = useState<boolean>(false);
  const [exitGradeModalVisible, setExitGradeModalVisible] = useState<boolean>(false);
  const [weakConceptsModalVisible, setWeakConceptsModalVisible] = useState<boolean>(false);
  const [answeredCareerQuestionIds, setAnsweredCareerQuestionIds] = useState<string[]>([]);
  const [activeCareerQuestion, setActiveCareerQuestion] =
    useState<CareerDiscoveryQuestionRow | null>(null);

  const registerUserInteraction = useCallback(() => {
    lastInteractionTimestampRef.current = Date.now();
    if (isIdleModalVisible) {
      setIsIdleModalVisible(false);
    }
  }, [isIdleModalVisible]);

  // Load saved daily state on mount
  useEffect(() => {
    AsyncStorage.getItem(DAILY_MISSION_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as {
          date: string;
          inAppSeconds: number;
          effectiveSeconds: number;
          elapsedBlockSeconds: number;
          completedBlocks: number;
          completedStepIds: string[];
        };
        const todayIso = new Date().toISOString().slice(0, 10);
        if (parsed.date === todayIso) {
          setInAppSecondsToday(parsed.inAppSeconds ?? 0);
          setEffectiveSecondsToday(parsed.effectiveSeconds ?? 0);
          setElapsedSecondsInBlock(parsed.elapsedBlockSeconds ?? 0);
          setCompletedBlocksCount(parsed.completedBlocks ?? 0);
          setCompletedStepIds(parsed.completedStepIds ?? []);
        }
      })
      .catch(() => {});

    AsyncStorage.getItem(CAREER_RESPONSES_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Array<{ questionId: string }>;
        setAnsweredCareerQuestionIds(parsed.map((item) => item.questionId));
      })
      .catch(() => {});
  }, []);

  // Automatic 1-Second Study & Idle Heartbeat
  useEffect(() => {
    if (isLocked) return;

    const interval = setInterval(() => {
      setInAppSecondsToday((prev) => prev + 1);

      const secondsSinceTouch = Math.floor(
        (Date.now() - lastInteractionTimestampRef.current) / 1000
      );

      if (secondsSinceTouch >= 60 && !breakModalVisible && !exitGradeModalVisible) {
        setIsIdleModalVisible(true);
        return;
      }

      if (!isIdleModalVisible && !breakModalVisible && !exitGradeModalVisible) {
        setEffectiveSecondsToday((prev) => prev + 1);
        setElapsedSecondsInBlock((prev) => {
          const next = prev + 1;
          // Auto-trigger 5-Minute Mind-Cooling Break when a 25-minute (1500s) block completes!
          if (next >= 1500) {
            const nextQ = selectNextCareerMicroQuestion({
              studentGrade: profile?.grade_level ?? 'class_9',
              answeredQuestionIds: answeredCareerQuestionIds,
            });
            setActiveCareerQuestion(nextQ);
            setBreakModalVisible(true);
            setCompletedBlocksCount((c) => Math.min(4, c + 1));
            return 0;
          }
          return next;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [
    answeredCareerQuestionIds,
    breakModalVisible,
    exitGradeModalVisible,
    isIdleModalVisible,
    isLocked,
    profile?.grade_level,
  ]);

  // Persist daily progress periodically
  useEffect(() => {
    if (inAppSecondsToday % 10 !== 0) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    AsyncStorage.setItem(
      DAILY_MISSION_STORAGE_KEY,
      JSON.stringify({
        date: todayIso,
        inAppSeconds: inAppSecondsToday,
        effectiveSeconds: effectiveSecondsToday,
        elapsedBlockSeconds: elapsedSecondsInBlock,
        completedBlocks: completedBlocksCount,
        completedStepIds,
      })
    ).catch(() => {});
  }, [
    completedBlocksCount,
    completedStepIds,
    effectiveSecondsToday,
    elapsedSecondsInBlock,
    inAppSecondsToday,
  ]);

  // Build Time-Boxed Weakness & FSRS Review Queue (10 Qs #1 Weakest, 5 Qs #2 Weak, 3 Qs Good)
  const reviewAllocation = useMemo(() => {
    return buildDailyWeaknessAndFsrsReviewQueue({
      concepts: STARTER_CONCEPT_WEAKNESS_LIST,
      questionPoolByConceptId: SAMPLE_QUESTION_POOL_BY_CONCEPT,
      planTier: profile?.plan_tier ?? 'premium',
      maxTotalQuestions: 18,
    });
  }, [profile?.plan_tier]);

  // Generate Today's 2-Hour Autonomous Mission Flow
  const missionBlueprint = useMemo(() => {
    return generateDailyTwoHourMissionBlueprint({
      studentGrade: profile?.grade_level ?? 'class_9',
      planTier: profile?.plan_tier ?? 'premium',
      accumulatedDebtMinutes: profile?.accumulated_debt_minutes ?? 20,
      repaymentMode: profile?.debt_repayment_mode ?? 'plus_10_daily',
      hasUncompletedMetaModule: true,
      metaModuleTitle: 'Tool #1: Turning 2D Pages into 3D Brain Maps',
      classesCompletedThisWeek: 0,
      activeChapterTitle: 'Chapter 1: Laws of Motion & Forces',
      nextConceptTitle: 'Newton’s Second Law & Momentum',
      weaknessSlots: reviewAllocation.slots,
    });
  }, [
    profile?.accumulated_debt_minutes,
    profile?.debt_repayment_mode,
    profile?.grade_level,
    profile?.plan_tier,
    reviewAllocation.slots,
  ]);

  const totalTargetSeconds = missionBlueprint.totalTargetMinutesToday * 60;
  const completionPct = Math.min(
    100,
    Math.round((effectiveSecondsToday / Math.max(1, totalTargetSeconds)) * 100)
  );
  const remainingTargetMinutes = Math.max(
    0,
    missionBlueprint.totalTargetMinutesToday - Math.floor(effectiveSecondsToday / 60)
  );
  const blockRemainingSeconds = Math.max(0, 1500 - elapsedSecondsInBlock);

  // Duolingo-Style Time-of-Day Dynamic Status Message
  const duolingoTimeBanner = useMemo(() => {
    const hour = new Date().getHours();
    if (completionPct >= 100) {
      return {
        tone: 'success' as const,
        icon: 'trophy' as const,
        title: '🎉 Full 2-Hour Daily Mission Complete!',
        message:
          'You crushed 100% of today’s target early! Your streak and S-Grade rank are locked in.',
      };
    }
    if (hour < 12 && completionPct < 5) {
      return {
        tone: 'info' as const,
        icon: 'sunny-outline' as const,
        title: '☀️ Morning Check-In: Not started yet!',
        message: `Your ${missionBlueprint.totalTargetMinutesToday}m guided flow is ready. Finish Block 1 (25m) this morning to stay ahead!`,
      };
    }
    if (hour >= 12 && hour < 17) {
      return {
        tone: 'info' as const,
        icon: 'flash-outline' as const,
        title: `⚡ Noon Update: You are ${completionPct}% complete!`,
        message: `Keep going — complete the remaining ${100 - completionPct}% (${remainingTargetMinutes} mins) to protect your streak.`,
      };
    }
    if (hour >= 17 && hour < 21) {
      return {
        tone: 'warning' as const,
        icon: 'alarm-outline' as const,
        title: `⏳ Evening Reminder: Only ${remainingTargetMinutes} mins left to finish!`,
        message: `You have completed ${completionPct}% so far. Lock in your next 25-minute block before 9:00 PM!`,
      };
    }
    return {
      tone: 'warning' as const,
      icon: 'moon-outline' as const,
      title: `🌙 Night Wrap-Up: ${completionPct}% Completed (${100 - completionPct}% Unfinished)`,
      message: `Your remaining ${100 - completionPct}% (${remainingTargetMinutes} mins) will roll into your Study Debt (+10m/day or Weekend Catch-Up, capped at 2h max).`,
    };
  }, [
    completionPct,
    missionBlueprint.totalTargetMinutesToday,
    remainingTargetMinutes,
  ]);

  const formatMmSs = (sec: number): string => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleStepPress = (step: DailyMissionStepItem) => {
    registerUserInteraction();
    setCompletedStepIds((prev) =>
      prev.includes(step.id) ? prev : [...prev, step.id]
    );

    if (
      step.stepType === 'mind_cooling_break_5m' ||
      step.stepType === 'peak_thinking_career_card'
    ) {
      const nextQ = selectNextCareerMicroQuestion({
        studentGrade: profile?.grade_level ?? 'class_9',
        answeredQuestionIds: answeredCareerQuestionIds,
      });
      setActiveCareerQuestion(nextQ);
      setBreakModalVisible(true);
      return;
    }

    if (step.stepType === 'how_to_learn_weekly_class') {
      (router.push as (href: string) => void)('/(student)/brain-lab');
      return;
    }

    (router.push as (href: string) => void)(step.targetRoute);
  };

  const handleRecordCareerAnswer = async (
    question: CareerDiscoveryQuestionRow,
    selectedOption: CareerDiscoveryOption
  ) => {
    const nextIds = Array.from(
      new Set([...answeredCareerQuestionIds, question.id])
    );
    setAnsweredCareerQuestionIds(nextIds);
    try {
      const existingRaw = await AsyncStorage.getItem(
        CAREER_RESPONSES_STORAGE_KEY
      );
      const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
      existing.push({
        questionId: question.id,
        optionId: selectedOption.id,
        passionTag: selectedOption.passionTag,
        domainWeights: selectedOption.domainWeights,
        recordedAt: new Date().toISOString(),
      });
      await AsyncStorage.setItem(
        CAREER_RESPONSES_STORAGE_KEY,
        JSON.stringify(existing)
      );
    } catch {
      // Ignore storage error in demo
    }
  };

  const handleSwitchDebtMode = async (mode: DebtRepaymentMode) => {
    registerUserInteraction();
    if (!profile) return;
    await updateStudentOnboardingProfile({
      grade_level: profile.grade_level,
      plan_tier: profile.plan_tier,
      hobbies: profile.hobbies,
      interests: profile.interests,
      ambitions: profile.ambitions,
      debt_repayment_mode: mode,
      onboarding_completed: true,
    });
  };

  // If 6-Hour Hard Debt Lockout applies, block the entire study flow with the Lock Screen
  if (isLocked) {
    const currentDebtMinutes = profile?.accumulated_debt_minutes ?? 360;
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.lockScrollContent}>
          <Card style={styles.lockCard}>
            <View style={styles.lockIconWrap}>
              <Ionicons name="lock-closed" size={44} color={Colors.light.error} />
            </View>

            <View style={styles.lockBadge}>
              <ThemedText variant="caption" style={styles.lockBadgeText}>
                CRITICAL 6-HOUR HARD DEBT LOCKOUT
              </ThemedText>
            </View>

            <ThemedText variant="screenTitle" style={styles.lockTitle}>
              Study Portal Locked
            </ThemedText>

            <ThemedText variant="body" style={styles.lockDescription}>
              Your accumulated study debt has reached{' '}
              <ThemedText variant="bodySemiBold" style={{ color: Colors.light.error }}>
                {currentDebtMinutes} minutes
              </ThemedText>{' '}
              (6-Hour Max Cap). Solvmate enforces this hard lockout to prevent
              demoralizing backlog spirals and protect you from burnout.
            </ThemedText>

            {/* Debt Meter */}
            <View style={styles.lockMeterBox}>
              <View style={styles.lockMeterHeader}>
                <ThemedText variant="caption" style={styles.secondaryText}>
                  Current Backlog vs Max Cap
                </ThemedText>
                <ThemedText variant="caption" style={styles.lockCapText}>
                  {currentDebtMinutes}m / {HARD_DEBT_LOCK_THRESHOLD_MINUTES}m
                </ThemedText>
              </View>
              <View style={styles.lockMeterTrack}>
                <View style={styles.lockMeterFill} />
              </View>
            </View>

            {unlockSuccessMessage ? (
              <View style={styles.lockSuccessBox}>
                <Ionicons
                  name="checkmark-circle"
                  size={24}
                  color={Colors.light.success}
                />
                <ThemedText variant="body" style={styles.lockSuccessText}>
                  {unlockSuccessMessage}
                </ThemedText>
              </View>
            ) : (
              <>
                <ThemedText variant="sectionHeader" style={styles.lockSectionHeader}>
                  Why did you fall behind?
                </ThemedText>
                <ThemedText variant="caption" style={styles.secondaryText}>
                  Select the reason to request an administrative waiver or catch-up adjustment:
                </ThemedText>

                <View style={styles.reasonsList}>
                  {DEBT_LOCK_REASONS.map((item) => {
                    const isSelected = selectedLockReason === item.reason;
                    return (
                      <Pressable
                        key={item.reason}
                        onPress={() => setSelectedLockReason(item.reason)}
                        style={[
                          styles.reasonCard,
                          isSelected && styles.reasonCardSelected,
                        ]}
                      >
                        <View style={styles.reasonTopRow}>
                          <Ionicons
                            name={item.icon}
                            size={20}
                            color={
                              isSelected
                                ? Colors.light.primary
                                : Colors.light.textSecondary
                            }
                          />
                          <ThemedText
                            variant="bodySemiBold"
                            style={
                              isSelected
                                ? styles.reasonLabelSelected
                                : styles.reasonLabel
                            }
                          >
                            {item.label}
                          </ThemedText>
                        </View>
                        <ThemedText
                          variant="caption"
                          style={styles.reasonDescription}
                        >
                          {item.description}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.actionButtonsCol}>
                  <Button
                    title={
                      isSubmittingUnlock
                        ? 'Submitting Request...'
                        : '📩 Request Admin Permission'
                    }
                    onPress={handleRequestUnlock}
                    variant="primary"
                    disabled={isSubmittingUnlock}
                  />

                  <Button
                    title="💬 Message Founder / Teacher on WhatsApp"
                    onPress={() => {
                      const msg = encodeURIComponent(
                        `Hi Solvmate Admin, my study portal is locked (Debt: ${currentDebtMinutes}m). Reason: ${selectedLockReason}. Please assist with unlocking.`
                      );
                      Linking.openURL(`https://wa.me/?text=${msg}`).catch(
                        () => {}
                      );
                    }}
                    variant="outline"
                  />
                </View>
              </>
            )}

            {/* Developer / Demo Simulator Toggle */}
            <View style={styles.simulatorBox}>
              <ThemedText variant="caption" style={styles.simulatorLabel}>
                🧪 DEV / DEMO TESTING CONTROLS
              </ThemedText>
              <Button
                title="⚡ Instant Admin Unlock (Reset Debt to 20m)"
                onPress={() => simulateDebtLock(false)}
                variant="secondary"
              />
            </View>
          </Card>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Find the first uncompleted mission step for the 1-Tap "Continue Flow" button
  const currentActiveStep =
    missionBlueprint.steps.find((s) => !completedStepIds.includes(s.id)) ??
    missionBlueprint.steps[0];

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      onTouchStart={registerUserInteraction}
      style={styles.safeArea}
    >
      {/* 1. COMPACT TOP AUTO-TRACKING STATUS BAR (Zero wasted screen space) */}
      <View style={styles.compactTopBar}>
        <View style={styles.topBarLeft}>
          <View style={styles.livePulseDot} />
          <View>
            <View style={styles.targetRow}>
              <ThemedText variant="bodySemiBold" style={styles.topTargetText}>
                Goal: 2h 00m
                {missionBlueprint.todayDebtAddedMinutes > 0
                  ? ` (+${missionBlueprint.todayDebtAddedMinutes}m Debt)`
                  : ''}
              </ThemedText>
              <View style={styles.onTrackBadge}>
                <ThemedText variant="caption" style={styles.onTrackBadgeText}>
                  {completionPct}% • On Track
                </ThemedText>
              </View>
            </View>
            <View style={styles.miniProgressTrack}>
              <View
                style={[
                  styles.miniProgressFill,
                  { width: `${Math.max(4, completionPct)}%` },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Compact 25m Block Countdown + Streak + Exit/Grade Trigger */}
        <View style={styles.topBarRight}>
          <Pressable
            onPress={() => {
              const nextQ = selectNextCareerMicroQuestion({
                studentGrade: profile?.grade_level ?? 'class_9',
                answeredQuestionIds: answeredCareerQuestionIds,
              });
              setActiveCareerQuestion(nextQ);
              setBreakModalVisible(true);
            }}
            style={styles.blockTimerPill}
          >
            <Ionicons
              name="timer-outline"
              size={15}
              color={Colors.light.primary}
            />
            <ThemedText variant="caption" style={styles.blockTimerText}>
              25m: {formatMmSs(blockRemainingSeconds)}
            </ThemedText>
          </Pressable>

          <View style={styles.streakPill}>
            <ThemedText variant="caption" style={styles.streakPillText}>
              🔥 {profile?.streak_count ?? 12}
              {profile?.streak_freeze_available !== false ? ' ❄️' : ''}
            </ThemedText>
          </View>

          <Pressable
            onPress={() => setExitGradeModalVisible(true)}
            style={styles.gradeExitBtn}
          >
            <Ionicons
              name="stats-chart"
              size={16}
              color={Colors.light.textPrimary}
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        onScrollBeginDrag={registerUserInteraction}
        scrollEventThrottle={400}
      >
        {/* 2. DUOLINGO-STYLE TIME-OF-DAY REMINDER BANNER */}
        <Card
          style={[
            styles.duolingoBanner,
            duolingoTimeBanner.tone === 'success'
              ? styles.duolingoBannerSuccess
              : duolingoTimeBanner.tone === 'info'
              ? styles.duolingoBannerInfo
              : styles.duolingoBannerWarn,
          ]}
        >
          <View style={styles.duolingoBannerRow}>
            <Ionicons
              name={duolingoTimeBanner.icon}
              size={24}
              color={
                duolingoTimeBanner.tone === 'success'
                  ? Colors.light.success
                  : duolingoTimeBanner.tone === 'info'
                  ? Colors.light.primary
                  : Colors.light.warning
              }
            />
            <View style={styles.duolingoTextCol}>
              <ThemedText variant="bodySemiBold">
                {duolingoTimeBanner.title}
              </ThemedText>
              <ThemedText variant="caption" style={styles.secondaryText}>
                {duolingoTimeBanner.message}
              </ThemedText>
            </View>
          </View>

          {/* Student-Selectable Debt Repayment Mode Pills (When Carry-Over Debt > 0) */}
          {(profile?.accumulated_debt_minutes ?? 20) > 0 ? (
            <View style={styles.debtSelectorBox}>
              <ThemedText variant="caption" style={styles.debtHeaderLabel}>
                ⏱️ Unfinished Time Debt ({profile?.accumulated_debt_minutes ?? 20}m
                of {HARD_DEBT_LOCK_THRESHOLD_MINUTES}m max cap) — Choose how to clear it:
              </ThemedText>
              <View style={styles.debtPillsRow}>
                {(
                  [
                    { mode: 'plus_10_daily', label: '+10m / Day' },
                    { mode: 'full_today', label: 'Full Today' },
                    { mode: 'weekend_bucket', label: 'Weekend Bucket' },
                  ] as const
                ).map((item) => {
                  const active =
                    (profile?.debt_repayment_mode ?? 'plus_10_daily') ===
                    item.mode;
                  return (
                    <Pressable
                      key={item.mode}
                      onPress={() => handleSwitchDebtMode(item.mode)}
                      style={[
                        styles.debtModePill,
                        active && styles.debtModePillActive,
                      ]}
                    >
                      <ThemedText
                        variant="caption"
                        style={
                          active
                            ? styles.debtModeTextActive
                            : styles.debtModeText
                        }
                      >
                        {item.label}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>

              {/* 🧪 Developer / Demo Simulator Toggle */}
              <View style={styles.simulatorBar}>
                <ThemedText variant="caption" style={styles.simulatorBarText}>
                  🧪 Testing: Study Debt is {profile?.accumulated_debt_minutes ?? 20}m
                </ThemedText>
                <Pressable
                  onPress={() => simulateDebtLock(true)}
                  style={styles.simulatorTriggerBtn}
                >
                  <ThemedText
                    variant="caption"
                    style={styles.simulatorTriggerText}
                  >
                    Simulate 6-Hour Lockout
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.simulatorBar}>
              <ThemedText variant="caption" style={styles.simulatorBarText}>
                🧪 Testing: 0m Debt
              </ThemedText>
              <Pressable
                onPress={() => simulateDebtLock(true)}
                style={styles.simulatorTriggerBtn}
              >
                <ThemedText
                  variant="caption"
                  style={styles.simulatorTriggerText}
                >
                  Simulate 6-Hour Lockout
                </ThemedText>
              </Pressable>
            </View>
          )}
        </Card>

        {/* 3. HERO "CURRENT FLOW STEP" LAUNCHER (Zero Decision Overwhelm) */}
        <Card style={styles.heroFlowCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroBadge}>
              <ThemedText variant="caption" style={styles.heroBadgeText}>
                UP NEXT IN YOUR 2-HOUR FLOW • BLOCK #{currentActiveStep.blockNumber} OF 4
              </ThemedText>
            </View>
            <ThemedText variant="caption" style={styles.secondaryText}>
              ~{currentActiveStep.estimatedMinutes} mins
            </ThemedText>
          </View>

          <ThemedText variant="screenTitle">
            {currentActiveStep.title}
          </ThemedText>
          <ThemedText variant="body" style={styles.secondaryText}>
            {currentActiveStep.subtitle}
          </ThemedText>

          <View style={styles.heroActionsRow}>
            <Button
              title="▶ Continue Guided Flow Now"
              onPress={() => handleStepPress(currentActiveStep)}
              variant="primary"
            />
            <Button
              title={`🎯 Explore Weak Concepts (${STARTER_CONCEPT_WEAKNESS_LIST.filter((c) => c.weaknessRank === 'weakest' || c.weaknessRank === 'weak').length})`}
              onPress={() => setWeakConceptsModalVisible(true)}
              variant="outline"
            />
          </View>
        </Card>

        {/* 4. TODAY'S 4-BLOCK SUPERSESSION ROADMAP (4 × [25m Study + 5m Break]) */}
        <View style={styles.sectionHeaderRow}>
          <ThemedText variant="sectionHeader">
            🗺️ Today’s 2-Hour Guided Roadmap
          </ThemedText>
          <ThemedText variant="caption" style={styles.secondaryText}>
            4 Blocks = +500 Supersession Bonus Pts
          </ThemedText>
        </View>

        {([1, 2, 3, 4] as const).map((blockNum) => {
          const blockSteps = missionBlueprint.steps.filter(
            (s) => s.blockNumber === blockNum
          );
          const isBlockDone = completedBlocksCount >= blockNum;

          return (
            <Card key={blockNum} style={styles.blockCard}>
              <View style={styles.blockHeaderRow}>
                <View style={styles.blockBadgeRow}>
                  <View
                    style={[
                      styles.blockNumberCircle,
                      isBlockDone
                        ? styles.blockNumberDone
                        : styles.blockNumberTodo,
                    ]}
                  >
                    <ThemedText
                      variant="bodySemiBold"
                      style={styles.blockNumberText}
                    >
                      {blockNum}
                    </ThemedText>
                  </View>
                  <View>
                    <ThemedText variant="bodySemiBold">
                      25-Min Focus Block #{blockNum} + 5-Min Mind-Cool Break
                    </ThemedText>
                    <ThemedText variant="caption" style={styles.secondaryText}>
                      {blockNum === 1
                        ? 'Foundation & Prerequisite 5/5 Gate'
                        : blockNum === 2
                        ? 'Concept Sub-Notes, Model Question & 3D Mind Map'
                        : blockNum === 3
                        ? 'Priority Weakness Workout (10/5/3 Qs) & 60s Evidence Vault'
                        : 'Obsidian Brain Map & End-of-Day Retrieval Lecture'}
                    </ThemedText>
                  </View>
                </View>
              </View>

              <View style={styles.stepsTimeline}>
                {blockSteps.map((step) => {
                  const isStepCompleted = completedStepIds.includes(step.id);
                  const isCurrent = currentActiveStep.id === step.id;
                  const isBreakOrPulse =
                    step.stepType === 'mind_cooling_break_5m' ||
                    step.stepType === 'peak_thinking_career_card';

                  return (
                    <Pressable
                      key={step.id}
                      onPress={() => handleStepPress(step)}
                      style={[
                        styles.stepRowCard,
                        isCurrent && styles.stepRowCardCurrent,
                        isStepCompleted && styles.stepRowCardDone,
                      ]}
                    >
                      <Ionicons
                        name={
                          isStepCompleted
                            ? 'checkmark-circle'
                            : isBreakOrPulse
                            ? 'cafe-outline'
                            : isCurrent
                            ? 'play-circle'
                            : 'ellipse-outline'
                        }
                        size={22}
                        color={
                          isStepCompleted
                            ? Colors.light.success
                            : isBreakOrPulse
                            ? Colors.light.secondary
                            : isCurrent
                            ? Colors.light.primary
                            : Colors.light.textSubdued
                        }
                      />
                      <View style={styles.stepTextCol}>
                        <ThemedText
                          variant="bodySemiBold"
                          style={
                            isCurrent
                              ? styles.primaryText
                              : styles.defaultText
                          }
                        >
                          {step.title}
                        </ThemedText>
                        <ThemedText
                          variant="caption"
                          style={styles.secondaryText}
                        >
                          {step.subtitle}
                        </ThemedText>
                      </View>
                      <View style={styles.stepRightCol}>
                        <ThemedText
                          variant="caption"
                          style={styles.secondaryText}
                        >
                          {step.estimatedMinutes}m
                        </ThemedText>
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color={Colors.light.primary}
                        />
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </Card>
          );
        })}
      </ScrollView>

      {/* 5. 60-SECOND CONTEXT-AWARE IDLE DETECTION POP-UP ("Are you still studying?") */}
      <Modal
        animationType="fade"
        transparent
        visible={isIdleModalVisible}
        onRequestClose={registerUserInteraction}
      >
        <View style={styles.idleBackdrop}>
          <Card style={styles.idleCard}>
            <View style={styles.idleIconWrap}>
              <Ionicons
                name="pause-circle"
                size={40}
                color={Colors.light.warning}
              />
            </View>
            <ThemedText variant="sectionHeader" style={styles.centeredText}>
              Are you still studying?
            </ThemedText>
            <ThemedText variant="body" style={styles.centeredSub}>
              We noticed 60 seconds without activity. Effective Learning Time is
              paused so your S-to-F focus ratio stays accurate.
            </ThemedText>
            <Button
              title="Yes — I’m Studying (Resume Effective Timer)"
              onPress={registerUserInteraction}
              variant="primary"
            />
          </Card>
        </View>
      </Modal>

      {/* 6. EXPLORE WEAK CONCEPTS DRAWER MODAL (Ranked Weakest -> Very Good) */}
      <Modal
        animationType="slide"
        visible={weakConceptsModalVisible}
        onRequestClose={() => setWeakConceptsModalVisible(false)}
      >
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.modalHeaderRow}>
              <View>
                <ThemedText variant="caption" style={styles.heroBadgeText}>
                  TIME-BOXED WEAKNESS PRIORITY LADDER
                </ThemedText>
                <ThemedText variant="screenTitle">
                  🎯 Explore Weak Concepts
                </ThemedText>
              </View>
              <Pressable onPress={() => setWeakConceptsModalVisible(false)}>
                <Ionicons
                  name="close-circle"
                  size={28}
                  color={Colors.light.textSecondary}
                />
              </Pressable>
            </View>

            <ThemedText variant="body" style={styles.secondaryText}>
              Your weakest topics automatically rise to the top. Every day, your
              20-minute Weakness Workout pulls 10 shuffled questions from #1
              Weakest, 5 from #2 Weak, and 3 from Good/Okay topics!
            </ThemedText>

            {STARTER_CONCEPT_WEAKNESS_LIST.map((item) => (
              <Card key={item.conceptId} style={styles.weakConceptCard}>
                <View style={styles.weakConceptTopRow}>
                  <ThemedText variant="caption" style={styles.primaryText}>
                    {getWeaknessRankBadgeLabel(item.weaknessRank)}
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.secondaryText}>
                    Accuracy: {item.accuracyScore}% • Repeated Mistakes:{' '}
                    {item.repeatedMistakeCount}
                  </ThemedText>
                </View>

                <ThemedText variant="sectionHeader">
                  {item.conceptTitle}
                </ThemedText>

                <View style={styles.heroActionsRow}>
                  <Button
                    title="📖 Open Concept Sub-Notes"
                    onPress={() => {
                      setWeakConceptsModalVisible(false);
                      (router.push as (href: string) => void)(
                        `/(student)/concept/${item.conceptId}`
                      );
                    }}
                    variant="outline"
                  />
                  <Button
                    title="⚡ Practice Shuffled Clones"
                    onPress={() => {
                      setWeakConceptsModalVisible(false);
                      (router.push as (href: string) => void)(
                        '/(student)/study/session'
                      );
                    }}
                    variant="primary"
                  />
                </View>
              </Card>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* 7. 5-MINUTE MIND-COOLING BREAK + PEAK-THINKING CAREER PULSE MODAL */}
      <MindCoolingBreakModal
        visible={breakModalVisible}
        completedBlockNumber={Math.max(1, completedBlocksCount)}
        careerQuestion={activeCareerQuestion}
        onRecordCareerAnswer={handleRecordCareerAnswer}
        onFinishBreak={() => setBreakModalVisible(false)}
      />

      {/* 8. <25M EARLY EXIT GUARD + S-TO-F GRADE & LEADERBOARD MODAL */}
      <EarlyExitAndGradeModal
        visible={exitGradeModalVisible}
        studentName={profile?.full_name ?? 'Aarav Menon'}
        elapsedSecondsInCurrentBlock={elapsedSecondsInBlock}
        inAppSecondsToday={inAppSecondsToday}
        effectiveLearningSecondsToday={effectiveSecondsToday}
        completedPomodoroBlocksToday={completedBlocksCount}
        accuracyScorePctToday={86}
        dailyTargetMinutes={missionBlueprint.totalTargetMinutesToday}
        totalSGradesCount={profile?.total_s_grades ?? 8}
        onContinueStudying={() => setExitGradeModalVisible(false)}
        onConfirmExit={() => {
          setExitGradeModalVisible(false);
          (router.push as (href: string) => void)('/(student)/profile');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  compactTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.sm,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  livePulseDot: {
    width: 10,
    height: 10,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.success,
  },
  targetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  topTargetText: {
    color: Colors.light.textPrimary,
    fontSize: 13,
  },
  onTrackBadge: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  onTrackBadgeText: {
    color: Colors.light.secondary,
    fontSize: 11,
    fontWeight: '700',
  },
  miniProgressTrack: {
    height: 5,
    width: 130,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.pill,
    overflow: 'hidden',
    marginTop: 3,
  },
  miniProgressFill: {
    height: '100%',
    backgroundColor: Colors.light.secondary,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  blockTimerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  blockTimerText: {
    color: Colors.light.primary,
    fontWeight: '700',
    fontSize: 12,
  },
  streakPill: {
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  streakPillText: {
    color: Colors.light.warning,
    fontWeight: '700',
    fontSize: 12,
  },
  gradeExitBtn: {
    padding: 6,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 740,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  duolingoBanner: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  duolingoBannerInfo: {
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.border,
  },
  duolingoBannerWarn: {
    backgroundColor: Colors.light.warningBg,
    borderColor: Colors.light.warning,
  },
  duolingoBannerSuccess: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  duolingoBannerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  duolingoTextCol: {
    flex: 1,
    gap: 2,
  },
  debtSelectorBox: {
    backgroundColor: Colors.light.card,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    gap: Spacing.xs,
  },
  debtHeaderLabel: {
    color: Colors.light.textPrimary,
    fontWeight: '600',
  },
  debtPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  debtModePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
  },
  debtModePillActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  debtModeText: {
    color: Colors.light.textSecondary,
  },
  debtModeTextActive: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  heroFlowCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    borderColor: Colors.light.primary,
    borderWidth: 2,
    ...Shadows.md,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroBadge: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  heroBadgeText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  heroActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  blockCard: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  blockHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  blockBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  blockNumberCircle: {
    width: 32,
    height: 32,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockNumberDone: {
    backgroundColor: Colors.light.successBg,
  },
  blockNumberTodo: {
    backgroundColor: Colors.light.primaryLight,
  },
  blockNumberText: {
    color: Colors.light.primary,
  },
  stepsTimeline: {
    gap: Spacing.xs,
  },
  stepRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.background,
    gap: Spacing.sm,
  },
  stepRowCardCurrent: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  stepRowCardDone: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  stepTextCol: {
    flex: 1,
    gap: 2,
  },
  stepRightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  primaryText: {
    color: Colors.light.primary,
  },
  secondaryText: {
    color: Colors.light.textSecondary,
  },
  defaultText: {
    color: Colors.light.textPrimary,
  },
  idleBackdrop: {
    flex: 1,
    backgroundColor: `${Colors.light.textPrimary}8C`,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  idleCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  idleIconWrap: {
    width: 64,
    height: 64,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.warningBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centeredText: {
    textAlign: 'center',
    color: Colors.light.textPrimary,
  },
  centeredSub: {
    textAlign: 'center',
    color: Colors.light.textSecondary,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weakConceptCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  weakConceptTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  lockScrollContent: {
    padding: Spacing.lg,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  lockCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.light.errorBg,
  },
  lockIconWrap: {
    width: 80,
    height: 80,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.errorBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockBadge: {
    backgroundColor: Colors.light.errorBg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
  },
  lockBadgeText: {
    color: Colors.light.error,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  lockTitle: {
    textAlign: 'center',
    color: Colors.light.textPrimary,
  },
  lockDescription: {
    textAlign: 'center',
    color: Colors.light.textSecondary,
    lineHeight: 22,
  },
  lockMeterBox: {
    width: '100%',
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
    gap: Spacing.xs,
  },
  lockMeterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lockCapText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
  lockMeterTrack: {
    height: 8,
    backgroundColor: Colors.light.border,
    borderRadius: Radii.pill,
    overflow: 'hidden',
  },
  lockMeterFill: {
    height: '100%',
    width: '100%',
    backgroundColor: Colors.light.error,
  },
  lockSuccessBox: {
    width: '100%',
    backgroundColor: Colors.light.successBg,
    padding: Spacing.md,
    borderRadius: Radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  lockSuccessText: {
    color: Colors.light.success,
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  lockSectionHeader: {
    alignSelf: 'flex-start',
    marginTop: Spacing.sm,
  },
  reasonsList: {
    width: '100%',
    gap: Spacing.sm,
  },
  reasonCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.card,
    gap: Spacing.xs,
  },
  reasonCardSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  reasonTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  reasonLabel: {
    color: Colors.light.textPrimary,
  },
  reasonLabelSelected: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  reasonDescription: {
    color: Colors.light.textSecondary,
    fontSize: 12,
  },
  actionButtonsCol: {
    width: '100%',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  simulatorBox: {
    width: '100%',
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  simulatorLabel: {
    color: Colors.light.textSubdued,
    fontWeight: '700',
    fontSize: 11,
  },
  simulatorBar: {
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  simulatorBarText: {
    color: Colors.light.textSubdued,
    fontSize: 11,
  },
  simulatorTriggerBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    backgroundColor: Colors.light.warningBg,
    borderRadius: Radii.pill,
  },
  simulatorTriggerText: {
    color: Colors.light.warning,
    fontSize: 11,
    fontWeight: '700',
  },
});
