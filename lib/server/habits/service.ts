/** Server-side multi-course Habits & IST Streak service. */

import {
  HABIT_CALENDAR_DAYS,
  IST_TIMEZONE,
  MAX_DAILY_ACTIVE_SECONDS,
  type RecordStudyTimeInput,
  type StudentHabitSummary,
  type UpdateDailyTargetInput,
} from '@/lib/habits/contracts';
import {
  computeHabitSummary,
  doesDayMeetTarget,
  formatIstDateKey,
  shiftDateKey,
} from '@/lib/habits/streak-engine';
import type { SessionPrincipal } from '@/lib/identity/contracts';
import { getPrismaClient } from '../db/client';
import type { Prisma } from '../generated/prisma/client';
import { ApiError } from '../http';

function forbidden(): never {
  throw new ApiError(403, 'forbidden', 'This account does not have access.');
}

function requireActiveStudent(principal: SessionPrincipal) {
  if (principal.kind !== 'student' || principal.student.status !== 'active') forbidden();
  return principal;
}

async function verifyActiveStudentWithGoalTx(
  db: Prisma.TransactionClient,
  principal: ReturnType<typeof requireActiveStudent>
): Promise<{ id: string; dailyTargetMinutes: number }> {
  const row = await db.student.findFirst({
    where: {
      tenantId: principal.tenantId,
      id: principal.student.id,
      userId: principal.userId,
      status: 'active',
      membership: { revokedAt: null, role: 'student', user: { disabledAt: null } },
    },
    select: { id: true, dailyTargetMinutes: true },
  });
  if (!row) forbidden();
  return row;
}

export interface RecordDailyActivityParams {
  tenantId: string;
  studentId: string;
  activeSecondsDelta?: number;
  lessonsCompletedDelta?: number;
  quizSubmissionsDelta?: number;
  reviewAnswersDelta?: number;
  now?: Date;
}

/**
 * Reusable transactional rollup updating today's IST `StudentDailyActivity` row.
 * Evaluates `targetMet` and preserves the first `targetMetAt` timestamp.
 */
export async function recordStudentDailyActivityTx(
  tx: Prisma.TransactionClient,
  params: RecordDailyActivityParams
): Promise<void> {
  const now = params.now ?? new Date();
  const localDate = formatIstDateKey(now);
  const activeDelta = Math.max(0, Math.round(params.activeSecondsDelta ?? 0));
  const lessonsDelta = Math.max(0, Math.trunc(params.lessonsCompletedDelta ?? 0));
  const quizDelta = Math.max(0, Math.trunc(params.quizSubmissionsDelta ?? 0));
  const reviewDelta = Math.max(0, Math.trunc(params.reviewAnswersDelta ?? 0));

  const student = await tx.student.findUnique({
    where: { tenantId_id: { tenantId: params.tenantId, id: params.studentId } },
    select: { dailyTargetMinutes: true },
  });
  if (!student) return;

  const key = {
    tenantId: params.tenantId,
    studentId: params.studentId,
    localDate,
  };
  const existing = await tx.studentDailyActivity.findUnique({
    where: { tenantId_studentId_localDate: key },
  });

  const activeSeconds = Math.min(
    MAX_DAILY_ACTIVE_SECONDS,
    (existing?.activeSeconds ?? 0) + activeDelta
  );
  const lessonsCompletedCount = (existing?.lessonsCompletedCount ?? 0) + lessonsDelta;
  const quizSubmissionsCount = (existing?.quizSubmissionsCount ?? 0) + quizDelta;
  const reviewAnswersCount = (existing?.reviewAnswersCount ?? 0) + reviewDelta;
  const targetMinutesSnapshot = existing?.targetMinutesSnapshot ?? student.dailyTargetMinutes;
  const targetMet = doesDayMeetTarget({
    lessonsCompletedCount,
    reviewAnswersCount,
    activeSeconds,
    targetMinutesSnapshot,
  });
  const targetMetAt = targetMet ? (existing?.targetMetAt ?? now) : null;

  await tx.studentDailyActivity.upsert({
    where: { tenantId_studentId_localDate: key },
    create: {
      ...key,
      timezone: IST_TIMEZONE,
      activeSeconds,
      lessonsCompletedCount,
      quizSubmissionsCount,
      reviewAnswersCount,
      targetMinutesSnapshot,
      targetMet,
      targetMetAt,
    },
    update: {
      activeSeconds,
      lessonsCompletedCount,
      quizSubmissionsCount,
      reviewAnswersCount,
      targetMet,
      targetMetAt,
    },
  });
}

