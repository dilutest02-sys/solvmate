// File: lib/viva/curious-guy-viva-queue-engine.ts
import {
  DiagnosedStudentWeaknessEntry,
  FSRS5ConceptMemoryState,
  stepFsrs5ExplicitOrFractionalReview,
} from '../deeptutor/student-case-file-engine';

export type ModularHtmlNodeType =
  | 'pre_video_agenda'
  | 'video_takeaway'
  | 'swipeable_carousel'
  | 'interactive_graph_lab'
  | 'procedure_cloze_occlusion'
  | 'tap_reveal_table'
  | 'student_mindmap_builder'
  | 'irt_quiz_arena'
  | 'optional_concept_viva';

export type VivaQuestionPriorityTier =
  | 'tier_1_yesterday_new'
  | 'tier_2_carryover_unasked'
  | 'tier_3_fsrs_weak_due';

export interface CuriousGuyVivaQuestionItem {
  id: string;
  conceptTitle: string;
  priorityTier: VivaQuestionPriorityTier;
  priorityBadgeLabel: string;
  curiousGuyOpeningPrompt: string;
  curiousGuyFollowUpWhy: string;
  expectedKeyTerms: string[];
  mcqFallbackStem: string;
  mcqOptions: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctOption: 'A' | 'B' | 'C' | 'D';
  linkedWeaknessId: string;
  explanationSummary: string;
}

export interface VivaSessionOutcomeSummary {
  completedQuestionIds: string[];
  masteredQuestionIds: string[];
  failedQuestionsToFsrs: CuriousGuyVivaQuestionItem[];
  unaskedTimedOutCarryoverQuestions: CuriousGuyVivaQuestionItem[];
  updatedFsrsMemoryMap: Record<string, FSRS5ConceptMemoryState>;
  elapsedSeconds: number;
  endedByTenMinuteCutoff: boolean;
}

const PRIORITY_ORDER_WEIGHT: Record<VivaQuestionPriorityTier, number> = {
  tier_1_yesterday_new: 1,
  tier_2_carryover_unasked: 2,
  tier_3_fsrs_weak_due: 3,
};

/**
 * Builds the Mandatory 10-Minute Opening Viva Queue strictly ordered by:
 * 1. Yesterday's newly completed nodes (`tier_1_yesterday_new`)
 * 2. Yesterday's unasked time-out rollover questions (`tier_2_carryover_unasked`)
 * 3. Weak & due FSRS concepts (`tier_3_fsrs_weak_due`)
 */
