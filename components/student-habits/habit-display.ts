/** Pure client-safe formatting and layout helpers for Study Habits & IST Streak UI. */

import type { StudentHabitCalendarDay } from '@/lib/habits/contracts';

export const DAILY_TARGET_PRESETS = [10, 15, 25, 45, 60] as const;

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function formatStudyMinutes(activeSeconds: number, targetMinutes: number): string {
  const safeSeconds = Math.max(0, activeSeconds);
  const mins = Math.floor(safeSeconds / 60);
  return `${mins}m / ${targetMinutes}m`;
}

/** Formats `YYYY-MM-DD` as `"30 Dec"` without timezone conversion or drift. */
export function formatShortIstDate(localDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(localDate);
  if (!match) return localDate;
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = SHORT_MONTHS[monthIdx];
  if (!monthName || !Number.isInteger(day)) return localDate;
  return `${day} ${monthName}`;
}

/** Groups calendar days into rows of 7 (oldest to newest). */
export function chunkCalendarWeeks(
  days: readonly StudentHabitCalendarDay[]
): StudentHabitCalendarDay[][] {
  const weeks: StudentHabitCalendarDay[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  return weeks;
}
