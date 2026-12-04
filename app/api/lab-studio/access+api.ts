import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';

async function principalFor(request: Request) {
  const identity = await verifyClerkRequest(request);
  return getIdentityService().resolvePrincipal(identity);
}
import {
  listLabCatalogue,
  listLabGrantsForOwner,
  listLabRequestsForOwner,
  listLabRequestsForStudent,
  listLabResourcesForOwner,
  requestLabResource,
} from '@/lib/server/lab-studio/access';

export const GET = withApiRoute(async (request, { requestId }) => {
  const principal = await principalFor(request);
  if (principal.kind === 'teacher') {
    return jsonResponse({
      requestId,
      kind: 'teacher',
      pending: await listLabRequestsForOwner(principal),
      grants: await listLabGrantsForOwner(principal),
      resources: await listLabResourcesForOwner(principal),
    });
  }
  return jsonResponse({
    requestId,
    kind: 'student',
    resources: await listLabCatalogue(principal),
    requests: await listLabRequestsForStudent(principal),
  });
});

export const POST = withApiRoute(async (request, { requestId }) => {
  const principal = await principalFor(request);
  const { resourceId } = await readJsonObject(request);
  if (typeof resourceId !== 'string' || !resourceId.trim() || resourceId.length > 128) {
    throw new ApiError(400, 'validation_failed', 'Choose a resource to request.');
  }
  const labRequest = await requestLabResource(principal, resourceId);
  return jsonResponse({ requestId, request: labRequest });
});