export function buildDailyOpeningVivaQueue(params: {
  yesterdayCompletedNodeTitles: readonly string[];
  carryoverUnaskedQuestions: readonly CuriousGuyVivaQuestionItem[];
  weaknessInventory: Record<string, DiagnosedStudentWeaknessEntry>;
  fsrsMemoryMap: Record<string, FSRS5ConceptMemoryState>;
}): CuriousGuyVivaQuestionItem[] {
  const queue: CuriousGuyVivaQuestionItem[] = [];

  // TIER 1: Yesterday's New Lessons
  const yesterdayTitles =
    params.yesterdayCompletedNodeTitles.length > 0
      ? params.yesterdayCompletedNodeTitles
      : [
          'Inclined Plane Weight Resolution (mg sin θ)',
          'Net Force & Opposing Kinetic Friction',
        ];

  yesterdayTitles.forEach((title, idx) => {
    const isRamp = title.toLowerCase().includes('ramp') || idx === 0;
    queue.push({
      id: `viva-t1-yest-${idx + 1}`,
      conceptTitle: title,
      priorityTier: 'tier_1_yesterday_new',
      priorityBadgeLabel: 'Priority 1 • Yesterday’s Lesson',
      curiousGuyOpeningPrompt: isRamp
        ? `Hey! I was looking at "${title}" from yesterday's session and got curious—if I flatten an inclined ramp all the way to θ = 0°, why does that prove the sliding force down the ramp is always mg sin θ and not mg cos θ?`
        : `Wait, quick question on "${title}" from yesterday! Why can't I just divide the pulling force F_pull directly by mass m to get acceleration on a rough floor?`,
      curiousGuyFollowUpWhy: isRamp
        ? 'That makes sense! So what does mg cos θ balance against on the ramp?'
        : 'Got it! And what happens if pulling force is smaller than static friction?',
      expectedKeyTerms: isRamp
        ? ['0', 'sin', 'flat', 'vanish']
        : ['friction', 'subtract', 'net', 'mass'],
      mcqFallbackStem: isRamp
        ? 'Which mental limit test immediately proves the parallel ramp force is mg sin θ?'
        : 'Before dividing by mass m in Newton’s Second Law, what must you do with opposing kinetic friction f_k?',
      mcqOptions: isRamp
        ? {
            A: 'At θ = 0° (flat ground), sliding force is 0 and sin 0° = 0',
            B: 'At θ = 0°, cos 0° = 0',
            C: 'Mass becomes zero on a ramp',
            D: 'Normal force equals gravity on all angles',
          }
        : {
            A: 'Multiply pull force by friction',
            B: 'Subtract opposing kinetic friction f_k from pull force first',
            C: 'Add kinetic friction to pull force',
            D: 'Ignore friction whenever the block moves',
          },
      correctOption: isRamp ? 'A' : 'B',
      linkedWeaknessId: isRamp ? 'wk_ramp_trig_swap' : 'wk_friction_omission',
      explanationSummary: isRamp
        ? 'At θ = 0° flat ground, sliding force vanishes and sin 0° = 0, confirming mg sin θ.'
        : 'Net force is driving force minus opposing friction: a = (F_pull - f_k) / m.',
    });
  });

  // TIER 2: Yesterday's Unasked Time-Out Carryover Questions (Highest Priority After Yesterday's New Lesson)
  for (const carryItem of params.carryoverUnaskedQuestions) {
    queue.push({
      ...carryItem,
      priorityTier: 'tier_2_carryover_unasked',
      priorityBadgeLabel: 'Priority 2 • Unasked Time-Out Rollover',
    });
  }

  // TIER 3: Weak & Due FSRS Concepts
  const activeWeaknesses = Object.values(params.weaknessInventory).sort(
    (a, b) => b.severityScore - a.severityScore
  );

  activeWeaknesses.forEach((wk, idx) => {
    const alreadyInQueue = queue.some(
      (q) => q.linkedWeaknessId === wk.weaknessId && q.priorityTier === 'tier_2_carryover_unasked'
    );
    if (alreadyInQueue) return;

    queue.push({
      id: `viva-t3-fsrs-${wk.weaknessId}-${idx}`,
      conceptTitle: wk.conceptId,
      priorityTier: 'tier_3_fsrs_weak_due',
      priorityBadgeLabel: 'Priority 3 • FSRS Weak Topic Check',
      curiousGuyOpeningPrompt: `I noticed "${wk.title}" is due in your FSRS memory map today! Help me understand: ${wk.misconceptionRuleDescription} How do you avoid that trap when solving fast?`,
      curiousGuyFollowUpWhy:
        'Nice! Can you state the exact step-0 check you use so you never fall for it again?',
      expectedKeyTerms: ['subtract', 'unit', 'kg', 'sin', 'vector'],
      mcqFallbackStem: `FSRS Active Recall Check on ${wk.conceptId}: What is the exact replacement rule for "${wk.title}"?`,
      mcqOptions: {
        A: 'Skip drawing the Free-Body Diagram to save time',
        B: wk.remediationDirective,
        C: 'Plug grams directly into Newton equations',
        D: 'Use mg cos θ for parallel sliding force',
      },
      correctOption: 'B',
      linkedWeaknessId: wk.weaknessId,
      explanationSummary: wk.remediationDirective,
    });
  });

  return queue.sort(
    (a, b) =>
      PRIORITY_ORDER_WEIGHT[a.priorityTier] -
      PRIORITY_ORDER_WEIGHT[b.priorityTier]
  );
}

/**
 * Builds a focused 1-to-2 question Viva for an Optional Admin-Placed Post-Video Viva Node.
 */
export function buildPostVideoConceptVivaQueue(params: {
  nodeId: string;
  nodeTitle: string;
  coachTip: string;
}): CuriousGuyVivaQuestionItem[] {
  return [
    {
      id: `post-video-${params.nodeId}`,
      conceptTitle: params.nodeTitle,
      priorityTier: 'tier_1_yesterday_new',
      priorityBadgeLabel: 'Post-Video Deep Concept Check',
      curiousGuyOpeningPrompt: `You just finished "${params.nodeTitle}"! Pretend I missed the video and explain the core rule to me in your own words: ${params.coachTip}`,
      curiousGuyFollowUpWhy:
        'Awesome—and what is the #1 mistake students make if they skip this step?',
      expectedKeyTerms: ['force', 'sin', 'friction', 'mass', '0'],
      mcqFallbackStem: `Concept Mastery Check for "${params.nodeTitle}": Which statement matches the core takeaway?`,
      mcqOptions: {
        A: 'Memorize the final number without checking units or direction',
        B: params.coachTip,
        C: 'Divide pulling force directly by mass without checking opposing forces',
        D: 'Assume normal reaction is always equal to mg on every incline',
      },
      correctOption: 'B',
      linkedWeaknessId: 'wk_friction_omission',
      explanationSummary: params.coachTip,
    },
  ];
}

