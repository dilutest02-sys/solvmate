import type { OnboardingResponse } from '@/lib/identity/contracts';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { getIdentityService } from '@/lib/server/identity/runtime';

export const POST = withApiRoute(async (request, { requestId }) => {
  const identity = await verifyClerkRequest(request);
  const payload = await readJsonObject(request);
  const principal = await getIdentityService().completeOnboarding(identity, payload);
  const body: OnboardingResponse = { requestId, principal };
  return jsonResponse(body);
});
