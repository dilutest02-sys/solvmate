/** Server-side Daily Review queue, grading, and rating-adjustment service. */

import { scheduleFsrsCard } from '@/lib/fsrs/fsrs-scheduler';
import type { SessionPrincipal } from '@/lib/identity/contracts';
import {
  RATING_ADJUST_WINDOW_MS,
  type AdjustReviewRatingInput,
  type AdjustReviewRatingResult,
  type ReviewCardState,
  type ReviewCourseSummary,
  type StudentConceptMasteryItem,
  type StudentDailyReviewResponse,
  type StudentReviewCardItem,
  type SubmitReviewAnswerInput,
  type SubmitReviewAnswerResult,
} from '@/lib/review/contracts';
import { clampReviewQueueLimit } from '@/lib/review/validation';
import { MAX_REVIEW_ACTIVITY_SECONDS } from '@/lib/habits/contracts';
import type { MasteryStatus } from '@/types/database';
import { getPrismaClient } from '../db/client';
import type { Prisma } from '../generated/prisma/client';
import { recordStudentDailyActivityTx } from '../habits/service';
import { ApiError } from '../http';
import {
  asCourseAccentColor,
  asQuestionOptions,
  engineStateToPrismaState,
  parseAttemptCardSnapshot,
  resolveEffectiveConceptTags,
  toConceptMasteryItem,
} from './adapters';
import { applyReviewToCardAndMasteryTx } from './enrollment';

function forbidden(): never {
  throw new ApiError(403, 'forbidden', 'This account does not have access.');
}

function notFound(message = 'The requested record was not found.'): never {
  throw new ApiError(404, 'not_found', message);
}

function requireActiveStudent(principal: SessionPrincipal) {
  if (principal.kind !== 'student' || principal.student.status !== 'active') forbidden();
  return principal;
}

async function verifyActiveStudentInDb(
  db: Prisma.TransactionClient,
  principal: ReturnType<typeof requireActiveStudent>
): Promise<void> {
  const row = await db.student.findFirst({
    where: {
      tenantId: principal.tenantId,
      id: principal.student.id,
      userId: principal.userId,
      status: 'active',
      membership: { revokedAt: null, role: 'student', user: { disabledAt: null } },
    },
    select: { id: true },
  });
  if (!row) forbidden();
}

