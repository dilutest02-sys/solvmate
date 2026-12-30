import { requestAuthenticatedJson } from '@/lib/http/client';
import type {
  AdjustReviewRatingInput,
  AdjustReviewRatingResult,
  StudentDailyReviewResponse,
  SubmitReviewAnswerInput,
  SubmitReviewAnswerResult,
} from './contracts';

export function fetchStudentDailyReview(
  token: string,
  options?: { courseId?: string | null; limit?: number; signal?: AbortSignal }
) {
  const params = new URLSearchParams();
  if (options?.courseId) params.set('courseId', options.courseId);
  if (options?.limit !== undefined) params.set('limit', String(options.limit));
  const query = params.toString();
  const path = query ? `/api/student/review?${query}` : '/api/student/review';
  return requestAuthenticatedJson<StudentDailyReviewResponse>(path, token, {
    method: 'GET',
    signal: options?.signal,
  });
}

export function submitStudentReviewAnswerRequest(
  token: string,
  input: SubmitReviewAnswerInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<SubmitReviewAnswerResult>('/api/student/review', token, {
    method: 'POST',
    body: input,
    signal,
  });
}

export function adjustStudentReviewRatingRequest(
  token: string,
  input: AdjustReviewRatingInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<AdjustReviewRatingResult>('/api/student/review', token, {
    method: 'PATCH',
    body: input,
    signal,
  });
}
