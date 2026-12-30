/** Pure validators for habit target updates and study-time heartbeats. Zero server imports. */

import {
  HABIT_CALENDAR_DAYS,
  MAX_DAILY_TARGET_MINUTES,
  MAX_STUDY_HEARTBEAT_SECONDS,
  MIN_DAILY_TARGET_MINUTES,
  type RecordStudyTimeInput,
  type UpdateDailyTargetInput,
} from './contracts';

const MIN_HABIT_DAYS = 7;
const MAX_HABIT_DAYS = 90;

export function validateHabitDaysParam(raw: unknown): HabitValidationResult<number> {
  if (raw === undefined || raw === null || raw === '') {
    return { ok: true, value: HABIT_CALENDAR_DAYS };
  }
  const num = typeof raw === 'string' ? Number(raw) : raw;
  if (typeof num !== 'number' || !Number.isInteger(num) || num < MIN_HABIT_DAYS || num > MAX_HABIT_DAYS) {
    return fail(`days must be an integer between ${MIN_HABIT_DAYS} and ${MAX_HABIT_DAYS}.`);
  }
  return { ok: true, value: num };
}

export type HabitValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; message: string };

function fail(message: string): { ok: false; message: string } {
  return { ok: false, message };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateUpdateDailyTargetInput(
  raw: unknown
): HabitValidationResult<UpdateDailyTargetInput> {
  if (!isRecord(raw)) return fail('Send a valid JSON object.');
  const minutes = raw.dailyTargetMinutes;
  if (
    typeof minutes !== 'number' ||
    !Number.isInteger(minutes) ||
    minutes < MIN_DAILY_TARGET_MINUTES ||
    minutes > MAX_DAILY_TARGET_MINUTES
  ) {
    return fail(
      `Daily target must be an integer between ${MIN_DAILY_TARGET_MINUTES} and ${MAX_DAILY_TARGET_MINUTES} minutes.`
    );
  }
  return { ok: true, value: { dailyTargetMinutes: minutes } };
}

export function validateRecordStudyTimeInput(
  raw: unknown
): HabitValidationResult<RecordStudyTimeInput> {
  if (!isRecord(raw)) return fail('Send a valid JSON object.');
  const deltaSeconds = raw.deltaSeconds;
  if (
    typeof deltaSeconds !== 'number' ||
    !Number.isInteger(deltaSeconds) ||
    deltaSeconds < 1 ||
    deltaSeconds > MAX_STUDY_HEARTBEAT_SECONDS
  ) {
    return fail(
      `Study time delta must be an integer between 1 and ${MAX_STUDY_HEARTBEAT_SECONDS} seconds.`
    );
  }
  return { ok: true, value: { deltaSeconds } };
}
