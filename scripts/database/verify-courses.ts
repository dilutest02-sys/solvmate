import assert from 'node:assert/strict';
import type { Client, DatabaseError } from 'pg';
import { MAX_HTML_CONTENT_BYTES } from '../../lib/courses/contracts';
import type { StudentSessionPrincipal, TeacherSessionPrincipal } from '../../lib/identity/contracts';
import {
  createOwnerCourse,
  getOwnerCourseDetail,
  getStudentCoursePath,
  getStudentLesson,
  listOwnerCourses,
  listStudentAssignedCourses,
  setStudentCourseAssignment,
  submitStudentLessonAction,
  updateOwnerCourse,
  upsertOwnerLesson,
  upsertOwnerModule,
} from '../../lib/server/courses/service';
import type { PrismaClient } from '../../lib/server/generated/prisma/client';
import { ApiError } from '../../lib/server/http';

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

export async function verifyCourses(
  db: PrismaClient,
  pg: Client,
  tenantId: string,
  otherTenantId: string
): Promise<number> {
  let checks = 0;

  // Isolated synthetic students so earlier lab/pilot suites cannot interfere.
  const studentAId = `${tenantId}-course-a`;
  const studentBId = `${tenantId}-course-b`;
  const pendingId = `${tenantId}-course-pending`;

  for (const spec of [
    { id: studentAId, status: 'active' as const, name: 'Course Student A', email: 'course-a@example.invalid' },
    { id: studentBId, status: 'active' as const, name: 'Course Student B', email: 'course-b@example.invalid' },
    { id: pendingId, status: 'awaiting_activation' as const, name: 'Course Pending', email: 'course-pending@example.invalid' },
  ]) {
    await db.user.create({
      data: {
        id: spec.id,
        clerkUserId: `clerk_${spec.id}`,
        verifiedEmail: spec.email,
        displayName: spec.name,
      },
    });
    await db.membership.create({
      data: { tenantId, userId: spec.id, role: 'student' },
    });
    await db.student.create({
      data: {
        tenantId,
        id: spec.id,
        userId: spec.id,
        status: spec.status,
      },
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
  const foreignOwner: TeacherSessionPrincipal = {
    tenantId: otherTenantId,
    kind: 'teacher',
    role: 'admin_teacher',
    isOwner: true,
    userId: `${otherTenantId}-owner`,
    displayName: 'Foreign Owner',
    email: 'foreign-owner@example.invalid',
  };
  const mkStudent = (
    id: string,
    status: 'active' | 'awaiting_activation'
  ): StudentSessionPrincipal => ({
    tenantId,
    userId: id,
    kind: 'student',
    role: 'student',
    displayName: id,
    email: `${id}@example.invalid`,
    student: {
      id,
      status,
      schoolLevel: 'plus_1',
      hobbies: [],
      biggestStudyStruggle: null,
      onboardingCompleted: true,
      onboardingAt: null,
      activatedAt: null,
      enrollment: null,
    },
  });

  const studentA = mkStudent(studentAId, 'active');
  const studentB = mkStudent(studentBId, 'active');
  const pendingStudent = mkStudent(pendingId, 'awaiting_activation');

  // 1. Owner creates a new course alongside how_to_learn_v1, adds 2 modules & 2 published lessons, and publishes it.
  const createdCourse = await createOwnerCourse(owner, {
    id: 'physics_mini_app',
    title: 'Physics Mini-App',
    subtitle: 'Interactive Mechanics',
    description: 'Two-lesson test course with video, HTML5, and server-graded checks.',
    accentColor: 'emerald',
    sortOrder: 2,
  });
  assert.equal(createdCourse.id, 'physics_mini_app');
  assert.equal(createdCourse.publishedAt, null);

  const mod1 = await upsertOwnerModule(owner, createdCourse.id, {
    title: 'Module 1: Foundations',
    sortOrder: 0,
  });
  const mod2 = await upsertOwnerModule(owner, createdCourse.id, {
    title: 'Module 2: Interactive Lab',
    sortOrder: 1,
  });

  const lesson1 = await upsertOwnerLesson(owner, createdCourse.id, {
    moduleId: mod1.id,
    title: 'Force & Motion Check',
    summary: 'Video + HTML5 explainer + 2-question server check.',
    lessonKind: 'mixed',
    estimatedMinutes: 8,
    sortOrder: 0,
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    htmlContent: '<html><body><h1>Interactive Force Demo</h1></body></html>',
    requiresQuizPass: true,
    published: true,
    questions: [
      {
        prompt: 'What is Newton’s second law?',
        options: [
          { id: 'opt_fma', label: 'F = ma' },
          { id: 'opt_fmd', label: 'F = m / a' },
        ],
        correctOptionId: 'opt_fma',
        hint: 'Force increases with acceleration.',
        explanation: 'Net force equals mass times acceleration.',
      },
      {
        prompt: 'SI unit of force?',
        options: [
          { id: 'opt_n', label: 'Newton' },
          { id: 'opt_j', label: 'Joule' },
        ],
        correctOptionId: 'opt_n',
        explanation: 'Force is measured in Newtons (N).',
      },
    ],
  });
  const lesson2 = await upsertOwnerLesson(owner, createdCourse.id, {
    moduleId: mod2.id,
    title: 'HTML5 Sandbox Game',
    summary: 'Interactive game completed via minimal bridge.',
    lessonKind: 'interactive_html',
    estimatedMinutes: 6,
    sortOrder: 0,
    htmlContent: '<html><body><button>Finish Game</button></body></html>',
    requiresQuizPass: false,
    published: true,
  });

  const publishedCourse = await updateOwnerCourse(owner, createdCourse.id, { published: true });
  assert.ok(publishedCourse.publishedAt);
  const ownerList = await listOwnerCourses(owner);
  assert.ok(ownerList.some((c) => c.id === 'how_to_learn_v1'));
  assert.ok(ownerList.some((c) => c.id === createdCourse.id && c.moduleCount === 2 && c.lessonCount === 2));
  const detail = await getOwnerCourseDetail(owner, createdCourse.id);
  assert.equal(detail.modules[0].lessons[0].questions[0].correctOptionId, 'opt_fma');
  checks += 1;
  console.log('PASS owner creates course alongside how_to_learn_v1 with 2 modules, 2 lessons, and publishes');

  // 2. Unassigned active student receives empty list and 404 on path, lesson, and submit.
  assert.deepEqual(await listStudentAssignedCourses(studentA), []);
  await assert.rejects(getStudentCoursePath(studentA, createdCourse.id), hasStatus(404));
  await assert.rejects(getStudentLesson(studentA, lesson1.id), hasStatus(404));
  await assert.rejects(
    submitStudentLessonAction(studentA, lesson1.id, { kind: 'complete', source: 'manual' }),
    hasStatus(404)
  );
  checks += 1;
  console.log('PASS unassigned active student sees empty list and fails closed on course/lesson APIs');

  // 3. Non-Owner / pending Student / cross-tenant callers fail closed on Owner endpoints.
  await assert.rejects(listOwnerCourses(studentA), hasStatus(403));
  await assert.rejects(createOwnerCourse(studentA, { title: 'Nope' }), hasStatus(403));
  await assert.rejects(listOwnerCourses(pendingStudent), hasStatus(403));
  await assert.rejects(listOwnerCourses({ ...owner, isOwner: false }), hasStatus(403));
  await assert.rejects(getOwnerCourseDetail(foreignOwner, createdCourse.id), hasStatus(404));
  await assert.rejects(
    setStudentCourseAssignment(foreignOwner, createdCourse.id, { studentId: studentAId, assigned: true }),
    hasStatus(404)
  );
  checks += 1;
  console.log('PASS non-owner, pending student, and cross-tenant owner fail closed on Owner endpoints');

  // 4. Owner assigns course to Student A -> Student A sees ONLY that course (0%, nextLessonId = lesson1.id).
  await setStudentCourseAssignment(owner, createdCourse.id, { studentId: studentAId, assigned: true });
  const aCourses = await listStudentAssignedCourses(studentA);
  assert.equal(aCourses.length, 1);
  assert.equal(aCourses[0].id, createdCourse.id);
  assert.equal(aCourses[0].progressPct, 0);
  assert.equal(aCourses[0].nextLessonId, lesson1.id);
  assert.deepEqual(await listStudentAssignedCourses(studentB), []);
  checks += 1;
  console.log('PASS assigned student sees only assigned course at 0% with nextLessonId = lesson1');

  // 5. Student fetches Lesson 1 payload -> verify private answer key fields are ABSENT.
  const lesson1Payload = await getStudentLesson(studentA, lesson1.id);
  assert.equal(lesson1Payload.questions.length, 2);
  const serialized = JSON.stringify(lesson1Payload);
  assert.ok(!serialized.includes('correctOptionId'), 'correctOptionId leaked into student DTO');
  assert.ok(!serialized.includes('explanation'), 'explanation leaked into student DTO');
  assert.ok(!serialized.includes('opt_fma') || serialized.includes('"id":"opt_fma"'));
  checks += 1;
  console.log('PASS student lesson payload omits correctOptionId and explanation');

  // 6. Sequential unlock: Lesson 2 is locked before Lesson 1 is completed.
  const pathBefore = await getStudentCoursePath(studentA, createdCourse.id);
  assert.equal(pathBefore.modules[0].lessons[0].isUnlocked, true);
  assert.equal(pathBefore.modules[1].lessons[0].isUnlocked, false);
  await assert.rejects(getStudentLesson(studentA, lesson2.id), hasStatus(403, 'lesson_locked'));
  await assert.rejects(
    submitStudentLessonAction(studentA, lesson2.id, { kind: 'complete', source: 'html_bridge' }),
    hasStatus(403, 'lesson_locked')
  );
  checks += 1;
  console.log('PASS sequential unlock blocks Lesson 2 until Lesson 1 is completed');

  // 7. Quiz grading: manual complete blocked; wrong answers keep Lesson 1 in_progress & Lesson 2 locked; correct unlocks Lesson 2.
  await assert.rejects(
    submitStudentLessonAction(studentA, lesson1.id, { kind: 'complete', source: 'manual' }),
    hasStatus(400, 'quiz_required')
  );
  const [q1, q2] = lesson1Payload.questions;
  const wrongSubmit = await submitStudentLessonAction(studentA, lesson1.id, {
    kind: 'quiz_submit',
    answers: [
      { questionId: q1.id, selectedOptionId: 'opt_fmd' },
      { questionId: q2.id, selectedOptionId: 'opt_j' },
    ],
  });
  assert.equal(wrongSubmit.scorePct, 0);
  assert.equal(wrongSubmit.passed, false);
  assert.equal(wrongSubmit.status, 'in_progress');
  assert.equal(wrongSubmit.attemptsCount, 1);
  await assert.rejects(getStudentLesson(studentA, lesson2.id), hasStatus(403, 'lesson_locked'));

  const rightSubmit = await submitStudentLessonAction(studentA, lesson1.id, {
    kind: 'quiz_submit',
    answers: [
      { questionId: q1.id, selectedOptionId: 'opt_fma' },
      { questionId: q2.id, selectedOptionId: 'opt_n' },
    ],
  });
  assert.equal(rightSubmit.scorePct, 100);
  assert.equal(rightSubmit.passed, true);
  assert.equal(rightSubmit.status, 'completed');
  assert.equal(rightSubmit.bestScorePct, 100);
  assert.equal(rightSubmit.attemptsCount, 2);
  assert.equal(rightSubmit.nextLessonId, lesson2.id);
  assert.equal(rightSubmit.courseProgressPct, 50);
  checks += 1;
  console.log('PASS server quiz grading blocks manual bypass, keeps failed attempt locked, and unlocks Lesson 2 on pass');

  // 8. Completing Lesson 2 via html_bridge sets 100%; retrying is idempotent.
  const bridgeComplete = await submitStudentLessonAction(studentA, lesson2.id, {
    kind: 'complete',
    source: 'html_bridge',
    scorePct: 95,
  });
  assert.equal(bridgeComplete.status, 'completed');
  assert.equal(bridgeComplete.bestScorePct, 95);
  assert.equal(bridgeComplete.courseProgressPct, 100);
  assert.equal(bridgeComplete.nextLessonId, null);

  const retryComplete = await submitStudentLessonAction(studentA, lesson2.id, {
    kind: 'complete',
    source: 'html_bridge',
    scorePct: 80,
  });
  assert.equal(retryComplete.status, 'completed');
  assert.equal(retryComplete.bestScorePct, 95);
  assert.equal(retryComplete.courseProgressPct, 100);
  checks += 1;
  console.log('PASS html_bridge completes Lesson 2 at 100% and retry is idempotent');

  // 9. Owner unassigns course -> Student immediately loses access.
  await setStudentCourseAssignment(owner, createdCourse.id, { studentId: studentAId, assigned: false });
  assert.deepEqual(await listStudentAssignedCourses(studentA), []);
  await assert.rejects(getStudentCoursePath(studentA, createdCourse.id), hasStatus(404));
  await assert.rejects(getStudentLesson(studentA, lesson1.id), hasStatus(404));
  checks += 1;
  console.log('PASS unassigning course immediately revokes Student access');

  // 10. Direct SQL CHECK constraints reject invalid accentColor, estimatedMinutes = 0, and htmlContent > 512 KB.
  await rejectsSqlCheck(
    pg,
    'Track accentColor CHECK rejects invalid value',
    `UPDATE "Track" SET "accentColor" = 'purple' WHERE "tenantId" = $1 AND "id" = $2`,
    [tenantId, createdCourse.id]
  );
  checks += 1;
  await rejectsSqlCheck(
    pg,
    'CourseLesson estimatedMinutes CHECK rejects 0',
    `UPDATE "CourseLesson" SET "estimatedMinutes" = 0 WHERE "tenantId" = $1 AND "id" = $2`,
    [tenantId, lesson1.id]
  );
  checks += 1;
  await rejectsSqlCheck(
    pg,
    'CourseLesson htmlContent CHECK rejects > 512 KB',
    `UPDATE "CourseLesson" SET "htmlContent" = $3 WHERE "tenantId" = $1 AND "id" = $2`,
    [tenantId, lesson1.id, 'x'.repeat(MAX_HTML_CONTENT_BYTES + 1)]
  );
  checks += 1;

  return checks;
}
