import {
  DebtRepaymentMode,
  EffectivenessGrade,
  PlanTier,
  StudentGradeLevel,
} from '@/types/database';
import { DailyWeaknessReviewSlot } from '../fsrs/weakness-priority-engine';

export type ScreenActivityContext =
  | 'mcq_practice'
  | 'stage5_evidence_study_60s'
  | 'stage5_evidence_mcq'
  | 'interactive_html_slide'
  | 'video_playing'
  | 'video_paused'
  | 'mind_cooling_break'
  | 'ai_voice_interviewer';

export type MindCoolingBreakActivityId =
  | 'box_breathing_478'
  | 'zen_dot_symmetry'
  | 'eye_palming_reset'
  | 'calm_visual_riddle';

export const HARD_DEBT_LOCK_THRESHOLD_MINUTES = 360; // 6 Hours max cap
export const WARNING_DEBT_THRESHOLD_MINUTES = 120;   // 2 Hours warning cap

export type AdminDebtUnlockResolution =
  | 'medical_exam_reset_0m'       // Resets debt to 0m (Health / School Exam waiver)
  | 'reduced_carryover_60m'       // Reduces debt to 60m (+10m/day over 6 days)
  | 'two_day_prove_it_pass';      // Unlocks for 48 hours; wipes debt if 2 days completed

export type StudentDebtLockReason =
  | 'health_medical'
  | 'school_exams'
  | 'concept_difficulty'
  | 'time_management';

export interface ConsistencyEarnBackResult {
  earnedBackMinutes: number;
  updatedDebtMinutes: number;
  applied: boolean;
  message: string;
}

export interface MindCoolingBreakOption {
  id: MindCoolingBreakActivityId;
  title: string;
  subtitle: string;
  durationSeconds: number;
}

export const MIND_COOLING_BREAK_OPTIONS: readonly MindCoolingBreakOption[] = [
  {
    id: 'box_breathing_478',
    title: '4-7-8 Calm Box Breathing',
    subtitle: 'Slow your heart rate and lock new formulas into memory',
    durationSeconds: 300,
  },
  {
    id: 'zen_dot_symmetry',
    title: 'Zen Symmetry Pattern',
    subtitle: 'Zero-stress geometric node connection to cool down your prefrontal cortex',
    durationSeconds: 300,
  },
  {
    id: 'eye_palming_reset',
    title: '20-20-20 Eye & Posture Reset',
    subtitle: 'Guided optic nerve relaxation and neck decompression',
    durationSeconds: 300,
  },
  {
    id: 'calm_visual_riddle',
    title: 'Peaceful Lateral Riddle',
    subtitle: 'Light visual brain teaser with zero timers or pressure',
    durationSeconds: 300,
  },
] as const;

export interface DailyMissionStepItem {
  id: string;
  blockNumber: 1 | 2 | 3 | 4;
  stepType:
    | 'carry_over_debt'
    | 'how_to_learn_weekly_class'
    | 'stage1_prereq_gate'
    | 'stage2_concept_sub_notes'
    | 'stage3_procedure_recipe'
    | 'stage4_analogy_and_canvas'
    | 'weakness_priority_drill'
    | 'stage5_evidence_60s_drill'
    | 'obsidian_brain_map_reveal'
    | 'ai_voice_retrieval_lecture'
    | 'peak_thinking_career_card'
    | 'mind_cooling_break_5m';
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  targetRoute: string;
  isCompleted: boolean;
}

export interface DailyMissionBlueprint {
  studyDateIso: string;
  baseTargetMinutes: number; // Compulsory 120 mins (2 hours)
  todayDebtAddedMinutes: number; // +10m, full debt, or weekend
  totalTargetMinutesToday: number;
  totalBlocksRequired: number; // 4 blocks of (25m study + 5m break)
  includesWeeklyHowToLearnClass: boolean;
  steps: DailyMissionStepItem[];
}

export interface EarlyExitCheckResult {
  canRegisterCurrentBlock: boolean;
  elapsedMinutesInCurrentBlock: number;
  remainingMinutesToLockBlock: number;
  warningTitle: string;
  warningMessage: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
}

