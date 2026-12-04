import assert from 'node:assert/strict';
import {
  isFounderEmail,
  normalizeEmail,
  normalizeHobbies,
  validateStudentOnboarding,
} from '../validation';

let checks = 0;

function test(name: string, run: () => void): void {
  run();
  checks += 1;
  console.log(`PASS ${name}`);
}

const validOnboarding = {
  schoolLevel: 'plus_1',
  hobbies: ['Chess', 'Robotics', 'Music'],
  biggestStudyStruggle: 'I freeze in timed tests.',
};

test('founder email comparison is case-insensitive, trimmed and disabled without config', () => {
  const founderEmail = 'founder@example.invalid';
  assert.equal(isFounderEmail('  FOUNDER@EXAMPLE.INVALID  ', founderEmail), true);
  assert.equal(isFounderEmail('  FOUNDER@EXAMPLE.INVALID  ', null), false);
  assert.equal(isFounderEmail('someone-else@example.invalid', founderEmail), false);
  assert.equal(normalizeEmail('  Mixed@Example.INVALID '), 'mixed@example.invalid');
});

test('valid onboarding trims and normalises whitespace', () => {
  const result = validateStudentOnboarding({
    schoolLevel: 'grade_10',
    hobbies: ['  Chess  ', 'Robotics   & Drones', 'Music'],
    biggestStudyStruggle: '  I   lose focus   during long papers. ',
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.value.hobbies, ['Chess', 'Robotics & Drones', 'Music']);
  assert.equal(result.value.biggestStudyStruggle, 'I lose focus during long papers.');
});

test('two hobbies are rejected', () => {
  const result = validateStudentOnboarding({ ...validOnboarding, hobbies: ['Chess', 'Music'] });
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.match(result.errors.hobbies, /exactly 3/i);
});

test('four hobbies are rejected', () => {
  const result = validateStudentOnboarding({
    ...validOnboarding,
    hobbies: ['Chess', 'Music', 'Robotics', 'Football'],
  });
  assert.equal(result.ok, false);
});

test('duplicate hobbies collapse and fail the exact count', () => {
  const result = validateStudentOnboarding({
    ...validOnboarding,
    hobbies: ['Chess', 'Chess', 'Music'],
  });
  assert.equal(result.ok, false);
  assert.deepEqual(normalizeHobbies(['Chess', 'Chess', 'Music']), ['Chess', 'Music']);
});

test('blank hobby entries do not count toward the three', () => {
  const result = validateStudentOnboarding({
    ...validOnboarding,
    hobbies: ['Chess', '   ', 'Music'],
  });
  assert.equal(result.ok, false);
});

test('oversized hobbies are dropped rather than persisted', () => {
  const result = validateStudentOnboarding({
    ...validOnboarding,
    hobbies: ['Chess', 'Music', 'x'.repeat(41)],
  });
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.match(result.errors.hobbies, /exactly 3/i);
});

test('invalid school levels are rejected', () => {
  const result = validateStudentOnboarding({ ...validOnboarding, schoolLevel: 'class_9' });
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.ok(result.errors.schoolLevel);
});

test('empty and whitespace-only study struggles are rejected without echoing input', () => {
  const result = validateStudentOnboarding({ ...validOnboarding, biggestStudyStruggle: '   ' });
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.ok(result.errors.biggestStudyStruggle);
  assert.doesNotMatch(result.errors.biggestStudyStruggle, /freeze|timed/i);
});

test('study struggles above the length limit are rejected', () => {
  const result = validateStudentOnboarding({
    ...validOnboarding,
    biggestStudyStruggle: 'x'.repeat(281),
  });
  assert.equal(result.ok, false);
});

test('non-object payloads fail closed', () => {
  assert.equal(validateStudentOnboarding(null).ok, false);
  assert.equal(validateStudentOnboarding('not-an-object').ok, false);
  assert.equal(validateStudentOnboarding([]).ok, false);
});

test('hobby normalisation removes blanks and exact duplicates', () => {
  assert.deepEqual(
    normalizeHobbies(['  Chess ', '', 'Chess', 'Music', 42]),
    ['Chess', 'Music']
  );
});

console.log(`\n${checks} identity validation checks passed.`);
