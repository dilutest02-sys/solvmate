import { requestAuthenticatedJson } from '@/lib/http/client';
import type {
  ActivateStudentResponse,
  MeResponse,
  OnboardingResponse,
  StudentOnboardingInput,
} from './contracts';

export { IdentityApiError } from './errors';

export async function fetchMe(token: string, signal?: AbortSignal): Promise<MeResponse> {
  return requestAuthenticatedJson<MeResponse>('/api/auth/me', token, {
    method: 'GET',
    signal,
  });
}

export async function submitOnboarding(
  token: string,
  input: StudentOnboardingInput,
  signal?: AbortSignal
): Promise<OnboardingResponse> {
  return requestAuthenticatedJson<OnboardingResponse>('/api/onboarding', token, {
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
  return requestAuthenticatedJson<ActivateStudentResponse>(
    `/api/students/${encodeURIComponent(studentId)}/activate`,
    token,
    { method: 'POST', signal }
  );
}
