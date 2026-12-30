import assert from 'node:assert/strict';
import { resolvePrincipalRoute } from '../navigation';

let checks = 0;

function test(name: string, run: () => void): void {
  run();
  checks += 1;
  console.log(`PASS ${name}`);
}

function student(status: 'awaiting_activation' | 'active' | 'suspended' | 'archived', onboarded: boolean) {
  return {
    kind: 'student' as const,
    studentStatus: status,
    studentOnboarded: onboarded,
  };
}

test('anonymous users are redirected to sign-in', () => {
  assert.equal(
    resolvePrincipalRoute(
      { kind: null, studentStatus: null, studentOnboarded: null },
      { top: '(student)', second: 'study' }
    ),
    '/(auth)/sign-in'
  );
  assert.equal(
    resolvePrincipalRoute(
      { kind: null, studentStatus: null, studentOnboarded: null },
      { top: '(auth)', second: 'sign-in' }
    ),
    null
  );
});

test('every blocked legacy group has an explicit leaf destination for each principal state', () => {
  const cases = [
    { state: { kind: null, studentStatus: null, studentOnboarded: null } as const, expected: '/(auth)/sign-in' },
    { state: { kind: 'teacher', studentStatus: null, studentOnboarded: null } as const, expected: '/(v1)/lab-studio' },
    { state: student('awaiting_activation', false), expected: '/(v1)/onboarding' },
    { state: student('awaiting_activation', true), expected: '/(v1)/pending-activation' },
    { state: student('active', true), expected: '/(v1)/student' },
    { state: student('suspended', true), expected: '/(v1)/access-unavailable' },
    { state: student('archived', true), expected: '/(v1)/access-unavailable' },
  ];
  for (const top of ['(student)', '(teacher)', '(parent)']) {
    for (const { state, expected } of cases) {
      assert.equal(resolvePrincipalRoute(state, { top, second: '' }), expected);
    }
  }
});

test('teachers land in Lab Studio and cannot fall back to home', () => {
  const teacher = { kind: 'teacher', studentStatus: null, studentOnboarded: null } as const;
  assert.equal(resolvePrincipalRoute(teacher, { top: '(teacher)', second: 'students' }), '/(v1)/lab-studio');
  assert.equal(resolvePrincipalRoute(teacher, { top: '(v1)', second: 'home' }), '/(v1)/lab-studio');
  assert.equal(resolvePrincipalRoute(teacher, { top: '(v1)', second: 'lab-studio' }), null);
});

test('pending students without onboarding cannot skip to home or a legacy study route', () => {
  assert.equal(
    resolvePrincipalRoute(student('awaiting_activation', false), {
      top: '(v1)',
      second: 'home',
    }),
    '/(v1)/onboarding'
  );
  assert.equal(
    resolvePrincipalRoute(student('awaiting_activation', false), {
      top: '(student)',
      second: 'study',
    }),
    '/(v1)/onboarding'
  );
  assert.equal(
    resolvePrincipalRoute(student('awaiting_activation', false), {
      top: '(student)',
      second: 'curriculum',
    }),
    '/(v1)/onboarding'
  );
  assert.equal(
    resolvePrincipalRoute(student('awaiting_activation', false), {
      top: '(v1)',
      second: 'onboarding',
    }),
    null
  );
});

test('onboarded but unactivated students can only reach pending activation', () => {
  assert.equal(
    resolvePrincipalRoute(student('awaiting_activation', true), {
      top: '(v1)',
      second: 'home',
    }),
    '/(v1)/pending-activation'
  );
  assert.equal(
    resolvePrincipalRoute(student('awaiting_activation', true), {
      top: '(student)',
      second: 'study',
    }),
    '/(v1)/pending-activation'
  );
  assert.equal(
    resolvePrincipalRoute(student('awaiting_activation', true), {
      top: '(v1)',
      second: 'pending-activation',
    }),
    null
  );
});

test('active students land in the student area while home stays a secondary deep link', () => {
  assert.equal(
    resolvePrincipalRoute(student('active', true), { top: '(v1)', second: '' }),
    '/(v1)/student'
  );
  assert.equal(
    resolvePrincipalRoute(student('active', true), { top: '(v1)', second: 'home' }),
    null
  );
  assert.equal(
    resolvePrincipalRoute(student('active', true), { top: '(v1)', second: 'student' }),
    null
  );
  assert.equal(
    resolvePrincipalRoute(student('active', true), { top: '(v1)', second: 'onboarding' }),
    '/(v1)/student'
  );
  assert.equal(
    resolvePrincipalRoute(student('active', true), { top: '(v1)', second: 'lab-studio' }),
    '/(v1)/student'
  );
  assert.equal(
    resolvePrincipalRoute(student('active', true), { top: '(student)', second: 'study' }),
    '/(v1)/student'
  );
});

test('suspended and archived students see unavailable access, never pending admission', () => {
  for (const status of ['suspended', 'archived'] as const) {
    for (const onboarded of [true, false]) {
  assert.equal(
    resolvePrincipalRoute(student(status, onboarded), { top: '(v1)', second: 'home' }),
    '/(v1)/access-unavailable'
  );
  assert.equal(
    resolvePrincipalRoute(student(status, onboarded), { top: '(student)', second: 'study' }),
    '/(v1)/access-unavailable'
  );
  assert.equal(
    resolvePrincipalRoute(student(status, onboarded), { top: '(v1)', second: 'pending-activation' }),
    '/(v1)/access-unavailable'
  );
  assert.equal(
    resolvePrincipalRoute(student(status, onboarded), { top: '(v1)', second: 'access-unavailable' }),
    null
  );
    }
  }
});

test('course, lesson, and review routes are allowed only for active students', () => {
  for (const second of ['course', 'lesson', 'review'] as const) {
    assert.equal(resolvePrincipalRoute(student('active', true), { top: '(v1)', second }), null);
    assert.equal(
      resolvePrincipalRoute(student('awaiting_activation', true), { top: '(v1)', second }),
      '/(v1)/pending-activation'
    );
    assert.equal(
      resolvePrincipalRoute(student('awaiting_activation', false), { top: '(v1)', second }),
      '/(v1)/onboarding'
    );
    assert.equal(
      resolvePrincipalRoute(student('suspended', true), { top: '(v1)', second }),
      '/(v1)/access-unavailable'
    );
    assert.equal(
      resolvePrincipalRoute(
        { kind: 'teacher', studentStatus: null, studentOnboarded: null },
        { top: '(v1)', second }
      ),
      '/(v1)/lab-studio'
    );
  }
});

console.log(`\n${checks} identity navigation checks passed.`);