export interface SessionEffectivenessReport {
  grade: EffectivenessGrade;
  compositeScorePct: number;
  effectiveRatioPct: number;
  engagementScorePct: number;
  accuracyScorePct: number;
  progressScorePct: number;
  pointsEarned: number;
  supersessionBonusAwarded: boolean;
  percentileRankLabel: string; // e.g., "Top 1% Learner Today!"
}

export interface DebtAndAbsenceEscalationResult {
  updatedDebtMinutes: number;
  updatedConsecutiveAbsentDays: number;
  updatedConsecutiveSeventyFivePctDays: number;
  debtForgivenMinutes: number;
  streakFreezeConsumed: boolean;
  shouldTriggerParentAndAdminAlert: boolean;
  isHardDebtLocked: boolean;
  isAccountFrozenBySixHourDebt: boolean;
  alertType:
    | 'three_days_absent'
    | 'debt_exceeded_120m'
    | 'hard_debt_lock_360m'
    | 'six_hour_debt_locked'
    | null;
  alertTitle: string | null;
  alertMessage: string | null;
}

/**
 * Context-Aware Idle Thresholds (in seconds):
 * Solves the Stage 5 60-second reading timer vs. 60-second idle pop-up collision.
 * Returns `null` when the idle timer must be paused (e.g., active video playback or 5m break).
 */
export function getIdleThresholdSecondsForContext(
  context: ScreenActivityContext
): number | null {
  switch (context) {
    case 'video_playing':
    case 'mind_cooling_break':
      return null; // Never interrupt active video playback or 5-min mind-cooling breaks
    case 'stage5_evidence_study_60s':
      return 90; // 60s deep reading countdown + 30s buffer so it never collides at 60s
    case 'interactive_html_slide':
      return 180; // 3 minutes for reading Opus 5.5 interactive derivations
    case 'ai_voice_interviewer':
      return 120;
    case 'mcq_practice':
    case 'stage5_evidence_mcq':
    case 'video_paused':
    default:
      return 60; // Standard 60-second idle check on MCQs
  }
}

/**
 * Option 1 Weekly "How to Learn Effectively" Scheduler:
 * Keeps "How to Learn" in its own separate tab (`meta_learning_modules`),
 * NEVER mixes it into FSRS flashcards, and schedules a class inside Block 1
 * only 1–2 times per week (Mondays = 1, Thursdays = 4) when an uncompleted module exists.
 */
export function shouldScheduleWeeklyHowToLearnToday(params: {
  dayOfWeek: number; // 0=Sun, 1=Mon, ..., 6=Sat
  hasUncompletedMetaModule: boolean;
  classesCompletedThisWeek: number;
}): boolean {
  if (!params.hasUncompletedMetaModule) return false;
  if (params.classesCompletedThisWeek >= 2) return false;
  // Schedule on Mondays (1) and Thursdays (4), or if 0 completed so far by Saturday (6)
  return (
    params.dayOfWeek === 1 ||
    params.dayOfWeek === 4 ||
    (params.dayOfWeek === 6 && params.classesCompletedThisWeek === 0)
  );
}

/**
 * Calculates how many minutes of unpaid Study Debt are added to today's 2-hour (120m) goal.
 */
export function computeTodayDebtMinutes(params: {
  accumulatedDebtMinutes: number;
  repaymentMode: DebtRepaymentMode;
  dayOfWeek: number; // 0=Sun, 6=Sat
}): number {
  const debt = Math.max(0, params.accumulatedDebtMinutes);
  if (debt === 0) return 0;

  if (params.repaymentMode === 'full_today') {
    return Math.min(60, debt); // Cap single-day extra addition to 60 mins
  }

  if (params.repaymentMode === 'weekend_bucket') {
    const isWeekend = params.dayOfWeek === 0 || params.dayOfWeek === 6;
    return isWeekend ? Math.min(60, debt) : 0;
  }

  // Default: 'plus_10_daily' -> dilutes debt by adding +10 minutes per day
  return Math.min(10, debt);
}

/**
 * Generates the student's autonomous 2-Hour Daily Mission Flow (4 x [25m Study + 5m Break])
 * tailored for Class 8, 9, and 10 students.
 */
