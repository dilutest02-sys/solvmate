/** Client-safe DTOs and constants for multi-course Habits & IST Streaks. Zero server imports. */

export const IST_TIMEZONE = 'Asia/Kolkata';
export const DEFAULT_DAILY_TARGET_MINUTES = 15;
export const MIN_DAILY_TARGET_MINUTES = 5;
export const MAX_DAILY_TARGET_MINUTES = 180;
export const HABIT_CALENDAR_DAYS = 28;
export const MAX_DAILY_ACTIVE_SECONDS = 86_400;
export const MAX_STUDY_HEARTBEAT_SECONDS = 300;
export const MAX_REVIEW_ACTIVITY_SECONDS = 120;

export interface StudentHabitActivityRecord {
  localDate: string; // YYYY-MM-DD in Asia/Kolkata
  activeSeconds: number;
  lessonsCompletedCount: number;
  quizSubmissionsCount: number;
  reviewAnswersCount: number;
  targetMinutesSnapshot: number;
  targetMet: boolean;
  targetMetAt: string | null;
}

export interface StudentHabitCalendarDay {
  localDate: string;
  activeSeconds: number;
  lessonsCompletedCount: number;
  quizSubmissionsCount: number;
  reviewAnswersCount: number;
  targetMinutesSnapshot: number;
  targetMet: boolean;
  isToday: boolean;
}

export interface StudentHabitSummary {
  timezone: string;
  todayDateKey: string;
  dailyTargetMinutes: number;
  currentStreakDays: number;
  longestStreakDays: number;
  totalActiveDays: number;
  studiedToday: boolean;
  todayActivity: StudentHabitCalendarDay;
  calendarDays: StudentHabitCalendarDay[];
}

export interface UpdateDailyTargetInput {
  dailyTargetMinutes: number;
}

export interface RecordStudyTimeInput {
  deltaSeconds: number;
}