export async function getStudentDailyReviewQueue(
  principal: SessionPrincipal,
  options?: { courseId?: string | null; limit?: number; now?: Date }
): Promise<StudentDailyReviewResponse> {
  const student = requireActiveStudent(principal);
  const db = getPrismaClient();
  await verifyActiveStudentInDb(db, student);

  const now = options?.now ?? new Date();
  const limit = clampReviewQueueLimit(options?.limit);
  const activeCourseFilter = options?.courseId?.trim() || null;

  const assignments = await db.pilotCourseAssignment.findMany({
    where: {
      tenantId: student.tenantId,
      studentId: student.student.id,
      track: { archivedAt: null, publishedAt: { not: null } },
    },
    select: {
      track: {
        select: {
          id: true,
          title: true,
          accentColor: true,
          sortOrder: true,
        },
      },
    },
    orderBy: [{ track: { sortOrder: 'asc' } }, { track: { title: 'asc' } }, { trackId: 'asc' }],
  });

  if (assignments.length === 0) {
    return {
      totalDueCount: 0,
      totalEnrolledCards: 0,
      courses: [],
      dueCards: [],
      mastery: [],
      activeCourseFilter,
    };
  }

  const assignedTrackIds = assignments.map((row) => row.track.id);
  const [cards, masteryRows] = await Promise.all([
    db.studentReviewCard.findMany({
      where: {
        tenantId: student.tenantId,
        studentId: student.student.id,
        trackId: { in: assignedTrackIds },
        lesson: {
          archivedAt: null,
          publishedAt: { not: null },
          module: { archivedAt: null },
        },
        track: { archivedAt: null, publishedAt: { not: null } },
      },
      orderBy: [{ inWeakReviewQueue: 'desc' }, { dueAt: 'asc' }, { questionId: 'asc' }],
      select: {
        questionId: true,
        trackId: true,
        lessonId: true,
        state: true,
        reps: true,
        lapses: true,
        dueAt: true,
        inWeakReviewQueue: true,
        track: { select: { title: true } },
        lesson: { select: { title: true, conceptTags: true } },
        // Public prompt projection ONLY — correctOptionId and explanation are NEVER selected here.
        question: {
          select: {
            prompt: true,
            optionsJson: true,
            hint: true,
            conceptTags: true,
          },
        },
      },
    }),
    db.studentConceptMastery.findMany({
      where: {
        tenantId: student.tenantId,
        studentId: student.student.id,
        trackId: activeCourseFilter
          ? assignedTrackIds.includes(activeCourseFilter)
            ? activeCourseFilter
            : { in: [] }
          : { in: assignedTrackIds },
      },
      orderBy: [
        { inWeakReviewQueue: 'desc' },
        { recentAccuracyPct: 'asc' },
        { conceptTag: { slug: 'asc' } },
      ],
      select: {
        conceptTagId: true,
        trackId: true,
        status: true,
        totalAttempts: true,
        correctAttempts: true,
        recentAccuracyPct: true,
        inWeakReviewQueue: true,
        lastAssessedAt: true,
        conceptTag: { select: { slug: true, label: true } },
        track: { select: { title: true } },
      },
    }),
  ]);

  const courseStats = new Map<string, { dueCount: number; totalCards: number }>();
  for (const row of assignments) {
    courseStats.set(row.track.id, { dueCount: 0, totalCards: 0 });
  }

  let totalDueCount = 0;
  const dueCards: StudentReviewCardItem[] = [];

  for (const card of cards) {
    const stat = courseStats.get(card.trackId);
    if (stat) {
      stat.totalCards += 1;
    }
    const isDue = card.dueAt.getTime() <= now.getTime();
    if (!isDue) continue;
    totalDueCount += 1;
    if (stat) {
      stat.dueCount += 1;
    }
    if (activeCourseFilter && card.trackId !== activeCourseFilter) continue;
    if (dueCards.length >= limit) continue;

    dueCards.push({
      questionId: card.questionId,
      courseId: card.trackId,
      courseTitle: card.track.title,
      lessonId: card.lessonId,
      lessonTitle: card.lesson.title,
      prompt: card.question.prompt,
      options: asQuestionOptions(card.question.optionsJson),
      hint: card.question.hint,
      conceptTags: resolveEffectiveConceptTags(card.question.conceptTags, card.lesson.conceptTags),
      state: card.state as ReviewCardState,
      reps: card.reps,
      lapses: card.lapses,
      dueAt: card.dueAt.toISOString(),
      inWeakReviewQueue: card.inWeakReviewQueue,
    });
  }

  const courses: ReviewCourseSummary[] = assignments.map(({ track }) => {
    const stat = courseStats.get(track.id) ?? { dueCount: 0, totalCards: 0 };
    return {
      courseId: track.id,
      courseTitle: track.title,
      accentColor: asCourseAccentColor(track.accentColor),
      dueCount: stat.dueCount,
      totalCards: stat.totalCards,
    };
  });

  const mastery: StudentConceptMasteryItem[] = masteryRows.map((row) =>
    toConceptMasteryItem({
      conceptTagId: row.conceptTagId,
      trackId: row.trackId,
      status: row.status as MasteryStatus,
      totalAttempts: row.totalAttempts,
      correctAttempts: row.correctAttempts,
      recentAccuracyPct: row.recentAccuracyPct,
      inWeakReviewQueue: row.inWeakReviewQueue,
      lastAssessedAt: row.lastAssessedAt,
      conceptTag: row.conceptTag,
      track: row.track,
    })
  );

  return {
    totalDueCount,
    totalEnrolledCards: cards.length,
    courses,
    dueCards,
    mastery,
    activeCourseFilter,
  };
}

