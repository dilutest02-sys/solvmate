import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  invalidateCourseCache,
  invalidateCourseProgressCache,
} from '../../courses/client-cache';
import {
  getCachedDailyReview,
  setCachedDailyReview,
} from '../client-cache';
import {
  DEFAULT_REVIEW_QUEUE_LIMIT,
  MAX_CONCEPT_TAGS_PER_ITEM,
  MAX_REVIEW_QUEUE_LIMIT,
} from '../contracts';
import {
  clampReviewQueueLimit,
  conceptSlugToLabel,
  formatConceptTagsInput,
  normalizeConceptTagSlug,
  parseConceptTagsInput,
  validateAdjustReviewRatingInput,
  validateConceptTags,
  validateReviewQueueCourseFilter,
  validateSubmitReviewAnswerInput,
} from '../validation';

let checks = 0;
function check(label: string, fn: () => void): void {
  fn();
  checks += 1;
  console.log(`PASS ${label}`);
}

check('normalizes concept tag slugs and generates human labels', () => {
  assert.equal(normalizeConceptTagSlug('  Active_Recall  '), 'active-recall');
  assert.equal(normalizeConceptTagSlug('Spaced--Repetition!!!'), 'spaced-repetition');
  assert.equal(normalizeConceptTagSlug('Chunking 101'), 'chunking-101');
  assert.equal(conceptSlugToLabel('active-recall'), 'Active Recall');
  assert.equal(conceptSlugToLabel('fsrs-v1'), 'Fsrs V1');
});

check('validates, deduplicates, and caps conceptTags', () => {
  const empty = validateConceptTags(undefined);
  assert.deepEqual(empty, { ok: true, value: [] });

  const nullVal = validateConceptTags(null);
  assert.deepEqual(nullVal, { ok: true, value: [] });

  const normalized = validateConceptTags(['Active Recall', 'active_recall', '  Interleaving  ']);
  assert.deepEqual(normalized, { ok: true, value: ['active-recall', 'interleaving'] });

  assert.equal(validateConceptTags('active-recall').ok, false);
  assert.equal(validateConceptTags(['---']).ok, false);
  assert.equal(validateConceptTags([123]).ok, false);
  assert.equal(validateConceptTags(['a'.repeat(65)]).ok, false);

  const tooMany = Array.from({ length: MAX_CONCEPT_TAGS_PER_ITEM + 1 }, (_, i) => `tag-${i + 1}`);
  assert.equal(validateConceptTags(tooMany).ok, false);

  const exactMax = Array.from({ length: MAX_CONCEPT_TAGS_PER_ITEM }, (_, i) => `tag-${i + 1}`);
  assert.equal(validateConceptTags(exactMax).ok, true);
});

check('validates review queue course filter and limit clamping', () => {
  assert.deepEqual(validateReviewQueueCourseFilter(undefined), { ok: true, value: null });
  assert.deepEqual(validateReviewQueueCourseFilter(''), { ok: true, value: null });
  assert.deepEqual(validateReviewQueueCourseFilter('how_to_learn_v1'), {
    ok: true,
    value: 'how_to_learn_v1',
  });
  assert.equal(validateReviewQueueCourseFilter('../bad').ok, false);
  assert.equal(validateReviewQueueCourseFilter('ab').ok, false);

  assert.equal(clampReviewQueueLimit(undefined), DEFAULT_REVIEW_QUEUE_LIMIT);
  assert.equal(clampReviewQueueLimit('abc'), DEFAULT_REVIEW_QUEUE_LIMIT);
  assert.equal(clampReviewQueueLimit(0), 1);
  assert.equal(clampReviewQueueLimit(-5), 1);
  assert.equal(clampReviewQueueLimit(999), MAX_REVIEW_QUEUE_LIMIT);
  assert.equal(clampReviewQueueLimit('12'), 12);
});

check('validates review answer submission payloads', () => {
  const valid = validateSubmitReviewAnswerInput({
    questionId: 'q_1',
    selectedOptionId: 'opt_a',
    usedHint: false,
    responseTimeMs: 4230.6,
  });
  assert.deepEqual(valid, {
    ok: true,
    value: {
      questionId: 'q_1',
      selectedOptionId: 'opt_a',
      usedHint: false,
      responseTimeMs: 4231,
    },
  });

  assert.equal(validateSubmitReviewAnswerInput(null).ok, false);
  assert.equal(validateSubmitReviewAnswerInput({ questionId: '', selectedOptionId: 'a' }).ok, false);
  assert.equal(validateSubmitReviewAnswerInput({ questionId: 'q', selectedOptionId: 'a', usedHint: 'yes' }).ok, false);
  assert.equal(validateSubmitReviewAnswerInput({ questionId: 'q', selectedOptionId: 'a', responseTimeMs: -10 }).ok, false);
});