async function loadHabitSummaryTx(
  db: Prisma.TransactionClient,
  tenantId: string,
  studentId: string,
  dailyTargetMinutes: number,
  days: number,
  now: Date
): Promise<StudentHabitSummary> {
  const todayDateKey = formatIstDateKey(now);
  // Load enough historical rows to compute accurate longestStreakDays + currentStreakDays.
  const rows = await db.studentDailyActivity.findMany({
    where: {
      tenantId,
      studentId,
      localDate: { gte: shiftDateKey(todayDateKey, -365) },
    },
    orderBy: { localDate: 'asc' },
    select: {
      localDate: true,
      activeSeconds: true,
      lessonsCompletedCount: true,
      quizSubmissionsCount: true,
      reviewAnswersCount: true,
      targetMinutesSnapshot: true,
      targetMet: true,
      targetMetAt: true,
    },
  });

  return computeHabitSummary({
    dailyTargetMinutes,
    activities: rows.map((row) => ({
      localDate: row.localDate,
      activeSeconds: row.activeSeconds,
      lessonsCompletedCount: row.lessonsCompletedCount,
      quizSubmissionsCount: row.quizSubmissionsCount,
      reviewAnswersCount: row.reviewAnswersCount,
      targetMinutesSnapshot: row.targetMinutesSnapshot,
      targetMet: row.targetMet,
      targetMetAt: row.targetMetAt ? row.targetMetAt.toISOString() : null,
    })),
    days,
    now,
  });
}

export async function getStudentHabitSummary(
  principal: SessionPrincipal,
  options?: { days?: number; now?: Date }
): Promise<StudentHabitSummary> {
  const studentPrincipal = requireActiveStudent(principal);
  const db = getPrismaClient();
  const student = await verifyActiveStudentWithGoalTx(db, studentPrincipal);
  const now = options?.now ?? new Date();
  const days = options?.days ?? HABIT_CALENDAR_DAYS;
  return loadHabitSummaryTx(db, studentPrincipal.tenantId, student.id, student.dailyTargetMinutes, days, now);
}

export async function updateStudentDailyTarget(
  principal: SessionPrincipal,
  input: UpdateDailyTargetInput,
  now: Date = new Date()
): Promise<StudentHabitSummary> {
  const studentPrincipal = requireActiveStudent(principal);

  return getPrismaClient().$transaction(async (tx) => {
    const student = await verifyActiveStudentWithGoalTx(tx, studentPrincipal);
    await tx.student.update({
      where: { tenantId_id: { tenantId: studentPrincipal.tenantId, id: student.id } },
      data: { dailyTargetMinutes: input.dailyTargetMinutes },
    });

    const todayKey = {
      tenantId: studentPrincipal.tenantId,
      studentId: student.id,
      localDate: formatIstDateKey(now),
    };
    const today = await tx.studentDailyActivity.findUnique({
      where: { tenantId_studentId_localDate: todayKey },
    });
    if (today) {
      const targetMet = doesDayMeetTarget({
        lessonsCompletedCount: today.lessonsCompletedCount,
        reviewAnswersCount: today.reviewAnswersCount,
        activeSeconds: today.activeSeconds,
        targetMinutesSnapshot: input.dailyTargetMinutes,
      });
      await tx.studentDailyActivity.update({
        where: { tenantId_studentId_localDate: todayKey },
        data: {
          targetMinutesSnapshot: input.dailyTargetMinutes,
          targetMet,
          targetMetAt: targetMet ? (today.targetMetAt ?? now) : null,
        },
      });
    }

    return loadHabitSummaryTx(
      tx,
      studentPrincipal.tenantId,
      student.id,
      input.dailyTargetMinutes,
      HABIT_CALENDAR_DAYS,
      now
    );
  });
}

export async function recordStudentStudyTime(
  principal: SessionPrincipal,
  input: RecordStudyTimeInput,
  now: Date = new Date()
): Promise<StudentHabitSummary> {
  const studentPrincipal = requireActiveStudent(principal);

  return getPrismaClient().$transaction(async (tx) => {
    const student = await verifyActiveStudentWithGoalTx(tx, studentPrincipal);
    await recordStudentDailyActivityTx(tx, {
      tenantId: studentPrincipal.tenantId,
      studentId: student.id,
      activeSecondsDelta: input.deltaSeconds,
      now,
    });
    return loadHabitSummaryTx(
      tx,
      studentPrincipal.tenantId,
      student.id,
      student.dailyTargetMinutes,
      HABIT_CALENDAR_DAYS,
      now
    );
  });
}
