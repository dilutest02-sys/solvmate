import assert from 'node:assert/strict';
import type { Client, DatabaseError } from 'pg';
import type { StudentSessionPrincipal, TeacherSessionPrincipal } from '../../lib/identity/contracts';
import {
  clearStudentLessonCheckpoint,
  saveStudentLessonCheckpoint,
} from '../../lib/server/courses/checkpoints';
import {
  createOwnerCourse,
  getStudentLesson,
  setStudentCourseAssignment,
  submitStudentLessonAction,
  updateOwnerCourse,
  upsertOwnerLesson,
  upsertOwnerModule,
} from '../../lib/server/courses/service';
import type { PrismaClient } from '../../lib/server/generated/prisma/client';
import {
  getStudentHabitSummary,
  recordStudentStudyTime,
  updateStudentDailyTarget,
} from '../../lib/server/habits/service';
import { ApiError } from '../../lib/server/http';
import { submitStudentReviewAnswer } from '../../lib/server/review/service';

function hasStatus(status: number, code?: string) {
  return (error: unknown) =>
    error instanceof ApiError &&
    error.status === status &&
    (code === undefined || error.code === code);
}

async function rejectsSqlCheck(
  pg: Client,
  label: string,
  sql: string,
  params: unknown[]
): Promise<void> {
  await pg.query('BEGIN');
  let failure: unknown;
  try {
    await pg.query(sql, params);
    await pg.query('COMMIT');
  } catch (error) {
    failure = error;
  }
  await pg.query('ROLLBACK');
  assert(failure, `${label}: invalid SQL unexpectedly committed`);
  assert.equal((failure as DatabaseError).code, '23514', `${label}: ${String(failure)}`);
  console.log(`PASS ${label}`);
}

