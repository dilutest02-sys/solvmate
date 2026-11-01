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

  const [simulateSixHourDebtLock, setSimulateSixHourDebtLock] =
    useState<boolean>(false);
  const [selectedLockReason, setSelectedLockReason] =
    useState<string>('health_medical');
  const [unlockRequestSent, setUnlockRequestSent] = useState<boolean>(false);

  const currentTotalDebtMinutes = simulateSixHourDebtLock
    ? 360
    : (profile?.accumulated_debt_minutes ?? 20);

  const isLocked = currentTotalDebtMinutes >= 360 || Boolean(isDebtLocked);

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
      accumulatedDebtMinutes: currentTotalDebtMinutes,
      repaymentMode: profile?.debt_repayment_mode ?? 'plus_10_daily',
      hasUncompletedMetaModule: true,
      metaModuleTitle: 'Tool #1: Turning 2D Pages into 3D Brain Maps',
      classesCompletedThisWeek: 0,
      activeChapterTitle: 'Chapter 1: Laws of Motion & Forces',
      nextConceptTitle: 'Newton’s Second Law & Momentum',
      weaknessSlots: reviewAllocation.slots,
    });
  }, [
    currentTotalDebtMinutes,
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

                {/* Small test pill in Duolingo Debt Selector box */}
                <Pressable
                  onPress={() => setSimulateSixHourDebtLock(true)}
                  style={styles.testLockPill}
                >
                  <ThemedText variant="caption" style={styles.testLockPillText}>
                    🔒 Test 6h (360m) Admin Lock
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.debtSelectorBox}>
              <ThemedText variant="caption" style={styles.debtHeaderLabel}>
                ⏱️ Unfinished Time Debt: 0m (Clean Slate)
              </ThemedText>
              <View style={styles.debtPillsRow}>
                <Pressable
                  onPress={() => setSimulateSixHourDebtLock(true)}
                  style={styles.testLockPill}
                >
                  <ThemedText variant="caption" style={styles.testLockPillText}>
                    🔒 Test 6h (360m) Admin Lock
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          )}
        </Card>

        {/* 🔒 6-HOUR DEBT HARD LOCK CARD (Hides normal mission launcher until unlocked) */}
        {currentTotalDebtMinutes >= 360 ? (
          <Card style={styles.hardLockCard}>
            <View style={styles.hardLockHeaderRow}>
              <View style={styles.hardLockIconWrap}>
                <Ionicons name="lock-closed" size={26} color={Colors.light.error} />
              </View>
              <View style={styles.hardLockHeaderCol}>
                <View style={styles.hardLockBadge}>
                  <ThemedText variant="caption" style={styles.hardLockBadgeText}>
                    ADMIN PERMISSION REQUIRED • 360M CAP
                  </ThemedText>
                </View>
                <ThemedText variant="sectionHeader" style={styles.hardLockTitle}>
                  🔒 Study Paused — 6-Hour (360m) Debt Limit Reached (Admin Permission Required)
                </ThemedText>
              </View>
            </View>

            <ThemedText variant="body" style={styles.hardLockDesc}>
              Your unfinished study debt has reached the maximum 6-hour (360-minute) ceiling. Normal study progression is paused until Admin (adhilkp3778@gmail.com) reviews your reason and unlocks your account.
            </ThemedText>

            {unlockRequestSent ? (
              <View style={styles.lockSuccessBanner}>
                <Ionicons name="checkmark-circle" size={22} color={Colors.light.success} />
                <ThemedText variant="body" style={styles.lockSuccessText}>
                  ✓ Permission request sent to Admin (adhilkp3778@gmail.com)! Your selected reason has been logged.
                </ThemedText>
              </View>
            ) : (
              <>
                <ThemedText variant="caption" style={styles.reasonPromptText}>
                  Select your reason for falling behind:
                </ThemedText>

                <View style={styles.reasonsList}>
                  {[
                    {
                      id: 'health_medical',
                      label: '🏥 Health / Medical Issue',
                      description: 'Fell ill, medical recovery, or doctor advised rest.',
                    },
                    {
                      id: 'school_exams',
                      label: '🏫 School Exams',
                      description: 'School midterms, board exams, or practical lab schedules.',
                    },
                    {
                      id: 'concept_difficulty',
                      label: '📘 Concept Was Too Hard',
                      description: 'Stuck on tough physics/maths concepts and need teacher guidance.',
                    },
                    {
                      id: 'time_management',
                      label: '⏳ Time Management',
                      description: 'Fell behind schedule and need a manageable catch-up plan.',
                    },
                  ].map((item) => {
                    const isSelected = selectedLockReason === item.id;
                    return (
                      <Pressable
                        key={item.id}
                        onPress={() => setSelectedLockReason(item.id)}
                        style={[
                          styles.reasonCard,
                          isSelected && styles.reasonCardSelected,
                        ]}
                      >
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
                        <ThemedText variant="caption" style={styles.reasonDescription}>
                          {item.description}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                <Button
                  title="📩 Request Admin Permission to Unlock"
                  onPress={async () => {
                    setUnlockRequestSent(true);
                    try {
                      await requestAdminDebtUnlock();
                    } catch {}
                  }}
                  variant="primary"
                />
              </>
            )}

            <Button
              title="🔓 Admin Demo Preview: Grant Unlock Now"
              onPress={async () => {
                setSimulateSixHourDebtLock(false);
                setUnlockRequestSent(false);
                if ((profile?.accumulated_debt_minutes ?? 0) >= 360) {
                  await simulateDebtLock(false);
                }
              }}
              variant="secondary"
            />
          </Card>
        ) : (
          <>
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
          </>
        )}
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
  hardLockCard: {
    padding: Spacing.xl,
    gap: Spacing.md,
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    borderWidth: 1.5,
    borderColor: Colors.light.error,
  },
  hardLockHeaderRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  hardLockIconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.errorBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hardLockHeaderCol: {
    flex: 1,
    gap: Spacing.xs,
  },
  hardLockBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.errorBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  hardLockBadgeText: {
    color: Colors.light.error,
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 0.5,
  },
  hardLockTitle: {
    color: Colors.light.textPrimary,
    lineHeight: 22,
  },
  hardLockDesc: {
    color: Colors.light.textSecondary,
    lineHeight: 22,
  },
  reasonPromptText: {
    color: Colors.light.textPrimary,
    fontWeight: '700',
    fontSize: 12,
    marginTop: Spacing.xs,
  },
  reasonsList: {
    width: '100%',
    gap: Spacing.xs,
  },
  reasonCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.background,
    gap: 2,
  },
  reasonCardSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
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
  lockSuccessBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.successBg,
    borderWidth: 1,
    borderColor: Colors.light.success,
  },
  lockSuccessText: {
    color: Colors.light.success,
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  testLockPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.errorBg,
    borderWidth: 1,
    borderColor: Colors.light.error,
  },
  testLockPillText: {
    color: Colors.light.error,
    fontWeight: '700',
    fontSize: 11,
  },
  testLockPillActive: {
    backgroundColor: Colors.light.error,
  },
  testLockPillTextActive: {
    color: Colors.light.textInverse,
  },
});
