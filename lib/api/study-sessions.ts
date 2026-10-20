/**
 * Study Sessions Persistence API.
 * Supports Supabase persistence with automatic AsyncStorage fallback for Demo Mode.
 *
 * Saves live study sessions, active vs idle durations, question stats,
 * and visited screens for student analytics and parent reports.
 */

import { appStorage } from '@/lib/storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { StudentStudySession } from '@/types/database';
import { FinalSessionSummary } from '@/lib/tracking/session-tracker';

const STORAGE_KEY_PREFIX = '@solvmate:study_sessions:';

/**
 * Starts a new study session in the database or local storage.
 */
export async function startStudySession(
  studentId: string
): Promise<string> {
  const sessionId = `sess-${Date.now()}`;
  const now = new Date().toISOString();

  const newSession: StudentStudySession = {
    id: sessionId,
    student_id: studentId,
    started_at: now,
    ended_at: null,
    total_duration_seconds: 0,
    active_duration_seconds: 0,
    idle_duration_seconds: 0,
    questions_attempted: 0,
    questions_correct: 0,
    concepts_progressed: 0,
    stages_completed: [],
    screens_visited: [],
    effectiveness_score: null,
    session_notes: null,
    created_at: now,
  };

  // Local storage cache
  try {
    const key = `${STORAGE_KEY_PREFIX}${studentId}`;
    const raw = await appStorage.getItem(key);
    const list: StudentStudySession[] = raw ? JSON.parse(raw) : [];
    list.unshift(newSession);
    await appStorage.setItem(key, JSON.stringify(list));
  } catch (err) {
    console.warn('[startStudySession] Storage error:', err);
  }

  // Supabase sync
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('student_study_sessions')
        .insert({
          student_id: studentId,
          started_at: now,
        })
        .select('id')
        .single();

      if (!error && data?.id) {
        return data.id;
      }
    } catch (err) {
      console.warn('[startStudySession] Supabase error:', err);
    }
  }

  return sessionId;
}

/**
 * Updates a study session with final summary metrics.
 */
export async function endStudySession(
  sessionId: string,
  summary: FinalSessionSummary,
  studentId: string,
  effectivenessScore?: number | null,
  sessionNotes?: string | null
): Promise<void> {
  // Update local storage
  try {
    const key = `${STORAGE_KEY_PREFIX}${studentId}`;
    const raw = await appStorage.getItem(key);
    if (raw) {
      const list: StudentStudySession[] = JSON.parse(raw);
      const idx = list.findIndex((s) => s.id === sessionId);
      if (idx >= 0) {
        list[idx] = {
          ...list[idx],
          ended_at: summary.endedAt,
          total_duration_seconds: summary.totalDurationSeconds,
          active_duration_seconds: summary.activeDurationSeconds,
          idle_duration_seconds: summary.idleDurationSeconds,
          questions_attempted: summary.questionsAttempted,
          questions_correct: summary.questionsCorrect,
          concepts_progressed: summary.conceptsProgressed,
          stages_completed: summary.stagesCompleted,
          screens_visited: summary.screensVisited as any,
          effectiveness_score: effectivenessScore ?? null,
          session_notes: sessionNotes ?? null,
        };
        await appStorage.setItem(key, JSON.stringify(list));
      }
    }
  } catch (err) {
    console.warn('[endStudySession] Storage update error:', err);
  }

  // Update Supabase
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase
        .from('student_study_sessions')
        .update({
          ended_at: summary.endedAt,
          total_duration_seconds: summary.totalDurationSeconds,
          active_duration_seconds: summary.activeDurationSeconds,
          idle_duration_seconds: summary.idleDurationSeconds,
          questions_attempted: summary.questionsAttempted,
          questions_correct: summary.questionsCorrect,
          concepts_progressed: summary.conceptsProgressed,
          stages_completed: summary.stagesCompleted,
          screens_visited: summary.screensVisited as any,
          effectiveness_score: effectivenessScore ?? null,
          session_notes: sessionNotes ?? null,
        })
        .eq('id', sessionId);
    } catch (err) {
      console.warn('[endStudySession] Supabase sync error:', err);
    }
  }
}

/**
 * Fetches all sessions conducted today by the student.
 */
export async function fetchTodaySessions(
  studentId: string
): Promise<StudentStudySession[]> {
  const todayDateStr = new Date().toISOString().slice(0, 10);

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('student_study_sessions')
        .select('*')
        .eq('student_id', studentId)
        .gte('started_at', `${todayDateStr}T00:00:00.000Z`)
        .order('started_at', { ascending: false });

      if (!error && data) {
        return data as StudentStudySession[];
      }
    } catch (err) {
      console.warn('[fetchTodaySessions] Supabase error:', err);
    }
  }

  // Local fallback
  try {
    const key = `${STORAGE_KEY_PREFIX}${studentId}`;
    const raw = await appStorage.getItem(key);
    if (raw) {
      const list: StudentStudySession[] = JSON.parse(raw);
      return list.filter((s) => s.started_at?.startsWith(todayDateStr));
    }
  } catch {
    // Ignore
  }

  return [];
}

/**
 * Fetches all sessions from the past 7 days for weekly report analytics.
 */
export async function fetchWeekSessions(
  studentId: string
): Promise<StudentStudySession[]> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('student_study_sessions')
        .select('*')
        .eq('student_id', studentId)
        .gte('started_at', sevenDaysAgo)
        .order('started_at', { ascending: false });

      if (!error && data) {
        return data as StudentStudySession[];
      }
    } catch (err) {
      console.warn('[fetchWeekSessions] Supabase error:', err);
    }
  }

  // Local fallback
  try {
    const key = `${STORAGE_KEY_PREFIX}${studentId}`;
    const raw = await appStorage.getItem(key);
    if (raw) {
      const list: StudentStudySession[] = JSON.parse(raw);
      return list.filter((s) => s.started_at >= sevenDaysAgo);
    }
  } catch {
    // Ignore
  }

  return [];
}
