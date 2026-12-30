/** Transactional enrollment & mastery helpers shared by courses and daily review services. */

import {
  createInitialFsrsCard,
  deriveFsrsRatingFromAttempt,
  scheduleFsrsCard,
  type FsrsRating,
} from '@/lib/fsrs/fsrs-scheduler';
import { computeReviewQueueTransition } from '@/lib/fsrs/review-queue-logic';
import {
  createInitialConceptMastery,
  evaluateConceptMasteryTransition,
} from '@/lib/mastery/concept-mastery-engine';
import type {
  ReviewCardState,
  StudentConceptMasteryItem,
} from '@/lib/review/contracts';
import {
  conceptSlugToLabel,
  normalizeConceptTagSlug,
} from '@/lib/review/validation';
import type { MasteryStatus } from '@/types/database';
import type { Prisma } from '../generated/prisma/client';
import {
  buildAttemptCardSnapshot,
  engineStateToPrismaState,
  resolveEffectiveConceptTags,
  toConceptMasteryItem,
  toConceptMasteryRecord,
  toFsrsCardState,
  type ReviewCardLike,
} from './adapters';

export const FSRS_SCHEDULER_VERSION = 'fsrs-v1';
export const MASTERY_ENGINE_VERSION = 'mastery-v1';

export type ReviewAttemptSource = 'lesson_quiz' | 'daily_review';

export interface ConceptTagRecord {
  id: string;
  slug: string;
  label: string;
}

export interface AppliedReviewResult {
  attemptId: string;
  rating: FsrsRating;
  state: ReviewCardState;
  nextDueAt: Date;
  scheduledDays: number;
  inWeakReviewQueue: boolean;
  masteryUpdates: StudentConceptMasteryItem[];
}

function nextWeakQueueState(
  current: { consecutiveUnassistedCorrect: number; inWeakReviewQueue: boolean },
  isCorrect: boolean,
  usedHint: boolean
): { consecutiveUnassistedCorrect: number; inWeakReviewQueue: boolean } {
  if (!isCorrect) {
    return { consecutiveUnassistedCorrect: 0, inWeakReviewQueue: true };
  }
  if (current.inWeakReviewQueue) {
    const transition = computeReviewQueueTransition(
      { consecutive_correct_count: current.consecutiveUnassistedCorrect, is_active: true },
      isCorrect,
      usedHint
    );
    return {
      consecutiveUnassistedCorrect: transition.consecutive_correct_count,
      inWeakReviewQueue: transition.is_active,
    };
  }
  if (usedHint) {
    return { consecutiveUnassistedCorrect: 0, inWeakReviewQueue: false };
  }
  return {
    consecutiveUnassistedCorrect: current.consecutiveUnassistedCorrect + 1,
    inWeakReviewQueue: false,
  };
}

/** Ensures normalized `ConceptTag` rows exist for the given course and returns them keyed by slug. */
export async function upsertCourseConceptTagsTx(
  tx: Prisma.TransactionClient,
  tenantId: string,
  trackId: string,
  rawSlugs: readonly string[]
): Promise<Map<string, ConceptTagRecord>> {
  const uniqueSlugs: string[] = [];
  const seen = new Set<string>();
  for (const raw of rawSlugs) {
    const slug = normalizeConceptTagSlug(raw);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    uniqueSlugs.push(slug);
  }
  const map = new Map<string, ConceptTagRecord>();
  if (uniqueSlugs.length === 0) return map;

  await tx.conceptTag.createMany({
    data: uniqueSlugs.map((slug) => ({
      tenantId,
      trackId,
      slug,
      label: conceptSlugToLabel(slug).slice(0, 80),
    })),
    skipDuplicates: true,
  });

  const rows = await tx.conceptTag.findMany({
    where: { tenantId, trackId, slug: { in: uniqueSlugs } },
    select: { id: true, slug: true, label: true },
  });
  for (const row of rows) {
    map.set(row.slug, row);
  }
  return map;
}

/**
 * Ensures every question on a completed non-quiz lesson has an initial `new_card` due immediately.
 * Existing cards and review progress are never overwritten.
 */