export async function submitStudentReviewAnswer(
  principal: SessionPrincipal,
  input: SubmitReviewAnswerInput,
  now: Date = new Date()
): Promise<SubmitReviewAnswerResult> {
  const student = requireActiveStudent(principal);

  return getPrismaClient().$transaction(async (tx) => {
    await verifyActiveStudentInDb(tx, student);

    const card = await tx.studentReviewCard.findFirst({
      where: {
        tenantId: student.tenantId,
        studentId: student.student.id,
        questionId: input.questionId,
        lesson: {
          archivedAt: null,
          publishedAt: { not: null },
          module: { archivedAt: null },
        },
        track: {
          archivedAt: null,
          publishedAt: { not: null },
          pilotAssignments: {
            some: {
              tenantId: student.tenantId,
              studentId: student.student.id,
            },
          },
        },
      },
      select: {
        questionId: true,
        trackId: true,
        lessonId: true,
        track: { select: { title: true } },
        lesson: { select: { conceptTags: true } },
        question: {
          select: {
            optionsJson: true,
            correctOptionId: true,
            explanation: true,
            conceptTags: true,
          },
        },
      },
    });
    if (!card) notFound('Review card not found or no longer accessible.');

    const options = asQuestionOptions(card.question.optionsJson);
    if (!options.some((opt) => opt.id === input.selectedOptionId)) {
      throw new ApiError(
        400,
        'validation_failed',
        'Selected option does not belong to this question.'
      );
    }

    const isCorrect = input.selectedOptionId === card.question.correctOptionId;
    const usedHint = input.usedHint ?? false;
    // Hybrid grading: wrong auto-records Again(1), correct immediately records Good(3).
    const recordedRating = isCorrect ? (3 as const) : (1 as const);
    const canAdjustRating = isCorrect;

    const applied = await applyReviewToCardAndMasteryTx(tx, {
      tenantId: student.tenantId,
      studentId: student.student.id,
      trackId: card.trackId,
      courseTitle: card.track.title,
      lessonId: card.lessonId,
      lessonConceptTags: card.lesson.conceptTags,
      questionId: card.questionId,
      questionConceptTags: card.question.conceptTags,
      source: 'daily_review',
      selectedOptionId: input.selectedOptionId,
      isCorrect,
      usedHint,
      rating: recordedRating,
      responseTimeMs: input.responseTimeMs ?? null,
      now,
    });

    const boundedReviewSeconds =
      input.responseTimeMs !== undefined && input.responseTimeMs !== null
        ? Math.min(MAX_REVIEW_ACTIVITY_SECONDS, Math.max(0, Math.round(input.responseTimeMs / 1000)))
        : 0;
    await recordStudentDailyActivityTx(tx, {
      tenantId: student.tenantId,
      studentId: student.student.id,
      reviewAnswersDelta: 1,
      activeSecondsDelta: boundedReviewSeconds,
      now,
    });

    return {
      attemptId: applied.attemptId,
      questionId: card.questionId,
      isCorrect,
      correctOptionId: card.question.correctOptionId,
      explanation: card.question.explanation,
      recordedRating,
      canAdjustRating,
      nextDueAt: applied.nextDueAt.toISOString(),
      scheduledDays: applied.scheduledDays,
      state: applied.state,
      inWeakReviewQueue: applied.inWeakReviewQueue,
      masteryUpdates: applied.masteryUpdates,
    };
  });
}

