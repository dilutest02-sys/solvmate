import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';

async function principalFor(request: Request) {
  const identity = await verifyClerkRequest(request);
  return getIdentityService().resolvePrincipal(identity);
}
import { revokeLabGrant } from '@/lib/server/lab-studio/access';

export const POST = withApiRoute(async (request, { requestId }) => {
  const principal = await principalFor(request);
  const body = await readJsonObject(request);
  const { studentId, resourceId } = body;
  if (
    typeof studentId !== 'string' || !studentId.trim() || studentId.length > 128 ||
    typeof resourceId !== 'string' || !resourceId.trim() || resourceId.length > 128
  ) {
    throw new ApiError(400, 'validation_failed', 'Choose a grant to revoke.');
  }
  await revokeLabGrant(principal, { studentId, resourceId });
  return jsonResponse({ requestId, revoked: true });
});
