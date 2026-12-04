import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';
import { closeLabSession } from '@/lib/server/lab-studio/access';

async function principalFor(request: Request) {
  const identity = await verifyClerkRequest(request);
  return getIdentityService().resolvePrincipal(identity);
}

export const POST = withApiRoute(async (request, { requestId }) => {
  const principal = await principalFor(request);
  const { sessionId } = await readJsonObject(request);
  if (typeof sessionId !== 'string' || !sessionId.trim() || sessionId.length > 128) {
    throw new ApiError(400, 'validation_failed', 'Choose a session to close.');
  }
  const session = await closeLabSession(principal, { sessionId: sessionId.trim() });
  return jsonResponse({ requestId, session });
});