export async function adjustStudentReviewRating(
  principal: SessionPrincipal,
  input: AdjustReviewRatingInput,
  now: Date = new Date()
): Promise<AdjustReviewRatingResult> {
  const student = requireActiveStudent(principal);

  return getPrismaClient().$transaction(async (tx) => {
    await verifyActiveStudentInDb(tx, student);

    const attempt = await tx.studentReviewAttempt.findFirst({
      where: {
        tenantId: student.tenantId,
        id: input.attemptId,
        studentId: student.student.id,
      },
      select: {
        id: true,
        questionId: true,
        source: true,
        isCorrect: true,
        reviewedAt: true,
        cardStateBeforeJson: true,
      },
    });
    if (!attempt) notFound('Review attempt not found.');

    if (attempt.source !== 'daily_review') {
      throw new ApiError(
        400,
        'validation_failed',
        'Only Daily Review attempts can adjust rating.'
      );
    }
    if (!attempt.isCorrect) {
      throw new ApiError(
        400,
        'validation_failed',
        'Incorrect answers are locked to Again (1) and cannot be adjusted.'
      );
    }

    const elapsedMs = now.getTime() - attempt.reviewedAt.getTime();
    if (elapsedMs > RATING_ADJUST_WINDOW_MS) {
      throw new ApiError(
        409,
        'conflict',
        'The 10-minute window to adjust this rating has expired.'
      );
    }

    const newerAttempt = await tx.studentReviewAttempt.findFirst({
      where: {
        tenantId: student.tenantId,
        studentId: student.student.id,
        questionId: attempt.questionId,
        OR: [
          { reviewedAt: { gt: attempt.reviewedAt } },
          {
            reviewedAt: attempt.reviewedAt,
            id: { gt: attempt.id },
          },
        ],
      },
      select: { id: true },
    });
    if (newerAttempt) {
      throw new ApiError(
        409,
        'conflict',
        'Only the latest attempt on this card can be adjusted.'
      );
    }

    const snapshot = parseAttemptCardSnapshot(attempt.cardStateBeforeJson);
    const rescheduled = scheduleFsrsCard(snapshot.fsrs, input.rating, attempt.reviewedAt);
    const nextState = engineStateToPrismaState(rescheduled.state);
    const nextDueAt = new Date(rescheduled.due_date);

    const currentCard = await tx.studentReviewCard.findUnique({
      where: {
        tenantId_studentId_questionId: {
          tenantId: student.tenantId,
          studentId: student.student.id,
          questionId: attempt.questionId,
        },
      },
      select: { version: true, inWeakReviewQueue: true },
    });
    if (!currentCard) notFound('Review card not found.');

    const updated = await tx.studentReviewCard.updateMany({
      where: {
        tenantId: student.tenantId,
        studentId: student.student.id,
        questionId: attempt.questionId,
        version: currentCard.version,
      },
      data: {
        state: nextState,
        stabilityDays: rescheduled.stability,
        difficulty: rescheduled.difficulty,
        elapsedDays: rescheduled.elapsed_days,
        scheduledDays: rescheduled.scheduled_days,
        reps: rescheduled.reps,
        lapses: rescheduled.lapses,
        dueAt: nextDueAt,
        version: { increment: 1 },
      },
    });
    if (updated.count !== 1) {
      throw new ApiError(409, 'conflict', 'This card changed concurrently. Refresh and try again.');
    }

    await tx.studentReviewAttempt.update({
      where: { tenantId_id: { tenantId: student.tenantId, id: attempt.id } },
      data: {
        rating: input.rating,
        stabilityAfter: rescheduled.stability,
        difficultyAfter: rescheduled.difficulty,
        scheduledDays: rescheduled.scheduled_days,
        dueAtAfter: nextDueAt,
        ratingAdjustedAt: now,
      },
    });

    return {
      attemptId: attempt.id,
      questionId: attempt.questionId,
      recordedRating: input.rating,
      nextDueAt: nextDueAt.toISOString(),
      scheduledDays: rescheduled.scheduled_days,
      state: nextState,
      inWeakReviewQueue: currentCard.inWeakReviewQueue,
    };
  });
}
