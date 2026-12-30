import { requestAuthenticatedJson } from '@/lib/http/client';
import type {
  PilotAssignmentInput,
  PilotAssignmentOptions,
  PilotAssignmentSummary,
  PilotCourseSummary,
} from './contracts';

export function fetchPilotCourses(token: string, signal?: AbortSignal) {
  return requestAuthenticatedJson<{ courses: PilotCourseSummary[] }>(
    '/api/pilot/courses',
    token,
    { method: 'GET', signal }
  );
}

export function fetchPilotAssignmentOptions(token: string, signal?: AbortSignal) {
  return requestAuthenticatedJson<PilotAssignmentOptions>(
    '/api/pilot/assignments',
    token,
    { method: 'GET', signal }
  );
}

export function submitPilotAssignment(
  token: string,
  body: PilotAssignmentInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ assignment: PilotAssignmentSummary }>(
    '/api/pilot/assignments',
    token,
    { method: 'POST', body, signal }
  );
}
