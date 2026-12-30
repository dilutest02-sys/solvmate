import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';
import { createOwnerApiKey, listOwnerApiKeys } from '@/lib/server/agent-api/keys';

async function ownerPrincipal(request: Request) {
  const identity = await verifyClerkRequest(request);
  const principal = await getIdentityService().resolvePrincipal(identity);
  if (principal.kind !== 'teacher' || !principal.isOwner) {
    throw new ApiError(403, 'forbidden', 'This account does not have access.');
  }
  return principal;
}

export const GET = withApiRoute(async (request, { requestId }) => {
  const principal = await ownerPrincipal(request);
  return jsonResponse({ requestId, keys: await listOwnerApiKeys(principal) });
});

export const POST = withApiRoute(async (request, { requestId }) => {
  const principal = await ownerPrincipal(request);
  const { label } = await readJsonObject(request);
  if (typeof label !== 'string') {
    throw new ApiError(400, 'validation_failed', 'Provide a key label.');
  }
  return jsonResponse({ requestId, ...(await createOwnerApiKey(principal, { label })) }, 201);
});