export function generateDailyTwoHourMissionBlueprint(params: {
  studentGrade: StudentGradeLevel;
  planTier: PlanTier;
  accumulatedDebtMinutes: number;
  repaymentMode: DebtRepaymentMode;
  hasUncompletedMetaModule: boolean;
  metaModuleTitle?: string;
  classesCompletedThisWeek?: number;
  activeChapterTitle: string;
  nextConceptTitle: string;
  weaknessSlots: readonly DailyWeaknessReviewSlot[];
  now?: Date;
}): DailyMissionBlueprint {
  const now = params.now ?? new Date();
  const dayOfWeek = now.getDay();
  const baseTargetMinutes = 120; // Compulsory 2-hour daily target
  const todayDebtAddedMinutes = computeTodayDebtMinutes({
    accumulatedDebtMinutes: params.accumulatedDebtMinutes,
    repaymentMode: params.repaymentMode,
    dayOfWeek,
  });

  const includesWeeklyHowToLearnClass = shouldScheduleWeeklyHowToLearnToday({
    dayOfWeek,
    hasUncompletedMetaModule: params.hasUncompletedMetaModule,
    classesCompletedThisWeek: params.classesCompletedThisWeek ?? 0,
  });

  const steps: DailyMissionStepItem[] = [];

  // Optional Carry-Over Debt Step at the very top of Block 1
  if (todayDebtAddedMinutes > 0) {
    steps.push({
      id: 'step-carry-over-debt',
      blockNumber: 1,
      stepType: 'carry_over_debt',
      title: `Yesterday's Catch-Up (+${todayDebtAddedMinutes}m Debt Clear)`,
      subtitle: `Resume where you left off in ${params.activeChapterTitle} to clear ${todayDebtAddedMinutes}m of study debt`,
      estimatedMinutes: todayDebtAddedMinutes,
      targetRoute: '/(student)/curriculum',
      isCompleted: false,
    });
  }

  // BLOCK 1: 25-Min How to Learn (Brain Lab) 2+5 Weekly Skill Loop + 20s Career Card + 5m Break
  const isMasterclassDay = dayOfWeek === 1 || dayOfWeek === 4;
  steps.push(
    {
      id: 'step-block1-meta-learning',
      blockNumber: 1,
      stepType: 'how_to_learn_weekly_class',
      title: isMasterclassDay
        ? `Brain Lab Masterclass (25m): ${params.metaModuleTitle ?? 'How to Learn 2x Faster'}`
        : 'Brain Lab Skill Reinforcement (25m): Practice Study Skill on Entrance Concepts',
      subtitle: isMasterclassDay
        ? 'Session 1–2 of Week: Learn the cognitive technique & test it on entrance points (Excluded from FSRS)'
        : 'Days 3–7 Reinforcement: Repeat & drill the learning technique using high-yield entrance questions',
      estimatedMinutes: 25,
      targetRoute: '/(student)/brain-lab',
      isCompleted: false,
    },
    {
      id: 'step-block1-career-card',
      blockNumber: 1,
      stepType: 'peak_thinking_career_card',
      title: '20-Second Passion & Curiosity Pulse',
      subtitle: '1 quick question while your brain is in peak flow',
      estimatedMinutes: 1,
      targetRoute: '/(student)/study',
      isCompleted: false,
    },
    {
      id: 'step-block1-break',
      blockNumber: 1,
      stepType: 'mind_cooling_break_5m',
      title: '5-Minute Mind-Cooling Break #1',
      subtitle: 'Pick Box Breathing, Zen Symmetry, Eye Reset, or Lateral Riddle',
      estimatedMinutes: 5,
      targetRoute: '/(student)/study',
      isCompleted: false,
    }
  );

  // BLOCK 2 (Stage 1 Prereq Gate + Stage 2 Concept Sub-Notes & Model Q + Procedure & Analogy + 5m Break)
  steps.push(
    {
      id: 'step-block2-prereq-gate',
      blockNumber: 2,
      stepType: 'stage1_prereq_gate',
      title: `Stage 1 Foundation Gate: ${params.activeChapterTitle}`,
      subtitle: 'Read the colorful Prerequisite Carousel & score 5/5 on the shuffled check',
      estimatedMinutes: 10,
      targetRoute: '/(student)/curriculum/prereq-scoping',
      isCompleted: false,
    },
    {
      id: 'step-block2-concept-subnotes',
      blockNumber: 2,
      stepType: 'stage2_concept_sub_notes',
      title: `Concept Sub-Notes & Model Question: ${params.nextConceptTitle}`,
      subtitle: 'Video Note → Interactive HTML Slide → Step-by-Step Model Question Reveal → 2 Clone Questions',
      estimatedMinutes: 15,
      targetRoute: '/(student)/curriculum/lesson-unit',
      isCompleted: false,
    },
    {
      id: 'step-block2-procedure-analogy',
      blockNumber: 2,
      stepType: 'stage4_analogy_and_canvas',
      title: 'Procedure Recipe & 2D-to-3D Mind-Map Canvas',
      subtitle: 'Connect today’s concept into your 3D visual network',
      estimatedMinutes: 10,
      targetRoute: '/(student)/curriculum/analogies',
      isCompleted: false,
    },
    {
      id: 'step-block2-break',
      blockNumber: 2,
      stepType: 'mind_cooling_break_5m',
      title: '5-Minute Mind-Cooling Break #2',
      subtitle: 'Recharge your focus without scrolling social media',
      estimatedMinutes: 5,
      targetRoute: '/(student)/study',
      isCompleted: false,
    }
  );

  // BLOCK 3 (25m Weakness Priority Ladder + Stage 5 60s Reference Drill + 5m Break)
  const totalWeakQs = params.weaknessSlots.reduce(
    (acc, s) => acc + s.allocatedQuestionCount,
    0
  );
  steps.push(
    {
      id: 'step-block3-weakness-drill',
      blockNumber: 3,
      stepType: 'weakness_priority_drill',
      title: `Priority Weakness Workout (${totalWeakQs || 15} Shuffled Questions)`,
      subtitle: '10 Qs on #1 Weakest topic, 5 Qs on #2 Weak, 3 Qs on FSRS Due (Zero rating buttons)',
      estimatedMinutes: 15,
      targetRoute: '/(student)/study/session',
      isCompleted: false,
    },
    {
      id: 'step-block3-stage5-60s',
      blockNumber: 3,
      stepType: 'stage5_evidence_60s_drill',
      title: 'Stage 5 Evidence & Reference Vault (60s Study Timer)',
      subtitle: '60-second deep encoding slide → Shuffled MCQ verification → 100% accuracy loop',
      estimatedMinutes: 10,
      targetRoute: '/(student)/curriculum/evidence-drill',
      isCompleted: false,
    },
    {
      id: 'step-block3-career-card',
      blockNumber: 3,
      stepType: 'peak_thinking_career_card',
      title: '20-Second Stream & Aptitude Pulse',
      subtitle: 'Helps map your ideal Post-10th stream & future career path',
      estimatedMinutes: 1,
      targetRoute: '/(student)/study',
      isCompleted: false,
    },
    {
      id: 'step-block3-break',
      blockNumber: 3,
      stepType: 'mind_cooling_break_5m',
      title: '5-Minute Mind-Cooling Break #3',
      subtitle: 'Cool down before your final consolidation block',
      estimatedMinutes: 5,
      targetRoute: '/(student)/study',
      isCompleted: false,
    }
  );

  // BLOCK 4 (25m Obsidian Brain Map + End-of-Day AI Voice Retrieval or Cumulative Gate)
  steps.push({
    id: 'step-block4-brain-map',
    blockNumber: 4,
    stepType: 'obsidian_brain_map_reveal',
    title: 'Second-Brain Neural Connection Reveal',
    subtitle: `Watch "${params.nextConceptTitle}" light up and wire into your previously mastered concepts`,
    estimatedMinutes: 10,
    targetRoute: '/(student)/topics',
    isCompleted: false,
  });

  if (params.planTier === 'premium') {
    steps.push({
      id: 'step-block4-ai-interviewer',
      blockNumber: 4,
      stepType: 'ai_voice_retrieval_lecture',
      title: 'AI Voice Retrieval Lecture & Higher-Order Grill',
      subtitle: 'Explain what you learned today out loud to graduate this topic to "Studied"',
      estimatedMinutes: 15,
      targetRoute: '/(student)/study/session',
      isCompleted: false,
    });
  } else {
    steps.push({
      id: 'step-block4-cumulative-quiz',
      blockNumber: 4,
      stepType: 'stage3_procedure_recipe',
      title: 'Cumulative Integration Gate (Concepts 1..N)',
      subtitle: 'Combine today’s concept with earlier concepts to lock in mastery',
      estimatedMinutes: 15,
      targetRoute: '/(student)/curriculum/integration-quiz',
      isCompleted: false,
    });
  }

  return {
    studyDateIso: now.toISOString().slice(0, 10),
    baseTargetMinutes,
    todayDebtAddedMinutes,
    totalTargetMinutesToday: baseTargetMinutes + todayDebtAddedMinutes,
    totalBlocksRequired: 4,
    includesWeeklyHowToLearnClass,
    steps,
  };
}