export async function ensureLessonReviewCardsEnrolledTx(
  tx: Prisma.TransactionClient,
  params: {
    tenantId: string;
    studentId: string;
    trackId: string;
    lessonId: string;
    questionIds: readonly string[];
    now: Date;
  }
): Promise<void> {
  if (params.questionIds.length === 0) return;
  const initial = createInitialFsrsCard(params.now);
  await tx.studentReviewCard.createMany({
    data: params.questionIds.map((questionId) => ({
      tenantId: params.tenantId,
      studentId: params.studentId,
      questionId,
      trackId: params.trackId,
      lessonId: params.lessonId,
      state: 'new_card',
      stabilityDays: initial.stability,
      difficulty: initial.difficulty,
      elapsedDays: initial.elapsed_days,
      scheduledDays: initial.scheduled_days,
      reps: initial.reps,
      lapses: initial.lapses,
      consecutiveUnassistedCorrect: 0,
      inWeakReviewQueue: false,
      lastReviewAt: null,
      dueAt: params.now,
      schedulerVersion: FSRS_SCHEDULER_VERSION,
      version: 0,
    })),
    skipDuplicates: true,
  });
}

async function applyMasteryForTagsTx(
  tx: Prisma.TransactionClient,
  params: {
    tenantId: string;
    studentId: string;
    trackId: string;
    courseTitle: string;
    effectiveSlugs: readonly string[];
    isCorrect: boolean;
    usedHint: boolean;
    now: Date;
  }
): Promise<StudentConceptMasteryItem[]> {
  if (params.effectiveSlugs.length === 0) return [];
  const tagMap = await upsertCourseConceptTagsTx(
    tx,
    params.tenantId,
    params.trackId,
    params.effectiveSlugs
  );
  const tagIds = Array.from(tagMap.values()).map((tag) => tag.id);
  if (tagIds.length === 0) return [];

  const existingRows = await tx.studentConceptMastery.findMany({
    where: {
      tenantId: params.tenantId,
      studentId: params.studentId,
      conceptTagId: { in: tagIds },
    },
  });
  const existingByTagId = new Map(existingRows.map((row) => [row.conceptTagId, row]));
  const updates: StudentConceptMasteryItem[] = [];

  for (const tag of tagMap.values()) {
    const existing = existingByTagId.get(tag.id);
    const currentRecord = existing
      ? toConceptMasteryRecord({
          studentId: existing.studentId,
          conceptTagId: existing.conceptTagId,
          status: existing.status as MasteryStatus,
          totalAttempts: existing.totalAttempts,
          correctAttempts: existing.correctAttempts,
          hasPassedHigherOrder: existing.hasPassedHigherOrder,
          lastAssessedAt: existing.lastAssessedAt,
        })
      : createInitialConceptMastery(tag.id, params.studentId);

    // Truthful MCQ telemetry: cognitiveLevel = 1 (never fabricate higher-order levels).
    const transition = evaluateConceptMasteryTransition(currentRecord, {
      type: 'QUESTION_ATTEMPTED',
      isCorrect: params.isCorrect,
      usedHint: params.usedHint,
      cognitiveLevel: 1,
      timestamp: params.now,
    });

    const totalAttempts = (existing?.totalAttempts ?? 0) + 1;
    const correctAttempts = (existing?.correctAttempts ?? 0) + (params.isCorrect ? 1 : 0);
    const recentAccuracyPct = Math.round((correctAttempts / totalAttempts) * 100);
    const highestCognitiveLevelPassed =
      params.isCorrect && !params.usedHint
        ? Math.max(existing?.highestCognitiveLevelPassed ?? 0, 1)
        : (existing?.highestCognitiveLevelPassed ?? 0);
    const weakState = nextWeakQueueState(
      {
        consecutiveUnassistedCorrect: existing?.consecutiveUnassistedCorrect ?? 0,
        inWeakReviewQueue: existing?.inWeakReviewQueue ?? false,
      },
      params.isCorrect,
      params.usedHint
    );
    const provisionalAchievedAt =
      transition.status === 'provisional_mastery'
        ? (existing?.provisionalAchievedAt ?? params.now)
        : (existing?.provisionalAchievedAt ?? null);
    const retainedAchievedAt =
      transition.status === 'retained_mastery'
        ? (existing?.retainedAchievedAt ?? params.now)
        : (existing?.retainedAchievedAt ?? null);

    const saved = await tx.studentConceptMastery.upsert({
      where: {
        tenantId_studentId_conceptTagId: {
          tenantId: params.tenantId,
          studentId: params.studentId,
          conceptTagId: tag.id,
        },
      },
      create: {
        tenantId: params.tenantId,
        studentId: params.studentId,
        conceptTagId: tag.id,
        trackId: params.trackId,
        status: transition.status,
        totalAttempts,
        correctAttempts,
        recentAccuracyPct,
        highestCognitiveLevelPassed,
        hasPassedHigherOrder: transition.higher_order_passed,
        consecutiveUnassistedCorrect: weakState.consecutiveUnassistedCorrect,
        inWeakReviewQueue: weakState.inWeakReviewQueue,
        provisionalAchievedAt,
        retainedAchievedAt,
        lastAssessedAt: params.now,
        engineVersion: MASTERY_ENGINE_VERSION,
      },
      update: {
        status: transition.status,
        totalAttempts,
        correctAttempts,
        recentAccuracyPct,
        highestCognitiveLevelPassed,
        hasPassedHigherOrder: transition.higher_order_passed,
        consecutiveUnassistedCorrect: weakState.consecutiveUnassistedCorrect,
        inWeakReviewQueue: weakState.inWeakReviewQueue,
        provisionalAchievedAt,
        retainedAchievedAt,
        lastAssessedAt: params.now,
        engineVersion: MASTERY_ENGINE_VERSION,
      },
    });

    updates.push(
      toConceptMasteryItem({
        conceptTagId: saved.conceptTagId,
        trackId: saved.trackId,
        status: saved.status as MasteryStatus,
        totalAttempts: saved.totalAttempts,
        correctAttempts: saved.correctAttempts,
        recentAccuracyPct: saved.recentAccuracyPct,
        inWeakReviewQueue: saved.inWeakReviewQueue,
        lastAssessedAt: saved.lastAssessedAt,
        conceptTag: { slug: tag.slug, label: tag.label },
        track: { title: params.courseTitle },
      })
    );
  }

  return updates;
}

