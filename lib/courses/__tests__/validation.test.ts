import assert from 'node:assert/strict';
import { MAX_HTML_CONTENT_BYTES } from '../contracts';
import {
  validateAccentColor,
  validateCourseId,
  validateCreateCourseInput,
  validateEstimatedMinutes,
  validateHtmlContent,
  validateHttpsUrl,
  validateQuestionInput,
  validateSubmitLessonCheckInput,
  validateUpsertLessonInput,
} from '../validation';

let checks = 0;
function check(label: string, fn: () => void): void {
  fn();
  checks += 1;
  console.log(`PASS ${label}`);
}

check('accepts valid course slugs and rejects invalid ones', () => {
  assert.equal(validateCourseId('how_to_learn_v1').ok, true);
  assert.equal(validateCourseId('physics-101').ok, true);
  assert.equal(validateCourseId('ab').ok, false);
  assert.equal(validateCourseId('Bad Slug!').ok, false);
  assert.equal(validateCourseId('../etc/passwd').ok, false);
});

check('validates allowed accent colors', () => {
  for (const color of ['primary', 'secondary', 'amber', 'emerald']) {
    assert.equal(validateAccentColor(color).ok, true);
  }
  assert.equal(validateAccentColor('purple').ok, false);
  assert.equal(validateAccentColor('#fff').ok, false);
});

check('accepts HTTPS URLs and rejects javascript, data, http, and invalid URLs', () => {
  assert.equal(validateHttpsUrl('https://www.youtube.com/watch?v=abc', 'Video URL').ok, true);
  assert.equal(validateHttpsUrl('', 'Video URL').ok, true);
  assert.equal(validateHttpsUrl(null, 'Video URL').ok, true);
  assert.equal(validateHttpsUrl('http://example.com/video', 'Video URL').ok, false);
  assert.equal(validateHttpsUrl('javascript:alert(1)', 'Video URL').ok, false);
  assert.equal(validateHttpsUrl('data:text/html,<script>alert(1)</script>', 'Video URL').ok, false);
  assert.equal(validateHttpsUrl('not-a-url', 'Video URL').ok, false);
});

check('enforces htmlContent <= 512 KB', () => {
  assert.equal(validateHtmlContent('<html><body>Hi</body></html>').ok, true);
  assert.equal(validateHtmlContent('a'.repeat(MAX_HTML_CONTENT_BYTES)).ok, true);
  assert.equal(validateHtmlContent('a'.repeat(MAX_HTML_CONTENT_BYTES + 1)).ok, false);
});

check('enforces estimatedMinutes integer 1..120', () => {
  assert.equal(validateEstimatedMinutes(1).ok, true);
  assert.equal(validateEstimatedMinutes(120).ok, true);
  assert.equal(validateEstimatedMinutes(0).ok, false);
  assert.equal(validateEstimatedMinutes(121).ok, false);
  assert.equal(validateEstimatedMinutes(5.5).ok, false);
});

check('validates MCQ question options count, uniqueness, and correctOptionId membership', () => {
  const valid = validateQuestionInput(
    {
      prompt: 'What is F?',
      options: [
        { id: 'a', label: 'm * a' },
        { id: 'b', label: 'm / a' },
      ],
      correctOptionId: 'a',
    },
    0
  );
  assert.equal(valid.ok, true);

  assert.equal(
    validateQuestionInput(
      { prompt: 'Too few', options: [{ id: 'a', label: 'Only' }], correctOptionId: 'a' },
      0
    ).ok,
    false
  );
  assert.equal(
    validateQuestionInput(
      {
        prompt: 'Too many',
        options: Array.from({ length: 7 }, (_, i) => ({ id: `o${i}`, label: `Opt ${i}` })),
        correctOptionId: 'o0',
      },
      0
    ).ok,
    false
  );
  assert.equal(
    validateQuestionInput(
      {
        prompt: 'Dup IDs',
        options: [
          { id: 'a', label: 'One' },
          { id: 'a', label: 'Two' },
        ],
        correctOptionId: 'a',
      },
      0
    ).ok,
    false
  );
  assert.equal(
    validateQuestionInput(
      {
        prompt: 'Missing key',
        options: [
          { id: 'a', label: 'One' },
          { id: 'b', label: 'Two' },
        ],
        correctOptionId: 'c',
      },
      0
    ).ok,
    false
  );
});

check('validates create course and upsert lesson payloads', () => {
  const course = validateCreateCourseInput({ title: '  Brain Mastery  ', accentColor: 'emerald' });
  assert.equal(course.ok, true);
  if (course.ok) {
    assert.equal(course.value.title, 'Brain Mastery');
    assert.equal(course.value.accentColor, 'emerald');
  }

  const badLesson = validateUpsertLessonInput({
    moduleId: 'mod_1',
    title: 'Bad video',
    videoUrl: 'javascript:void(0)',
  });
  assert.equal(badLesson.ok, false);
});

check('validates student lesson check submissions', () => {
  assert.equal(
    validateSubmitLessonCheckInput({
      kind: 'quiz_submit',
      answers: [{ questionId: 'q1', selectedOptionId: 'a' }],
    }).ok,
    true
  );
  assert.equal(
    validateSubmitLessonCheckInput({ kind: 'complete', source: 'html_bridge', scorePct: 92.6 }).ok,
    true
  );
  assert.equal(
    validateSubmitLessonCheckInput({ kind: 'complete', source: 'html_bridge', scorePct: 120 }).ok,
    false
  );
  assert.equal(
    validateSubmitLessonCheckInput({ kind: 'complete', source: 'invalid' }).ok,
    false
  );
});

check('validates optional conceptTags on lessons and questions', () => {
  const lesson = validateUpsertLessonInput({
    moduleId: 'mod_1',
    title: 'Active Recall Lesson',
    conceptTags: ['Active Recall', 'active_recall'],
    questions: [
      {
        prompt: 'What boosts retention?',
        options: [
          { id: 'a', label: 'Retrieval practice' },
          { id: 'b', label: 'Re-reading' },
        ],
        correctOptionId: 'a',
        conceptTags: ['Retrieval Practice'],
      },
    ],
  });
  assert.equal(lesson.ok, true);
  if (lesson.ok) {
    assert.deepEqual(lesson.value.conceptTags, ['active-recall']);
    assert.deepEqual(lesson.value.questions?.[0].conceptTags, ['retrieval-practice']);
  }

  const badTags = validateUpsertLessonInput({
    moduleId: 'mod_1',
    title: 'Bad tags',
    conceptTags: ['---'],
  });
  assert.equal(badTags.ok, false);
});

console.log(`Course validation: ${checks} checks passed.`);