/**
 * Enforces the 25-Minute Minimum Feynman-Pomodoro Block Rule:
 * If a student studies 15 minutes and tries to close the app with 10 minutes left,
 * warns them that the 15 minutes will NOT be registered unless they finish the 25m block.
 */
export function evaluateEarlyExitAttempt(
  elapsedSecondsInCurrentBlock: number,
  minimumBlockMinutes: number = 25
): EarlyExitCheckResult {
  const requiredSeconds = minimumBlockMinutes * 60;
  const elapsedMinutes = Math.floor(elapsedSecondsInCurrentBlock / 60);

  if (elapsedSecondsInCurrentBlock >= requiredSeconds) {
    return {
      canRegisterCurrentBlock: true,
      elapsedMinutesInCurrentBlock: elapsedMinutes,
      remainingMinutesToLockBlock: 0,
      warningTitle: '25-Minute Focus Block Complete!',
      warningMessage: 'Your focus block is safely locked into today’s progress.',
      primaryCtaLabel: 'Take 5-Minute Mind-Cooling Break',
      secondaryCtaLabel: 'View Grade Card & Exit',
    };
  }

  const remainingMinutes = Math.max(
    1,
    Math.ceil((requiredSeconds - elapsedSecondsInCurrentBlock) / 60)
  );

  return {
    canRegisterCurrentBlock: false,
    elapsedMinutesInCurrentBlock: elapsedMinutes,
    remainingMinutesToLockBlock: remainingMinutes,
    warningTitle: `Hold On! ${elapsedMinutes} Minutes Won't Be Registered!`,
    warningMessage: `Focus blocks must be at least ${minimumBlockMinutes} minutes to build deep neural connections. You only have ${remainingMinutes} more minute${remainingMinutes === 1 ? '' : 's'} left! Do you want to finish the remaining ${remainingMinutes} minutes to lock in your 25-minute block, or quit now and start this block over?`,
    primaryCtaLabel: `Continue ${remainingMinutes} More Min${remainingMinutes === 1 ? '' : 's'} (Lock In 25m)`,
    secondaryCtaLabel: 'Quit & Lose Unfinished Block',
  };
}