/**
 * Evaluates a student's spoken/typed explanation OR MCQ answer in "Curious Guy" mode.
 */
export function evaluateCuriousGuyTurn(params: {
  question: CuriousGuyVivaQuestionItem;
  spokenOrTypedText: string;
  selectedMcqOption: 'A' | 'B' | 'C' | 'D' | null;
}): {
  mastered: boolean;
  curiousGuyReply: string;
} {
  const mcqRight =
    params.selectedMcqOption !== null &&
    params.selectedMcqOption === params.question.correctOption;

  const cleanText = params.spokenOrTypedText.toLowerCase().trim();
  const matchedTerms = params.question.expectedKeyTerms.filter((t) =>
    cleanText.includes(t.toLowerCase())
  );
  const textStrong = cleanText.length >= 18 && matchedTerms.length >= 1;

  if (mcqRight || textStrong) {
    return {
      mastered: true,
      curiousGuyReply: `Aha, now I completely get it! ${params.question.explanationSummary} Moving to the next question in your queue!`,
    };
  }

  return {
    mastered: false,
    curiousGuyReply: `Hmm, I'm still a little confused! ${params.question.curiousGuyFollowUpWhy} (Logged to FSRS so we review "${params.question.conceptTitle}" again tomorrow!)`,
  };
}

/**
 * Finalizes the 10-Minute Viva Session:
 * - Any question answered wrong is logged into FSRS-5 with rating = 1 (Lapse).
 * - Any question answered right is logged into FSRS-5 with rating = 3 (Good).
 * - Any question still unasked when the 10-minute (600s) timer expires is returned
 *   in `unaskedTimedOutCarryoverQuestions` so it becomes Priority 2 tomorrow!
 */
export function finalizeTenMinuteVivaSession(params: {
  queue: readonly CuriousGuyVivaQuestionItem[];
  outcomesById: Record<string, 'mastered' | 'failed'>;
  priorFsrsMap: Record<string, FSRS5ConceptMemoryState>;
  elapsedSeconds: number;
  endedByTenMinuteCutoff: boolean;
}): VivaSessionOutcomeSummary {
  const completedQuestionIds: string[] = [];
  const masteredQuestionIds: string[] = [];
  const failedQuestionsToFsrs: CuriousGuyVivaQuestionItem[] = [];
  const unaskedTimedOutCarryoverQuestions: CuriousGuyVivaQuestionItem[] = [];
  const updatedFsrsMemoryMap: Record<string, FSRS5ConceptMemoryState> = {
    ...params.priorFsrsMap,
  };

  const nowIso = new Date().toISOString();

  for (const item of params.queue) {
    const outcome = params.outcomesById[item.id];
    if (!outcome) {
      // Unasked before the 10-minute cutoff -> Roll over to tomorrow as Priority 2!
      unaskedTimedOutCarryoverQuestions.push({
        ...item,
        priorityTier: 'tier_2_carryover_unasked',
        priorityBadgeLabel: 'Priority 2 • Unasked Time-Out Rollover',
      });
      continue;
    }

    completedQuestionIds.push(item.id);
    const existingFsrs: FSRS5ConceptMemoryState = updatedFsrsMemoryMap[
      item.conceptTitle
    ] ?? {
      conceptId: item.conceptTitle,
      difficultyD: 5.2,
      stabilityDaysS: 3.0,
      retrievabilityR: 0.82,
      lastReviewedAtIso: new Date(Date.now() - 86400000).toISOString(),
      nextScheduledAtIso: nowIso,
      reps: 2,
      lapses: 0,
      consecutiveCorrect: 1,
      weaknessStatus: 'ACTIVE',
    };

    if (outcome === 'mastered') {
      masteredQuestionIds.push(item.id);
      updatedFsrsMemoryMap[item.conceptTitle] =
        stepFsrs5ExplicitOrFractionalReview({
          priorState: existingFsrs,
          rating: 3,
          fractionalWeight: 1.0,
          nowIso,
        });
    } else {
      failedQuestionsToFsrs.push(item);
      updatedFsrsMemoryMap[item.conceptTitle] =
        stepFsrs5ExplicitOrFractionalReview({
          priorState: existingFsrs,
          rating: 1,
          fractionalWeight: 1.0,
          nowIso,
        });
    }
  }

  return {
    completedQuestionIds,
    masteredQuestionIds,
    failedQuestionsToFsrs,
    unaskedTimedOutCarryoverQuestions,
    updatedFsrsMemoryMap,
    elapsedSeconds: params.elapsedSeconds,
    endedByTenMinuteCutoff: params.endedByTenMinuteCutoff,
  };
}