/**
 * Single transactional source of truth applying one review answer to `StudentReviewCard`,
 * logging `StudentReviewAttempt`, and updating `StudentConceptMastery`.
 */
export async function applyReviewToCardAndMasteryTx(
  tx: Prisma.TransactionClient,
  params: {
    tenantId: string;
    studentId: string;
    trackId: string;
    courseTitle: string;
    lessonId: string;
    lessonConceptTags: readonly string[];
    questionId: string;
    questionConceptTags: readonly string[];
    source: ReviewAttemptSource;
    selectedOptionId: string;
    isCorrect: boolean;
    usedHint: boolean;
    rating: FsrsRating;
    responseTimeMs: number | null;
    now: Date;
  }
): Promise<AppliedReviewResult> {
  const cardKey = {
    tenantId: params.tenantId,
    studentId: params.studentId,
    questionId: params.questionId,
  };
  const existingCard = await tx.studentReviewCard.findUnique({
    where: { tenantId_studentId_questionId: cardKey },
  });

  const initialFsrs = createInitialFsrsCard(params.now);
  const beforeCard: ReviewCardLike = existingCard ?? {
    state: 'new_card',
    stabilityDays: initialFsrs.stability,
    difficulty: initialFsrs.difficulty,
    elapsedDays: initialFsrs.elapsed_days,
    scheduledDays: initialFsrs.scheduled_days,
    reps: initialFsrs.reps,
    lapses: initialFsrs.lapses,
    consecutiveUnassistedCorrect: 0,
    inWeakReviewQueue: false,
    lastReviewAt: null,
    dueAt: params.now,
    version: 0,
  };

  const snapshot = buildAttemptCardSnapshot(beforeCard);
  const fsrsBefore = toFsrsCardState(beforeCard);
  const scheduled = scheduleFsrsCard(fsrsBefore, params.rating, params.now);
  const nextState = engineStateToPrismaState(scheduled.state);
  const nextDueAt = new Date(scheduled.due_date);
  const weakState = nextWeakQueueState(
    {
      consecutiveUnassistedCorrect: beforeCard.consecutiveUnassistedCorrect,
      inWeakReviewQueue: beforeCard.inWeakReviewQueue,
    },
    params.isCorrect,
    params.usedHint
  );

  await tx.studentReviewCard.upsert({
    where: { tenantId_studentId_questionId: cardKey },
    create: {
      ...cardKey,
      trackId: params.trackId,
      lessonId: params.lessonId,
      state: nextState,
      stabilityDays: scheduled.stability,
      difficulty: scheduled.difficulty,
      elapsedDays: scheduled.elapsed_days,
      scheduledDays: scheduled.scheduled_days,
      reps: scheduled.reps,
      lapses: scheduled.lapses,
      consecutiveUnassistedCorrect: weakState.consecutiveUnassistedCorrect,
      inWeakReviewQueue: weakState.inWeakReviewQueue,
      lastReviewAt: params.now,
      dueAt: nextDueAt,
      schedulerVersion: FSRS_SCHEDULER_VERSION,
      version: 1,
    },
    update: {
      trackId: params.trackId,
      lessonId: params.lessonId,
      state: nextState,
      stabilityDays: scheduled.stability,
      difficulty: scheduled.difficulty,
      elapsedDays: scheduled.elapsed_days,
      scheduledDays: scheduled.scheduled_days,
      reps: scheduled.reps,
      lapses: scheduled.lapses,
      consecutiveUnassistedCorrect: weakState.consecutiveUnassistedCorrect,
      inWeakReviewQueue: weakState.inWeakReviewQueue,
      lastReviewAt: params.now,
      dueAt: nextDueAt,
      schedulerVersion: FSRS_SCHEDULER_VERSION,
      version: { increment: 1 },
    },
  });

  const attempt = await tx.studentReviewAttempt.create({
    data: {
      tenantId: params.tenantId,
      studentId: params.studentId,
      questionId: params.questionId,
      trackId: params.trackId,
      lessonId: params.lessonId,
      source: params.source,
      selectedOptionId: params.selectedOptionId,
      isCorrect: params.isCorrect,
      usedHint: params.usedHint,
      rating: params.rating,
      responseTimeMs: params.responseTimeMs,
      cardStateBeforeJson: snapshot as unknown as Prisma.InputJsonValue,
      stabilityBefore: beforeCard.stabilityDays,
      stabilityAfter: scheduled.stability,
      difficultyAfter: scheduled.difficulty,
      scheduledDays: scheduled.scheduled_days,
      dueAtAfter: nextDueAt,
      schedulerVersion: FSRS_SCHEDULER_VERSION,
      reviewedAt: params.now,
    },
    select: { id: true },
  });

  const effectiveSlugs = resolveEffectiveConceptTags(
    params.questionConceptTags,
    params.lessonConceptTags
  );
  const masteryUpdates = await applyMasteryForTagsTx(tx, {
    tenantId: params.tenantId,
    studentId: params.studentId,
    trackId: params.trackId,
    courseTitle: params.courseTitle,
    effectiveSlugs,
    isCorrect: params.isCorrect,
    usedHint: params.usedHint,
    now: params.now,
  });

  return {
    attemptId: attempt.id,
    rating: params.rating,
    state: nextState,
    nextDueAt,
    scheduledDays: scheduled.scheduled_days,
    inWeakReviewQueue: weakState.inWeakReviewQueue,
    masteryUpdates,
  };
}