/**
 * Calculates the S-to-F Session Effectiveness Grade & Leaderboard Points:
 * Compares Effective Learning Time vs. Total In-App Time, combined with
 * Engagement (30%), Accuracy (25%), Progress (25%), and Focus Efficiency (20%),
 * plus bonus points for completing 4 blocks (1 Supersession).
 */
export function calculateSessionEffectivenessAndGrade(params: {
  inAppSeconds: number;
  effectiveLearningSeconds: number;
  completedPomodoroBlocks: number;
  accuracyScorePct: number; // 0..100
  dailyTargetMinutes: number; // Default 120
}): SessionEffectivenessReport {
  const safeInApp = Math.max(1, params.inAppSeconds);
  const safeEffective = Math.min(
    safeInApp,
    Math.max(0, params.effectiveLearningSeconds)
  );

  // Ratio of genuine active study time vs. total time app was open
  const effectiveRatioPct = Math.round((safeEffective / safeInApp) * 100);
  const engagementScorePct = Math.min(100, effectiveRatioPct);

  const targetSeconds = Math.max(1500, params.dailyTargetMinutes * 60);
  const progressScorePct = Math.min(
    100,
    Math.round((safeEffective / targetSeconds) * 100)
  );

  // Weighted composite: Engagement 30%, Accuracy 25%, Progress 25%, Focus Ratio 20%
  const compositeScorePct = Math.round(
    engagementScorePct * 0.3 +
      params.accuracyScorePct * 0.25 +
      progressScorePct * 0.25 +
      effectiveRatioPct * 0.2
  );

  let grade: EffectivenessGrade = 'F';
  let percentileRankLabel = 'Keep pushing — complete a full 25m block to climb!';

  if (compositeScorePct >= 90 && effectiveRatioPct >= 88) {
    grade = 'S';
    percentileRankLabel = '🏆 You are a Top 1% Learner today!';
  } else if (compositeScorePct >= 80) {
    grade = 'A';
    percentileRankLabel = '🔥 You are a Top 5% Learner today!';
  } else if (compositeScorePct >= 70) {
    grade = 'B';
    percentileRankLabel = '⚡ You are a Top 15% Learner today!';
  } else if (compositeScorePct >= 55) {
    grade = 'C';
    percentileRankLabel = '📈 Top 35% Learner — reduce idle pauses to hit A/S!';
  } else if (compositeScorePct >= 40) {
    grade = 'D';
    percentileRankLabel = '⚠️ High idle gap detected — lock in 25m blocks without pausing.';
  }

  const supersessionBonusAwarded = params.completedPomodoroBlocks >= 4;
  const basePoints =
    params.completedPomodoroBlocks * 100 + Math.round(compositeScorePct * 2);
  const sGradeBonus = grade === 'S' ? 250 : grade === 'A' ? 100 : 0;
  const supersessionBonus = supersessionBonusAwarded ? 500 : 0;

  return {
    grade,
    compositeScorePct,
    effectiveRatioPct,
    engagementScorePct,
    accuracyScorePct: Math.round(params.accuracyScorePct),
    progressScorePct,
    pointsEarned: basePoints + sGradeBonus + supersessionBonus,
    supersessionBonusAwarded,
    percentileRankLabel,
  };
}

