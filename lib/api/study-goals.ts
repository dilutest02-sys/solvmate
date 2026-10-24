/**
 * Student Study Goals API Service.
 * Supports Supabase persistence with automatic AsyncStorage fallback for Demo Mode.
 *
 * Manages daily study target minutes, scheduled study time slots (e.g. 7:00 PM - 9:00 PM),
 * active day configuration, and today's goal completion metrics.
 */

import { appStorage } from '@/lib/storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { StudentStudyGoal, StudyGoalType } from '@/types/database';

const STORAGE_KEY_PREFIX_GOAL = '@solvmate:study_goal:';
const STORAGE_KEY_PREFIX_SESSIONS = '@solvmate:study_sessions:';

export interface TodayStudyProgress {
  targetMinutes: number;
  studiedMinutes: number;
  percentComplete: number;
  isOnTrack: boolean;
}

export interface UpsertGoalParams {
  daily_target_minutes: number;
  scheduled_start_time?: string | null;
  scheduled_end_time?: string | null;
  active_days?: string[];
  goal_type?: StudyGoalType;
}

/**
 * Default goal for new or demo students (2 hours/day, 7:00 PM - 9:00 PM).
 */
export function getDefaultStudyGoal(studentId: string): StudentStudyGoal {
  const now = new Date().toISOString();
  return {
    id: `goal-${studentId}`,
    student_id: studentId,
    daily_target_minutes: 120,
    scheduled_start_time: '19:00:00',
    scheduled_end_time: '21:00:00',
    active_days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
    goal_type: 'daily',
    is_active: true,
    created_at: now,
    updated_at: now,
  };
}

/**
 * Fetches the active study goal for a student.
 */
export async function fetchStudentGoal(
  studentId: string
): Promise<StudentStudyGoal | null> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('student_study_goals')
        .select('*')
        .eq('student_id', studentId)
        .eq('is_active', true)
        .maybeSingle();

      if (!error && data) {
        return data as StudentStudyGoal;
      }
    } catch (err) {
      console.warn('[fetchStudentGoal] Supabase fetch error:', err);
    }
  }

  // AsyncStorage / Demo fallback
  try {
    const key = `${STORAGE_KEY_PREFIX_GOAL}${studentId}`;
    const raw = await appStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as StudentStudyGoal;
    }
  } catch (err) {
    console.warn('[fetchStudentGoal] Storage fallback read error:', err);
  }

  return null;
}

/**
 * Inserts or updates a student's daily study goal.
 */
export async function upsertStudentGoal(
  studentId: string,
  params: UpsertGoalParams
): Promise<StudentStudyGoal> {
  const now = new Date().toISOString();
  const existing = await fetchStudentGoal(studentId);

  const goalRecord: StudentStudyGoal = {
    id: existing?.id || `goal-${Date.now()}`,
    student_id: studentId,
    daily_target_minutes: params.daily_target_minutes,
    scheduled_start_time: params.scheduled_start_time ?? null,
    scheduled_end_time: params.scheduled_end_time ?? null,
    active_days: params.active_days ?? ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
    goal_type: params.goal_type || 'daily',
    is_active: true,
    created_at: existing?.created_at || now,
    updated_at: now,
  };

  // Local storage cache
  try {
    const key = `${STORAGE_KEY_PREFIX_GOAL}${studentId}`;
    await appStorage.setItem(key, JSON.stringify(goalRecord));
  } catch (err) {
    console.warn('[upsertStudentGoal] Storage save error:', err);
  }

  // Supabase sync
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from('student_study_goals').upsert({
        student_id: studentId,
        daily_target_minutes: goalRecord.daily_target_minutes,
        scheduled_start_time: goalRecord.scheduled_start_time,
        scheduled_end_time: goalRecord.scheduled_end_time,
        active_days: goalRecord.active_days as any,
        goal_type: goalRecord.goal_type,
        is_active: true,
        updated_at: now,
      });
      if (error) {
        console.warn('[upsertStudentGoal] Supabase sync notice (using local storage):', error.message);
      }
    } catch (err) {
      console.warn('[upsertStudentGoal] Supabase sync error:', err);
    }
  }

  return goalRecord;
}

/**
 * Computes today's active study progress against the student's goal.
 */
export async function getStudyProgressToday(
  studentId: string
): Promise<TodayStudyProgress> {
  const goal = (await fetchStudentGoal(studentId)) || getDefaultStudyGoal(studentId);
  const targetMinutes = goal.daily_target_minutes > 0 ? goal.daily_target_minutes : 120;

  let activeSecondsToday = 0;
  const todayDateStr = new Date().toISOString().slice(0, 10);

  // Check Supabase sessions
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('student_study_sessions')
        .select('active_duration_seconds, started_at')
        .eq('student_id', studentId)
        .gte('started_at', `${todayDateStr}T00:00:00.000Z`);

      if (!error && data && data.length > 0) {
        activeSecondsToday = data.reduce(
          (acc, s) => acc + (s.active_duration_seconds || 0),
          0
        );
      }
    } catch (err) {
      console.warn('[getStudyProgressToday] Supabase error:', err);
    }
  }

  // Fallback to AsyncStorage sessions if zero found in Supabase
  if (activeSecondsToday === 0) {
    try {
      const key = `${STORAGE_KEY_PREFIX_SESSIONS}${studentId}`;
      const raw = await appStorage.getItem(key);
      if (raw) {
        const sessions: Array<{ started_at: string; active_duration_seconds: number }> =
          JSON.parse(raw);
        const todaySessions = sessions.filter((s) =>
          s.started_at?.startsWith(todayDateStr)
        );
        activeSecondsToday = todaySessions.reduce(
          (acc, s) => acc + (s.active_duration_seconds || 0),
          0
        );
      }
    } catch {
      // Ignore
    }
  }

  const studiedMinutes = Math.round(activeSecondsToday / 60);
  const percentComplete = Math.min(
    Math.round((studiedMinutes / targetMinutes) * 100),
    100
  );

  // If student has completed >= 40% of their target or is currently active, mark on track
  const isOnTrack = percentComplete >= 40 || studiedMinutes >= 30;

  return {
    targetMinutes,
    studiedMinutes,
    percentComplete,
    isOnTrack,
  };
}
