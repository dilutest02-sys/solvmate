import assert from 'node:assert/strict';
import type { Client, DatabaseError } from 'pg';
import type { StudentSessionPrincipal, TeacherSessionPrincipal } from '../../lib/identity/contracts';
import {
  createOwnerCourse,
  setStudentCourseAssignment,
  submitStudentLessonAction,
  updateOwnerCourse,
  upsertOwnerLesson,
  upsertOwnerModule,
} from '../../lib/server/courses/service';
import type { PrismaClient } from '../../lib/server/generated/prisma/client';
import { ApiError } from '../../lib/server/http';
import {
  adjustStudentReviewRating,
  getStudentDailyReviewQueue,
  submitStudentReviewAnswer,
} from '../../lib/server/review/service';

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

export async function verifyReview(
  db: PrismaClient,
  pg: Client,
  tenantId: string,
  otherTenantId: string
): Promise<number> {
  let checks = 0;

  const studentAId = `${tenantId}-review-a`;
  const studentBId = `${tenantId}-review-b`;
  const foreignStudentId = `${otherTenantId}-review-a`;

  for (const spec of [
    { tenant: tenantId, id: studentAId, name: 'Review Student A' },
    { tenant: tenantId, id: studentBId, name: 'Review Student B' },
    { tenant: otherTenantId, id: foreignStudentId, name: 'Foreign Review Student' },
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

  // 1. Owner creates 2 courses and upserts lessons with conceptTags -> ConceptTag rows auto-created.
  const course1 = await createOwnerCourse(owner, {
    id: 'review_course_one',
    title: 'Memory Lab',
    accentColor: 'primary',
    sortOrder: 10,
  });
  const mod1 = await upsertOwnerModule(owner, course1.id, { title: 'Core Memory', sortOrder: 0 });
  const lesson1 = await upsertOwnerLesson(owner, course1.id, {
    moduleId: mod1.id,
    title: 'Active Recall Drill',
    lessonKind: 'mixed',
    estimatedMinutes: 5,
    sortOrder: 0,
    requiresQuizPass: true,
    published: true,
    conceptTags: ['active-recall'],
    questions: [
      {
        prompt: 'Q1: Best retrieval cue?',
        options: [
          { id: 'a', label: 'Self-testing' },
          { id: 'b', label: 'Highlighting' },
        ],
        correctOptionId: 'a',
        explanation: 'Self-testing forces retrieval.',
        conceptTags: ['retrieval-practice'],
      },
      {
        prompt: 'Q2: Inherits lesson tag?',
        options: [
          { id: 'x', label: 'Yes' },
          { id: 'y', label: 'No' },
        ],
        correctOptionId: 'x',
        explanation: 'Fallback uses lesson conceptTags.',
      },
      {
        prompt: 'Q3: Removable question?',
        options: [
          { id: 'm', label: 'Keep' },
          { id: 'n', label: 'Remove' },
        ],
        correctOptionId: 'm',
        explanation: 'Will be removed in safe-upsert test.',
      },
    ],
  });
  await updateOwnerCourse(owner, course1.id, { published: true });

  const course2 = await createOwnerCourse(owner, {
    id: 'review_course_two',
    title: 'Focus Lab',
    accentColor: 'amber',
    sortOrder: 11,
  });
  const mod2 = await upsertOwnerModule(owner, course2.id, { title: 'Non-quiz Lab', sortOrder: 0 });
  const lesson2 = await upsertOwnerLesson(owner, course2.id, {
    moduleId: mod2.id,
    title: 'Passive + Optional Check',
    lessonKind: 'mixed',
    estimatedMinutes: 4,
    sortOrder: 0,
    requiresQuizPass: false,
    published: true,
    conceptTags: ['focus-blocks'],
    questions: [
      {
        prompt: 'Q4: Focus block length?',
        options: [
          { id: 'f1', label: '25 minutes' },
          { id: 'f2', label: '3 seconds' },
        ],
        correctOptionId: 'f1',
        explanation: 'Short sustained blocks protect focus.',
      },
    ],
  });
  await updateOwnerCourse(owner, course2.id, { published: true });

  const tags = await db.conceptTag.findMany({
    where: { tenantId, trackId: course1.id },
    orderBy: { slug: 'asc' },
  });
  assert.deepEqual(
    tags.map((t) => t.slug),
    ['active-recall', 'retrieval-practice']
  );
  assert.equal(tags[0].label, 'Active Recall');
  checks += 1;
  console.log('PASS Owner lesson upsert auto-creates ConceptTag rows');

  // 2. Assign both courses to Student A; quiz submit enrolls cards, logs attempts, and updates mastery (with tag fallback).
  await setStudentCourseAssignment(owner, course1.id, { studentId: studentAId, assigned: true });
  await setStudentCourseAssignment(owner, course2.id, { studentId: studentAId, assigned: true });

  const [q1, q2, q3] = lesson1.questions;
  const quizRes = await submitStudentLessonAction(studentA, lesson1.id, {
    kind: 'quiz_submit',
    answers: [
      { questionId: q1.id, selectedOptionId: 'a' }, // correct -> Good(3), retrieval-practice
      { questionId: q2.id, selectedOptionId: 'y' }, // wrong -> Again(1), active-recall (fallback)
      { questionId: q3.id, selectedOptionId: 'm' }, // correct -> Good(3), active-recall (fallback)
    ],
  });
  assert.equal(quizRes.status, 'in_progress'); // 2/3 = 67% < 70%

  const enrolledCards = await db.studentReviewCard.findMany({
    where: { tenantId, studentId: studentAId, lessonId: lesson1.id },
  });
  assert.equal(enrolledCards.length, 3);
  const q1CardBefore = enrolledCards.find((c) => c.questionId === q1.id);
  const q2CardBefore = enrolledCards.find((c) => c.questionId === q2.id);
  assert.ok(q1CardBefore && q2CardBefore);
  assert.equal(q1CardBefore.inWeakReviewQueue, false);
  assert.equal(q1CardBefore.reps, 1);
  assert.equal(q2CardBefore.inWeakReviewQueue, true);
  assert.equal(q2CardBefore.reps, 1);

  const attemptsAfterQuiz = await db.studentReviewAttempt.findMany({
    where: { tenantId, studentId: studentAId, lessonId: lesson1.id },
  });
  assert.equal(attemptsAfterQuiz.length, 3);
  assert.ok(attemptsAfterQuiz.every((a) => a.source === 'lesson_quiz'));

  const masteryAfterQuiz = await db.studentConceptMastery.findMany({
    where: { tenantId, studentId: studentAId, trackId: course1.id },
    include: { conceptTag: true },
  });
  const retrievalMastery = masteryAfterQuiz.find((m) => m.conceptTag.slug === 'retrieval-practice');
  const activeRecallMastery = masteryAfterQuiz.find((m) => m.conceptTag.slug === 'active-recall');
  assert.ok(retrievalMastery && activeRecallMastery);
  assert.equal(retrievalMastery.totalAttempts, 1);
  assert.equal(retrievalMastery.correctAttempts, 1);
  assert.equal(activeRecallMastery.totalAttempts, 2);
  assert.equal(activeRecallMastery.correctAttempts, 1);
  assert.equal(activeRecallMastery.inWeakReviewQueue, true);
  checks += 1;
  console.log('PASS quiz_submit enrolls FSRS cards, logs attempts, and updates concept mastery with fallback');

  // 3. Completing a non-quiz lesson with questions enrolls initial new_card due immediately without overwriting.
  await submitStudentLessonAction(studentA, lesson2.id, { kind: 'complete', source: 'manual' });
  const q4Id = lesson2.questions[0].id;
  const q4Card = await db.studentReviewCard.findUniqueOrThrow({
    where: {
      tenantId_studentId_questionId: { tenantId, studentId: studentAId, questionId: q4Id },
    },
  });
  assert.equal(q4Card.state, 'new_card');
  assert.equal(q4Card.reps, 0);
  checks += 1;
  console.log('PASS complete on non-quiz lesson enrolls initial new_card due immediately');

  // 4. Safe in-place upsert preserves StudentReviewCard & StudentReviewAttempt history (by ID and by prompt).
  const editedLesson = await upsertOwnerLesson(owner, course1.id, {
    id: lesson1.id,
    moduleId: mod1.id,
    title: 'Active Recall Drill (Updated)',
    lessonKind: 'mixed',
    estimatedMinutes: 6,
    sortOrder: 0,
    requiresQuizPass: true,
    published: true,
    conceptTags: ['active-recall'],
    questions: [
      {
        id: q1.id, // explicit ID match with edited prompt
        prompt: 'Q1: Best retrieval cue? (Edited)',
        options: [
          { id: 'a', label: 'Self-testing' },
          { id: 'b', label: 'Highlighting' },
        ],
        correctOptionId: 'a',
        explanation: 'Edited explanation.',
        conceptTags: ['retrieval-practice'],
      },
      {
        // omitted ID matches Q2 by exact trimmed prompt
        prompt: '  Q2: Inherits lesson tag?  ',
        options: [
          { id: 'x', label: 'Yes' },
          { id: 'y', label: 'No' },
        ],
        correctOptionId: 'x',
        explanation: 'Still matched.',
      },
      // Q3 omitted -> genuinely removed
      {
        prompt: 'Q5: Brand new question?',
        options: [
          { id: 'n1', label: 'True' },
          { id: 'n2', label: 'False' },
        ],
        correctOptionId: 'n1',
      },
    ],
  });
  assert.equal(editedLesson.questions[0].id, q1.id);
  assert.equal(editedLesson.questions[1].id, q2.id);
  const q5 = editedLesson.questions[2];
  assert.notEqual(q5.id, q3.id);

  const cardsAfterEdit = await db.studentReviewCard.findMany({
    where: { tenantId, studentId: studentAId, lessonId: lesson1.id },
  });
  assert.deepEqual(
    cardsAfterEdit.map((c) => c.questionId).sort(),
    [q1.id, q2.id].sort()
  );
  const attemptsAfterEdit = await db.studentReviewAttempt.findMany({
    where: { tenantId, studentId: studentAId, lessonId: lesson1.id },
  });
  assert.equal(attemptsAfterEdit.length, 2); // Q1 and Q2 preserved, Q3 deleted
  checks += 1;
  console.log('PASS safe lesson upsert preserves card/attempt history and deletes only removed question');

  // 5. Reject explicit question ID belonging to a different lesson.
  await assert.rejects(
    upsertOwnerLesson(owner, course1.id, {
      id: lesson1.id,
      moduleId: mod1.id,
      title: 'Cross-lesson conflict',
      published: true,
      questions: [
        {
          id: q4Id, // belongs to lesson2
          prompt: 'Hijack',
          options: [
            { id: 'a', label: 'A' },
            { id: 'b', label: 'B' },
          ],
          correctOptionId: 'a',
        },
      ],
    }),
    hasStatus(409, 'conflict')
  );
  checks += 1;
  console.log('PASS safe lesson upsert rejects explicit question ID from another lesson');

  // 6. Daily Review queue returns ONLY due cards, omits correctOptionId/explanation, supports course filter & unassign.
  const reviewBaseMs = Date.now() + 5 * 60 * 1000;
  const now = new Date(reviewBaseMs);
  await db.studentReviewCard.update({
    where: { tenantId_studentId_questionId: { tenantId, studentId: studentAId, questionId: q1.id } },
    data: { dueAt: new Date(reviewBaseMs - 2 * 24 * 60 * 60 * 1000) },
  });
  await db.studentReviewCard.update({
    where: { tenantId_studentId_questionId: { tenantId, studentId: studentAId, questionId: q2.id } },
    data: { dueAt: new Date(reviewBaseMs - 24 * 60 * 60 * 1000) },
  });
  await db.studentReviewCard.update({
    where: { tenantId_studentId_questionId: { tenantId, studentId: studentAId, questionId: q4Id } },
    data: { dueAt: new Date(reviewBaseMs - 12 * 60 * 60 * 1000) },
  });

  const queueAll = await getStudentDailyReviewQueue(studentA, { now });
  assert.equal(queueAll.totalDueCount, 3);
  assert.equal(queueAll.dueCards.length, 3);
  // Weak review queue item (Q2) comes first.
  assert.equal(queueAll.dueCards[0].questionId, q2.id);
  const serializedQueue = JSON.stringify(queueAll.dueCards);
  assert.ok(!serializedQueue.includes('correctOptionId'), 'correctOptionId leaked in review queue');
  assert.ok(!serializedQueue.includes('explanation'), 'explanation leaked in review queue');
  assert.equal(queueAll.courses.length, 2);
  assert.ok(queueAll.totalDueCount >= 3);

  const queueFiltered = await getStudentDailyReviewQueue(studentA, {
    courseId: course2.id,
    now,
  });
  assert.equal(queueFiltered.totalDueCount, 3);
  assert.equal(queueFiltered.dueCards.length, 1);
  assert.equal(queueFiltered.dueCards[0].questionId, q4Id);
  assert.equal(queueFiltered.activeCourseFilter, course2.id);

  await setStudentCourseAssignment(owner, course2.id, { studentId: studentAId, assigned: false });
  const queueAfterUnassign = await getStudentDailyReviewQueue(studentA, { now });
  assert.equal(queueAfterUnassign.totalDueCount, 2);
  assert.ok(queueAfterUnassign.dueCards.every((c) => c.courseId !== course2.id));
  checks += 1;
  console.log('PASS Daily Review queue omits answer keys, prioritizes weak queue, filters by course, and respects unassign');

  // 7. Hybrid grading: invalid option rejected; wrong auto-rates Again(1) non-adjustable; correct rates Good(3) adjustable.
  await assert.rejects(
    submitStudentReviewAnswer(
      studentA,
      { questionId: q1.id, selectedOptionId: 'invalid_opt' },
      now
    ),
    hasStatus(400, 'validation_failed')
  );

  const wrongReview = await submitStudentReviewAnswer(
    studentA,
    { questionId: q2.id, selectedOptionId: 'y', responseTimeMs: 3000 },
    now
  );
  assert.equal(wrongReview.isCorrect, false);
  assert.equal(wrongReview.recordedRating, 1);
  assert.equal(wrongReview.canAdjustRating, false);
  assert.equal(wrongReview.correctOptionId, 'x');
  assert.equal(wrongReview.inWeakReviewQueue, true);
  await assert.rejects(
    adjustStudentReviewRating(studentA, { attemptId: wrongReview.attemptId, rating: 4 }, now),
    hasStatus(400, 'validation_failed')
  );

  const correctReview = await submitStudentReviewAnswer(
    studentA,
    { questionId: q1.id, selectedOptionId: 'a', responseTimeMs: 2100 },
    now
  );
  assert.equal(correctReview.isCorrect, true);
  assert.equal(correctReview.recordedRating, 3);
  assert.equal(correctReview.canAdjustRating, true);
  assert.equal(correctReview.correctOptionId, 'a');
  assert.ok(correctReview.masteryUpdates.length === 1);

  const easyAdjust = await adjustStudentReviewRating(
    studentA,
    { attemptId: correctReview.attemptId, rating: 4 },
    new Date(now.getTime() + 2 * 60 * 1000)
  );
  assert.equal(easyAdjust.recordedRating, 4);
  assert.ok(easyAdjust.scheduledDays > correctReview.scheduledDays);

  const hardAdjust = await adjustStudentReviewRating(
    studentA,
    { attemptId: correctReview.attemptId, rating: 2 },
    new Date(now.getTime() + 3 * 60 * 1000)
  );
  assert.equal(hardAdjust.recordedRating, 2);
  assert.ok(hardAdjust.scheduledDays <= correctReview.scheduledDays);
  checks += 1;
  console.log('PASS hybrid grading locks wrong to Again(1) and deterministically adjusts correct Good(3) -> Easy(4) -> Hard(2)');

  // 8. Reject stale (>10m), non-latest, cross-student, and cross-tenant attempts/cards.
  await assert.rejects(
    adjustStudentReviewRating(
      studentA,
      { attemptId: correctReview.attemptId, rating: 4 },
      new Date(now.getTime() + 11 * 60 * 1000)
    ),
    hasStatus(409, 'conflict')
  );

  const newerReview = await submitStudentReviewAnswer(
    studentA,
    { questionId: q1.id, selectedOptionId: 'a' },
    new Date(now.getTime() + 4 * 60 * 1000)
  );
  assert.ok(newerReview.attemptId);
  await assert.rejects(
    adjustStudentReviewRating(
      studentA,
      { attemptId: correctReview.attemptId, rating: 4 },
      new Date(now.getTime() + 5 * 60 * 1000)
    ),
    hasStatus(409, 'conflict')
  );

  await assert.rejects(
    adjustStudentReviewRating(studentB, { attemptId: newerReview.attemptId, rating: 4 }, now),
    hasStatus(404)
  );
  await assert.rejects(
    submitStudentReviewAnswer(studentB, { questionId: q1.id, selectedOptionId: 'a' }, now),
    hasStatus(404)
  );
  await assert.rejects(
    adjustStudentReviewRating(foreignStudent, { attemptId: newerReview.attemptId, rating: 4 }, now),
    hasStatus(404)
  );
  await assert.rejects(
    submitStudentReviewAnswer(foreignStudent, { questionId: q1.id, selectedOptionId: 'a' }, now),
    hasStatus(404)
  );
  const foreignQueue = await getStudentDailyReviewQueue(foreignStudent, { now });
  assert.equal(foreignQueue.totalDueCount, 0);
  checks += 1;
  console.log('PASS stale, non-latest, cross-student, and cross-tenant review operations fail closed');

  // 9. SQL CHECK constraints on new tables.
  await rejectsSqlCheck(
    pg,
    'ConceptTag slug CHECK rejects invalid slug',
    `INSERT INTO "ConceptTag" ("tenantId", "id", "trackId", "slug", "label") VALUES ($1, 'bad_tag_id', $2, 'BAD SLUG!', 'Bad')`,
    [tenantId, course1.id]
  );
  checks += 1;
  await rejectsSqlCheck(
    pg,
    'StudentReviewCard difficulty CHECK rejects > 10',
    `UPDATE "StudentReviewCard" SET "difficulty" = 11 WHERE "tenantId" = $1 AND "studentId" = $2 AND "questionId" = $3`,
    [tenantId, studentAId, q1.id]
  );
  checks += 1;
  await rejectsSqlCheck(
    pg,
    'StudentReviewAttempt rating CHECK rejects 5',
    `UPDATE "StudentReviewAttempt" SET "rating" = 5 WHERE "tenantId" = $1 AND "id" = $2`,
    [tenantId, wrongReview.attemptId]
  );
  checks += 1;
  await rejectsSqlCheck(
    pg,
    'StudentReviewAttempt source CHECK rejects invalid source',
    `UPDATE "StudentReviewAttempt" SET "source" = 'exam' WHERE "tenantId" = $1 AND "id" = $2`,
    [tenantId, wrongReview.attemptId]
  );
  checks += 1;
  await rejectsSqlCheck(
    pg,
    'StudentConceptMastery correctAttempts > totalAttempts rejected',
    `UPDATE "StudentConceptMastery" SET "correctAttempts" = "totalAttempts" + 1 WHERE "tenantId" = $1 AND "studentId" = $2 AND "trackId" = $3`,
    [tenantId, studentAId, course1.id]
  );
  checks += 1;

  return checks;
}