/**
 * Evaluates end-of-day study completion, updates carry-over debt, applies Streak Freeze,
 * applies the 75% Consistency Earn-Back Rule, and clamps debt at the 6-Hour Hard Freeze Cap:
 *
 * 1. The 75% Consistency Earn-Back Rule:
 *    If effectiveMinutesStudiedToday >= targetMinutesToday * 0.75 (at least 90 mins / 3 blocks completed)
 *    and consecutiveSeventyFivePctDays >= 3, automatically forgive 30 minutes of old partial debt so
 *    hardworking 75% students never accidentally hit the 6-hour wall!
 *
 * 2. The 6-Hour (360m) Hard Freeze Check:
 *    Clamps updatedDebtMinutes at a maximum of 360 minutes (HARD_DEBT_LOCK_THRESHOLD_MINUTES).
 *    When updatedDebtMinutes >= 360, sets isAccountFrozenBySixHourDebt: true and alertType: 'six_hour_debt_locked',
 *    stopping further study until Admin (adhilkp3778@gmail.com) grants permission!
 */
export function evaluateEndOfDayDebtAndEscalation(params: {
  studentName: string;
  targetMinutesToday: number;
  effectiveMinutesStudiedToday: number;
  previousDebtMinutes: number;
  previousConsecutiveAbsentDays: number;
  streakFreezeAvailable: boolean;
  consecutiveSeventyFivePctDays?: number;
}): DebtAndAbsenceEscalationResult {
  const studied = Math.max(0, Math.round(params.effectiveMinutesStudiedToday));
  const shortfall = Math.max(0, params.targetMinutesToday - studied);

  const didSkipEntireDay = studied < 25; // Less than 1 valid 25-minute block
  const nextAbsentDays = didSkipEntireDay
    ? params.previousConsecutiveAbsentDays + 1
    : 0;

  const streakFreezeConsumed =
    didSkipEntireDay &&
    params.previousConsecutiveAbsentDays === 0 &&
    params.streakFreezeAvailable;

  // Track consecutive 75% consistency days
  const isSeventyFivePctToday =
    params.targetMinutesToday > 0 &&
    studied >= params.targetMinutesToday * 0.75;
  const prev75Days = params.consecutiveSeventyFivePctDays ?? 0;
  const nextConsecutiveSeventyFivePctDays = isSeventyFivePctToday
    ? prev75Days + 1
    : 0;

  let currentDebt = params.previousDebtMinutes + shortfall;
  let debtForgivenMinutes = 0;

  // The 75% Consistency Earn-Back Rule:
  // If effectiveMinutesStudiedToday >= targetMinutesToday * 0.75 (at least 90 mins / 3 blocks completed)
  // and consecutiveSeventyFivePctDays >= 3, automatically forgive 30 minutes of old partial debt
  // so hardworking 75% students never accidentally hit the 6-hour wall!
  if (
    isSeventyFivePctToday &&
    (prev75Days >= 3 || nextConsecutiveSeventyFivePctDays >= 3) &&
    currentDebt > 0
  ) {
    debtForgivenMinutes = Math.min(currentDebt, 30);
    currentDebt = Math.max(0, currentDebt - debtForgivenMinutes);
  }

  // The 6-Hour (360m) Hard Freeze Check:
  // Clamps updatedDebtMinutes at a maximum of 360 minutes (HARD_DEBT_LOCK_THRESHOLD_MINUTES).
  // When updatedDebtMinutes >= 360, sets isAccountFrozenBySixHourDebt: true and alertType: 'six_hour_debt_locked',
  // stopping further study until Admin (adhilkp3778@gmail.com) grants permission!
  const updatedDebtMinutes = Math.min(
    HARD_DEBT_LOCK_THRESHOLD_MINUTES,
    currentDebt
  );
  const isAccountFrozen = updatedDebtMinutes >= HARD_DEBT_LOCK_THRESHOLD_MINUTES;

  // 1. 6-Hour Hard Freeze Check (360m max cap)
  if (isAccountFrozen) {
    return {
      updatedDebtMinutes,
      updatedConsecutiveAbsentDays: nextAbsentDays,
      updatedConsecutiveSeventyFivePctDays: nextConsecutiveSeventyFivePctDays,
      debtForgivenMinutes,
      streakFreezeConsumed,
      shouldTriggerParentAndAdminAlert: true,
      isHardDebtLocked: true,
      isAccountFrozenBySixHourDebt: true,
      alertType: 'six_hour_debt_locked',
      alertTitle: `CRITICAL: 6-Hour Hard Debt Lockout (${updatedDebtMinutes}m) for ${params.studentName}`,
      alertMessage: `${params.studentName}'s study debt has reached 360 minutes (6 hours max cap). Further study is stopped until Admin (adhilkp3778@gmail.com) grants permission.`,
    };
  }

  // 2. 3 Consecutive Days Absent check
  if (nextAbsentDays >= 3) {
    return {
      updatedDebtMinutes,
      updatedConsecutiveAbsentDays: nextAbsentDays,
      updatedConsecutiveSeventyFivePctDays: nextConsecutiveSeventyFivePctDays,
      debtForgivenMinutes,
      streakFreezeConsumed,
      shouldTriggerParentAndAdminAlert: true,
      isHardDebtLocked: false,
      isAccountFrozenBySixHourDebt: false,
      alertType: 'three_days_absent',
      alertTitle: `Action Needed: ${params.studentName} Has Missed ${nextAbsentDays} Study Days`,
      alertMessage: `${params.studentName} has not completed a 25-minute study block for ${nextAbsentDays} consecutive days (Current Study Debt: ${updatedDebtMinutes} mins). Admin & Parent intervention triggered.`,
    };
  }

  // 3. 2-Hour (120m) Warning Cap check
  if (updatedDebtMinutes > WARNING_DEBT_THRESHOLD_MINUTES) {
    return {
      updatedDebtMinutes,
      updatedConsecutiveAbsentDays: nextAbsentDays,
      updatedConsecutiveSeventyFivePctDays: nextConsecutiveSeventyFivePctDays,
      debtForgivenMinutes,
      streakFreezeConsumed,
      shouldTriggerParentAndAdminAlert: true,
      isHardDebtLocked: false,
      isAccountFrozenBySixHourDebt: false,
      alertType: 'debt_exceeded_120m',
      alertTitle: `Study Debt Alert: ${params.studentName} Exceeded 2 Hours (${updatedDebtMinutes}m)`,
      alertMessage: `${params.studentName}'s unfinished study backlog has reached ${updatedDebtMinutes} minutes (above the 120-minute weekend cap). Please review their Effective vs. Idle Time report.`,
    };
  }

  return {
    updatedDebtMinutes,
    updatedConsecutiveAbsentDays: nextAbsentDays,
    updatedConsecutiveSeventyFivePctDays: nextConsecutiveSeventyFivePctDays,
    debtForgivenMinutes,
    streakFreezeConsumed,
    shouldTriggerParentAndAdminAlert: false,
    isHardDebtLocked: false,
    isAccountFrozenBySixHourDebt: false,
    alertType: null,
    alertTitle: null,
    alertMessage: null,
  };
}

