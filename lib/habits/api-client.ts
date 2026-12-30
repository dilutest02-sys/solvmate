import { requestAuthenticatedJson } from '@/lib/http/client';
import type {
  RecordStudyTimeInput,
  StudentHabitSummary,
  UpdateDailyTargetInput,
} from './contracts';

export function fetchStudentHabits(
  token: string,
  options?: { days?: number; signal?: AbortSignal }
) {
  const query = options?.days !== undefined ? `?days=${encodeURIComponent(String(options.days))}` : '';
  return requestAuthenticatedJson<StudentHabitSummary>(`/api/student/habits${query}`, token, {
    method: 'GET',
    signal: options?.signal,
  });
}

export function updateStudentDailyTargetRequest(
  token: string,
  input: UpdateDailyTargetInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<StudentHabitSummary>('/api/student/habits', token, {
    method: 'PATCH',
    body: input,
    signal,
  });
}

export function recordStudentStudyTimeRequest(
  token: string,
  input: RecordStudyTimeInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<StudentHabitSummary>('/api/student/habits', token, {
    method: 'POST',
    body: input,
    signal,
  });
}
