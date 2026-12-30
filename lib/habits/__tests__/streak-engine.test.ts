import assert from 'node:assert/strict';
import { invalidateCourseCache } from '../../courses/client-cache';
import { invalidateReviewCache } from '../../review/client-cache';
import { getCachedHabits, setCachedHabits } from '../client-cache';
import {
  computeHabitSummary,
  doesDayMeetTarget,
  formatIstDateKey,
  shiftDateKey,
} from '../streak-engine';
import {
  validateHabitDaysParam,
  validateRecordStudyTimeInput,
  validateUpdateDailyTargetInput,
} from '../validation';

let checks = 0;
function check(label: string, fn: () => void): void {
  fn();
  checks += 1;
  console.log(`PASS ${label}`);
}

check('formatIstDateKey observes UTC+05:30 midnight boundary exactly', () => {
  assert.equal(formatIstDateKey(new Date('2026-12-30T18:29:59.000Z')), '2026-12-30');
  assert.equal(formatIstDateKey(new Date('2026-12-30T18:30:00.000Z')), '2026-12-31');
  assert.equal(formatIstDateKey(new Date('2026-12-30T19:00:00.000Z')), '2026-12-31');
  assert.equal(shiftDateKey('2026-12-31', 1), '2027-01-01');
  assert.equal(shiftDateKey('2026-03-01', -1), '2026-02-28');
});

check('doesDayMeetTarget evaluates lessons, reviews, and target minutes accurately', () => {
  assert.equal(
    doesDayMeetTarget({
      lessonsCompletedCount: 1,
      reviewAnswersCount: 0,
      activeSeconds: 0,
      targetMinutesSnapshot: 15,
    }),
    true
  );
  assert.equal(
    doesDayMeetTarget({
      lessonsCompletedCount: 0,
      reviewAnswersCount: 1,
      activeSeconds: 0,
      targetMinutesSnapshot: 15,
    }),
    true
  );
  assert.equal(
    doesDayMeetTarget({
      lessonsCompletedCount: 0,
      reviewAnswersCount: 0,
      activeSeconds: 899,
      targetMinutesSnapshot: 15,
    }),
    false
  );
  assert.equal(
    doesDayMeetTarget({
      lessonsCompletedCount: 0,
      reviewAnswersCount: 0,
      activeSeconds: 900,
      targetMinutesSnapshot: 15,
    }),
    true
  );
});

check('computeHabitSummary preserves yesterday streak until end of today IST and tracks longest run', () => {
  const mkDay = (localDate: string, targetMet: boolean) => ({
    localDate,
    activeSeconds: targetMet ? 900 : 60,
    lessonsCompletedCount: targetMet ? 1 : 0,
    quizSubmissionsCount: 0,
    reviewAnswersCount: 0,
    targetMinutesSnapshot: 15,
    targetMet,
    targetMetAt: targetMet ? `${localDate}T10:00:00.000Z` : null,
  });

  // Today IST = 2026-12-31 (UTC 2026-12-30T19:00:00Z). Yesterday = 2026-12-30.
  const now = new Date('2026-12-30T19:00:00.000Z');

  // Met yesterday and day before, not today yet -> keeps streak = 2.
  const preserved = computeHabitSummary({
    dailyTargetMinutes: 15,
    activities: [mkDay('2026-12-20', true), mkDay('2026-12-21', true), mkDay('2026-12-22', true), mkDay('2026-12-29', true), mkDay('2026-12-30', true)],
    now,
  });
  assert.equal(preserved.todayDateKey, '2026-12-31');
  assert.equal(preserved.studiedToday, false);
  assert.equal(preserved.currentStreakDays, 2);
  assert.equal(preserved.longestStreakDays, 3);
  assert.equal(preserved.totalActiveDays, 5);
  assert.equal(preserved.calendarDays.length, 28);
  assert.equal(preserved.calendarDays[0].localDate, '2026-12-04');
  assert.equal(preserved.calendarDays[27].localDate, '2026-12-31');
  assert.equal(preserved.calendarDays[27].isToday, true);
  assert.equal(preserved.calendarDays[26].isToday, false);

  // Met today too -> streak becomes 3.
  const metToday = computeHabitSummary({
    dailyTargetMinutes: 15,
    activities: [mkDay('2026-12-29', true), mkDay('2026-12-30', true), mkDay('2026-12-31', true)],
    now,
  });
  assert.equal(metToday.studiedToday, true);
  assert.equal(metToday.currentStreakDays, 3);
  assert.equal(metToday.longestStreakDays, 3);

  // Missed yesterday -> streak resets to 0.
  const broken = computeHabitSummary({
    dailyTargetMinutes: 15,
    activities: [mkDay('2026-12-28', true), mkDay('2026-12-29', true)],
    now,
  });
  assert.equal(broken.currentStreakDays, 0);
  assert.equal(broken.longestStreakDays, 2);
});

check('validates daily target minutes and study time heartbeat bounds', () => {
  assert.equal(validateUpdateDailyTargetInput({ dailyTargetMinutes: 4 }).ok, false);
  assert.equal(validateUpdateDailyTargetInput({ dailyTargetMinutes: 5 }).ok, true);
  assert.equal(validateUpdateDailyTargetInput({ dailyTargetMinutes: 180 }).ok, true);
  assert.equal(validateUpdateDailyTargetInput({ dailyTargetMinutes: 181 }).ok, false);
  assert.equal(validateUpdateDailyTargetInput({ dailyTargetMinutes: 15.5 }).ok, false);

  assert.equal(validateRecordStudyTimeInput({ deltaSeconds: 0 }).ok, false);
  assert.equal(validateRecordStudyTimeInput({ deltaSeconds: 1 }).ok, true);
  assert.equal(validateRecordStudyTimeInput({ deltaSeconds: 300 }).ok, true);
  assert.equal(validateRecordStudyTimeInput({ deltaSeconds: 301 }).ok, false);
  assert.equal(validateRecordStudyTimeInput({ deltaSeconds: -10 }).ok, false);

  assert.deepEqual(validateHabitDaysParam(undefined), { ok: true, value: 28 });
  assert.deepEqual(validateHabitDaysParam('14'), { ok: true, value: 14 });
  assert.equal(validateHabitDaysParam('6').ok, false);
  assert.equal(validateHabitDaysParam('91').ok, false);
  assert.equal(validateHabitDaysParam('abc').ok, false);
});

check('clears Habits cache when course or Daily Review caches invalidate', () => {
  const sample = computeHabitSummary({ dailyTargetMinutes: 15, activities: [] });
  setCachedHabits('u-course', sample);
  assert.equal(getCachedHabits('u-course')?.isFresh, true);
  invalidateCourseCache('u-course');
  assert.equal(getCachedHabits('u-course'), null);

  setCachedHabits('u-review', sample);
  assert.equal(getCachedHabits('u-review')?.isFresh, true);
  invalidateReviewCache('u-review');
  assert.equal(getCachedHabits('u-review'), null);
});

console.log(`Habit streak engine: ${checks} checks passed.`);