/**
 * 75% 3-Day Consistency Earn-Back Rule:
 * When a student demonstrates high consistency by hitting their daily 2-hour goal
 * for 3 consecutive days (`consecutiveDaysGoalMet >= 3`) or achieving >= 75% consistency,
 * they earn back up to 75% of their accumulated study debt,
 * rewarding disciplined recovery and preventing demoralizing debt spirals.
 */
export function evaluateThreeDayConsistencyEarnBack(params: {
  consecutiveDaysGoalMet: number;
  currentDebtMinutes: number;
  consistencyPercentage?: number;
}): ConsistencyEarnBackResult {
  const { consecutiveDaysGoalMet, currentDebtMinutes, consistencyPercentage = 100 } = params;

  if (currentDebtMinutes <= 0) {
    return {
      earnedBackMinutes: 0,
      updatedDebtMinutes: 0,
      applied: false,
      message: 'No accumulated study debt to earn back.',
    };
  }

  const isEligible = consecutiveDaysGoalMet >= 3 || consistencyPercentage >= 75;

  if (!isEligible) {
    const daysNeeded = Math.max(1, 3 - consecutiveDaysGoalMet);
    return {
      earnedBackMinutes: 0,
      updatedDebtMinutes: currentDebtMinutes,
      applied: false,
      message: `Complete ${daysNeeded} more day${daysNeeded === 1 ? '' : 's'} of 2-hour study to unlock 75% Debt Earn-Back!`,
    };
  }

  const earnedBackMinutes = Math.min(
    currentDebtMinutes,
    Math.round(currentDebtMinutes * 0.75)
  );
  const updatedDebtMinutes = Math.max(0, currentDebtMinutes - earnedBackMinutes);

  return {
    earnedBackMinutes,
    updatedDebtMinutes,
    applied: true,
    message: `🎉 3-Day Consistency Earn-Back Activated! ${earnedBackMinutes} minutes of study debt forgiven (${updatedDebtMinutes}m remaining). Keep up the momentum!`,
  };
}

