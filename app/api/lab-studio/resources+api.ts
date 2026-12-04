import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';
import { createLabResource } from '@/lib/server/lab-studio/access';

async function principalFor(request: Request) {
  const identity = await verifyClerkRequest(request);
  return getIdentityService().resolvePrincipal(identity);
}

export const POST = withApiRoute(async (request, { requestId }) => {
  const principal = await principalFor(request);
  const { kind, label } = await readJsonObject(request);
  if (kind !== 'email_resource' && kind !== 'lab_environment') {
    throw new ApiError(400, 'validation_failed', 'Choose email resource or browser lab.');
  }
  if (typeof label !== 'string') {
    throw new ApiError(400, 'validation_failed', 'Give the resource a name.');
  }
  const resource = await createLabResource(principal, { kind, label });
  return jsonResponse({ requestId, resource });
});