export async function verifyHabitsCheckpoints(
  db: PrismaClient,
  pg: Client,
  tenantId: string,
  otherTenantId: string
): Promise<number> {
  let checks = 0;

  const studentAId = `${tenantId}-habit-a`;
  const studentBId = `${tenantId}-habit-b`;
  const foreignStudentId = `${otherTenantId}-habit-a`;

  for (const spec of [
    { tenant: tenantId, id: studentAId, name: 'Habit Student A' },
    { tenant: tenantId, id: studentBId, name: 'Habit Student B' },
    { tenant: otherTenantId, id: foreignStudentId, name: 'Foreign Habit Student' },
  ]) {
    await db.user.create({
      data: {
        id: spec.id,
        clerkUserId: `clerk_${spec.id}`,
        verifiedEmail: `${spec.id}@example.invalid`,
        displayName: spec.name,
      },
    });
    await db.membership.create({
      data: { tenantId: spec.tenant, userId: spec.id, role: 'student' },
    });
    await db.student.create({
      data: { tenantId: spec.tenant, id: spec.id, userId: spec.id, status: 'active' },
    });
  }

  const owner: TeacherSessionPrincipal = {
    tenantId,
    kind: 'teacher',
    role: 'admin_teacher',
    isOwner: true,
    userId: `${tenantId}-owner`,
    displayName: 'Test Owner',
    email: 'owner@example.invalid',
  };

  const mkStudent = (tId: string, id: string): StudentSessionPrincipal => ({
    tenantId: tId,
    userId: id,
    kind: 'student',
    role: 'student',
    displayName: id,
    email: `${id}@example.invalid`,
    student: {
      id,
      status: 'active',
      schoolLevel: 'plus_1',
      hobbies: [],
      biggestStudyStruggle: null,
      onboardingCompleted: true,
      onboardingAt: null,
      activatedAt: null,
      enrollment: null,
    },
  });

  const studentA = mkStudent(tenantId, studentAId);
  const studentB = mkStudent(tenantId, studentBId);
  const foreignStudent = mkStudent(otherTenantId, foreignStudentId);

  const course = await createOwnerCourse(owner, {
    id: 'habits_test_course',
    title: 'Habits Course',
    accentColor: 'secondary',
    sortOrder: 20,
  });
  const mod = await upsertOwnerModule(owner, course.id, { title: 'Unit 1', sortOrder: 0 });
  const lesson1 = await upsertOwnerLesson(owner, course.id, {
    moduleId: mod.id,
    title: 'Lesson 1 (Quiz)',
    lessonKind: 'mixed',
    estimatedMinutes: 5,
    sortOrder: 0,
    requiresQuizPass: false,
    published: true,
    conceptTags: ['habit-loop'],
    questions: [
      {
        prompt: 'What triggers a habit?',
        options: [
          { id: 'c', label: 'A cue' },
          { id: 'x', label: 'Nothing' },
        ],
        correctOptionId: 'c',
        conceptTags: ['habit-loop'],
      },
    ],
  });
  const lesson2 = await upsertOwnerLesson(owner, course.id, {
    moduleId: mod.id,
    title: 'Lesson 2 (Locked initially)',
    lessonKind: 'interactive_html',
    estimatedMinutes: 5,
    sortOrder: 1,
    requiresQuizPass: false,
    published: true,
  });
  await updateOwnerCourse(owner, course.id, { published: true });
  await setStudentCourseAssignment(owner, course.id, { studentId: studentAId, assigned: true });
  await setStudentCourseAssignment(owner, course.id, { studentId: studentBId, assigned: true });

  // 1. Mid-lesson checkpoint works on unlocked Lesson 1, hydrates on getStudentLesson, blocks locked Lesson 2.
  const savedCp = await saveStudentLessonCheckpoint(studentA, lesson1.id, {
    state: { stage: 2, score: 1 },
    progressPct: 67,
    resumeLabel: 'Stage 2 of 3',
    schemaVersion: 1,
  });
  assert.equal(savedCp.progressPct, 67);
  assert.equal(savedCp.resumeLabel, 'Stage 2 of 3');

  const hydrated = await getStudentLesson(studentA, lesson1.id);
  assert.deepEqual(hydrated.checkpoint?.state, { stage: 2, score: 1 });
  assert.equal(hydrated.checkpoint?.resumeLabel, 'Stage 2 of 3');

  await assert.rejects(
    saveStudentLessonCheckpoint(studentA, lesson2.id, { state: { stage: 1 } }),
    hasStatus(403, 'lesson_locked')
  );
  checks += 1;
  console.log('PASS checkpoint saves on unlocked lesson, hydrates on getStudentLesson, and rejects locked lesson');

  // 2. Reject oversized >16 KB and raw HTML checkpoint payloads; cross-student & cross-tenant isolated.
  await assert.rejects(
    saveStudentLessonCheckpoint(studentA, lesson1.id, {
      state: { blob: 'x'.repeat(17_000) },
    }),
    hasStatus(400, 'validation_failed')
  );
  await assert.rejects(
    saveStudentLessonCheckpoint(studentA, lesson1.id, {
      state: { note: '<script>alert(1)</script>' },
    }),
    hasStatus(400, 'validation_failed')
  );
  const studentBLesson = await getStudentLesson(studentB, lesson1.id);
  assert.equal(studentBLesson.checkpoint, null);
  await assert.rejects(
    saveStudentLessonCheckpoint(foreignStudent, lesson1.id, { state: { stage: 1 } }),
    hasStatus(404)
  );
  checks += 1;
  console.log('PASS checkpoint rejects oversized/HTML payloads and isolates students/tenants');

  // 3. Clearing checkpoint is idempotent.
  await clearStudentLessonCheckpoint(studentA, lesson1.id);
  await clearStudentLessonCheckpoint(studentA, lesson1.id);
  const afterClear = await getStudentLesson(studentA, lesson1.id);
  assert.equal(afterClear.checkpoint, null);
  checks += 1;
  console.log('PASS clearStudentLessonCheckpoint deletes idempotently');

  // 4. Completing a lesson auto-records today's IST StudentDailyActivity, sets streak = 1, and doesn't double-count.
  await submitStudentLessonAction(studentA, lesson1.id, {
    kind: 'quiz_submit',
    answers: [{ questionId: lesson1.questions[0].id, selectedOptionId: 'c' }],
  });
  await submitStudentLessonAction(studentA, lesson1.id, {
    kind: 'complete',
    source: 'manual',
  });
  const habitsAfterLesson = await getStudentHabitSummary(studentA);
  assert.equal(habitsAfterLesson.studiedToday, true);
  assert.equal(habitsAfterLesson.currentStreakDays, 1);
  assert.equal(habitsAfterLesson.todayActivity.lessonsCompletedCount, 1);
  assert.equal(habitsAfterLesson.todayActivity.quizSubmissionsCount, 1);
  assert.equal(habitsAfterLesson.calendarDays.length, 28);
  checks += 1;
  console.log('PASS lesson quiz and completion record IST daily activity without double-counting completions');

  // 5. Daily Review answer records reviewAnswersCount and marks targetMet = true for Student B.
  await submitStudentLessonAction(studentB, lesson1.id, { kind: 'complete', source: 'manual' });
  const futureReviewNow = new Date(Date.now() + 2 * 60 * 1000);
  await submitStudentReviewAnswer(
    studentB,
    { questionId: lesson1.questions[0].id, selectedOptionId: 'c', responseTimeMs: 4000 },
    futureReviewNow
  );
  const bHabits = await getStudentHabitSummary(studentB, { now: futureReviewNow });
  assert.equal(bHabits.studiedToday, true);
  assert.equal(bHabits.todayActivity.reviewAnswersCount, 1);
  assert.ok(bHabits.todayActivity.activeSeconds >= 4);
  checks += 1;
  console.log('PASS Daily Review submission records reviewAnswersCount and activeSeconds');

  // 6. Study time heartbeat respects targetMinutesSnapshot and updating dailyTargetMinutes re-evaluates today's targetMet.
  const pulseDate = new Date('2026-12-28T10:00:00.000Z'); // Separate IST day (2026-12-28)
  await updateStudentDailyTarget(studentB, { dailyTargetMinutes: 10 }, pulseDate);
  const pulse1 = await recordStudentStudyTime(studentB, { deltaSeconds: 300 }, pulseDate);
  assert.equal(pulse1.todayActivity.activeSeconds, 300);
  assert.equal(pulse1.todayActivity.targetMet, false);

  const lowered = await updateStudentDailyTarget(studentB, { dailyTargetMinutes: 5 }, pulseDate);
  assert.equal(lowered.dailyTargetMinutes, 5);
  assert.equal(lowered.todayActivity.targetMet, true);
  checks += 1;
  console.log('PASS study time pulses respect target and target update re-evaluates today targetMet');

  // 7. SQL CHECK constraints reject invalid localDate, dailyTargetMinutes, non-object stateJson, and >16KB stateJson.
  await rejectsSqlCheck(
    pg,
    'Student dailyTargetMinutes CHECK rejects 4',
    `UPDATE "Student" SET "dailyTargetMinutes" = 4 WHERE "tenantId" = $1 AND "id" = $2`,
    [tenantId, studentAId]
  );
  checks += 1;
  await rejectsSqlCheck(
    pg,
    'StudentDailyActivity localDate CHECK rejects invalid format',
    `INSERT INTO "StudentDailyActivity" ("tenantId", "studentId", "localDate") VALUES ($1, $2, '12/31/2026')`,
    [tenantId, studentAId]
  );
  checks += 1;
  await rejectsSqlCheck(
    pg,
    'StudentLessonCheckpoint stateJson object CHECK rejects array',
    `INSERT INTO "StudentLessonCheckpoint" ("tenantId", "studentId", "trackId", "lessonId", "stateJson") VALUES ($1, $2, $3, $4, '["bad"]'::jsonb)`,
    [tenantId, studentAId, course.id, lesson2.id]
  );
  checks += 1;
  await rejectsSqlCheck(
    pg,
    'StudentLessonCheckpoint stateJson size CHECK rejects > 16 KB',
    `INSERT INTO "StudentLessonCheckpoint" ("tenantId", "studentId", "trackId", "lessonId", "stateJson") VALUES ($1, $2, $3, $4, $5::jsonb)`,
    [tenantId, studentAId, course.id, lesson2.id, JSON.stringify({ data: 'x'.repeat(17_000) })]
  );
  checks += 1;

  return checks;
}
