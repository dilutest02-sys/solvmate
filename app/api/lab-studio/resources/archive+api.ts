import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { resolveRequestPrincipal } from '@/lib/server/identity/runtime';
import { archiveLabResource } from '@/lib/server/lab-studio/access';

async function principalFor(request: Request) {
  return resolveRequestPrincipal(request);
}

export const POST = withApiRoute(async (request, { requestId }) => {
  const principal = await principalFor(request);
  const { resourceId } = await readJsonObject(request);
  if (typeof resourceId !== 'string' || !resourceId.trim() || resourceId.length > 128) {
    throw new ApiError(400, 'validation_failed', 'Choose a resource to archive.');
  }
  const resource = await archiveLabResource(principal, resourceId.trim());
  return jsonResponse({ requestId, resource });
});