check('validates rating adjustments strictly to 2, 3, or 4', () => {
  assert.deepEqual(validateAdjustReviewRatingInput({ attemptId: 'att_1', rating: 2 }), {
    ok: true,
    value: { attemptId: 'att_1', rating: 2 },
  });
  assert.equal(validateAdjustReviewRatingInput({ attemptId: 'att_1', rating: 3 }).ok, true);
  assert.equal(validateAdjustReviewRatingInput({ attemptId: 'att_1', rating: 4 }).ok, true);

  assert.equal(validateAdjustReviewRatingInput({ attemptId: 'att_1', rating: 1 }).ok, false);
  assert.equal(validateAdjustReviewRatingInput({ attemptId: 'att_1', rating: 5 }).ok, false);
  assert.equal(validateAdjustReviewRatingInput({ attemptId: 'att_1', rating: 3.5 }).ok, false);
  assert.equal(validateAdjustReviewRatingInput({ attemptId: '', rating: 3 }).ok, false);
});

check('parses and formats comma/newline-separated concept tag inputs', () => {
  assert.deepEqual(parseConceptTagsInput(''), []);
  assert.deepEqual(parseConceptTagsInput(' , \n  '), []);
  assert.deepEqual(
    parseConceptTagsInput('Active Recall, retrieval_practice\nActive-Recall'),
    ['active-recall', 'retrieval-practice']
  );
  assert.equal(formatConceptTagsInput(['active-recall', 'chunking']), 'active-recall, chunking');
  assert.throws(() => parseConceptTagsInput('active-recall, ---'));
  assert.throws(() =>
    parseConceptTagsInput(
      Array.from({ length: MAX_CONCEPT_TAGS_PER_ITEM + 1 }, (_, i) => `tag-${i + 1}`).join(', ')
    )
  );
});

check('validates Brain Mastery course-pack.json conceptTags on all lessons and MCQs', () => {
  const packPath = resolve(process.cwd(), 'content/brain-mastery/course-pack.json');
  const raw = JSON.parse(readFileSync(packPath, 'utf8')) as {
    modules: {
      lessons: {
        title: string;
        conceptTags?: unknown;
        questions?: { prompt: string; conceptTags?: unknown }[];
      }[];
    }[];
  };

  let lessonCount = 0;
  let questionCount = 0;
  for (const mod of raw.modules) {
    for (const lesson of mod.lessons) {
      lessonCount += 1;
      const lessonTags = validateConceptTags(lesson.conceptTags, lesson.title);
      assert.equal(lessonTags.ok, true, `Lesson "${lesson.title}" conceptTags invalid`);
      if (lessonTags.ok) {
        assert.ok(lessonTags.value.length >= 1, `Lesson "${lesson.title}" missing conceptTags`);
        assert.deepEqual(lesson.conceptTags, lessonTags.value);
      }
      for (const question of lesson.questions ?? []) {
        questionCount += 1;
        const qTags = validateConceptTags(question.conceptTags, question.prompt);
        assert.equal(qTags.ok, true, `Question "${question.prompt}" conceptTags invalid`);
        if (qTags.ok) {
          assert.ok(qTags.value.length >= 1, `Question "${question.prompt}" missing conceptTags`);
          assert.deepEqual(question.conceptTags, qTags.value);
        }
      }
    }
  }
  assert.equal(lessonCount, 4);
  assert.equal(questionCount, 8);
});

check('clears Daily Review cache when course caches invalidate', () => {
  const sample = {
    totalDueCount: 1,
    totalEnrolledCards: 2,
    courses: [],
    dueCards: [],
    mastery: [],
    activeCourseFilter: null,
  };
  setCachedDailyReview('u1', sample);
  assert.equal(getCachedDailyReview('u1')?.data.totalDueCount, 1);
  invalidateCourseProgressCache('u1', 'how_to_learn_v1');
  assert.equal(getCachedDailyReview('u1'), null);

  setCachedDailyReview('u2', sample, 'how_to_learn_v1');
  assert.equal(getCachedDailyReview('u2', 'how_to_learn_v1')?.isFresh, true);
  invalidateCourseCache('u2');
  assert.equal(getCachedDailyReview('u2', 'how_to_learn_v1'), null);
});

console.log(`Review validation: ${checks} checks passed.`);
