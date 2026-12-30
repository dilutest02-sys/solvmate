import { ApiError, jsonResponse, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';
import { revokeOwnerApiKey } from '@/lib/server/agent-api/keys';

export const DELETE = withApiRoute(async (request, { requestId, params }) => {
  const identity = await verifyClerkRequest(request);
  const principal = await getIdentityService().resolvePrincipal(identity);
  if (principal.kind !== 'teacher' || !principal.isOwner) {
    throw new ApiError(403, 'forbidden', 'This account does not have access.');
  }
  const keyId = params.keyId?.trim();
  if (!keyId || keyId.length > 128) {
    throw new ApiError(400, 'validation_failed', 'Invalid API key ID.');
  }
  await revokeOwnerApiKey(principal, keyId);
  return jsonResponse({ requestId, revoked: true });
});
