import { requestAuthenticatedJson } from '@/lib/http/client';
import type {
  LabCloseSessionInput,
  LabDecisionInput,
  LabDeliveryInput,
  LabGrantSummary,
  LabOpenSession,
  LabOwnerOverview,
  LabOwnerResourceSummary,
  LabRequestSummary,
  LabResourceCreateInput,
  LabRevokeInput,
  LabSessionSummary,
  LabStudentOverview,
} from './contracts';

export type LabAccessResponse =
  | ({ kind: 'teacher' } & LabOwnerOverview)
  | ({ kind: 'student' } & LabStudentOverview);

export function fetchLabAccess(token: string, signal?: AbortSignal) {
  return requestAuthenticatedJson<LabAccessResponse>(
    '/api/lab-studio/access',
    token,
    { method: 'GET', signal }
  );
}

export function submitLabRequest(token: string, resourceId: string, signal?: AbortSignal) {
  return requestAuthenticatedJson<{ request: LabRequestSummary }>(
    '/api/lab-studio/access',
    token,
    { method: 'POST', body: { resourceId }, signal }
  );
}

export function submitLabResource(
  token: string,
  input: LabResourceCreateInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ resource: LabOwnerResourceSummary }>(
    '/api/lab-studio/resources',
    token,
    { method: 'POST', body: input, signal }
  );
}

export function submitLabArchive(token: string, resourceId: string, signal?: AbortSignal) {
  return requestAuthenticatedJson<{ resource: LabOwnerResourceSummary }>(
    '/api/lab-studio/resources/archive',
    token,
    { method: 'POST', body: { resourceId }, signal }
  );
}

export function submitLabDelivery(
  token: string,
  input: { resourceId: string; delivery: LabDeliveryInput },
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ resource: LabOwnerResourceSummary }>(
    '/api/lab-studio/resources/delivery',
    token,
    { method: 'POST', body: input, signal }
  );
}

export function submitLabOpenSession(token: string, resourceId: string, signal?: AbortSignal) {
  return requestAuthenticatedJson<LabOpenSession>(
    '/api/lab-studio/sessions',
    token,
    { method: 'POST', body: { resourceId }, signal }
  );
}

export function submitLabCloseSession(
  token: string,
  input: LabCloseSessionInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<{ session: LabSessionSummary }>(
    '/api/lab-studio/sessions/close',
    token,
    { method: 'POST', body: input, signal }
  );
}

export function submitLabDecision(token: string, input: LabDecisionInput, signal?: AbortSignal) {
  return requestAuthenticatedJson<{ decision: LabGrantSummary | LabRequestSummary }>(
    '/api/lab-studio/decisions',
    token,
    { method: 'POST', body: input, signal }
  );
}

export function submitLabRevocation(token: string, input: LabRevokeInput, signal?: AbortSignal) {
  return requestAuthenticatedJson<{ revoked: true }>(
    '/api/lab-studio/revocations',
    token,
    { method: 'POST', body: input, signal }
  );
}
