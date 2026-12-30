/** Pure IST (Asia/Kolkata) streak and 28-day habit calendar engine. Zero server imports. */

import {
  HABIT_CALENDAR_DAYS,
  IST_TIMEZONE,
  type StudentHabitActivityRecord,
  type StudentHabitCalendarDay,
  type StudentHabitSummary,
} from './contracts';

const IST_DATE_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Formats any instant as an IST (`Asia/Kolkata`) `YYYY-MM-DD` calendar date key. */
export function formatIstDateKey(date: Date = new Date()): string {
  const parts = IST_DATE_FORMATTER.formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  if (!year || !month || !day) {
    throw new Error('Could not format IST date key.');
  }
  return `${year}-${month}-${day}`;
}

/** Shifts a `YYYY-MM-DD` date key by integer days using UTC math (DST-proof). */
export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) throw new Error(`Invalid date key: "${dateKey}".`);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day + deltaDays));
  const y = String(utc.getUTCFullYear()).padStart(4, '0');
  const m = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utc.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function doesDayMeetTarget(params: {
  lessonsCompletedCount: number;
  reviewAnswersCount: number;
  activeSeconds: number;
  targetMinutesSnapshot: number;
}): boolean {
  if (params.lessonsCompletedCount >= 1) return true;
  if (params.reviewAnswersCount >= 1) return true;
  return params.activeSeconds >= params.targetMinutesSnapshot * 60;
}

export function computeHabitSummary(params: {
  dailyTargetMinutes: number;
  activities: readonly StudentHabitActivityRecord[];
  days?: number;
  now?: Date;
}): StudentHabitSummary {
  const now = params.now ?? new Date();
  const days = Math.max(1, Math.min(90, Math.trunc(params.days ?? HABIT_CALENDAR_DAYS)));
  const todayDateKey = formatIstDateKey(now);

  const byDate = new Map<string, StudentHabitActivityRecord>();
  const metDateSet = new Set<string>();
  for (const row of params.activities) {
    byDate.set(row.localDate, row);
    if (row.targetMet) {
      metDateSet.add(row.localDate);
    }
  }

  // Current streak: preserves yesterday's streak until the end of today IST.
  const yesterdayDateKey = shiftDateKey(todayDateKey, -1);
  let cursor: string | null = metDateSet.has(todayDateKey)
    ? todayDateKey
    : metDateSet.has(yesterdayDateKey)
      ? yesterdayDateKey
      : null;

  let currentStreakDays = 0;
  while (cursor && metDateSet.has(cursor)) {
    currentStreakDays += 1;
    cursor = shiftDateKey(cursor, -1);
  }

  // Longest consecutive streak across all supplied target-met days.
  const sortedMetDates = Array.from(metDateSet).sort();
  let longestStreakDays = 0;
  let running = 0;
  let prev: string | null = null;
  for (const dateKey of sortedMetDates) {
    if (prev !== null && shiftDateKey(prev, 1) === dateKey) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestStreakDays) {
      longestStreakDays = running;
    }
    prev = dateKey;
  }

  const toCalendarDay = (dateKey: string): StudentHabitCalendarDay => {
    const row = byDate.get(dateKey);
    return {
      localDate: dateKey,
      activeSeconds: row?.activeSeconds ?? 0,
      lessonsCompletedCount: row?.lessonsCompletedCount ?? 0,
      quizSubmissionsCount: row?.quizSubmissionsCount ?? 0,
      reviewAnswersCount: row?.reviewAnswersCount ?? 0,
      targetMinutesSnapshot: row?.targetMinutesSnapshot ?? params.dailyTargetMinutes,
      targetMet: row?.targetMet ?? false,
      isToday: dateKey === todayDateKey,
    };
  };

  const calendarDays: StudentHabitCalendarDay[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    calendarDays.push(toCalendarDay(shiftDateKey(todayDateKey, -offset)));
  }

  const todayActivity = toCalendarDay(todayDateKey);
  return {
    timezone: IST_TIMEZONE,
    todayDateKey,
    dailyTargetMinutes: params.dailyTargetMinutes,
    currentStreakDays,
    longestStreakDays,
    totalActiveDays: metDateSet.size,
    studiedToday: todayActivity.targetMet,
    todayActivity,
    calendarDays,
  };
}