/** Enrolls and updates review cards & mastery for every graded question in a lesson quiz submit. */
export async function enrollAndRecordLessonQuizReviewsTx(
  tx: Prisma.TransactionClient,
  params: {
    tenantId: string;
    studentId: string;
    trackId: string;
    courseTitle: string;
    lessonId: string;
    lessonConceptTags: readonly string[];
    gradedQuestions: readonly {
      questionId: string;
      questionConceptTags: readonly string[];
      selectedOptionId: string;
      isCorrect: boolean;
    }[];
    now: Date;
  }
): Promise<void> {
  for (const item of params.gradedQuestions) {
    const rating = deriveFsrsRatingFromAttempt({
      isCorrect: item.isCorrect,
      usedHint: false,
      cognitiveLevel: 1,
    });
    await applyReviewToCardAndMasteryTx(tx, {
      tenantId: params.tenantId,
      studentId: params.studentId,
      trackId: params.trackId,
      courseTitle: params.courseTitle,
      lessonId: params.lessonId,
      lessonConceptTags: params.lessonConceptTags,
      questionId: item.questionId,
      questionConceptTags: item.questionConceptTags,
      source: 'lesson_quiz',
      selectedOptionId: item.selectedOptionId,
      isCorrect: item.isCorrect,
      usedHint: false,
      rating,
      responseTimeMs: null,
      now: params.now,
    });
  }
}