/**
 * Resolves an Admin Debt Unlock request based on the selected resolution type:
 * - 'medical_exam_reset_0m': Resets debt to 0m (Health / School Exam waiver)
 * - 'reduced_carryover_60m': Reduces debt to 60m (+10m/day over 6 days)
 * - 'two_day_prove_it_pass': Temporarily unlocks portal for 48 hours; wipes debt if 2 days completed
 */
export function resolveAdminDebtUnlock(params: {
  currentDebtMinutes: number;
  resolution: AdminDebtUnlockResolution;
}): {
  unlockedDebtMinutes: number;
  isUnlocked: boolean;
  notes: string;
} {
  switch (params.resolution) {
    case 'medical_exam_reset_0m':
      return {
        unlockedDebtMinutes: 0,
        isUnlocked: true,
        notes: 'Full debt waiver approved for medical or school exams. Reset to 0 mins.',
      };
    case 'reduced_carryover_60m':
      return {
        unlockedDebtMinutes: Math.min(60, params.currentDebtMinutes),
        isUnlocked: true,
        notes: 'Reduced carryover granted: Debt capped to 60m (+10m/day over 6 days).',
      };
    case 'two_day_prove_it_pass':
      return {
        unlockedDebtMinutes: params.currentDebtMinutes,
        isUnlocked: true,
        notes: '48-Hour Prove-It Pass granted: Complete 2 full days to clear backlogged debt.',
      };
    default:
      return {
        unlockedDebtMinutes: params.currentDebtMinutes,
        isUnlocked: false,
        notes: 'Pending admin review.',
      };
  }
}
