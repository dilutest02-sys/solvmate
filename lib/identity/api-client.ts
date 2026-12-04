import { resolveApiUrl } from '@/lib/clerk-config';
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
} from '@/lib/lab-studio/contracts';
import type { PilotAssignmentInput, PilotAssignmentOptions, PilotAssignmentSummary, PilotCourseSummary } from '@/lib/pilot/contracts';
import { IdentityApiError } from './errors';
export { IdentityApiError } from './errors';
import type {
  ActivateStudentResponse,
  IdentityErrorBody,
  MeResponse,
  OnboardingResponse,
  StudentOnboardingInput,
} from './contracts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseError(payload: unknown): {
  code: IdentityErrorBody['error']['code'];
  message: string;
  requestId: string | null;
} {
  if (isRecord(payload) && isRecord(payload.error)) {
    const code = payload.error.code;
    const message = payload.error.message;
    return {
      code: typeof code === 'string' ? (code as IdentityErrorBody['error']['code']) : 'internal_error',
      message: typeof message === 'string' ? message : 'Something went wrong. Try again.',
      requestId: typeof payload.requestId === 'string' ? payload.requestId : null,
    };
  }
  return {
    code: 'internal_error',
    message: 'Something went wrong. Try again.',
    requestId: null,
  };
}

async function requestIdentity<T>(
  path: string,
  token: string,
  init: { method: 'GET' | 'POST'; body?: unknown; signal?: AbortSignal }
): Promise<T> {
  const headers: Record<string, string> = {
    authorization: `Bearer ${token}`,
  };
  if (init.body !== undefined) {
    headers['content-type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(resolveApiUrl(path), {
      method: init.method,
      headers,
      signal: init.signal,
      ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
    });
  } catch {
    throw new IdentityApiError(
      0,
      'internal_error',
      'Could not reach Solvmate. Check your connection and try again.',
      null
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const error = parseError(payload);
    throw new IdentityApiError(response.status, error.code, error.message, error.requestId);
  }

  return payload as T;
}

export async function fetchMe(token: string, signal?: AbortSignal): Promise<MeResponse> {
  return requestIdentity<MeResponse>('/api/auth/me', token, { method: 'GET', signal });
}

export function fetchPilotCourses(token: string, signal?: AbortSignal) {
  return requestIdentity<{ courses: PilotCourseSummary[] }>('/api/pilot/courses', token, { method: 'GET', signal });
}

export function fetchPilotAssignmentOptions(token: string, signal?: AbortSignal) {
  return requestIdentity<PilotAssignmentOptions>('/api/pilot/assignments', token, { method: 'GET', signal });
}

export function submitPilotAssignment(token: string, body: PilotAssignmentInput, signal?: AbortSignal) {
  return requestIdentity<{ assignment: PilotAssignmentSummary }>('/api/pilot/assignments', token, { method: 'POST', body, signal });
}

export async function submitOnboarding(
  token: string,
  input: StudentOnboardingInput,
  signal?: AbortSignal
): Promise<OnboardingResponse> {
  return requestIdentity<OnboardingResponse>('/api/onboarding', token, {
    method: 'POST',
    body: input,
    signal,
  });
}

export async function activateStudent(
  token: string,
  studentId: string,
  signal?: AbortSignal
): Promise<ActivateStudentResponse> {
  return requestIdentity<ActivateStudentResponse>(
    `/api/students/${encodeURIComponent(studentId)}/activate`,
    token,
    { method: 'POST', signal }
  );
}
export type LabAccessResponse =
  | ({ kind: 'teacher' } & LabOwnerOverview)
  | ({ kind: 'student' } & LabStudentOverview);

export function fetchLabAccess(token: string, signal?: AbortSignal) {
  return requestIdentity<LabAccessResponse>('/api/lab-studio/access', token, { method: 'GET', signal });
}

export function submitLabRequest(token: string, resourceId: string, signal?: AbortSignal) {
  return requestIdentity<{ request: LabRequestSummary }>('/api/lab-studio/access', token, {
    method: 'POST',
    body: { resourceId },
    signal,
  });
}

export function submitLabResource(
  token: string,
  input: LabResourceCreateInput,
  signal?: AbortSignal
) {
  return requestIdentity<{ resource: LabOwnerResourceSummary }>('/api/lab-studio/resources', token, {
    method: 'POST',
    body: input,
    signal,
  });
}

export function submitLabArchive(token: string, resourceId: string, signal?: AbortSignal) {
  return requestIdentity<{ resource: LabOwnerResourceSummary }>('/api/lab-studio/resources/archive', token, {
    method: 'POST',
    body: { resourceId },
    signal,
  });
}

export function submitLabDelivery(
  token: string,
  input: { resourceId: string; delivery: LabDeliveryInput },
  signal?: AbortSignal
) {
  return requestIdentity<{ resource: LabOwnerResourceSummary }>('/api/lab-studio/resources/delivery', token, {
    method: 'POST',
    body: input,
    signal,
  });
}

export function submitLabOpenSession(token: string, resourceId: string, signal?: AbortSignal) {
  return requestIdentity<LabOpenSession>('/api/lab-studio/sessions', token, {
    method: 'POST',
    body: { resourceId },
    signal,
  });
}

export function submitLabCloseSession(
  token: string,
  input: LabCloseSessionInput,
  signal?: AbortSignal
) {
  return requestIdentity<{ session: LabSessionSummary }>('/api/lab-studio/sessions/close', token, {
    method: 'POST',
    body: input,
    signal,
  });
}

export function submitLabDecision(token: string, input: LabDecisionInput, signal?: AbortSignal) {
  return requestIdentity<{ decision: LabGrantSummary | LabRequestSummary }>('/api/lab-studio/decisions', token, {
    method: 'POST',
    body: input,
    signal,
  });
}

export function submitLabRevocation(token: string, input: LabRevokeInput, signal?: AbortSignal) {
  return requestIdentity<{ revoked: true }>('/api/lab-studio/revocations', token, {
    method: 'POST',
    body: input,
    signal,
  });
}
