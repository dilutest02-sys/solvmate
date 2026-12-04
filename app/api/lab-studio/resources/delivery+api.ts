import { ApiError, jsonResponse, readJsonObject, withApiRoute } from '@/lib/server/http';
import { verifyClerkRequest } from '@/lib/server/identity/clerk';
import { getIdentityService } from '@/lib/server/identity/runtime';
import type { LabDeliveryInput } from '@/lib/lab-studio/contracts';
import { setLabResourceDelivery } from '@/lib/server/lab-studio/access';

async function principalFor(request: Request) {
  const identity = await verifyClerkRequest(request);
  return getIdentityService().resolvePrincipal(identity);
}

export const POST = withApiRoute(async (request, { requestId }) => {
  const principal = await principalFor(request);
  const { resourceId, delivery } = await readJsonObject(request);
  if (typeof resourceId !== 'string' || !resourceId.trim() || resourceId.length > 128) {
    throw new ApiError(400, 'validation_failed', 'Choose a resource to configure.');
  }
  if (typeof delivery !== 'object' || delivery === null || Array.isArray(delivery)) {
    throw new ApiError(400, 'validation_failed', 'Enter the resource delivery details.');
  }
  const resource = await setLabResourceDelivery(principal, {
    resourceId: resourceId.trim(),
    delivery: delivery as LabDeliveryInput,
  });
  return jsonResponse({ requestId, resource });
});
